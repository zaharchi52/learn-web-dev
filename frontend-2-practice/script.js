'use strict';

/* -------------------------------------------------------------------------- */
/* Данные                                                                     */
/* -------------------------------------------------------------------------- */

const MONTHS_NOMINATIVE = [
  'январь', 'февраль', 'март', 'апрель', 'май', 'июнь',
  'июль', 'август', 'сентябрь', 'октябрь', 'ноябрь', 'декабрь'
];

const MONTHS_GENITIVE = [
  'января', 'февраля', 'марта', 'апреля', 'мая', 'июня',
  'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'
];

const DAYS_OF_WEEK = [
  'воскресенье', 'понедельник', 'вторник', 'среда',
  'четверг', 'пятница', 'суббота'
];

const WEEKDAY_LABELS = ['ПН', 'ВТ', 'СР', 'ЧТ', 'ПТ', 'СБ', 'ВС'];

const AVAILABLE_TIMES = ['10:00', '11:30', '13:00', '14:30', '16:00', '17:30'];

/*
 * Демонстрационное расписание. В реальном проекте список свободных слотов
 * приходит с сервера. Здесь занятые интервалы задаются по дню недели.
 */
const OCCUPIED_TIMES_BY_WEEKDAY = {
  0: ['11:30', '16:00'],
  1: ['10:00', '13:00'],
  2: ['13:00'],
  3: ['11:30', '17:30'],
  4: ['10:00', '16:00'],
  5: ['13:00'],
  6: ['13:00']
};

/* -------------------------------------------------------------------------- */
/* Состояние                                                                  */
/* -------------------------------------------------------------------------- */

const today = startOfDay(new Date());
const defaultDate = getDefaultDate(today);

const state = {
  currentMonth: defaultDate.getMonth(), // Месяцы в JavaScript нумеруются с 0.
  currentYear: defaultDate.getFullYear(),
  selectedDay: defaultDate.getDate(),
  selectedTime: null,
  slots: []
};

/* -------------------------------------------------------------------------- */
/* DOM-элементы                                                               */
/* -------------------------------------------------------------------------- */

const calendarMonthTitle = document.querySelector('#calendar-month-title');
const calendarGrid = document.querySelector('#calendar-grid');
const previousMonthButton = document.querySelector('#previous-month');
const nextMonthButton = document.querySelector('#next-month');
const selectedDateLabel = document.querySelector('#selected-date-label');
const slotsDateLabel = document.querySelector('#slots-date-label');
const timeSlotsContainer = document.querySelector('#time-slots-container');
const bookingSummaryDateTime = document.querySelector('#booking-summary-datetime');
const continueButton = document.querySelector('#continue-button');
const bookingStatus = document.querySelector('#booking-status');

/* -------------------------------------------------------------------------- */
/* Чистые функции                                                             */
/* -------------------------------------------------------------------------- */

function startOfDay(date) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

function getDefaultDate(currentDate) {
  // Сохраняем дату из макета, если она ещё не прошла.
  const designDate = new Date(2026, 11, 12);
  if (compareDates(designDate, currentDate) >= 0) {
    return designDate;
  }

  // Если дата макета уже в прошлом, по умолчанию выбираем сегодняшний день.
  return new Date(currentDate.getFullYear(), currentDate.getMonth(), currentDate.getDate());
}

/**
 * Сравнивает две даты без учёта времени.
 * Результат: -1 — первая дата раньше, 0 — даты равны, 1 — позже.
 */
function compareDates(date1, date2) {
  const first = startOfDay(date1).getTime();
  const second = startOfDay(date2).getTime();

  if (first < second) return -1;
  if (first > second) return 1;
  return 0;
}

/** Проверяет, можно ли выбрать конкретный день календаря. */
function isDateSelectable(day, month, year, currentDate) {
  const candidateDate = new Date(year, month, day);
  return compareDates(candidateDate, currentDate) >= 0;
}

/**
 * Строит календарь неделями. Неделя начинается с понедельника.
 * month — индекс месяца от 0 до 11, как в объекте Date.
 */
function buildCalendarGrid(year, month) {
  const firstDayOfMonth = new Date(year, month, 1);
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const daysInPreviousMonth = new Date(year, month, 0).getDate();

  // getDay(): воскресенье — 0. Для календаря с понедельника делаем сдвиг.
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

    // Нормализуем год при переходе через декабрь и январь.
    if (cellMonth < 0) {
      cellMonth = 11;
      cellYear -= 1;
    } else if (cellMonth > 11) {
      cellMonth = 0;
      cellYear += 1;
    }

    cells.push({
      day,
      month: cellMonth,
      year: cellYear,
      isCurrentMonth
    });
  }

  const weeks = [];
  for (let index = 0; index < cells.length; index += 7) {
    weeks.push(cells.slice(index, index + 7));
  }

  return weeks;
}

function getSlotsForDate(date) {
  const occupiedTimes = OCCUPIED_TIMES_BY_WEEKDAY[date.getDay()] || [];

  return AVAILABLE_TIMES.map((time) => ({
    time,
    available: !occupiedTimes.includes(time)
  }));
}

function getSelectedDate() {
  if (!state.selectedDay) return null;
  return new Date(state.currentYear, state.currentMonth, state.selectedDay);
}

function getMonthStart(year, month) {
  return new Date(year, month, 1);
}

function getFirstSelectableDay(year, month) {
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  for (let day = 1; day <= daysInMonth; day += 1) {
    if (isDateSelectable(day, month, year, today)) {
      return day;
    }
  }
  return null;
}

function capitalize(value) {
  return value.charAt(0).toUpperCase() + value.slice(1);
}

function getDateLabel(date, includeYear = false) {
  const weekday = capitalize(DAYS_OF_WEEK[date.getDay()]);
  const dateText = `${date.getDate()} ${MONTHS_GENITIVE[date.getMonth()]}`;
  return includeYear
    ? `${weekday}, ${dateText} ${date.getFullYear()}`
    : `${weekday} · ${dateText}`;
}

function getDateKey(year, month, day) {
  const monthText = String(month + 1).padStart(2, '0');
  const dayText = String(day).padStart(2, '0');
  return `${year}-${monthText}-${dayText}`;
}

/* -------------------------------------------------------------------------- */
/* Рендер календаря                                                           */
/* -------------------------------------------------------------------------- */

function renderCalendar() {
  calendarMonthTitle.textContent = capitalize(MONTHS_NOMINATIVE[state.currentMonth])
    + ` ${state.currentYear}`;

  // Прошлые месяцы можно просматривать, но все их даты будут недоступны.
  previousMonthButton.disabled = false;

  const weekdayMarkup = WEEKDAY_LABELS.map((label) => (
    `<span class="calendar-grid__weekday" aria-hidden="true">${label}</span>`
  )).join('');

  const weeks = buildCalendarGrid(state.currentYear, state.currentMonth);
  const daysMarkup = weeks.flat().map((cell) => {
    const date = new Date(cell.year, cell.month, cell.day);
    const isToday = compareDates(date, today) === 0;
    const isSelected = cell.isCurrentMonth && cell.day === state.selectedDay;
    const isSelectable = cell.isCurrentMonth
      && isDateSelectable(cell.day, cell.month, cell.year, today);
    const classes = ['calendar-day'];

    if (!cell.isCurrentMonth) classes.push('calendar-day--outside');
    if (isToday) classes.push('calendar-day--today');
    if (isSelected) classes.push('calendar-day--selected');
    if (!isSelectable && cell.isCurrentMonth) classes.push('calendar-day--past');

    const dateLabel = `${DAYS_OF_WEEK[date.getDay()]}, ${cell.day} ${MONTHS_GENITIVE[cell.month]} ${cell.year}`;
    const ariaPressed = isSelected ? 'true' : 'false';
    const disabledAttribute = isSelectable ? '' : 'disabled';

    return `
      <button
        class="${classes.join(' ')}"
        type="button"
        data-day="${cell.day}"
        data-month="${cell.month}"
        data-year="${cell.year}"
        data-date="${getDateKey(cell.year, cell.month, cell.day)}"
        aria-label="${dateLabel}${isToday ? ', сегодня' : ''}${isSelected ? ', выбрана' : ''}"
        aria-pressed="${ariaPressed}"
        ${disabledAttribute}
      >${cell.day}</button>
    `;
  }).join('');

  calendarGrid.innerHTML = weekdayMarkup + daysMarkup;

  // После innerHTML старые кнопки удалены — обработчики нужно добавить заново.
  calendarGrid.querySelectorAll('.calendar-day:not(:disabled)').forEach((dayButton) => {
    dayButton.addEventListener('click', onDayClick);
  });
}

/* -------------------------------------------------------------------------- */
/* Рендер временных слотов                                                    */
/* -------------------------------------------------------------------------- */

function renderTimeSlots() {
  const selectedDate = getSelectedDate();

  if (!selectedDate) {
    timeSlotsContainer.innerHTML = '<p class="time-slots__empty">Сначала выберите дату.</p>';
    return;
  }

  slotsDateLabel.textContent = getDateLabel(selectedDate);

  timeSlotsContainer.innerHTML = state.slots.map((slot) => {
    const isSelected = slot.time === state.selectedTime && slot.available;
    const classes = ['time-slot'];

    if (!slot.available) classes.push('time-slot--occupied');
    if (isSelected) classes.push('time-slot--selected');

    return `
      <button
        class="${classes.join(' ')}"
        type="button"
        data-time="${slot.time}"
        aria-pressed="${isSelected ? 'true' : 'false'}"
        aria-label="${slot.time}${slot.available ? '' : ', время занято'}"
        ${slot.available ? '' : 'disabled'}
      >${slot.time}</button>
    `;
  }).join('');

  // Слоты также перерисовываются при выборе дня, поэтому обработчики обновляем.
  timeSlotsContainer.querySelectorAll('.time-slot:not(:disabled)').forEach((slotButton) => {
    slotButton.addEventListener('click', onTimeSlotClick);
  });
}

/* -------------------------------------------------------------------------- */
/* Нижняя панель                                                             */
/* -------------------------------------------------------------------------- */

function updateBottomBar() {
  const selectedDate = getSelectedDate();

  if (!selectedDate) {
    selectedDateLabel.textContent = 'Дата не выбрана';
    slotsDateLabel.textContent = 'Выберите доступную дату';
    bookingSummaryDateTime.textContent = 'Выберите доступную дату';
    continueButton.disabled = true;
    return;
  }

  const dateLabel = getDateLabel(selectedDate, true);

  if (state.selectedTime) {
    bookingSummaryDateTime.textContent = `${dateLabel} · ${state.selectedTime}`;
    continueButton.disabled = false;
  } else {
    bookingSummaryDateTime.textContent = `${dateLabel} · выберите время`;
    continueButton.disabled = true;
  }

  selectedDateLabel.textContent = `Выбрана ${DAYS_OF_WEEK[selectedDate.getDay()]}, `
    + `${selectedDate.getDate()} ${MONTHS_GENITIVE[selectedDate.getMonth()]}`;
}

/* -------------------------------------------------------------------------- */
/* Обработчики                                                                */
/* -------------------------------------------------------------------------- */

function onDayClick(event) {
  const button = event.currentTarget;
  const day = Number(button.dataset.day);
  const month = Number(button.dataset.month);
  const year = Number(button.dataset.year);

  if (!isDateSelectable(day, month, year, today)) return;

  state.currentMonth = month;
  state.currentYear = year;
  state.selectedDay = day;

  // При смене дня обязательно сбрасываем старое время.
  state.selectedTime = null;
  state.slots = getSlotsForDate(new Date(year, month, day));

  bookingStatus.textContent = 'Выберите свободное время для этой даты.';
  renderCalendar();
  renderTimeSlots();
  updateBottomBar();
}

function onTimeSlotClick(event) {
  const button = event.currentTarget;
  const selectedTime = button.dataset.time;
  const selectedSlot = state.slots.find((slot) => slot.time === selectedTime);

  if (!selectedSlot || !selectedSlot.available) return;

  state.selectedTime = selectedTime;
  renderTimeSlots();
  updateBottomBar();
  bookingStatus.textContent = 'Время выбрано. Проверьте детали перед следующим шагом.';
}

function changeMonth(offset) {
  const targetDate = new Date(state.currentYear, state.currentMonth + offset, 1);

  // Месяцы можно листать в обе стороны; прошедшие даты останутся disabled.
  state.currentMonth = targetDate.getMonth();
  state.currentYear = targetDate.getFullYear();
  state.selectedDay = getFirstSelectableDay(state.currentYear, state.currentMonth);
  state.selectedTime = null;

  state.slots = state.selectedDay
    ? getSlotsForDate(new Date(state.currentYear, state.currentMonth, state.selectedDay))
    : [];

  bookingStatus.textContent = state.selectedDay
    ? 'Выберите свободное время для новой даты.'
    : 'В этом месяце пока нет доступных дат.';

  renderCalendar();
  renderTimeSlots();
  updateBottomBar();
}

function setupMonthNavigation() {
  previousMonthButton.addEventListener('click', () => changeMonth(-1));
  nextMonthButton.addEventListener('click', () => changeMonth(1));
}

function setupContinueButton() {
  continueButton.addEventListener('click', () => {
    if (!state.selectedTime) {
      bookingStatus.textContent = 'Сначала выберите свободное время.';
      return;
    }

    bookingStatus.textContent = 'Дата и время выбраны. Следующий шаг — контактные данные.';
  });
}

/* -------------------------------------------------------------------------- */
/* Инициализация                                                              */
/* -------------------------------------------------------------------------- */

function init() {
  const selectedDate = getSelectedDate();
  state.slots = getSlotsForDate(selectedDate);

  // В макете заранее выбрано 14:30. Если слот недоступен, выбираем первый свободный.
  const preferredSlot = state.slots.find((slot) => slot.time === '14:30' && slot.available);
  const firstAvailableSlot = state.slots.find((slot) => slot.available);
  state.selectedTime = preferredSlot?.time || firstAvailableSlot?.time || null;

  setupMonthNavigation();
  setupContinueButton();
  renderCalendar();
  renderTimeSlots();
  updateBottomBar();
}

document.addEventListener('DOMContentLoaded', init);
