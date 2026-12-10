import { useState } from 'react';
import { format } from 'date-fns';
import { uk } from 'date-fns/locale';
import { useTodayProgress } from '../../hooks/useTodayProgress';
import { useUIStore } from '../../store/uiStore';
import { useRemindersStore } from '../../store/remindersStore';
import { ReminderBanner } from '../../components/ReminderBanner/ReminderBanner';
import { ChallengeList } from './ChallengeList';
import { DoneList } from './DoneList';
import { EditChallengeSheet } from './EditChallengeSheet';
import { ChallengeDetailsSheet } from './ChallengeDetailsSheet';
import type { Challenge, ChallengeId } from '../../types';
import styles from './Today.module.scss';

export default function TodayPage() {
  const [detailsId, setDetailsId] = useState<ChallengeId | null>(null);
  const [editingChallenge, setEditingChallenge] = useState<Challenge | null>(null);
  const openDetails = (c: Challenge) => setDetailsId(c.id);
  const { todoChallenges, doneChallenges, total } = useTodayProgress();
  const openAddSheet = useUIStore(s => s.openAddSheet);
  const pendingIds = useRemindersStore(s => s.pendingIds);

  const completed = doneChallenges.length;
  const progressPct = total === 0 ? 0 : (completed / total) * 100;

  return (
    <>
      <div className={styles.header}>
        <div className={styles.titles}>
          <h1 className={styles.title}>Сьогодні</h1>
          <p className={styles.subtitle}>
            {format(new Date(), 'EEEE, d MMMM', { locale: uk })}
          </p>
        </div>
        <button className={styles.addBtn} onClick={openAddSheet} aria-label="Додати челендж">
          +
        </button>
      </div>

      {total > 0 && (
        <div className={styles.progressWrap}>
          <div className={styles.progressMeta}>
            <span>Прогрес</span>
            <span>{completed} / {total}</span>
          </div>
          <div className={styles.progressTrack}>
            <div className={styles.progressFill} style={{ width: `${progressPct}%` }} />
          </div>
        </div>
      )}

      <ReminderBanner />

      {total === 0 ? (
        <div className={styles.empty}>
          <div className={styles.emptyIcon}>🎯</div>
          <h2 className={styles.emptyTitle}>Ще немає челенджів</h2>
          <p className={styles.emptyText}>
            Створи свій перший челендж і почни відстежувати прогрес
          </p>
          <button className={styles.emptyBtn} onClick={openAddSheet}>
            <span className={styles.emptyBtnPlus}>+</span> Додати челендж
          </button>
        </div>
      ) : (
        <>
          <div className={styles.list}>
            <ChallengeList
              challenges={todoChallenges}
              remindingIds={pendingIds}
              onEdit={openDetails}
            />
          </div>

          <DoneList challenges={doneChallenges} onEdit={openDetails} />
        </>
      )}

      {detailsId && (
        <ChallengeDetailsSheet
          challengeId={detailsId}
          onClose={() => setDetailsId(null)}
          onEdit={c => {
            setDetailsId(null);
            setEditingChallenge(c);
          }}
        />
      )}

      {editingChallenge && (
        <EditChallengeSheet
          challenge={editingChallenge}
          onClose={() => setEditingChallenge(null)}
        />
      )}
    </>
  );
}
