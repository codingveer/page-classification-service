# Use Node 20 Alpine as base image
FROM node:20-alpine

# Set the working directory inside the container
WORKDIR /home/node/app

# Install wget
RUN apk add --no-cache wget

# Copy package.json and package-lock.json to the working directory
COPY package*.json ./

# Install dependencies
RUN npm install

# Download the Amazon RDS global-bundle.pem
RUN wget https://truststore.pki.rds.amazonaws.com/global/global-bundle.pem -O /global-bundle.pem

# Copy the rest of the application code
COPY . .

# Build the app
RUN npm run build

# Expose port
EXPOSE 8005

# Start the app
CMD ["node", "./dist/server.js" ]
