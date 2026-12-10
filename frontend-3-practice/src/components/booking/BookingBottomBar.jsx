export default function BookingBottomBar({ selectedDate, selectedTime, onContinue }) {
  const dateLabel = selectedDate
    ? new Intl.DateTimeFormat('ru-RU', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    }).format(selectedDate)
    : 'Выберите доступную дату';

  const capitalizedDateLabel = dateLabel.charAt(0).toUpperCase() + dateLabel.slice(1);
  const summary = selectedTime
    ? `${capitalizedDateLabel} · ${selectedTime}`
    : `${capitalizedDateLabel} · выберите время`;

  return (
    <>
      <section className="booking-summary" aria-label="Сводка выбранной записи">
        <div className="booking-summary__details">
          <p className="booking-summary__datetime">{summary}</p>
          <p className="booking-summary__service">
            Алексей Морозов · Мужская стрижка · 45 минут
          </p>
        </div>

        <button
          className="button button--primary booking-summary__continue"
          type="button"
          onClick={onContinue}
          disabled={!selectedDate || !selectedTime}
        >
          Продолжить
          <svg className="button__arrow" viewBox="0 0 20 20" aria-hidden="true">
            <path
              d="M4 10h11M10 5l5 5-5 5"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>
      </section>
    </>
  );
}
