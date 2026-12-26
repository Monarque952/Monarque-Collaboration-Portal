FROM node:22-alpine AS build

WORKDIR /app

COPY package*.json tsconfig.base.json ./
COPY apps/web/package.json apps/web/package.json
COPY scripts scripts

RUN npm ci --no-audit --no-fund

COPY apps/web apps/web

ENV NEXT_PUBLIC_API_BASE_URL=/api

RUN npm run build --workspace @monarque-collaboration/web

FROM node:22-alpine AS runtime

WORKDIR /app
ENV NODE_ENV=production
ENV PORT=3000
ENV HOSTNAME=0.0.0.0

COPY --from=build /app/package*.json ./
COPY --from=build /app/node_modules ./node_modules
COPY --from=build /app/scripts ./scripts
COPY --from=build /app/apps/web/package.json ./apps/web/package.json
COPY --from=build /app/apps/web/.next ./apps/web/.next
COPY --from=build /app/apps/web/public ./apps/web/public
COPY --from=build /app/apps/web/next.config.ts ./apps/web/next.config.ts

EXPOSE 3000

CMD ["npm", "run", "start", "--workspace", "@monarque-collaboration/web"]
