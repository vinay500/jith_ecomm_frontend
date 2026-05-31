FROM node:20-alpine

WORKDIR /app

# Copy package files
COPY package*.json ./

# Install dependencies
RUN npm ci --only=production=false

# Copy rest of the application
COPY . .

# Expose backend port
EXPOSE 5001

# Start server with node directly (not nodemon in production)
CMD ["node", "server.js"]
