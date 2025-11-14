# Stage 1: Build stage
FROM node:20-alpine AS build

# USER node

# The SENTRY_AUTH_TOKEN is used to upload the source maps to Sentry
ARG SENTRY_AUTH_TOKEN
ENV SENTRY_AUTH_TOKEN ${SENTRY_AUTH_TOKEN}

# Set working directory
WORKDIR /usr/src/app

# Copy package.json and package-lock.json
COPY --chown=node:node package*.json /usr/src/app/

RUN npm config rm proxy
RUN npm config rm https-proxy

# Install dependencies
RUN npm ci
RUN cd node_modules/puppeteer && node install.mjs

# Copy all files
COPY --chown=node:node . .

# Build the application
RUN npm run build

# Stage 2: Production stage
FROM node:20-bookworm-slim

# Set NODE_ENV to production
ENV NODE_ENV=production


RUN apt-get update && apt-get upgrade -y

# THIS IA A BUNCH OF PACKAGES INSTALLED TO ENABLE CHROME WORK FOR PUPPETEER.
# THIS ADDS AN EXTRA 500MB TO THE IMAGE SIZE
# HOPEFULLY A BETTER SOLUTION COMES UP IN THE FUTURE
RUN apt-get install -y libgbm-dev gconf-service libasound2 libatk1.0-0 libatk-bridge2.0-0 libc6 libcairo2 libcups2 libdbus-1-3 libexpat1 libfontconfig1 libgcc1 libgconf-2-4 libgdk-pixbuf2.0-0 libglib2.0-0 libgtk-3-0 libnspr4 libpango-1.0-0 libpangocairo-1.0-0 libstdc++6 libx11-6 libx11-xcb1 libxcb1 libxcomposite1 libxcursor1 libxdamage1 libxext6 libxfixes3 libxi6 libxrandr2 libxrender1 libxss1 libxtst6 ca-certificates fonts-liberation libappindicator1 libnss3 lsb-release xdg-utils wget
RUN apt-get install -y curl

USER node

# Set working directory
WORKDIR /usr/src/app

# Copy only the necessary files from the build stage
COPY --chown=node:node --from=build /usr/src/app/node_modules /usr/src/app/node_modules
COPY --chown=node:node --from=build /usr/src/app/little-app-logo.png /usr/src/app/invoice-icon.png /usr/src/app/
COPY --chown=node:node --from=build /usr/src/app/schoolable-icon.png /usr/src/app/schoolable-icon.png /usr/src/app/
COPY --chown=node:node --from=build /usr/src/app/dist /usr/src/app/dist
COPY --chown=node:node --from=build /root/.cache/puppeteer/chrome-headless-shell/linux**/* /usr/src/app/chrome-headless/
