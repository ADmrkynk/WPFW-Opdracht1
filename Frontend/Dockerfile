FROM mcr.microsoft.com/devcontainers/javascript-node:22 AS build
WORKDIR /app
COPY Frontend/package*.json ./
RUN npm ci
COPY Frontend/ ./
RUN npm run build

FROM ghcr.io/nginxinc/nginx-unprivileged:stable-alpine AS final
COPY --from=build /app/dist /usr/share/nginx/html
COPY Frontend/nginx/default.conf.template /etc/nginx/templates/default.conf.template
ENV API_ORIGIN=http://api:8080
EXPOSE 8080