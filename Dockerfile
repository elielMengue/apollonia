FROM oven/bun:latest AS base

WORKDIR /app

COPY package.json bun.lock* tsconfig.json ./

RUN bun install --production

COPY src ./src

EXPOSE 3000

ENV NODE_ENV=production

CMD ["bun", "index.ts"]

