# Use the official Node.js 24 image for development
FROM node:24-alpine

WORKDIR /app

# Only copy package.json and package-lock.json to set up the environment
# node_modules will be mounted from the host for development
COPY package*.json ./

# Expose the port the React development server will run on
EXPOSE 3000

# Command to start the React development server
# This assumes node_modules are available (mounted from host)
CMD ["npm", "start"]