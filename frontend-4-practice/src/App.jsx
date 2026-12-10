import { useEffect, useMemo, useRef, useState } from 'react';
import Header from './components/Header.jsx';
import BookingProgress from './components/BookingProgress.jsx';
import CalendarHeader from './components/booking/CalendarHeader.jsx';
import CalendarGrid from './components/booking/CalendarGrid.jsx';
import TimeSlots from './components/booking/TimeSlots.jsx';
import BookingBottomBar from './components/booking/BookingBottomBar.jsx';
import Footer from './components/Footer.jsx';
import { fetchToday, fetchSlots } from './api.js';
import {
  buildCalendarGrid,
  getDateLabel,
  getFirstSelectableDay,
  getMonthLabel,
  startOfDay,
  isDateSelectable,
} from './data/date.js';

function isSameDate(first, second) {
  return Boolean(first && second)
    && first.day === second.day
    && first.month === second.month
    && first.year === second.year;
}

function toDateObject(value) {
  return new Date(value.year, value.month, value.day);
}

function PageShell({ children }) {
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
          {children}
        </section>
      </main>
      <Footer />
    </div>
  );
}

function TodayStatus({ loading, error, onRetry }) {
  if (loading) {
    return (
      <div className="booking-api-state" role="status" aria-live="polite">
        <span className="booking-api-state__spinner" aria-hidden="true" />
        <p>Загрузка…</p>
        <span>Получаем актуальную дату с сервера.</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="booking-api-state booking-api-state--error" role="alert">
        <p>Не удалось загрузить календарь</p>
        <span>{error}</span>
        <button className="time-slots__retry" type="button" onClick={onRetry}>
          Повторить запрос
        </button>
      </div>
    );
  }

  return null;
}

export default function App() {
  const [todayState, setTodayState] = useState({ loading: true, error: null, data: null });
  const [todayRetryKey, setTodayRetryKey] = useState(0);
  const [selectedDate, setSelectedDate] = useState(null);
  const [monthCursor, setMonthCursor] = useState(null);
  const [slotsState, setSlotsState] = useState({ loading: false, error: null, data: [] });
  const [slotsRetryKey, setSlotsRetryKey] = useState(0);
  const [selectedTime, setSelectedTime] = useState(null);
  const [bookingStatus, setBookingStatus] = useState(
    'Вы сможете проверить данные записи на следующем шаге.',
  );

  const latestSlotsRequest = useRef(0);
  const hasInitializedSlots = useRef(false);

  // Шаг 1. Получаем сегодняшнюю дату с сервера при открытии страницы.
  useEffect(() => {
    let cancelled = false;
    setTodayState({ loading: true, error: null, data: null });

    fetchToday()
      .then((today) => {
        if (cancelled) return;

        const validToday = {
          day: Number(today.day),
          month: Number(today.month),
          year: Number(today.year),
        };
        const todayDate = toDateObject(validToday);

        if (
          !Number.isInteger(validToday.day)
          || !Number.isInteger(validToday.month)
          || !Number.isInteger(validToday.year)
          || Number.isNaN(todayDate.getTime())
          || todayDate.getDate() !== validToday.day
          || todayDate.getMonth() !== validToday.month
          || todayDate.getFullYear() !== validToday.year
        ) {
          throw new Error('Сервер вернул некорректную дату.');
        }

        setTodayState({ loading: false, error: null, data: validToday });
        setSelectedDate(validToday);
        setMonthCursor({ month: validToday.month, year: validToday.year });
      })
      .catch((error) => {
        if (cancelled) return;
        setTodayState({ loading: false, error: error.message, data: null });
      });

    return () => {
      cancelled = true;
    };
  }, [todayRetryKey]);

  // Шаг 2. Загружаем слоты при первой выбранной дате и при каждом её изменении.
  // Номер запроса и cleanup защищают от ответов, пришедших не по порядку.
  useEffect(() => {
    if (!selectedDate) {
      latestSlotsRequest.current += 1;
      setSlotsState({ loading: false, error: null, data: [] });
      setSelectedTime(null);
      return undefined;
    }

    let cancelled = false;
    const requestId = latestSlotsRequest.current + 1;
    latestSlotsRequest.current = requestId;
    const requestedDate = { ...selectedDate };

    setSlotsState({ loading: true, error: null, data: [] });
    setSelectedTime(null);

    fetchSlots(requestedDate)
      .then((result) => {
        if (cancelled || requestId !== latestSlotsRequest.current) return;

        // Дополнительная проверка: сервер должен вернуть дату этого запроса.
        if (!isSameDate(result.date, requestedDate)) {
          setSlotsState({
            loading: false,
            error: 'Сервер вернул расписание для другой даты. Повторите запрос.',
            data: [],
          });
          return;
        }

        const slots = Array.isArray(result.slots) ? result.slots : [];
        setSlotsState({ loading: false, error: null, data: slots });

        // При первом успешном ответе сохраняем стартовое поведение предыдущего задания.
        if (!hasInitializedSlots.current) {
          const preferredSlot = slots.find((slot) => slot.time === '14:30' && slot.available);
          const firstAvailableSlot = slots.find((slot) => slot.available);
          setSelectedTime(preferredSlot?.time ?? firstAvailableSlot?.time ?? null);
          hasInitializedSlots.current = true;
        }
      })
      .catch((error) => {
        if (cancelled || requestId !== latestSlotsRequest.current) return;
        setSlotsState({ loading: false, error: error.message, data: [] });
      });

    return () => {
      cancelled = true;
    };
  }, [selectedDate, slotsRetryKey]);

  const todayDate = useMemo(
    () => (todayState.data ? startOfDay(toDateObject(todayState.data)) : null),
    [todayState.data],
  );

  const weeks = useMemo(() => {
    if (!monthCursor) return [];
    return buildCalendarGrid(monthCursor.year, monthCursor.month);
  }, [monthCursor]);

  const selectedDateObject = selectedDate ? toDateObject(selectedDate) : null;
  const monthTitle = monthCursor
    ? getMonthLabel(monthCursor.year, monthCursor.month)
    : '';
  const selectedDateLabel = selectedDateObject
    ? `Выбрана ${getDateLabel(selectedDateObject).replace(' · ', ', ')}`
    : 'Дата не выбрана';
  const slotsDateLabel = selectedDateObject
    ? getDateLabel(selectedDateObject)
    : 'Выберите доступную дату';

  function handleDayClick(cell) {
    if (!cell.isCurrentMonth || !todayDate) return;

    const date = { day: cell.day, month: cell.month, year: cell.year };
    if (!isDateSelectable(cell.day, cell.month, cell.year, todayDate)) return;
    if (isSameDate(date, selectedDate)) return;

    setSelectedDate(date);
    setSelectedTime(null);
    setBookingStatus('Выберите свободное время для этой даты.');
  }

  function handleTimeClick(time) {
    const selectedSlot = slotsState.data.find((slot) => slot.time === time);
    if (!selectedSlot || !selectedSlot.available || !selectedDateObject) return;

    setSelectedTime(time);
    setBookingStatus('Время выбрано. Проверьте детали перед следующим шагом.');
  }

  function handleMonthChange(offset) {
    if (!monthCursor || !todayDate) return;

    const targetDate = new Date(monthCursor.year, monthCursor.month + offset, 1);
    const targetMonth = targetDate.getMonth();
    const targetYear = targetDate.getFullYear();
    const firstSelectableDay = getFirstSelectableDay(targetYear, targetMonth, todayDate);

    setMonthCursor({ month: targetMonth, year: targetYear });
    setSelectedTime(null);

    if (firstSelectableDay !== null) {
      setSelectedDate({ day: firstSelectableDay, month: targetMonth, year: targetYear });
      setBookingStatus('Выберите свободное время для новой даты.');
    } else {
      setSelectedDate(null);
      setBookingStatus('В этом месяце пока нет доступных дат.');
    }
  }

  function handleContinue() {
    if (!selectedDateObject || !selectedTime) {
      setBookingStatus('Сначала выберите дату и свободное время.');
      return;
    }

    setBookingStatus('Дата и время выбраны. Следующий шаг — контактные данные.');
  }

  if (todayState.loading || todayState.error) {
    return (
      <PageShell>
        <TodayStatus
          loading={todayState.loading}
          error={todayState.error}
          onRetry={() => setTodayRetryKey((key) => key + 1)}
        />
      </PageShell>
    );
  }

  return (
    <PageShell>
      <div className="booking-grid">
        <section className="calendar-card" aria-labelledby="calendar-month-title">
          <CalendarHeader
            monthTitle={monthTitle}
            onPrevious={() => handleMonthChange(-1)}
            onNext={() => handleMonthChange(1)}
          />
          <CalendarGrid
            weeks={weeks}
            currentMonth={monthCursor.month}
            selectedDay={selectedDate?.day ?? null}
            today={todayDate}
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
            slots={slotsState.data}
            selectedTime={selectedTime}
            loading={slotsState.loading}
            error={slotsState.error}
            onTimeClick={handleTimeClick}
            onRetry={() => setSlotsRetryKey((key) => key + 1)}
          />
          <p className="time-card__hint">
            <span className="time-card__hint-dot" aria-hidden="true" />
            Занятые слоты недоступны для выбора.
          </p>
        </aside>
      </div>

      <BookingBottomBar
        selectedDate={selectedDateObject}
        selectedTime={selectedTime}
        onContinue={handleContinue}
      />
      <p className="booking-content__note" role="status" aria-live="polite">
        {bookingStatus}
      </p>
    </PageShell>
  );
}
