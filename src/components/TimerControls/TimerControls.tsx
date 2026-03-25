import { useStore } from '@/store/timerStore';
import styles from './TimerControls.module.css';

export default function TimerControls() {
  const status         = useStore(s => s.status);
  const selectedProjId = useStore(s => s.selectedProjectId);
  const selectedTaskId = useStore(s => s.selectedTaskId);
  const startTimer     = useStore(s => s.startTimer);
  const pauseTimer     = useStore(s => s.pauseTimer);
  const resumeTimer    = useStore(s => s.resumeTimer);
  const stopTimer      = useStore(s => s.stopTimer);
  const switchTask     = useStore(s => s.switchTask);

  const canStart = !!selectedProjId && !!selectedTaskId;
  const isIdle   = status === 'idle';
  const isActive = status === 'running' || status === 'paused';

  function handleMain() {
    if (status === 'idle')    { startTimer(); return; }
    if (status === 'running') { pauseTimer(); return; }
    if (status === 'paused')  { resumeTimer(); }
  }

  const mainIcon  = status === 'running' ? '⏸' : '▶';
  const mainLabel = status === 'running' ? 'Pause' : status === 'paused' ? 'Resume' : 'Start';

  return (
    <div className={styles.row}>
      {/* Switch task */}
      <button
        className={`${styles.btn} ${styles.secondary}`}
        onClick={switchTask}
        disabled={isIdle}
        title="Switch task (stops current, starts new)"
        aria-label="Switch task"
      >
        ⇄
      </button>

      {/* Main action */}
      <button
        className={`${styles.btn} ${styles.primary}`}
        onClick={handleMain}
        disabled={isIdle && !canStart}
        aria-label={mainLabel}
        style={isActive ? { background: status === 'paused' ? 'var(--c2)' : 'var(--c3)' } : {}}
      >
        {mainIcon}
      </button>

      {/* Stop */}
      <button
        className={`${styles.btn} ${styles.secondary}`}
        onClick={stopTimer}
        disabled={isIdle}
        title="Stop and save session"
        aria-label="Stop timer"
      >
        ■
      </button>
    </div>
  );
}
