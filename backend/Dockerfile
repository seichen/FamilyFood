# Use the official Node.js 24 image
FROM node:24-alpine

# Set the working directory in the container
WORKDIR /app

# Copy package.json and package-lock.json (if exists)
# This allows Docker to cache the npm install step if these files don't change
COPY package*.json ./

# Install dependencies
RUN npm install

# Copy the rest of the application code
COPY . .

# Expose the port your Express app runs on
EXPOSE 8000

# Command to run your application using nodemon for development
CMD ["npm", "start"]