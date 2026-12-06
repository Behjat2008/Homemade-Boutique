FROM node:22-slim

WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci

COPY . .
RUN npm run build && mkdir -p data

ENV NODE_ENV=production
EXPOSE 3000

CMD ["npm", "start"]
