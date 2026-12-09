FROM nginx:stable-alpine
COPY preview-home-nginx.conf /etc/nginx/conf.d/default.conf
COPY snippets/guest-home-preview.liquid /tmp/home.html
COPY assets/guest-home-preview.css /usr/share/nginx/html/home.css
RUN { echo '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><title>Stella &amp; Sage Co. | Team stores</title><link rel="stylesheet" href="/home.css"><style>body{margin:0;background:#faf8f3}</style></head><body>'; cat /tmp/home.html; echo '</body></html>'; } > /usr/share/nginx/html/index.html
COPY preview-storefront-studio.html /usr/share/nginx/html/storefront-studio.html
COPY preview-storefront-v2.html /usr/share/nginx/html/storefront-v2.html
COPY preview-full-store-themes.html /usr/share/nginx/html/design-review.html
EXPOSE 80
