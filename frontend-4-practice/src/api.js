const inFlightRequests = new Map();
const simulatedFailures = new Set();

async function requestJson(url, simulatedFailureKey = null) {
  if (inFlightRequests.has(url)) {
    return inFlightRequests.get(url);
  }

  const request = (async () => {
    let response;

    try {
      response = await fetch(url);
    } catch {
      throw new Error('Не удалось связаться с сервером. Проверьте подключение.');
    }

    let data;
    try {
      data = await response.json();
    } catch {
      throw new Error('Сервер вернул некорректный ответ.');
    }

    if (!response.ok) {
      if (simulatedFailureKey) simulatedFailures.add(simulatedFailureKey);
      throw new Error(data?.message || `Ошибка сервера: ${response.status}`);
    }

    return data;
  })();

  inFlightRequests.set(url, request);

  try {
    return await request;
  } finally {
    if (inFlightRequests.get(url) === request) {
      inFlightRequests.delete(url);
    }
  }
}

// Параметр apiError позволяет один раз проверить экран ошибки и повторный запрос.
function shouldSimulateError(endpoint) {
  const requestedError = new URLSearchParams(window.location.search).get('apiError');
  const shouldFail = requestedError === endpoint || requestedError === 'all';

  return shouldFail && !simulatedFailures.has(endpoint);
}

export function fetchToday() {
  const params = new URLSearchParams();
  const simulateError = shouldSimulateError('today');
  if (simulateError) params.set('fail', '1');
  const query = params.toString();

  return requestJson(`/api/booking/today${query ? `?${query}` : ''}`, simulateError ? 'today' : null);
}

export function fetchSlots(date) {
  const params = new URLSearchParams({
    day: String(date.day),
    month: String(date.month),
    year: String(date.year),
  });

  const simulateError = shouldSimulateError('slots');
  if (simulateError) params.set('fail', '1');

  return requestJson(`/api/slots?${params.toString()}`, simulateError ? 'slots' : null);
}
