# Development Dockerfile
FROM node:18-alpine

WORKDIR /app

# Copy package files
COPY package.json bun.lockb ./

# Install dependencies
RUN npm install

# Copy the rest of the application
COPY . .

# Expose port
EXPOSE 8080

# Run development server
CMD ["npm", "run", "dev"]
