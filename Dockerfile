FROM node:24-slim
WORKDIR /app
COPY package.json tsconfig.json index.html platform_showcase.html ./
COPY src ./src
COPY apps/api ./apps/api
COPY packages ./packages
ENV NODE_ENV=production
ENV HOST=0.0.0.0
ENV PORT=8080
ENV REAL_PAYMENTS_ENABLED=false
ENV BROADCAST_ENABLED=false
ENV MAX_STREAM_RESOLUTION=1920x1080
EXPOSE 8080
CMD ["node", "--experimental-strip-types", "apps/api/src/main.ts"]
