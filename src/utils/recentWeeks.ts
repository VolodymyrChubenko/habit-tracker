import { addDays, parseISO } from 'date-fns';
import type { Challenge, DateString } from '../types';
import { toDateString, weekdayMon0 } from './dateUtils';
import { isActiveDay } from './streakUtils';

/**
 * done   — виконано (тапається, щоб зняти)
 * miss   — активний день до сьогодні включно, не виконано (тапається)
 * off    — неактивний день тижня або день до створення челенджу (не тапається)
 * future — після сьогодні (не тапається)
 */
export type DayState = 'done' | 'miss' | 'off' | 'future';

export interface DayCell {
  date: DateString;
  day: number;
  state: DayState;
  isToday: boolean;
}

/** Сітка останніх `weeks` тижнів (Пн–Нд), остання — тиждень з сьогоднішнім днем. */
export const buildRecentWeeks = (
  challenge: Challenge,
  completed: Set<DateString>,
  todayStr: DateString,
  weeks = 5,
): DayCell[] => {
  const start = addDays(parseISO(todayStr), -weekdayMon0(todayStr) - (weeks - 1) * 7);

  return Array.from({ length: weeks * 7 }, (_, i) => {
    const d = addDays(start, i);
    const date = toDateString(d);
    let state: DayState;
    if (date > todayStr) state = 'future';
    else if (completed.has(date)) state = 'done';
    else if (date < challenge.createdAt || !isActiveDay(challenge, date)) state = 'off';
    else state = 'miss';
    return { date, day: d.getDate(), state, isToday: date === todayStr };
  });
};

export const isTappable = (cell: DayCell): boolean => cell.state === 'done' || cell.state === 'miss';
