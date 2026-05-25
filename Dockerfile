FROM node:22-alpine AS dependencies

WORKDIR /app

COPY package*.json ./
COPY static/app/package*.json ./static/app/

RUN npm install && npm --prefix static/app install

FROM node:22-alpine AS build

WORKDIR /app

RUN npm install -g @forge/cli

COPY --from=dependencies /app/node_modules ./node_modules
COPY --from=dependencies /app/static/app/node_modules ./static/app/node_modules
COPY . .

RUN npm run build

CMD ["npm", "run", "build"]
