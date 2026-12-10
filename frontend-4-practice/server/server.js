import { getSlotsForDate, TODAY } from './database.js';

// Задержка имитирует ответ настоящего сервера и позволяет увидеть состояние загрузки.
const DELAY_MS = 850;

function wait(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function sendJson(response, statusCode, data) {
  response.statusCode = statusCode;
  response.setHeader('Content-Type', 'application/json; charset=utf-8');
  response.setHeader('Cache-Control', 'no-store');
  response.end(JSON.stringify(data));
}

function isValidDate({ day, month, year }) {
  if (![day, month, year].every(Number.isInteger)) return false;
  if (month < 0 || month > 11 || day < 1 || day > 31) return false;

  const date = new Date(year, month, day);
  return date.getFullYear() === year
    && date.getMonth() === month
    && date.getDate() === day;
}

export function mockApiServer() {
  return {
    name: 'cher-ta-mock-api',
    configureServer(server) {
      server.middlewares.use(async (request, response, next) => {
        const requestUrl = new URL(request.url ?? '/', 'http://127.0.0.1');

        if (!requestUrl.pathname.startsWith('/api/')) {
          next();
          return;
        }

        if (request.method !== 'GET') {
          sendJson(response, 405, { message: 'Метод не поддерживается.' });
          return;
        }

        await wait(DELAY_MS);

        // Ошибку можно включить через ?fail=1 — удобно проверять UI-состояние error.
        if (requestUrl.searchParams.get('fail') === '1') {
          sendJson(response, 500, { message: 'Не удалось получить данные. Попробуйте ещё раз.' });
          return;
        }

        if (requestUrl.pathname === '/api/booking/today') {
          sendJson(response, 200, TODAY);
          return;
        }

        if (requestUrl.pathname === '/api/slots') {
          const date = {
            day: Number(requestUrl.searchParams.get('day')),
            month: Number(requestUrl.searchParams.get('month')),
            year: Number(requestUrl.searchParams.get('year')),
          };

          if (!isValidDate(date)) {
            sendJson(response, 400, { message: 'Передана некорректная дата.' });
            return;
          }

          sendJson(response, 200, {
            date,
            slots: getSlotsForDate(date),
          });
          return;
        }

        sendJson(response, 404, { message: 'Эндпоинт не найден.' });
      });
    },
  };
}
