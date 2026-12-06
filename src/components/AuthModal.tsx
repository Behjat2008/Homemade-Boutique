import {LogOut, User, X} from 'lucide-react';
import {useEffect, useState, type FormEvent} from 'react';
import {useAuth} from '../context/AuthContext';
import {useStore} from '../context/StoreContext';

interface AuthModalProps {
  onEnterAdmin: () => void;
}

export function AuthModal({onEnterAdmin}: AuthModalProps) {
  const {
    user,
    authModalOpen,
    authModalTab,
    openAuthModal,
    closeAuthModal,
    login,
    registerCustomer,
    claimAdmin,
    updateProfile,
    logout,
  } = useAuth();
  const {notify, setOrdersModalOpen, wishlist} = useStore();

  const [tab, setTab] = useState<'login' | 'register'>(authModalTab);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // Unified Sign In
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [pendingOwnerClaimEmail, setPendingOwnerClaimEmail] = useState<string | null>(
    null,
  );
  const [confirmPassword, setConfirmPassword] = useState('');

  // Customer Register
  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPhone, setRegPhone] = useState('');
  const [regCity, setRegCity] = useState('Karachi');
  const [regAddress, setRegAddress] = useState('');
  const [regPassword, setRegPassword] = useState('');

  // Profile edit
  const [profName, setProfName] = useState('');
  const [profPhone, setProfPhone] = useState('');
  const [profCity, setProfCity] = useState('');
  const [profAddress, setProfAddress] = useState('');

  useEffect(() => {
    setTab(authModalTab);
    setErrorMsg('');
    setPendingOwnerClaimEmail(null);
    setConfirmPassword('');
  }, [authModalTab, authModalOpen]);

  useEffect(() => {
    if (user) {
      setProfName(user.name);
      setProfPhone(user.phone);
      setProfCity(user.city);
      setProfAddress(user.address);
    }
  }, [user]);

  if (!authModalOpen) return null;

  const handleSignIn = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setLoading(true);
    try {
      const result = await login(loginEmail, loginPassword);
      if (result.needsAdminSetup) {
        if (loginPassword.length < 6) {
          setErrorMsg('Please enter a password of at least 6 characters.');
          return;
        }
        setPendingOwnerClaimEmail(result.email);
        setConfirmPassword(loginPassword);
        return;
      }

      setLoginPassword('');
      closeAuthModal();
      if (result.user.role === 'admin') {
        notify(`Welcome back, ${result.user.name}.`, 'success');
        onEnterAdmin();
      } else {
        notify(`Assalam o Alaikum, ${result.user.name}!`, 'success');
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Sign in failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleConfirmOwnerClaim = async (e: FormEvent) => {
    e.preventDefault();
    if (!pendingOwnerClaimEmail) return;
    setErrorMsg('');
    if (confirmPassword.length < 6) {
      setErrorMsg('Password must be at least 6 characters.');
      return;
    }
    setLoading(true);
    try {
      await claimAdmin({
        email: pendingOwnerClaimEmail,
        name: 'Ammi & Studio Admin',
        password: confirmPassword,
      });
      setPendingOwnerClaimEmail(null);
      setLoginPassword('');
      setConfirmPassword('');
      closeAuthModal();
      notify('Studio access activated.', 'success');
      onEnterAdmin();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Could not activate account.');
    } finally {
      setLoading(false);
    }
  };

  const handleCustomerRegister = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setLoading(true);
    try {
      const created = await registerCustomer({
        name: regName,
        email: regEmail,
        phone: regPhone,
        city: regCity,
        address: regAddress,
        password: regPassword,
      });
      notify(`Welcome to GulabiDupatta, ${created.name}!`, 'success');
      closeAuthModal();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Registration failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleProfileSave = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setLoading(true);
    try {
      await updateProfile({
        name: profName,
        phone: profPhone,
        city: profCity,
        address: profAddress,
      });
      notify('Profile updated.', 'success');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Could not update profile.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#261717]/55 backdrop-blur-xs flex items-center justify-center p-4"
      onClick={closeAuthModal}
    >
      <div
        className="bg-[#FDF9F6] rounded-2xl max-w-md w-full border border-[#EADBD3] shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-4 bg-white border-b border-[#EADBD3] flex items-center justify-between">
          <h2 className="font-display text-lg font-bold text-[#261717]">
            {user ? 'My Account' : 'Sign In / Create Account'}
          </h2>
          <button
            type="button"
            onClick={closeAuthModal}
            aria-label="Close account modal"
            className="w-8 h-8 rounded-full border border-[#E5D3CB] flex items-center justify-center text-[#5E4747] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {user ? (
          <div className="p-6 space-y-5">
            <div className="flex items-center justify-between pb-4 border-b border-[#EADBD3]">
              <div>
                <div className="text-base font-bold text-[#261717]">
                  {user.name}
                </div>
                <div className="text-xs text-[#6B5454]">{user.email}</div>
              </div>
              <span className="text-xs font-semibold uppercase tracking-wider text-[#A82E58]">
                {user.role === 'admin' ? 'Studio Admin' : 'Customer'}
              </span>
            </div>

            {user.role === 'admin' ? (
              <button
                type="button"
                onClick={() => {
                  closeAuthModal();
                  onEnterAdmin();
                }}
                className="w-full py-3 px-4 rounded-lg bg-[#261717] text-white text-sm font-semibold hover:bg-[#3B2525] cursor-pointer"
              >
                Open Admin Panel
              </button>
            ) : (
              <form onSubmit={handleProfileSave} className="space-y-3">
                <div className="flex items-center justify-between text-xs text-[#6B5454] pb-1">
                  <span>Saved Wishlist: {wishlist.length} items</span>
                  <button
                    type="button"
                    onClick={() => {
                      closeAuthModal();
                      setOrdersModalOpen(true);
                    }}
                    className="font-semibold text-[#A82E58] hover:underline cursor-pointer"
                  >
                    View My Orders
                  </button>
                </div>

                {errorMsg && (
                  <p className="text-xs text-[#A82E58] bg-[#FFF0F5] px-3 py-2 rounded-lg">
                    {errorMsg}
                  </p>
                )}

                <div>
                  <label className="block text-xs font-medium text-[#5E4747] mb-1">
                    Full Name
                  </label>
                  <input
                    type="text"
                    required
                    value={profName}
                    onChange={(e) => setProfName(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-lg border border-[#DFCFC7] bg-white text-sm"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-[#5E4747] mb-1">
                      Phone
                    </label>
                    <input
                      type="tel"
                      required
                      value={profPhone}
                      onChange={(e) => setProfPhone(e.target.value)}
                      className="w-full px-3.5 py-2 rounded-lg border border-[#DFCFC7] bg-white text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#5E4747] mb-1">
                      City
                    </label>
                    <input
                      type="text"
                      required
                      value={profCity}
                      onChange={(e) => setProfCity(e.target.value)}
                      className="w-full px-3.5 py-2 rounded-lg border border-[#DFCFC7] bg-white text-sm"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#5E4747] mb-1">
                    Saved Delivery Address
                  </label>
                  <textarea
                    rows={2}
                    value={profAddress}
                    onChange={(e) => setProfAddress(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-lg border border-[#DFCFC7] bg-white text-sm"
                  />
                </div>
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-2.5 rounded-lg bg-[#A82E58] text-white text-xs font-semibold hover:bg-[#8E2449] cursor-pointer"
                >
                  {loading ? 'Saving...' : 'Save Profile'}
                </button>
              </form>
            )}

            <button
              type="button"
              onClick={() => {
                logout();
                closeAuthModal();
                notify('Signed out.', 'info');
              }}
              className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-lg border border-[#DFCFC7] bg-white text-xs font-semibold text-[#5E4747] hover:text-[#261717] cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              Sign Out
            </button>
          </div>
        ) : (
          <div className="p-6">
            {/* Clean 2-tab Sign In / Register switcher */}
            <div className="grid grid-cols-2 gap-1 p-1 bg-[#EFE5DF] rounded-xl mb-5">
              <button
                type="button"
                onClick={() => openAuthModal('login')}
                className={`py-2 px-3 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                  tab === 'login'
                    ? 'bg-white text-[#261717] shadow-xs'
                    : 'text-[#614B4B]'
                }`}
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => openAuthModal('register')}
                className={`py-2 px-3 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                  tab === 'register'
                    ? 'bg-white text-[#261717] shadow-xs'
                    : 'text-[#614B4B]'
                }`}
              >
                Create Account
              </button>
            </div>

            {errorMsg && (
              <div className="mb-4 px-3.5 py-2.5 rounded-lg bg-[#FFF0F5] border border-[#F5C6D8] text-xs text-[#A82E58]">
                {errorMsg}
              </div>
            )}

            {tab === 'login' && !pendingOwnerClaimEmail && (
              <form onSubmit={handleSignIn} className="space-y-3.5">
                <div className="flex items-center gap-2 text-xs text-[#6B5454] mb-1">
                  <User className="w-3.5 h-3.5 text-[#A82E58]" />
                  <span>Enter your email and password to sign in</span>
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#5E4747] mb-1">
                    Email *
                  </label>
                  <input
                    type="email"
                    required
                    value={loginEmail}
                    onChange={(e) => setLoginEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[#DFCFC7] bg-white text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#5E4747] mb-1">
                    Password *
                  </label>
                  <input
                    type="password"
                    required
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    placeholder="Enter your password"
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[#DFCFC7] bg-white text-sm"
                  />
                </div>
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3 rounded-lg bg-[#A82E58] text-white text-sm font-semibold hover:bg-[#8E2449] disabled:opacity-50 cursor-pointer"
                >
                  {loading ? 'Signing In...' : 'Sign In'}
                </button>
              </form>
            )}

            {tab === 'login' && pendingOwnerClaimEmail && (
              <form onSubmit={handleConfirmOwnerClaim} className="space-y-3.5">
                <div className="p-3 rounded-xl bg-[#F4ECE7] border border-[#DFCFC7] text-xs text-[#4A3636]">
                  First-time sign in for <strong>{pendingOwnerClaimEmail}</strong>.
                  Confirm your password below to activate your account.
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#5E4747] mb-1">
                    Confirm Password (6+ chars) *
                  </label>
                  <input
                    type="password"
                    required
                    minLength={6}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[#DFCFC7] bg-white text-sm"
                  />
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setPendingOwnerClaimEmail(null)}
                    className="px-4 py-2.5 rounded-lg border border-[#DFCFC7] bg-white text-xs font-semibold text-[#5E4747] cursor-pointer"
                  >
                    Back
                  </button>
                  <button
                    type="submit"
                    disabled={loading}
                    className="flex-1 py-2.5 rounded-lg bg-[#261717] text-white text-xs font-semibold hover:bg-[#3B2525] disabled:opacity-50 cursor-pointer"
                  >
                    {loading ? 'Activating...' : 'Activate & Continue'}
                  </button>
                </div>
              </form>
            )}

            {tab === 'register' && (
              <form onSubmit={handleCustomerRegister} className="space-y-3">
                <div>
                  <label className="block text-xs font-medium text-[#5E4747] mb-1">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={regName}
                    onChange={(e) => setRegName(e.target.value)}
                    placeholder="Fatima Azeem"
                    className="w-full px-3.5 py-2 rounded-lg border border-[#DFCFC7] bg-white text-sm"
                  />
                </div>
                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label className="block text-xs font-medium text-[#5E4747] mb-1">
                      Email *
                    </label>
                    <input
                      type="email"
                      required
                      value={regEmail}
                      onChange={(e) => setRegEmail(e.target.value)}
                      placeholder="name@email.com"
                      className="w-full px-3.5 py-2 rounded-lg border border-[#DFCFC7] bg-white text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#5E4747] mb-1">
                      Phone *
                    </label>
                    <input
                      type="tel"
                      required
                      value={regPhone}
                      onChange={(e) => setRegPhone(e.target.value)}
                      placeholder="03XXXXXXXXX"
                      className="w-full px-3.5 py-2 rounded-lg border border-[#DFCFC7] bg-white text-sm"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label className="block text-xs font-medium text-[#5E4747] mb-1">
                      City *
                    </label>
                    <input
                      type="text"
                      required
                      value={regCity}
                      onChange={(e) => setRegCity(e.target.value)}
                      className="w-full px-3.5 py-2 rounded-lg border border-[#DFCFC7] bg-white text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#5E4747] mb-1">
                      Password (6+ chars) *
                    </label>
                    <input
                      type="password"
                      required
                      minLength={6}
                      value={regPassword}
                      onChange={(e) => setRegPassword(e.target.value)}
                      className="w-full px-3.5 py-2 rounded-lg border border-[#DFCFC7] bg-white text-sm"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#5E4747] mb-1">
                    Delivery Address (optional)
                  </label>
                  <input
                    type="text"
                    value={regAddress}
                    onChange={(e) => setRegAddress(e.target.value)}
                    placeholder="House / Street / Area"
                    className="w-full px-3.5 py-2 rounded-lg border border-[#DFCFC7] bg-white text-sm"
                  />
                </div>
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3 rounded-lg bg-[#A82E58] text-white text-sm font-semibold hover:bg-[#8E2449] disabled:opacity-50 cursor-pointer"
                >
                  {loading ? 'Creating Account...' : 'Create Customer Account'}
                </button>
              </form>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
