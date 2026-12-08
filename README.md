# LAB6_Web — Сервіс скорочення посилань на Express.js 5

Веб-сервіс скорочення посилань (URL Shortener), розроблений за підходом **design-first** на основі специфікації OpenAPI 3 (`openapi.yaml`), фреймворку **Express.js 5** та бази даних **PostgreSQL** у контейнерах **Docker**.

## Запуск проєкту з нуля

1. Клонуйте репозиторій та перейдіть у каталог проєкту:

       git clone https://github.com/pirigdima59-lab/LAB6_Web.git
       cd LAB6_Web

2. Створіть файл `.env` на основі шаблону `.env.sample`:

       cp .env.sample .env

3. Запустіть сервер і базу даних однією командою:

       docker compose up --build -d

4. Доступні адреси після запуску:
   - Swagger UI: http://localhost:8080/docs
   - Health check: http://localhost:8080/health
   - REST API: http://localhost:8080/api/links
   - Перехід за коротким посиланням: http://localhost:8080/{code}

## Перевірка специфікації OpenAPI

    npx @redocly/cli lint openapi.yaml

## Зупинка контейнерів

- Зупинка зі збереженням даних у томі `pgdata`:

      docker compose down

- Повне очищення контейнерів і тому БД:

      docker compose down --volumes
