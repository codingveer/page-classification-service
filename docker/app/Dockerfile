# Use Node 20 Alpine as base image
FROM node:20-alpine

# Set the working directory inside the container
WORKDIR /home/node/app

# Copy package.json and package-lock.json to the working directory
COPY package*.json ./

RUN npm install

COPY . .

# RUN npm run build
RUN npm run build

EXPOSE 8005

CMD ["node", "./dist/server.js" ]