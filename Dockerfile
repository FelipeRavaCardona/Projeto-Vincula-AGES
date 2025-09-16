# Simple: install, build, and serve with next start
FROM node:20-alpine

WORKDIR /app
# (Optional) helps some native deps
RUN apk add --no-cache libc6-compat

# Install deps
COPY package*.json ./
RUN npm ci

# Copy source and build
COPY . .
ENV NODE_ENV=production
RUN npm run build

# Run server
ENV HOSTNAME=0.0.0.0
ENV PORT=3000
EXPOSE 3000
CMD ["npm", "start"]
