# ==========================================
# Stage 1: Build Phase
# ==========================================
FROM node:20-alpine AS builder

WORKDIR /usr/src/app

# Copy dependencies manifest
COPY package*.json ./

# Install all dependencies (including devDependencies for compiling)
RUN npm ci

# Copy the rest of the application files
COPY . .

# Compile frontend static files and bundle the Express server with esbuild
RUN npm run build

# ==========================================
# Stage 2: Production Runtime Phase
# ==========================================
FROM node:20-alpine

WORKDIR /usr/src/app

# Set production environment variable
ENV NODE_ENV=production
ENV PORT=3000

# Copy manifests and only install production dependencies
COPY package*.json ./
RUN npm ci --only=production

# Copy compiled backend server and frontend assets from the builder stage
COPY --from=builder /usr/src/app/dist ./dist

# Expose port 3000
EXPOSE 3000

# Start the compiled CommonJS full-stack server
CMD ["node", "dist/server.cjs"]
