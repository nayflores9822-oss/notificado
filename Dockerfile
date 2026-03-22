FROM ghcr.io/puppeteer/puppeteer:latest

USER root
WORKDIR /app

# Copy the frontend folder and build it
COPY frontend ./frontend
RUN cd frontend && npm install && npm run build

# Copy the backend folder
COPY backend ./backend
RUN cd backend && npm install

# Give permissions to the pptruser (provided by the base image)
RUN chown -R pptruser:pptruser /app

USER pptruser

# Expose port
EXPOSE 3001

# The backend script will use this environment variable
ENV PUPPETEER_EXECUTABLE_PATH="/usr/bin/google-chrome-stable"

CMD ["node", "backend/server.js"]
