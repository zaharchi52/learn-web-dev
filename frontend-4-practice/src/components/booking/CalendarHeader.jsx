export default function CalendarHeader({ monthTitle, onPrevious, onNext, previousDisabled = false }) {
  return (
    <div className="calendar-card__header">
      <h2 className="calendar-card__title" id="calendar-month-title" aria-live="polite">
        {monthTitle}
      </h2>
      <div className="calendar-card__controls" aria-label="Переключение месяца">
        <button
          className="calendar-card__month-button"
          type="button"
          onClick={onPrevious}
          disabled={previousDisabled}
          aria-label="Предыдущий месяц"
        >
          ‹
        </button>
        <button
          className="calendar-card__month-button"
          type="button"
          onClick={onNext}
          aria-label="Следующий месяц"
        >
          ›
        </button>
      </div>
    </div>
  );
}
