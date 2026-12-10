import { useMemo } from 'react';
import { format, parseISO } from 'date-fns';
import { uk } from 'date-fns/locale';
import { BottomSheet } from '../../components/BottomSheet/BottomSheet';
import { StreakStats } from '../../components/StreakStats/StreakStats';
import { MEDAL_LABELS, useAchievements } from '../../hooks/useAchievements';
import { useChallengesStore } from '../../store/challengesStore';
import { formatDisplayDate, today } from '../../utils/dateUtils';
import { buildRecentWeeks, isTappable, type DayCell } from '../../utils/recentWeeks';
import type { Challenge, ChallengeId, DateString } from '../../types';
import styles from './ChallengeDetailsSheet.module.scss';

interface Props {
  challengeId: ChallengeId;
  onEdit: (challenge: Challenge) => void;
  onClose: () => void;
}

const WEEKDAYS = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Нд'];

const scheduleLabel = (c: Challenge): string => {
  const days = c.activeDays;
  if (!c.reminderEnabled || !days || days.length === 0 || days.length === 7) return 'щодня';
  return [...days].sort().map(d => WEEKDAYS[d].toLowerCase()).join(', ');
};

const STATE_LABEL: Record<DayCell['state'], string> = {
  done: 'виконано',
  miss: 'не виконано',
  off: 'неактивний день',
  future: 'ще попереду',
};

export const ChallengeDetailsSheet = ({ challengeId, onEdit, onClose }: Props) => {
  const entry = useAchievements().find(e => e.challenge.id === challengeId);
  const logs = useChallengesStore(s => s.logs);
  const completeChallenge = useChallengesStore(s => s.completeChallenge);
  const uncompleteChallenge = useChallengesStore(s => s.uncompleteChallenge);
  const todayStr = today();

  const cells = useMemo(() => {
    if (!entry) return [];
    const completed = new Set<DateString>(
      logs.filter(l => l.challengeId === challengeId).map(l => l.date),
    );
    return buildRecentWeeks(entry.challenge, completed, todayStr);
  }, [entry, logs, challengeId, todayStr]);

  // челендж видалили з іншого місця — sheet не має що показувати
  if (!entry) return null;
  const { challenge, currentStreak, longestStreak, totalCompletions, medal } = entry;

  const toggleDay = (cell: DayCell) => {
    if (cell.state === 'done') uncompleteChallenge(challenge.id, cell.date);
    else completeChallenge(challenge.id, cell.date);
  };

  return (
    <BottomSheet onClose={onClose}>
      <div className={styles.name}>
        <span className={styles.dot} style={{ background: challenge.color }} />
        {challenge.name}
      </div>
      <div className={styles.sub}>
        розпочато {format(parseISO(challenge.createdAt), 'd MMMM yyyy', { locale: uk })}
        {' · '}
        {scheduleLabel(challenge)}
        {medal && <> · {MEDAL_LABELS[medal]}</>}
      </div>

      <StreakStats
        compact
        color={challenge.color}
        currentStreak={currentStreak}
        longestStreak={longestStreak}
        totalCompletions={totalCompletions}
      />

      <p className={styles.heading}>Останні 5 тижнів</p>
      <div
        className={styles.cal}
        style={{ '--c': challenge.color } as React.CSSProperties}
      >
        {WEEKDAYS.map(d => (
          <span key={d} className={styles.wd}>{d}</span>
        ))}
        {cells.map(cell => {
          const className = [styles.day, styles[cell.state], cell.isToday ? styles.today : ''].join(' ');
          const label = `${formatDisplayDate(cell.date)}: ${STATE_LABEL[cell.state]}`;
          return isTappable(cell) ? (
            <button
              key={cell.date}
              type="button"
              className={className}
              aria-label={label}
              aria-pressed={cell.state === 'done'}
              onClick={() => toggleDay(cell)}
            >
              {cell.day}
            </button>
          ) : (
            <span key={cell.date} className={className} aria-label={label}>
              {cell.day}
            </span>
          );
        })}
      </div>
      <p className={styles.hint}>Торкнись дня, щоб відмітити або зняти виконання</p>

      <button type="button" className={styles.btnEdit} onClick={() => onEdit(challenge)}>
        Редагувати
      </button>
    </BottomSheet>
  );
};
