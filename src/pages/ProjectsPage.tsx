import { useState } from 'react';
import { useStore } from '@/store/timerStore';
import { formatHoursMinutes } from '@/lib/arcGeometry';
import styles from './ProjectsPage.module.css';

const COLORS = ['#7c6af5','#e85d75','#2fd8a0','#f5a623','#58b8ff','#ff8c69','#c9a0e8','#f06292'];

export default function ProjectsPage() {
  const projects   = useStore(s => s.projects);
  const tasks      = useStore(s => s.tasks);
  const sessions   = useStore(s => s.sessions);
  const addProject = useStore(s => s.addProject);
  const addTask    = useStore(s => s.addTask);

  const [newName, setNewName]   = useState('');
  const [newColor, setNewColor] = useState(COLORS[0]);
  const [newTask, setNewTask]   = useState<Record<string, string>>({});
  const [expanded, setExpanded] = useState<string | null>(null);

  const cutoff = new Date(Date.now() - 7 * 24 * 3600 * 1000);

  function weekSeconds(projectId: string) {
    return sessions
      .filter(s => s.projectId === projectId && s.status === 'completed' && new Date(s.startedAt) >= cutoff)
      .reduce((a, s) => a + s.durationSeconds, 0);
  }

  function handleAddProject() {
    const name = newName.trim();
    if (!name) return;
    addProject(name, newColor);
    setNewName('');
    setNewColor(COLORS[projects.length % COLORS.length]);
  }

  function handleAddTask(projectId: string) {
    const name = (newTask[projectId] ?? '').trim();
    if (!name) return;
    addTask(projectId, name);
    setNewTask(prev => ({ ...prev, [projectId]: '' }));
  }

  const visible = projects.filter(p => !p.archived);

  return (
    <div className={styles.wrap}>
      <h2 className={styles.heading}>Projects</h2>

      {/* Add project form */}
      <div className={styles.addCard}>
        <span className={styles.addLabel}>New project</span>
        <div className={styles.addRow}>
          <div className={styles.colorRow}>
            {COLORS.map(c => (
              <button
                key={c}
                className={`${styles.colorDot} ${newColor === c ? styles.colorDotSel : ''}`}
                style={{ background: c }}
                onClick={() => setNewColor(c)}
                aria-label={`Pick color ${c}`}
              />
            ))}
          </div>
          <input
            className={styles.input}
            placeholder="Project name…"
            value={newName}
            onChange={e => setNewName(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleAddProject()}
          />
          <button className={styles.addBtn} onClick={handleAddProject} disabled={!newName.trim()}>
            Add
          </button>
        </div>
      </div>

      {/* Project list */}
      <div className={styles.list}>
        {visible.map(p => {
          const projTasks = tasks.filter(t => t.projectId === p.id && !t.archived);
          const isOpen = expanded === p.id;
          return (
            <div key={p.id} className={styles.projectCard}>
              <button
                className={styles.projectHeader}
                onClick={() => setExpanded(isOpen ? null : p.id)}
              >
                <div className={styles.projLeft}>
                  <span className={styles.projDot} style={{ background: p.color }} />
                  <span className={styles.projName}>{p.name}</span>
                  <span className={styles.projCount}>{projTasks.length} tasks</span>
                </div>
                <div className={styles.projRight}>
                  <span className={styles.projWeek}>{formatHoursMinutes(weekSeconds(p.id))} this week</span>
                  <span className={styles.chevron}>{isOpen ? '▲' : '▼'}</span>
                </div>
              </button>

              {isOpen && (
                <div className={styles.taskList}>
                  {projTasks.map(t => (
                    <div key={t.id} className={styles.taskRow}>
                      <span className={styles.taskName}>{t.name}</span>
                      <span className={styles.taskSessions}>
                        {sessions.filter(s => s.taskId === t.id && s.status === 'completed').length} sessions
                      </span>
                    </div>
                  ))}
                  <div className={styles.addTaskRow}>
                    <input
                      className={styles.input}
                      placeholder="New task…"
                      value={newTask[p.id] ?? ''}
                      onChange={e => setNewTask(prev => ({ ...prev, [p.id]: e.target.value }))}
                      onKeyDown={e => e.key === 'Enter' && handleAddTask(p.id)}
                    />
                    <button
                      className={styles.addBtn}
                      onClick={() => handleAddTask(p.id)}
                      disabled={!(newTask[p.id] ?? '').trim()}
                    >
                      Add task
                    </button>
                  </div>
                </div>
              )}
            </div>
          );
        })}

        {visible.length === 0 && (
          <div className={styles.empty}>No projects yet. Add one above.</div>
        )}
      </div>
    </div>
  );
}
