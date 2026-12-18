FROM node:24-alpine
WORKDIR /app
COPY server.mjs ./
COPY *.html *.png *.webp *.wasm firmware.js waitlist.js admin.js pip.js ./public/
CMD ["node","server.mjs"]
