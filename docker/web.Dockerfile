FROM node:24 AS build
WORKDIR /app
COPY frontend/package*.json ./
RUN npm ci
COPY frontend ./
# the public CAPTCHA key is baked into the page at build time
ARG VITE_TURNSTILE_SITE_KEY
RUN npm run build

FROM httpd:2.4
COPY docker/apache/httpd.conf /usr/local/apache2/conf/httpd.conf
COPY --from=build /app/dist /usr/local/apache2/htdocs/
COPY docker/apache/.htaccess /usr/local/apache2/htdocs/.htaccess
# Apache's error pages are the application itself, told which status to show, so they look like every other page
RUN cd /usr/local/apache2/htdocs && mkdir errors && for code in 401 403 404 413 500 502 503 504; do \
      sed "s|<head>|<head><meta name=\"http-error\" content=\"$code\">|" index.html > errors/$code.html; \
    done
# Defaults for docker compose; a host such as Render sets its own PORT and BACKEND_HOST
ENV PORT=80 BACKEND_HOST=backend:8080
