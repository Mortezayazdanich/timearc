import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Project, Task, Session, TimerStatus } from '@/types';
import { computeDuration } from '@/lib/arcGeometry';

// ─── Types ────────────────────────────────────────────────────────────────────

interface StoreState {
  // Data
  projects: Project[];
  tasks: Task[];
  sessions: Session[];

  // Timer
  status: TimerStatus;
  activeSessionId: string | null;
  selectedProjectId: string | null;
  selectedTaskId: string | null;
  elapsedSeconds: number;
  startedAt: string | null;      // ISO string (serialisable for persist)
  pauseAccumMs: number;
  pausedAt: number | null;

  // Actions — data
  addProject: (name: string, color: string) => Project;
  addTask: (projectId: string, name: string) => Task;
  pruneOldSessions: () => void;

  // Actions — selection
  selectProject: (id: string | null) => void;
  selectTask: (id: string | null) => void;

  // Actions — timer
  startTimer: () => void;
  pauseTimer: () => void;
  resumeTimer: () => void;
  stopTimer: () => void;
  switchTask: () => void;
  tick: () => void;           // called by RAF loop every frame
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function uid(): string {
  return Math.random().toString(36).slice(2, 11);
}

function sevenDaysAgo(): Date {
  return new Date(Date.now() - 7 * 24 * 3600 * 1000);
}

// ─── Store ────────────────────────────────────────────────────────────────────

export const useStore = create<StoreState>()(
  persist(
    (set, get) => ({
      // ── Initial data (seeded for demo) ──────────────────────────────────────
      projects: [],
      tasks: [],
      sessions: [],

      // ── Timer state ─────────────────────────────────────────────────────────
      status: 'idle',
      activeSessionId: null,
      selectedProjectId: null,
      selectedTaskId: null,
      elapsedSeconds: 0,
      startedAt: null,
      pauseAccumMs: 0,
      pausedAt: null,

      // ── Data actions ────────────────────────────────────────────────────────

      addProject(name, color) {
        const project: Project = {
          id: uid(), name, color, archived: false, createdAt: new Date(),
        };
        set(s => ({ projects: [...s.projects, project] }));
        return project;
      },

      addTask(projectId, name) {
        const task: Task = {
          id: uid(), projectId, name, archived: false, createdAt: new Date(),
        };
        set(s => ({ tasks: [...s.tasks, task] }));
        return task;
      },

      pruneOldSessions() {
        const cutoff = sevenDaysAgo();
        set(s => ({
          sessions: s.sessions.filter(
            sess => new Date(sess.startedAt) >= cutoff
          ),
        }));
      },

      // ── Selection ───────────────────────────────────────────────────────────

      selectProject(id) {
        if (get().status !== 'idle') return;
        set({ selectedProjectId: id, selectedTaskId: null });
      },

      selectTask(id) {
        if (get().status !== 'idle') return;
        set({ selectedTaskId: id });
      },

      // ── Timer actions ────────────────────────────────────────────────────────

      startTimer() {
        const { selectedProjectId, selectedTaskId, projects, tasks } = get();
        if (!selectedProjectId || !selectedTaskId) return;

        const project = projects.find(p => p.id === selectedProjectId);
        const task = tasks.find(t => t.id === selectedTaskId);
        if (!project || !task) return;

        const sessionId = uid();
        const now = new Date();

        const session: Session = {
          id: sessionId,
          projectId: project.id,
          taskId: task.id,
          taskName: task.name,
          projectName: project.name,
          projectColor: project.color,
          startedAt: now,
          endedAt: null,
          durationSeconds: 0,
          status: 'active',
          pauseIntervals: [],
        };

        set(s => ({
          sessions: [session, ...s.sessions],
          status: 'running',
          activeSessionId: sessionId,
          elapsedSeconds: 0,
          startedAt: now.toISOString(),
          pauseAccumMs: 0,
          pausedAt: null,
        }));
      },

      pauseTimer() {
        const { activeSessionId, status } = get();
        if (status !== 'running' || !activeSessionId) return;

        const now = Date.now();
        set(s => ({
          status: 'paused',
          pausedAt: now,
          sessions: s.sessions.map(sess =>
            sess.id === activeSessionId
              ? {
                  ...sess,
                  status: 'paused' as const,
                  pauseIntervals: [
                    ...sess.pauseIntervals,
                    { pausedAt: new Date(now), resumedAt: null },
                  ],
                }
              : sess
          ),
        }));
      },

      resumeTimer() {
        const { activeSessionId, pausedAt, status } = get();
        if (status !== 'paused' || !activeSessionId || !pausedAt) return;

        const now = Date.now();
        const addedPause = now - pausedAt;

        set(s => ({
          status: 'running',
          pauseAccumMs: s.pauseAccumMs + addedPause,
          pausedAt: null,
          sessions: s.sessions.map(sess => {
            if (sess.id !== activeSessionId) return sess;
            const intervals = [...sess.pauseIntervals];
            if (intervals.length > 0 && intervals[intervals.length - 1].resumedAt === null) {
              intervals[intervals.length - 1] = {
                ...intervals[intervals.length - 1],
                resumedAt: new Date(now),
              };
            }
            return { ...sess, status: 'active' as const, pauseIntervals: intervals };
          }),
        }));
      },

      stopTimer() {
        const { activeSessionId, startedAt, pauseAccumMs, pausedAt, status } = get();
        if (status === 'idle' || !activeSessionId || !startedAt) return;

        // If currently paused, account for time since pause
        const extraPauseMs = pausedAt ? Date.now() - pausedAt : 0;
        const totalPauseMs = pauseAccumMs + extraPauseMs;

        const start = new Date(startedAt);
        const end = new Date();
        const dur = computeDuration(start, end, []);
        const trueSeconds = Math.max(0, Math.round(
          (end.getTime() - start.getTime() - totalPauseMs) / 1000
        ));

        set(s => ({
          status: 'idle',
          activeSessionId: null,
          elapsedSeconds: 0,
          startedAt: null,
          pauseAccumMs: 0,
          pausedAt: null,
          sessions: s.sessions.map(sess =>
            sess.id === activeSessionId
              ? {
                  ...sess,
                  endedAt: end,
                  durationSeconds: trueSeconds,
                  status: 'completed' as const,
                }
              : sess
          ),
        }));

        // Prune old sessions after stopping
        setTimeout(() => get().pruneOldSessions(), 0);
        void dur; // suppress unused warning
      },

      switchTask() {
        const { selectedProjectId, selectedTaskId } = get();
        get().stopTimer();
        // Re-apply selection (stopTimer doesn't clear selection)
        set({ selectedProjectId, selectedTaskId });
        setTimeout(() => get().startTimer(), 50);
      },

      tick() {
        const { status, startedAt, pauseAccumMs } = get();
        if (status !== 'running' || !startedAt) return;
        const elapsed = (Date.now() - new Date(startedAt).getTime() - pauseAccumMs) / 1000;
        set({ elapsedSeconds: Math.max(0, elapsed) });
      },
    }),

    {
      name: 'timearc-store',
      // Only persist data + selection; recompute timer on restore
      partialize: (s) => ({
        projects: s.projects,
        tasks: s.tasks,
        sessions: s.sessions,
        selectedProjectId: s.selectedProjectId,
        selectedTaskId: s.selectedTaskId,
        // Persist active timer so it survives page refresh
        status: s.status,
        activeSessionId: s.activeSessionId,
        startedAt: s.startedAt,
        pauseAccumMs: s.pauseAccumMs,
        pausedAt: s.pausedAt,
      }),
    }
  )
);
