FROM node:20-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
ENV VITE_BASE=/buyer/
RUN npm run build

FROM node:20-alpine
WORKDIR /app
ENV NODE_ENV=production
COPY package.json package-lock.json ./
RUN npm ci --omit=dev
COPY main.js dependes.js ./
COPY routes ./routes
COPY handlers ./handlers
COPY services ./services
COPY migrations ./migrations
COPY files ./files
COPY --from=build /app/dist ./dist
EXPOSE 8091
CMD ["sh", "-c", "npx node-pg-migrate up && node services/scripts/seed.js && node main.js"]
