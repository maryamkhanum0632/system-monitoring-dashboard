# ==============================
# Stage 1: Build React frontend
# ==============================

FROM node:22-alpine AS frontend

WORKDIR /app

COPY package*.json ./

RUN npm ci

COPY . .

RUN npm run build


# ==============================
# Stage 2: Production server
# ==============================

FROM node:22-alpine

WORKDIR /app

# Copy backend package files
COPY server/package*.json ./server/

# Install production dependencies
RUN cd server && npm ci --omit=dev

# Copy backend
COPY server ./server

# Copy React production build
COPY --from=frontend /app/dist ./dist

# Application port
EXPOSE 5000

# Start Express server
CMD ["node", "server/server.js"]
