FROM node:18-alpine

WORKDIR /app

COPY package*.json ./
COPY apps/backend/package*.json ./apps/backend/

RUN npm install

COPY . .

EXPOSE 5000

CMD ["npm", "run", "dev:backend"]
