import crypto from 'node:crypto';
import {Router} from 'express';
import {
  hashPassword,
  requireAuth,
  signToken,
  verifyPassword,
  type AuthenticatedRequest,
} from '../auth.ts';
import {getStore, mutateStore} from '../db.ts';
import type {UserRecord} from '../types.ts';

const router = Router();

const INITIAL_OWNER_EMAILS = new Set([
  'hafizm.behjat2008@gmail.com',
  'muhammadbehjat369@gmail.com',
  'admin@homeboutique.pk',
  'admin@gulabidupatta.pk',
]);

function isInitialOwnerEmail(email: string): boolean {
  const envEmail = (process.env.ADMIN_EMAIL || '').trim().toLowerCase();
  if (envEmail && email === envEmail) return true;
  return INITIAL_OWNER_EMAILS.has(email);
}

function sanitizeUser(u: UserRecord) {
  return {
    id: u.id,
    name: u.name,
    email: u.email,
    phone: u.phone,
    city: u.city,
    address: u.address,
    role: u.role,
    wishlist: u.wishlist,
    createdAt: u.createdAt,
  };
}

function makeAdminProfile(email: string, name: string) {
  return {
    id: 'admin-root',
    name: name || 'Ammi & Studio Admin',
    email,
    phone: '03452667310',
    city: 'Karachi',
    address: 'HomeBoutique Studio, Karachi',
    role: 'admin' as const,
    wishlist: [] as number[],
    createdAt: new Date().toISOString(),
  };
}

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

router.post('/register', async (req, res) => {
  try {
    const {name, email, phone, city, address, password} = req.body ?? {};
    const cleanName = typeof name === 'string' ? name.trim() : '';
    const cleanEmail = typeof email === 'string' ? email.trim().toLowerCase() : '';
    const cleanPhone = typeof phone === 'string' ? phone.trim() : '';
    const cleanCity = typeof city === 'string' ? city.trim() : 'Karachi';
    const cleanAddress = typeof address === 'string' ? address.trim() : '';
    const cleanPassword = typeof password === 'string' ? password : '';

    if (!cleanName || cleanName.length < 2) {
      res.status(400).json({error: 'Please enter your full name.'});
      return;
    }
    if (!isValidEmail(cleanEmail)) {
      res.status(400).json({error: 'Please enter a valid email address.'});
      return;
    }
    if (!cleanPhone || cleanPhone.length < 7) {
      res.status(400).json({error: 'Please enter a valid phone/WhatsApp number.'});
      return;
    }
    if (cleanPassword.length < 6) {
      res.status(400).json({error: 'Password must be at least 6 characters.'});
      return;
    }

    const store = await getStore();
    const envEmail = (process.env.ADMIN_EMAIL || '').trim().toLowerCase();
    const isReservedAdmin =
      (envEmail && cleanEmail === envEmail) ||
      (store.adminConfig.claimed &&
        cleanEmail === store.adminConfig.email.toLowerCase()) ||
      (!store.adminConfig.claimed && isInitialOwnerEmail(cleanEmail));

    if (
      isReservedAdmin ||
      store.users.some((u) => u.email.toLowerCase() === cleanEmail)
    ) {
      res.status(409).json({error: 'An account with this email already exists.'});
      return;
    }

    const newUser: UserRecord = {
      id: `usr-${crypto.randomUUID().slice(0, 8)}`,
      name: cleanName,
      email: cleanEmail,
      phone: cleanPhone,
      city: cleanCity,
      address: cleanAddress,
      role: 'customer',
      passwordHash: hashPassword(cleanPassword),
      wishlist: [],
      createdAt: new Date().toISOString(),
    };

    const insertResult = await mutateStore((s) => {
      if (s.users.some((u) => u.email.toLowerCase() === cleanEmail)) {
        return {conflict: true as const};
      }
      s.users.push(newUser);
      return {conflict: false as const};
    });

    if (insertResult.conflict) {
      res.status(409).json({error: 'An account with this email already exists.'});
      return;
    }

    const token = signToken({
      userId: newUser.id,
      email: newUser.email,
      role: 'customer',
      name: newUser.name,
    });

    res.status(201).json({token, user: sanitizeUser(newUser)});
  } catch (err) {
    console.error('Register error:', err);
    res.status(500).json({error: 'Unable to create account right now.'});
  }
});

router.post('/login', async (req, res) => {
  try {
    const {email, password} = req.body ?? {};
    const cleanEmail = typeof email === 'string' ? email.trim().toLowerCase() : '';
    const cleanPassword = typeof password === 'string' ? password : '';

    if (!cleanEmail || !cleanPassword) {
      res.status(400).json({error: 'Email and password are required.'});
      return;
    }

    const store = await getStore();
    const envPasscode = (process.env.ADMIN_PASSCODE || '').trim();
    const envEmail = (process.env.ADMIN_EMAIL || '').trim().toLowerCase();

    // 1. Check env-configured admin credentials
    if (envPasscode.length > 0) {
      const matchesAdminEmail = envEmail
        ? cleanEmail === envEmail
        : isInitialOwnerEmail(cleanEmail) ||
          cleanEmail === store.adminConfig.email.toLowerCase();

      if (matchesAdminEmail) {
        const providedBuf = Buffer.from(cleanPassword);
        const expectedBuf = Buffer.from(envPasscode);
        const matches =
          providedBuf.length === expectedBuf.length &&
          crypto.timingSafeEqual(providedBuf, expectedBuf);
        if (!matches) {
          res.status(401).json({error: 'Invalid email or password.'});
          return;
        }

        const adminName = store.adminConfig.name || 'Ammi & Studio Admin';
        const token = signToken({
          userId: 'admin-root',
          email: cleanEmail,
          role: 'admin',
          name: adminName,
        });

        res.json({
          token,
          user: makeAdminProfile(cleanEmail, adminName),
        });
        return;
      }
    }

    // 2. Check claimed admin account
    if (store.adminConfig.claimed && store.adminConfig.passwordHash) {
      if (cleanEmail === store.adminConfig.email.toLowerCase()) {
        if (!verifyPassword(cleanPassword, store.adminConfig.passwordHash)) {
          res.status(401).json({error: 'Invalid email or password.'});
          return;
        }

        const token = signToken({
          userId: 'admin-root',
          email: store.adminConfig.email,
          role: 'admin',
          name: store.adminConfig.name,
        });

        res.json({
          token,
          user: makeAdminProfile(store.adminConfig.email, store.adminConfig.name),
        });
        return;
      }
    }

    // 3. First-run unclaimed admin owner email detection (when ADMIN_PASSCODE is unset)
    if (
      !envPasscode &&
      !store.adminConfig.claimed &&
      isInitialOwnerEmail(cleanEmail)
    ) {
      res.json({
        needsAdminSetup: true,
        email: cleanEmail,
      });
      return;
    }

    // 4. Standard customer login
    const user = store.users.find((u) => u.email.toLowerCase() === cleanEmail);
    if (!user || !verifyPassword(cleanPassword, user.passwordHash)) {
      res.status(401).json({error: 'Invalid email or password.'});
      return;
    }

    const token = signToken({
      userId: user.id,
      email: user.email,
      role: user.role,
      name: user.name,
    });

    res.json({token, user: sanitizeUser(user)});
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({error: 'Unable to sign in right now.'});
  }
});

router.get('/me', requireAuth, async (req: AuthenticatedRequest, res) => {
  try {
    const auth = req.auth!;
    const store = await getStore();

    if (auth.role === 'admin') {
      res.json({
        user: makeAdminProfile(auth.email, store.adminConfig.name),
      });
      return;
    }

    const user = store.users.find((u) => u.id === auth.userId);
    if (!user) {
      res.status(404).json({error: 'Account not found.'});
      return;
    }

    res.json({user: sanitizeUser(user)});
  } catch (err) {
    console.error('Me error:', err);
    res.status(500).json({error: 'Unable to fetch profile.'});
  }
});

router.patch('/profile', requireAuth, async (req: AuthenticatedRequest, res) => {
  try {
    const auth = req.auth!;
    if (auth.role !== 'customer') {
      res.status(403).json({error: 'Customer account required.'});
      return;
    }

    const {name, phone, city, address} = req.body ?? {};
    const updated = await mutateStore((s) => {
      const user = s.users.find((u) => u.id === auth.userId);
      if (!user) return null;
      if (typeof name === 'string' && name.trim().length >= 2) {
        user.name = name.trim();
      }
      if (typeof phone === 'string' && phone.trim().length >= 7) {
        user.phone = phone.trim();
      }
      if (typeof city === 'string' && city.trim()) {
        user.city = city.trim();
      }
      if (typeof address === 'string') {
        user.address = address.trim();
      }
      return sanitizeUser(user);
    });

    if (!updated) {
      res.status(404).json({error: 'Account not found.'});
      return;
    }

    res.json({user: updated});
  } catch (err) {
    console.error('Profile update error:', err);
    res.status(500).json({error: 'Unable to update profile.'});
  }
});

router.get('/admin/status', async (_req, res) => {
  try {
    const store = await getStore();
    const envPasscode = (process.env.ADMIN_PASSCODE || '').trim();
    const envEmail = (process.env.ADMIN_EMAIL || '').trim();
    const envLocked = envPasscode.length > 0;
    const needsSetup = !envLocked && !store.adminConfig.claimed;

    res.json({
      configured: envLocked || store.adminConfig.claimed,
      needsSetup,
      envLocked,
      defaultEmail: envEmail || store.adminConfig.email || 'hafizm.behjat2008@gmail.com',
    });
  } catch (err) {
    console.error('Admin status error:', err);
    res.status(500).json({error: 'Unable to load admin status.'});
  }
});

router.post('/admin/claim', async (req, res) => {
  try {
    const envPasscode = (process.env.ADMIN_PASSCODE || '').trim();
    if (envPasscode.length > 0) {
      res.status(403).json({
        error: 'Admin passcode is managed via environment secrets. Please sign in directly.',
      });
      return;
    }

    const {email, name, password} = req.body ?? {};
    const cleanEmail = typeof email === 'string' ? email.trim().toLowerCase() : '';
    const cleanName =
      typeof name === 'string' && name.trim() ? name.trim() : 'Ammi & Studio Admin';
    const cleanPassword = typeof password === 'string' ? password : '';

    if (!isValidEmail(cleanEmail) || !isInitialOwnerEmail(cleanEmail)) {
      res.status(403).json({error: 'This email is not authorized for studio setup.'});
      return;
    }
    if (cleanPassword.length < 6) {
      res.status(400).json({error: 'Password must be at least 6 characters.'});
      return;
    }

    const result = await mutateStore((s) => {
      if (s.adminConfig.claimed) {
        return {alreadyClaimed: true as const};
      }
      s.adminConfig = {
        claimed: true,
        email: cleanEmail,
        name: cleanName,
        passwordHash: hashPassword(cleanPassword),
      };
      return {alreadyClaimed: false as const, adminConfig: s.adminConfig};
    });

    if (result.alreadyClaimed) {
      res.status(403).json({error: 'Account already claimed. Please sign in.'});
      return;
    }

    const token = signToken({
      userId: 'admin-root',
      email: result.adminConfig.email,
      role: 'admin',
      name: result.adminConfig.name,
    });

    res.status(201).json({
      token,
      user: makeAdminProfile(result.adminConfig.email, result.adminConfig.name),
    });
  } catch (err) {
    console.error('Admin claim error:', err);
    res.status(500).json({error: 'Unable to claim admin account.'});
  }
});

export default router;
