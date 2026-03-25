import { useState } from 'react';
import { useStore } from '@/store/timerStore';
import styles from './ProjectPicker.module.css';

export default function ProjectPicker() {
  const projects       = useStore(s => s.projects);
  const tasks          = useStore(s => s.tasks);
  const status         = useStore(s => s.status);
  const selectedProjId = useStore(s => s.selectedProjectId);
  const selectedTaskId = useStore(s => s.selectedTaskId);
  const selectProject  = useStore(s => s.selectProject);
  const selectTask     = useStore(s => s.selectTask);
  const addProject     = useStore(s => s.addProject);
  const addTask        = useStore(s => s.addTask);

  const [newProjName, setNewProjName] = useState('');
  const [newTaskName, setNewTaskName] = useState('');
  const [showNewProj, setShowNewProj] = useState(false);
  const [showNewTask, setShowNewTask] = useState(false);

  const isLocked = status !== 'idle';

  const visibleProjects = projects.filter(p => !p.archived);
  const visibleTasks    = tasks.filter(t => t.projectId === selectedProjId && !t.archived);

  const PROJECT_COLORS = ['#7c6af5','#e85d75','#2fd8a0','#f5a623','#58b8ff','#ff8c69','#c9a0e8'];

  function handleAddProject() {
    const name = newProjName.trim();
    if (!name) return;
    const color = PROJECT_COLORS[projects.length % PROJECT_COLORS.length];
    const p = addProject(name, color);
    selectProject(p.id);
    setNewProjName('');
    setShowNewProj(false);
  }

  function handleAddTask() {
    const name = newTaskName.trim();
    if (!name || !selectedProjId) return;
    const t = addTask(selectedProjId, name);
    selectTask(t.id);
    setNewTaskName('');
    setShowNewTask(false);
  }

  return (
    <div className={styles.wrap}>
      {/* Project chips */}
      <div className={styles.section}>
        <span className={styles.label}>Project</span>
        <div className={styles.chips}>
          {visibleProjects.map(p => (
            <button
              key={p.id}
              className={`${styles.chip} ${selectedProjId === p.id ? styles.chipSel : ''}`}
              onClick={() => selectProject(p.id)}
              disabled={isLocked}
              style={selectedProjId === p.id ? { borderColor: p.color } : {}}
            >
              <span className={styles.dot} style={{ background: p.color }} />
              {p.name}
            </button>
          ))}

          {/* Add project */}
          {!isLocked && (
            showNewProj ? (
              <div className={styles.inlineForm}>
                <input
                  autoFocus
                  className={styles.inlineInput}
                  placeholder="Project name…"
                  value={newProjName}
                  onChange={e => setNewProjName(e.target.value)}
                  onKeyDown={e => { if (e.key === 'Enter') handleAddProject(); if (e.key === 'Escape') setShowNewProj(false); }}
                />
                <button className={styles.inlineOk} onClick={handleAddProject}>+</button>
                <button className={styles.inlineCancel} onClick={() => setShowNewProj(false)}>✕</button>
              </div>
            ) : (
              <button className={`${styles.chip} ${styles.chipAdd}`} onClick={() => setShowNewProj(true)}>
                + New
              </button>
            )
          )}
        </div>
      </div>

      {/* Task chips */}
      {selectedProjId && (
        <div className={styles.section}>
          <span className={styles.label}>Task</span>
          <div className={styles.chips}>
            {visibleTasks.map(t => (
              <button
                key={t.id}
                className={`${styles.taskChip} ${selectedTaskId === t.id ? styles.taskChipSel : ''}`}
                onClick={() => selectTask(t.id)}
                disabled={isLocked}
              >
                {t.name}
              </button>
            ))}

            {!isLocked && (
              showNewTask ? (
                <div className={styles.inlineForm}>
                  <input
                    autoFocus
                    className={styles.inlineInput}
                    placeholder="Task name…"
                    value={newTaskName}
                    onChange={e => setNewTaskName(e.target.value)}
                    onKeyDown={e => { if (e.key === 'Enter') handleAddTask(); if (e.key === 'Escape') setShowNewTask(false); }}
                  />
                  <button className={styles.inlineOk} onClick={handleAddTask}>+</button>
                  <button className={styles.inlineCancel} onClick={() => setShowNewTask(false)}>✕</button>
                </div>
              ) : (
                <button className={`${styles.taskChip} ${styles.taskChipAdd}`} onClick={() => setShowNewTask(true)}>
                  + New task
                </button>
              )
            )}
          </div>
        </div>
      )}
    </div>
  );
}
