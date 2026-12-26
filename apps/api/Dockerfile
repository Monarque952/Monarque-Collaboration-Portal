FROM node:22-alpine AS build
WORKDIR /app
COPY package*.json tsconfig.base.json ./
COPY apps/api/package.json apps/api/package.json
RUN npm ci --no-audit --no-fund
COPY apps/api apps/api
RUN npm run prisma:generate --workspace @monarque-collaboration/api
RUN npm run build --workspace @monarque-collaboration/api

FROM node:22-alpine AS runtime
WORKDIR /app
ENV NODE_ENV=production
COPY --from=build /app/package*.json ./
COPY --from=build /app/node_modules ./node_modules
COPY --from=build /app/apps/api/package.json ./apps/api/package.json
COPY --from=build /app/apps/api/dist ./apps/api/dist
COPY --from=build /app/apps/api/prisma ./apps/api/prisma
USER node
EXPOSE 3001
CMD ["node", "apps/api/dist/main.js"]
