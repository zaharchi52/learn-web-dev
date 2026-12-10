const STEPS = ['Мастер', 'Услуга', 'Дата и время', 'Контакты', 'Подтверждение'];

export default function BookingProgress() {
  return (
    <section className="booking-progress" aria-label="Этапы записи">
      <ol className="booking-progress__steps">
        {STEPS.map((step, index) => {
          const stepNumber = index + 1;
          const isComplete = stepNumber < 3;
          const isCurrent = stepNumber === 3;
          const classNames = [
            'booking-progress__step',
            isComplete ? 'booking-progress__step--complete' : '',
            isCurrent ? 'booking-progress__step--current' : '',
          ].filter(Boolean).join(' ');

          return (
            <li
              className={classNames}
              key={step}
              aria-current={isCurrent ? 'step' : undefined}
            >
              <span className="booking-progress__bar" />
              <span className="booking-progress__name">{step}</span>
            </li>
          );
        })}
      </ol>

      <p className="booking-progress__caption">
        <span className="booking-progress__caption-step">ШАГ 03 / 05</span>
        <span className="booking-progress__caption-text">Выбор даты и времени</span>
      </p>
    </section>
  );
}
