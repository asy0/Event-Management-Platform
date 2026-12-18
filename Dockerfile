FROM node:22-bookworm-slim
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
ENV NODE_ENV=production
RUN npx next build
EXPOSE 3847
CMD ["sh", "-c", "node scripts/migrate.mjs && npx next start -H 0.0.0.0 -p 3847"]
