import { useMemo } from 'react';
import { useStore } from '@/store/timerStore';
import { formatDuration, formatHoursMinutes } from '@/lib/arcGeometry';
import styles from './SessionHistory.module.css';

export default function SessionHistory() {
  const sessions  = useStore(s => s.sessions);
  const projects  = useStore(s => s.projects);

  const cutoff = useMemo(() => new Date(Date.now() - 7 * 24 * 3600 * 1000), []);

  const recent = useMemo(() =>
    sessions
      .filter(s => s.status === 'completed' && new Date(s.startedAt) >= cutoff)
      .sort((a, b) => new Date(b.startedAt).getTime() - new Date(a.startedAt).getTime()),
    [sessions, cutoff]
  );

  // Per-project totals for the week
  const byProject = useMemo(() => {
    const map = new Map<string, { name: string; color: string; seconds: number }>();
    recent.forEach(s => {
      const prev = map.get(s.projectId);
      if (prev) {
        prev.seconds += s.durationSeconds;
      } else {
        map.set(s.projectId, { name: s.projectName, color: s.projectColor, seconds: s.durationSeconds });
      }
    });
    return [...map.values()].sort((a, b) => b.seconds - a.seconds);
  }, [recent]);

  // Group sessions by day
  const byDay = useMemo(() => {
    const map = new Map<string, typeof recent>();
    recent.forEach(s => {
      const key = new Date(s.startedAt).toLocaleDateString('en-GB', { weekday: 'short', month: 'short', day: 'numeric' });
      if (!map.has(key)) map.set(key, []);
      map.get(key)!.push(s);
    });
    return [...map.entries()];
  }, [recent]);

  const totalWeek = recent.reduce((a, s) => a + s.durationSeconds, 0);

  return (
    <div className={styles.wrap}>
      {/* Week summary cards */}
      <div className={styles.summaryRow}>
        <div className={styles.summaryCard}>
          <span className={styles.summaryVal}>{formatHoursMinutes(totalWeek)}</span>
          <span className={styles.summaryLbl}>Total this week</span>
        </div>
        <div className={styles.summaryCard}>
          <span className={styles.summaryVal}>{recent.length}</span>
          <span className={styles.summaryLbl}>Sessions</span>
        </div>
        <div className={styles.summaryCard}>
          <span className={styles.summaryVal}>
            {recent.length > 0 ? formatHoursMinutes(totalWeek / recent.length) : '—'}
          </span>
          <span className={styles.summaryLbl}>Avg session</span>
        </div>
      </div>

      {/* Per-project breakdown */}
      {byProject.length > 0 && (
        <div className={styles.section}>
          <span className={styles.sectionLabel}>By project</span>
          <div className={styles.projectBars}>
            {byProject.map(p => {
              const pct = totalWeek > 0 ? (p.seconds / totalWeek) * 100 : 0;
              return (
                <div key={p.name} className={styles.barRow}>
                  <div className={styles.barLabel}>
                    <span className={styles.barDot} style={{ background: p.color }} />
                    <span className={styles.barName}>{p.name}</span>
                    <span className={styles.barTime}>{formatHoursMinutes(p.seconds)}</span>
                  </div>
                  <div className={styles.barTrack}>
                    <div
                      className={styles.barFill}
                      style={{ width: `${pct}%`, background: p.color }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Session log by day */}
      <div className={styles.section}>
        <span className={styles.sectionLabel}>Session log</span>
        {byDay.length === 0 ? (
          <div className={styles.empty}>No sessions in the last 7 days. Start tracking!</div>
        ) : (
          byDay.map(([day, daySessions]) => (
            <div key={day} className={styles.dayGroup}>
              <div className={styles.dayHeader}>
                <span>{day}</span>
                <span className={styles.dayTotal}>
                  {formatHoursMinutes(daySessions.reduce((a, s) => a + s.durationSeconds, 0))}
                </span>
              </div>
              {daySessions.map(s => (
                <div key={s.id} className={styles.sessionRow}>
                  <div className={styles.sessColor} style={{ background: s.projectColor }} />
                  <div className={styles.sessMeta}>
                    <span className={styles.sessProj}>{s.projectName}</span>
                    <span className={styles.sessTask}>{s.taskName}</span>
                  </div>
                  <span className={styles.sessTime}>
                    {new Date(s.startedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                  <span className={styles.sessDur}>{formatDuration(s.durationSeconds)}</span>
                </div>
              ))}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
