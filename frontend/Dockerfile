# Stage 1: Build the React application
FROM node:24-alpine AS builder

WORKDIR /app

COPY package*.json ./
RUN npm install

# Copy all application files first, including public/main/base.html
COPY . .

# Now, create the public directory and copy base.html to index.html
# This step must happen AFTER the COPY . . command
RUN mkdir -p public && cp public/main/base.html public/index.html

RUN npm run build

# Stage 2: Serve the React application
FROM node:24-alpine

WORKDIR /app

# Install 'serve' globally to serve static files
RUN npm install -g serve

# Copy the built React app from the builder stage
COPY --from=builder /app/build .

# Expose the port the frontend will run on
EXPOSE 3000

# Command to serve the React app
CMD ["serve", "-s", ".", "-l", "3000"]