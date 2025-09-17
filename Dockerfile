# Use Node.js 22 Alpine for smaller image size
FROM node:22-alpine

# Build-time arguments
ARG NODE_ENV
ARG PORT

# Runtime environment variables
ENV NODE_ENV=${NODE_ENV}
ENV PORT=${PORT}

# Set working directory
WORKDIR /app

# Copy only dependency files first (better caching)
COPY package*.json ./

# Install dependencies
RUN npm ci --only=production=false

# Copy the rest of the source code
COPY . .

# Build the TypeScript application
RUN npm run build

# Expose the app port
EXPOSE ${PORT}

# Start the application
CMD ["node", "dist/server.js"]