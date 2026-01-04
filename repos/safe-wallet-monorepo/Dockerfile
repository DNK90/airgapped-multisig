FROM node:18-alpine AS base
RUN apk add --no-cache libc6-compat git python3 py3-pip make g++ libusb-dev eudev-dev linux-headers

# Set working directory
WORKDIR /app

# Copy package files first for better caching
COPY package.json yarn.lock .yarnrc.yml ./
COPY .yarn ./.yarn
COPY packages ./packages
COPY apps ./apps
COPY config ./config
COPY expo-plugins ./expo-plugins

# Enable corepack and configure yarn
RUN corepack enable
RUN yarn config set httpTimeout 300000

# Build stage with memory optimization
FROM base AS builder
WORKDIR /app

# Set Node.js memory options for build
ARG NODE_OPTIONS=--max_old_space_size=4096
ENV NODE_OPTIONS=${NODE_OPTIONS}

# Install dependencies (postinstall script runs automatically via husky)
RUN yarn install --immutable


# Set working directory to the web app
WORKDIR /app/apps/web

# Set environment variables for build
ENV NODE_ENV production
ENV NEXT_TELEMETRY_DISABLED 1
ENV ESLINT_NO_DEV_ERRORS true
ENV NEXT_IGNORE_ESLINT_ERRORS true

# Build the application
RUN yarn build

# Production stage
FROM node:18-alpine AS runner
RUN apk add --no-cache libc6-compat

WORKDIR /app

# Copy necessary files from builder
COPY --from=builder /app/apps/web/out ./apps/web/out
COPY --from=builder /app/apps/web/public ./apps/web/public
COPY --from=builder /app/apps/web/package.json ./apps/web/package.json

# Set working directory to the web app
WORKDIR /app/apps/web

# Set environment variables
ENV NODE_ENV production
ENV NEXT_TELEMETRY_DISABLED 1
ENV PORT 8080

# Expose the port
EXPOSE 8080

# Command to serve the static build
CMD ["npx", "-y", "serve", "out", "-p", "8080"]
