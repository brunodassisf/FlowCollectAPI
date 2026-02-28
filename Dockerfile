FROM node:20-alpine

WORKDIR /app

COPY package*.json ./
RUN npm install

COPY . .

EXPOSE 3000

# O comando real será o do docker-compose (npm run dev)
CMD ["npm", "run", "dev"]