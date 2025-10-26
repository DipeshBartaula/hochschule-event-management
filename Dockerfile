### 3 layer build

# 1. FRONTEND BUILD STAGE
FROM node:22-alpine3.21 AS frontend-build
WORKDIR /app/frontend

# npm install only runs if dependencies change
COPY Frontend/portfolio/package*.json ./
RUN npm install

COPY Frontend/portfolio .
RUN npm run build



# 2. BACKEND BUILD STAGE
# FROM node:22-alpine3.21 AS backend-build
# WORKDIR /app/backend
# COPY backend/package*.json ./
# RUN npm install --only=production
# COPY backend/ .




# 3. FINAL STAGE — NGINX SERVER
FROM nginx:1.29.2-alpine
WORKDIR /app

# Copy built frontend files into NGINX HTML directory
COPY --from=frontend-build /app/frontend/build /usr/share/nginx/html

# Copy backend build + dependencies into /app/backend
# COPY --from=backend-build /app/backend /app/backend

# Copy your NGINX configuration file
COPY nginx/nginx.conf /etc/nginx/conf.d/default.conf

# Expose ports
EXPOSE 80

# Start both NGINX and Node backend
# Use supervisord to manage multiple processes
RUN apk add --no-cache supervisor
COPY nginx/supervisord.conf /etc/supervisord.conf

CMD ["supervisord", "-c", "/etc/supervisord.conf"]
