import { FlameIcon } from '../FlameIcon/FlameIcon';
import { dayWord } from '../../utils/pluralize';
import styles from './StreakStats.module.scss';

interface Props {
  color: string;
  currentStreak: number;
  longestStreak: number;
  totalCompletions: number;
  compact?: boolean;
}

/** Полум'я з поточною серією + плитки «найбільше поспіль» і «всі виконання». */
export const StreakStats = ({ color, currentStreak, longestStreak, totalCompletions, compact }: Props) => (
  <div className={[styles.grid, compact ? styles.compact : ''].join(' ')}>
    <div className={styles.flameCard}>
      <div className={styles.flameWrap}>
        <FlameIcon size={compact ? 96 : 128} color={color} filled />
        <div className={styles.flameNum}>
          <span className={styles.n}>{currentStreak}</span>
          <span className={styles.w}>{dayWord(currentStreak)}</span>
        </div>
      </div>
      <span className={styles.flameCap}>поточна серія</span>
    </div>

    <div className={styles.tile}>
      <span className={styles.value} style={{ color }}>
        {longestStreak} {dayWord(longestStreak)}
      </span>
      <span className={styles.label}>Найбільше поспіль</span>
    </div>

    <div className={styles.tile}>
      <span className={styles.value} style={{ color }}>
        {totalCompletions} {dayWord(totalCompletions)}
      </span>
      <span className={styles.label}>Всі виконання</span>
    </div>
  </div>
);
