FROM node:24-slim AS frontend-build
WORKDIR /app/client
COPY package.json /app/package.json
COPY client/package.json client/package-lock.json* ./
RUN npm ci || npm install
COPY client/ ./
RUN npm run build

FROM node:24-slim AS server-build
WORKDIR /app/server
COPY server/package.json server/package-lock.json* ./
RUN npm ci --omit=dev || npm install --omit=dev
COPY server/ ./

FROM node:24-slim
WORKDIR /app

COPY --from=server-build /app/server ./server
COPY --from=frontend-build /app/client/dist ./client/dist
COPY package.json ./package.json

ENV NODE_ENV=production
ENV PORT=3000
EXPOSE 3000

CMD ["node", "--experimental-transform-types", "server/src/node-server.ts"]
