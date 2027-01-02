FROM node:24-slim
WORKDIR /app
COPY --chown=node:node package.json tsconfig.json index.html platform_showcase.html manifest.json sw.js ./
COPY --chown=node:node assets ./assets
COPY --chown=node:node src ./src
COPY --chown=node:node apps/api ./apps/api
COPY --chown=node:node packages ./packages
RUN mkdir -p /app/public/downloads && chown -R node:node /app/public
ENV NODE_ENV=staging
ENV HOST=0.0.0.0
ENV PORT=8080
ENV ENFORCE_STRICT_SESSION_AUTH=true
ENV REAL_PAYMENTS_ENABLED=false
ENV PAYMENT_MODE=sandbox
ENV BROADCAST_ENABLED=false
ENV MAX_STREAM_RESOLUTION=1920x1080
USER node
EXPOSE 8080
HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 CMD node -e "fetch('http://127.0.0.1:'+(process.env.PORT||8080)+'/health').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"
CMD ["node", "--experimental-strip-types", "apps/api/src/main.ts"]
