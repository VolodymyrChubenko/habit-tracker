import { format, parseISO } from 'date-fns';
import { uk } from 'date-fns/locale';
import { BottomSheet } from '../../components/BottomSheet/BottomSheet';
import { MEDAL_LABELS, type AchievementEntry } from '../../hooks/useAchievements';
import { StreakStats } from '../../components/StreakStats/StreakStats';
import styles from './AchievementSheet.module.scss';

interface Props {
  entry: AchievementEntry;
  onClose: () => void;
}

export const AchievementSheet = ({ entry, onClose }: Props) => {
  const { challenge, currentStreak, longestStreak, totalCompletions, medal } = entry;
  const startedAt = format(parseISO(challenge.createdAt), 'd MMMM yyyy', { locale: uk });

  return (
    <BottomSheet onClose={onClose}>
      <div className={styles.name}>
        <span className={styles.dot} style={{ background: challenge.color }} />
        {challenge.name}
      </div>
      <div className={styles.sub}>
        розпочато {startedAt}
        {medal && <> · {MEDAL_LABELS[medal]}</>}
      </div>

      <p className={styles.heading}>Статистика</p>
      <StreakStats
        color={challenge.color}
        currentStreak={currentStreak}
        longestStreak={longestStreak}
        totalCompletions={totalCompletions}
      />
    </BottomSheet>
  );
};
