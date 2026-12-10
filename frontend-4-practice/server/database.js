// Имитация базы данных. Номер месяца начинается с нуля: 0 — январь, 9 — октябрь.
export const TODAY = Object.freeze({
  day: 17,
  month: 9,
  year: 2026,
});

// В базе хранятся два набора слотов для демонстрации разных дат.
export const SLOTS_DATABASE = Object.freeze({
  '2026-9-17': [
    { time: '10:00', available: true },
    { time: '10:30', available: true },
    { time: '11:00', available: false },
    { time: '11:30', available: true },
    { time: '12:00', available: false },
    { time: '13:00', available: true },
    { time: '14:30', available: true },
    { time: '16:00', available: true },
    { time: '17:30', available: false },
    { time: '18:00', available: true },
  ],
  '2026-9-18': [
    { time: '09:30', available: true },
    { time: '10:00', available: false },
    { time: '11:30', available: true },
    { time: '12:30', available: true },
    { time: '14:00', available: false },
    { time: '15:30', available: true },
    { time: '17:00', available: true },
  ],
});

export function getSlotsForDate({ day, month, year }) {
  const key = `${year}-${month}-${day}`;
  return SLOTS_DATABASE[key] ?? [];
}
