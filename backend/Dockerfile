FROM node:22-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --omit=dev
COPY server.js openapi.yaml ./
ENV DATA_DIR=/app/data
EXPOSE 3000
CMD ["npm", "start"]