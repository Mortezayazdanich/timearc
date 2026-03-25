import { Outlet, NavLink } from 'react-router-dom';
import styles from './Layout.module.css';
import { useStore } from '@/store/timerStore';
import { formatHoursMinutes } from '@/lib/arcGeometry';

export default function Layout() {
  const sessions = useStore(s => s.sessions);
  const elapsed  = useStore(s => s.elapsedSeconds);
  const status   = useStore(s => s.status);

  const cutoff = new Date(Date.now() - 7 * 24 * 3600 * 1000);
  const todayStart = new Date(); todayStart.setHours(0, 0, 0, 0);

  const weekSeconds = sessions
    .filter(s => s.status === 'completed' && new Date(s.startedAt) >= cutoff)
    .reduce((a, s) => a + s.durationSeconds, 0)
    + (status !== 'idle' ? elapsed : 0);

  const todaySeconds = sessions
    .filter(s => s.status === 'completed' && new Date(s.startedAt) >= todayStart)
    .reduce((a, s) => a + s.durationSeconds, 0)
    + (status !== 'idle' ? elapsed : 0);

  const weekCount = sessions.filter(
    s => s.status === 'completed' && new Date(s.startedAt) >= cutoff
  ).length + (status !== 'idle' ? 1 : 0);

  return (
    <div className={styles.shell}>
      <header className={styles.header}>
        <div className={styles.logo}>
          <svg width="22" height="22" viewBox="0 0 32 32" fill="none" aria-hidden>
            <circle cx="16" cy="16" r="13" stroke="#7c6af5" strokeWidth="2.5"/>
            <path d="M16 9 L16 16 L21 16" stroke="#7c6af5" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
            <path d="M9 16 A7 7 0 0 1 16 9" stroke="#2fd8a0" strokeWidth="3" strokeLinecap="round"/>
          </svg>
          <span>TIME<em>ARC</em></span>
        </div>
        <nav className={styles.nav}>
          <NavLink to="/"        end className={({isActive}) => isActive ? styles.navActive : styles.navLink}>Clock</NavLink>
          <NavLink to="/history"     className={({isActive}) => isActive ? styles.navActive : styles.navLink}>History</NavLink>
          <NavLink to="/projects"    className={({isActive}) => isActive ? styles.navActive : styles.navLink}>Projects</NavLink>
        </nav>
      </header>

      <main className={styles.main}>
        <Outlet />
      </main>

      <footer className={styles.footer}>
        <div className={styles.stat}>
          <span className={styles.statVal}>{formatHoursMinutes(todaySeconds)}</span>
          <span className={styles.statLbl}>Today</span>
        </div>
        <div className={styles.statDivider} />
        <div className={styles.stat}>
          <span className={styles.statVal}>{formatHoursMinutes(weekSeconds)}</span>
          <span className={styles.statLbl}>This week</span>
        </div>
        <div className={styles.statDivider} />
        <div className={styles.stat}>
          <span className={styles.statVal}>{weekCount}</span>
          <span className={styles.statLbl}>Sessions</span>
        </div>
      </footer>
    </div>
  );
}
