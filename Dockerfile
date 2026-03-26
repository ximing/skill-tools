FROM --platform=linux/amd64 node:20.15.1-bullseye

WORKDIR /app

COPY . .

RUN npm install -g pnpm@9 --registry=https://registry.npmjs.org

RUN pnpm install --prod --frozen-lockfile

ENV NODE_ENV production

CMD node /app/apps/server/dist/index.js