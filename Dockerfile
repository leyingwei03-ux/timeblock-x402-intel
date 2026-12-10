FROM node:22-alpine
WORKDIR /app
COPY package.json ./
RUN npm install --omit=dev
COPY mcp ./mcp
CMD ["node", "mcp/server.mjs"]
