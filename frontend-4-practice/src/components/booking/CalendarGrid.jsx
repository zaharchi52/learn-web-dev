import {
  DAYS_OF_WEEK,
  WEEKDAY_LABELS,
  MONTHS_GENITIVE,
  isDateSelectable,
  compareDates,
} from '../../data/date.js';

export default function CalendarGrid({ weeks, currentMonth, selectedDay, today, onDayClick }) {
  return (
    <div className="calendar-grid" role="group" aria-label="Календарь">
      {WEEKDAY_LABELS.map((label) => (
        <span className="calendar-grid__weekday" key={label} aria-hidden="true">
          {label}
        </span>
      ))}
      {weeks.flat().map((cell, index) => {
        const date = new Date(cell.year, cell.month, cell.day);
        const isToday = compareDates(date, today) === 0;
        const isSelected = cell.isCurrentMonth
          && cell.month === currentMonth
          && cell.day === selectedDay;
        const isSelectable = cell.isCurrentMonth
          && isDateSelectable(cell.day, cell.month, cell.year, today);
        const classNames = [
          'calendar-day',
          !cell.isCurrentMonth ? 'calendar-day--outside' : '',
          isToday ? 'calendar-day--today' : '',
          isSelected ? 'calendar-day--selected' : '',
          !isSelectable && cell.isCurrentMonth ? 'calendar-day--past' : '',
        ].filter(Boolean).join(' ');
        const dateLabel = `${DAYS_OF_WEEK[date.getDay()]}, ${cell.day} ${MONTHS_GENITIVE[cell.month]} ${cell.year}`;

        return (
          <button
            className={classNames}
            key={`${cell.year}-${cell.month}-${cell.day}-${index}`}
            type="button"
            disabled={!isSelectable}
            onClick={() => onDayClick(cell)}
            aria-label={`${dateLabel}${isToday ? ', сегодня' : ''}${isSelected ? ', выбрана' : ''}`}
            aria-pressed={isSelected}
          >
            {cell.day}
          </button>
        );
      })}
    </div>
  );
}
