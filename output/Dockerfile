# 1. Build
FROM node:22.18.0-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
RUN npm run build:production
CMD [ "node" ]

# 2. Serve
FROM nginx:stable-alpine
# /usr/share/nginx/html - Set root for nginx
COPY --from=builder /app/dist /usr/share/nginx/html
COPY --from=builder /app/nginx/nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 3335
CMD ["nginx", "-g", "daemon off;"]
