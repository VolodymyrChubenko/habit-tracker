import { describe, it, expect } from 'vitest';
import { buildRecentWeeks, isTappable } from './recentWeeks';
import type { Challenge } from '../types';

const base: Challenge = { id: 'c1', name: 'T', color: '#7CB9A8', createdAt: '2026-11-01', order: 0 };

describe('buildRecentWeeks', () => {
  // 2026-12-10 — четвер
  const cells = buildRecentWeeks(base, new Set(['2026-12-09', '2026-12-10']), '2026-12-10');

  it('5 повних тижнів з понеділка', () => {
    expect(cells).toHaveLength(35);
    expect(cells[0].date).toBe('2026-11-09');
    expect(cells[34].date).toBe('2026-12-13');
  });

  it('позначає сьогодні, виконані, пропущені й майбутні', () => {
    const by = (d: string) => cells.find(c => c.date === d)!;
    expect(by('2026-12-10')).toMatchObject({ isToday: true, state: 'done', day: 10 });
    expect(by('2026-12-09').state).toBe('done');
    expect(by('2026-12-08').state).toBe('miss');
    expect(by('2026-12-11').state).toBe('future');
  });

  it('дні до створення — off, якщо не відмічені', () => {
    const c = buildRecentWeeks({ ...base, createdAt: '2026-12-01' }, new Set(['2026-11-20']), '2026-12-10');
    expect(c.find(x => x.date === '2026-11-30')!.state).toBe('off');
    expect(c.find(x => x.date === '2026-11-20')!.state).toBe('done');
  });

  it('неактивні дні тижня — off (при увімкненому нагадуванні)', () => {
    const weekdays = { ...base, reminderEnabled: true, activeDays: [0, 1, 2, 3, 4] };
    const c = buildRecentWeeks(weekdays, new Set(), '2026-12-10');
    expect(c.find(x => x.date === '2026-12-06')!.state).toBe('off'); // неділя
    expect(c.find(x => x.date === '2026-12-07')!.state).toBe('miss'); // понеділок
  });

  it('тапаються лише done і miss', () => {
    expect(isTappable({ date: '', day: 1, isToday: false, state: 'done' })).toBe(true);
    expect(isTappable({ date: '', day: 1, isToday: false, state: 'miss' })).toBe(true);
    expect(isTappable({ date: '', day: 1, isToday: false, state: 'off' })).toBe(false);
    expect(isTappable({ date: '', day: 1, isToday: false, state: 'future' })).toBe(false);
  });
});
