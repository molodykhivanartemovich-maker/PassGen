# Образ для локального запуска PassGen в контейнере
FROM nginx:alpine
COPY index.html style.css /usr/share/nginx/html/
COPY src /usr/share/nginx/html/src
EXPOSE 80
