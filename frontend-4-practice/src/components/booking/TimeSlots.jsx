export default function TimeSlots({
  slots,
  selectedTime,
  loading,
  error,
  onTimeClick,
  onRetry,
}) {
  if (loading) {
    return (
      <div className="time-slots__loading" role="status" aria-live="polite">
        <span className="time-slots__spinner" aria-hidden="true" />
        <span>Загрузка слотов…</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="time-slots__error" role="alert">
        <p>{error}</p>
        <button className="time-slots__retry" type="button" onClick={onRetry}>
          Повторить запрос
        </button>
      </div>
    );
  }

  if (slots.length === 0) {
    return <p className="time-slots__empty">На эту дату пока нет свободного времени.</p>;
  }

  return (
    <div
      className="time-slots"
      role="group"
      aria-label="Доступные временные слоты"
      aria-live="polite"
    >
      {slots.map((slot) => {
        const isSelected = slot.time === selectedTime && slot.available;
        const classNames = [
          'time-slot',
          !slot.available ? 'time-slot--occupied' : '',
          isSelected ? 'time-slot--selected' : '',
        ].filter(Boolean).join(' ');

        return (
          <button
            className={classNames}
            type="button"
            key={slot.time}
            disabled={!slot.available}
            onClick={() => onTimeClick(slot.time)}
            aria-pressed={isSelected}
            aria-label={`${slot.time}${slot.available ? '' : ', время занято'}`}
          >
            {slot.time}
          </button>
        );
      })}
    </div>
  );
}
