export const MONTHS_NOMINATIVE = [
  'январь', 'февраль', 'март', 'апрель', 'май', 'июнь',
  'июль', 'август', 'сентябрь', 'октябрь', 'ноябрь', 'декабрь',
];

export const MONTHS_GENITIVE = [
  'января', 'февраля', 'марта', 'апреля', 'мая', 'июня',
  'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря',
];

export const DAYS_OF_WEEK = [
  'воскресенье', 'понедельник', 'вторник', 'среда',
  'четверг', 'пятница', 'суббота',
];

export const WEEKDAY_LABELS = ['ПН', 'ВТ', 'СР', 'ЧТ', 'ПТ', 'СБ', 'ВС'];

export const AVAILABLE_TIMES = [
  '10:00', '11:30', '13:00', '14:30', '16:00', '17:30',
];

// Демонстрационное расписание. В реальном сервисе слоты приходят с сервера.
export const OCCUPIED_TIMES_BY_WEEKDAY = {
  0: ['11:30', '16:00'],
  1: ['10:00', '13:00'],
  2: ['13:00'],
  3: ['11:30', '17:30'],
  4: ['10:00', '16:00'],
  5: ['13:00'],
  6: ['13:00'],
};

export function startOfDay(date) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

export function getDefaultDate(currentDate) {
  // Дата из макета сохраняется, пока она не оказалась в прошлом.
  const designDate = new Date(2026, 11, 12);
  if (compareDates(designDate, currentDate) >= 0) {
    return designDate;
  }

  return startOfDay(currentDate);
}

/**
 * Сравнивает даты без учета времени.
 * Возвращает -1, если первая дата раньше, 0 — если даты равны, 1 — если позже.
 */
export function compareDates(date1, date2) {
  const first = startOfDay(date1).getTime();
  const second = startOfDay(date2).getTime();

  if (first < second) return -1;
  if (first > second) return 1;
  return 0;
}

export function isDateSelectable(day, month, year, currentDate) {
  const candidateDate = new Date(year, month, day);
  return compareDates(candidateDate, currentDate) >= 0;
}

/**
 * Строит календарь массивом недель. Неделя начинается с понедельника.
 * month — индекс месяца от 0 до 11, как в объекте Date.
 */
export function buildCalendarGrid(year, month) {
  const firstDayOfMonth = new Date(year, month, 1);
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const daysInPreviousMonth = new Date(year, month, 0).getDate();
  const firstWeekday = (firstDayOfMonth.getDay() + 6) % 7;
  const totalCells = Math.ceil((firstWeekday + daysInMonth) / 7) * 7;
  const cells = [];

  for (let cellIndex = 0; cellIndex < totalCells; cellIndex += 1) {
    let day;
    let cellMonth = month;
    let cellYear = year;
    let isCurrentMonth = true;

    if (cellIndex < firstWeekday) {
      day = daysInPreviousMonth - firstWeekday + cellIndex + 1;
      cellMonth -= 1;
      isCurrentMonth = false;
    } else if (cellIndex >= firstWeekday + daysInMonth) {
      day = cellIndex - firstWeekday - daysInMonth + 1;
      cellMonth += 1;
      isCurrentMonth = false;
    } else {
      day = cellIndex - firstWeekday + 1;
    }

    if (cellMonth < 0) {
      cellMonth = 11;
      cellYear -= 1;
    } else if (cellMonth > 11) {
      cellMonth = 0;
      cellYear += 1;
    }

    cells.push({ day, month: cellMonth, year: cellYear, isCurrentMonth });
  }

  const weeks = [];
  for (let index = 0; index < cells.length; index += 7) {
    weeks.push(cells.slice(index, index + 7));
  }

  return weeks;
}

export function getSlotsForDate(date) {
  const occupiedTimes = OCCUPIED_TIMES_BY_WEEKDAY[date.getDay()] ?? [];

  return AVAILABLE_TIMES.map((time) => ({
    time,
    available: !occupiedTimes.includes(time),
  }));
}

export function getFirstSelectableDay(year, month, today) {
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  for (let day = 1; day <= daysInMonth; day += 1) {
    if (isDateSelectable(day, month, year, today)) {
      return day;
    }
  }

  return null;
}

export function capitalize(value) {
  return value.charAt(0).toUpperCase() + value.slice(1);
}

export function getDateLabel(date, includeYear = false) {
  const weekday = capitalize(DAYS_OF_WEEK[date.getDay()]);
  const dateText = `${date.getDate()} ${MONTHS_GENITIVE[date.getMonth()]}`;

  return includeYear
    ? `${weekday}, ${dateText} ${date.getFullYear()}`
    : `${weekday} · ${dateText}`;
}

export function getMonthLabel(year, month) {
  return `${capitalize(MONTHS_NOMINATIVE[month])} ${year}`;
}
