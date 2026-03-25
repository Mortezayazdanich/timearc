import { useMemo } from 'react';
import { useStore } from '@/store/timerStore';
import { arcPath, timeToAngle, DEG_PER_HOUR, formatDuration } from '@/lib/arcGeometry';
import styles from './ClockFace.module.css';

const CX = 200, CY = 200, R = 162, STROKE = 20;
const TICK_COUNT = 12;

function buildTicks() {
  const items = [];
  for (let h = 0; h < TICK_COUNT; h++) {
    const angleDeg = h * 30 - 90;
    const rad = (angleDeg * Math.PI) / 180;
    const r1 = R + STROKE / 2 + 4;
    const r2 = R + STROKE / 2 + 12;
    const rl = R + STROKE / 2 + 22;
    const x1 = CX + r1 * Math.cos(rad), y1 = CY + r1 * Math.sin(rad);
    const x2 = CX + r2 * Math.cos(rad), y2 = CY + r2 * Math.sin(rad);
    const xl = CX + rl * Math.cos(rad), yl = CY + rl * Math.sin(rad);
    items.push({ h, x1, y1, x2, y2, xl, yl, label: h === 0 ? '12' : String(h) });
  }
  return items;
}
const TICKS = buildTicks();

export default function ClockFace() {
  const sessions       = useStore(s => s.sessions);
  const elapsed        = useStore(s => s.elapsedSeconds);
  const status         = useStore(s => s.status);
  const startedAt      = useStore(s => s.startedAt);
  const selectedProjId = useStore(s => s.selectedProjectId);
  const selectedTaskId = useStore(s => s.selectedTaskId);
  const projects       = useStore(s => s.projects);
  const tasks          = useStore(s => s.tasks);

  const todayStart = useMemo(() => {
    const d = new Date(); d.setHours(0, 0, 0, 0); return d;
  }, []);

  // Completed sessions from today → arcs
  const completedArcs = useMemo(() => {
    return sessions
      .filter(s => s.status === 'completed' && new Date(s.startedAt) >= todayStart)
      .map(s => {
        const start = timeToAngle(new Date(s.startedAt));
        const durDeg = (s.durationSeconds / 3600) * DEG_PER_HOUR;
        const d = arcPath(CX, CY, R, start, start + Math.max(durDeg, 1));
        return { d, color: s.projectColor, id: s.id, label: s.taskName };
      });
  }, [sessions, todayStart]);

  // Active arc (grows in real-time)
  const activeArc = useMemo(() => {
    if (status === 'idle' || !startedAt) return null;
    const start = timeToAngle(new Date(startedAt));
    const durDeg = (elapsed / 3600) * DEG_PER_HOUR;
    const d = arcPath(CX, CY, R, start, start + Math.max(durDeg, 0.3));
    const proj = projects.find(p => p.id === selectedProjId);
    return { d, color: proj?.color ?? '#7c6af5' };
  }, [status, startedAt, elapsed, projects, selectedProjId]);

  const project = projects.find(p => p.id === selectedProjId);
  const task    = tasks.find(t => t.id === selectedTaskId);

  const centerTime = status !== 'idle'
    ? formatDuration(elapsed)
    : '00:00:00';

  const centerTask =
    status !== 'idle' && task
      ? task.name
      : task
        ? task.name
        : project
          ? 'Pick a task below'
          : 'Select a project';

  return (
    <div className={styles.wrap}>
      <svg
        viewBox="0 0 400 400"
        className={styles.svg}
        role="img"
        aria-label="Clock-face time tracker"
      >
        {/* Background ring */}
        <circle cx={CX} cy={CY} r={R} fill="none" stroke="#1a1a1e" strokeWidth={STROKE} />

        {/* Tick marks */}
        <g>
          {TICKS.map(t => (
            <g key={t.h}>
              <line
                x1={t.x1} y1={t.y1} x2={t.x2} y2={t.y2}
                stroke="#2a2a30" strokeWidth="2" strokeLinecap="round"
              />
              <text
                x={t.xl} y={t.yl}
                textAnchor="middle" dominantBaseline="central"
                fill="#3a3a45" fontSize="11" fontFamily="var(--mono)"
              >
                {t.label}
              </text>
            </g>
          ))}
        </g>

        {/* Completed session arcs */}
        {completedArcs.map(arc => (
          <path
            key={arc.id}
            d={arc.d}
            fill="none"
            stroke={arc.color}
            strokeWidth={STROKE}
            strokeLinecap="round"
            opacity={0.82}
          />
        ))}

        {/* Active arc */}
        {activeArc && (
          <path
            d={activeArc.d}
            fill="none"
            stroke={activeArc.color}
            strokeWidth={STROKE}
            strokeLinecap="round"
            opacity={1}
            className={styles.activeArc}
          />
        )}

        {/* Center disc */}
        <circle cx={CX} cy={CY} r={R - STROKE / 2 - 2} fill="#17171a" />
      </svg>

      {/* Center overlay */}
      <div className={styles.center}>
        <span className={styles.projectLabel}>
          {project?.name ?? 'No project'}
        </span>
        <span
          className={styles.timeDisplay}
          style={{ color: project?.color ?? 'var(--muted)' }}
        >
          {centerTime}
        </span>
        <span className={styles.taskLabel}>{centerTask}</span>
        <div className={styles.statusRow}>
          <span
            className={`${styles.dot} ${status === 'running' ? styles.dotRunning : ''}`}
            style={{
              background: status === 'running'
                ? '#2fd8a0'
                : status === 'paused'
                ? '#f5a623'
                : '#333340',
            }}
          />
          <span className={styles.statusText}>{status}</span>
        </div>
      </div>
    </div>
  );
}
