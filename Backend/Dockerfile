FROM node:20-alpine

# Set working directory
WORKDIR /app

# Copy package.json and package-lock.json
COPY package*.json ./
ENV PUPPETEER_SKIP_DOWNLOAD=true
# Install dependencies
RUN npm install --production

# Copy application code
COPY . .

# Expose port (will be overridden by docker-compose, but good practice to document)
EXPOSE 4011 4012

# Start the application using standard node command
CMD ["npm", "start"]
