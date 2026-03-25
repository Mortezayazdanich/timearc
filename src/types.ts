// ─── Domain types ────────────────────────────────────────────────────────────

export type TimerStatus = 'idle' | 'running' | 'paused';
export type SessionStatus = 'active' | 'paused' | 'completed';

export interface Project {
  id: string;
  name: string;
  color: string;
  archived: boolean;
  createdAt: Date;
}

export interface Task {
  id: string;
  projectId: string;
  name: string;
  archived: boolean;
  createdAt: Date;
}

export interface PauseInterval {
  pausedAt: Date;
  resumedAt: Date | null;
}

export interface Session {
  id: string;
  projectId: string;
  taskId: string;
  taskName: string;       // denormalised for display
  projectName: string;    // denormalised for display
  projectColor: string;   // denormalised for display
  startedAt: Date;
  endedAt: Date | null;
  durationSeconds: number;
  status: SessionStatus;
  pauseIntervals: PauseInterval[];
}

// ─── Store slice types ────────────────────────────────────────────────────────

export interface TimerSlice {
  status: TimerStatus;
  activeSessionId: string | null;
  selectedProjectId: string | null;
  selectedTaskId: string | null;
  elapsedSeconds: number;
  startedAt: Date | null;
  pauseAccumMs: number;
  pausedAt: number | null;
}

export interface DataSlice {
  projects: Project[];
  tasks: Task[];
  sessions: Session[];
}

// ─── Arc geometry ─────────────────────────────────────────────────────────────

export interface ArcDescriptor {
  d: string;
  color: string;
  opacity: number;
  sessionId: string;
  label: string;
}
