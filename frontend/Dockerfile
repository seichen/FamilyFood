# Use the official Node.js 24 image for development
FROM node:24-alpine

WORKDIR /app

# Copy package.json and package-lock.json
COPY package*.json ./

# Install dependencies (this will be overridden by volume mount if host has node_modules)
RUN npm install

# Expose the port the React development server will run on
EXPOSE 3000

# Command to start the React development server
CMD ["npm", "start"]