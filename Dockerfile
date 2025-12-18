### 3 layer build

# 1. FRONTEND BUILD STAGE
FROM node:22-alpine3.21 AS frontend-build
WORKDIR /app/frontend

# npm install only runs if dependencies change
COPY Frontend/event-craft/package*.json ./
RUN npm install

COPY Frontend/event-craft .
RUN npm run build



# 2. BACKEND BUILD STAGE
FROM node:22-alpine3.21 AS backend-build
WORKDIR /app/backend
COPY Backend/package*.json ./
RUN npm ci

COPY Backend .
# Set placeholder DATABASE_URL for prisma generate during build
ENV DATABASE_URL="mysql://placeholder:placeholder@localhost:3306/placeholder"
RUN npm run build
# Remove dev deps for later stage
# RUN npm prune --production




# 3. FINAL STAGE — NGINX SERVER
FROM nginx:1.29.2-alpine
WORKDIR /app

# Copy built frontend files into NGINX HTML directory
COPY --from=frontend-build /app/frontend/build /usr/share/nginx/html

# Copy backend build + dependencies into /app/backend
COPY --from=backend-build /app/backend /app/backend

# Copy your NGINX configuration file
COPY nginx/nginx.conf /etc/nginx/conf.d/default.conf

# Expose ports
EXPOSE 80

# Start both NGINX and Node backend
# Install node v22 and supervisor
RUN apk add --no-cache \
    supervisor \
    curl \
    nodejs \
    npm

# Create tmp dir for socket
RUN mkdir -p /tmp && chmod 777 /tmp

COPY nginx/supervisord.conf /etc/supervisord.conf

CMD ["/usr/bin/supervisord", "-c", "/etc/supervisord.conf"]
