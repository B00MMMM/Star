FROM node:24-alpine AS build

WORKDIR /app
COPY package*.json ./
RUN npm ci

ARG REACT_APP_API_PORT
ENV REACT_APP_API_PORT=${REACT_APP_API_PORT}

COPY . .
RUN npm run build

FROM nginx:stable-alpine

COPY --from=build /app/build /usr/share/nginx/html

EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
