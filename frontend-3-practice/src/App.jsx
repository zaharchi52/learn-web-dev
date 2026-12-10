import { useMemo, useState } from 'react';
import Header from './components/Header.jsx';
import BookingProgress from './components/BookingProgress.jsx';
import CalendarHeader from './components/booking/CalendarHeader.jsx';
import CalendarGrid from './components/booking/CalendarGrid.jsx';
import TimeSlots from './components/booking/TimeSlots.jsx';
import BookingBottomBar from './components/booking/BookingBottomBar.jsx';
import Footer from './components/Footer.jsx';
import {
  buildCalendarGrid,
  getDateLabel,
  getDefaultDate,
  getFirstSelectableDay,
  getMonthLabel,
  getSlotsForDate,
  startOfDay,
  isDateSelectable,
} from './data/date.js';

export default function App() {
  // Текущая дата фиксируется при первом рендере, чтобы сравнения были стабильными.
  const [today] = useState(() => startOfDay(new Date()));
  const [defaultDate] = useState(() => getDefaultDate(today));

  // Основное состояние страницы календаря.
  const [currentMonth, setCurrentMonth] = useState(defaultDate.getMonth());
  const [currentYear, setCurrentYear] = useState(defaultDate.getFullYear());
  const [selectedDay, setSelectedDay] = useState(defaultDate.getDate());
  const [slots, setSlots] = useState(() => getSlotsForDate(defaultDate));
  const [selectedTime, setSelectedTime] = useState(() => {
    const initialSlots = getSlotsForDate(defaultDate);
    const preferredSlot = initialSlots.find(
      (slot) => slot.time === '14:30' && slot.available,
    );
    const firstAvailableSlot = initialSlots.find((slot) => slot.available);

    return preferredSlot?.time ?? firstAvailableSlot?.time ?? null;
  });
  const [bookingStatus, setBookingStatus] = useState(
    'Вы сможете проверить данные записи на следующем шаге.',
  );

  const weeks = useMemo(
    () => buildCalendarGrid(currentYear, currentMonth),
    [currentYear, currentMonth],
  );

  const selectedDate = useMemo(() => (
    selectedDay === null
      ? null
      : new Date(currentYear, currentMonth, selectedDay)
  ), [currentYear, currentMonth, selectedDay]);

  const monthTitle = getMonthLabel(currentYear, currentMonth);
  const selectedDateLabel = selectedDate
    ? `Выбрана ${getDateLabel(selectedDate).replace(' · ', ', ')}`
    : 'Дата не выбрана';
  const slotsDateLabel = selectedDate
    ? getDateLabel(selectedDate)
    : 'Выберите доступную дату';

  function handleDayClick(cell) {
    if (!cell.isCurrentMonth) return;

    const date = new Date(cell.year, cell.month, cell.day);
    if (!isDateSelectable(cell.day, cell.month, cell.year, today)) return;

    setCurrentMonth(cell.month);
    setCurrentYear(cell.year);
    setSelectedDay(cell.day);

    // При смене даты предыдущее время больше не считается выбранным.
    setSelectedTime(null);
    setSlots(getSlotsForDate(date));
    setBookingStatus('Выберите свободное время для этой даты.');
  }

  function handleTimeClick(time) {
    const selectedSlot = slots.find((slot) => slot.time === time);
    if (!selectedSlot || !selectedSlot.available || !selectedDate) return;

    setSelectedTime(time);
    setBookingStatus('Время выбрано. Проверьте детали перед следующим шагом.');
  }

  function handleMonthChange(offset) {
    const targetDate = new Date(currentYear, currentMonth + offset, 1);
    const targetMonth = targetDate.getMonth();
    const targetYear = targetDate.getFullYear();
    const firstSelectableDay = getFirstSelectableDay(targetYear, targetMonth, today);

    setCurrentMonth(targetMonth);
    setCurrentYear(targetYear);
    setSelectedDay(firstSelectableDay);
    setSelectedTime(null);

    if (firstSelectableDay !== null) {
      setSlots(getSlotsForDate(
        new Date(targetYear, targetMonth, firstSelectableDay),
      ));
      setBookingStatus('Выберите свободное время для новой даты.');
    } else {
      setSlots([]);
      setBookingStatus('В этом месяце пока нет доступных дат.');
    }
  }

  function handleContinue() {
    if (!selectedDate || !selectedTime) {
      setBookingStatus('Сначала выберите дату и свободное время.');
      return;
    }

    setBookingStatus('Дата и время выбраны. Следующий шаг — контактные данные.');
  }

  return (
    <div className="app-shell">
      <Header />

      <main className="booking-page" id="top">
        <BookingProgress />

        <section className="booking-content" aria-labelledby="page-title">
          <div className="booking-heading">
            <p className="booking-heading__eyebrow">ВАШ ВИЗИТ В ЧЕРТА</p>
            <h1 className="booking-heading__title" id="page-title">
              Выберите дату и время
            </h1>
            <p className="booking-heading__description">
              Запланируйте визит на удобное время.
            </p>
          </div>

          <div className="booking-grid">
            <section className="calendar-card" aria-labelledby="calendar-month-title">
              <CalendarHeader
                monthTitle={monthTitle}
                onPrevious={() => handleMonthChange(-1)}
                onNext={() => handleMonthChange(1)}
              />

              <CalendarGrid
                weeks={weeks}
                currentMonth={currentMonth}
                selectedDay={selectedDay}
                today={today}
                onDayClick={handleDayClick}
              />

              <p className="calendar-card__selected-date" aria-live="polite">
                <svg className="calendar-card__date-icon" viewBox="0 0 20 20" aria-hidden="true">
                  <rect
                    x="3"
                    y="4.5"
                    width="14"
                    height="12"
                    rx="2"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.4"
                  />
                  <path
                    d="M6.5 2.8v3.4M13.5 2.8v3.4M3.5 8h13"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.4"
                    strokeLinecap="round"
                  />
                </svg>
                <span>{selectedDateLabel}</span>
              </p>
            </section>

            <aside className="time-card" aria-labelledby="time-title">
              <div className="time-card__heading">
                <h2 className="time-card__title" id="time-title">
                  Свободное время
                </h2>
                <p className="time-card__date">{slotsDateLabel}</p>
              </div>

              <TimeSlots
                slots={slots}
                selectedTime={selectedTime}
                onTimeClick={handleTimeClick}
              />

              <p className="time-card__hint">
                <span className="time-card__hint-dot" aria-hidden="true" />
                Занятые слоты недоступны для выбора.
              </p>
            </aside>
          </div>

          <BookingBottomBar
            selectedDate={selectedDate}
            selectedTime={selectedTime}
            onContinue={handleContinue}
          />

          <p className="booking-content__note" role="status" aria-live="polite">
            {bookingStatus}
          </p>
        </section>
      </main>

      <Footer />
    </div>
  );
}
