import type { Project, Task, Session } from '@/types';

export const SEED_PROJECTS: Project[] = [
  // { id: 'p1', name: 'Product',  color: '#7c6af5', archived: false, createdAt: new Date() },
  // { id: 'p2', name: 'Design',   color: '#e85d75', archived: false, createdAt: new Date() },
  // { id: 'p3', name: 'Research', color: '#2fd8a0', archived: false, createdAt: new Date() },
  // { id: 'p4', name: 'Admin',    color: '#f5a623', archived: false, createdAt: new Date() },
];

export const SEED_TASKS: Task[] = [
  // // Product
  // { id: 't1',  projectId: 'p1', name: 'Sprint planning',       archived: false, createdAt: new Date() },
  // { id: 't2',  projectId: 'p1', name: 'Code review',            archived: false, createdAt: new Date() },
  // { id: 't3',  projectId: 'p1', name: 'Bug fixes',              archived: false, createdAt: new Date() },
  // { id: 't4',  projectId: 'p1', name: 'Feature dev',            archived: false, createdAt: new Date() },
  // // Design
  // { id: 't5',  projectId: 'p2', name: 'Wireframes',             archived: false, createdAt: new Date() },
  // { id: 't6',  projectId: 'p2', name: 'Prototyping',            archived: false, createdAt: new Date() },
  // { id: 't7',  projectId: 'p2', name: 'Design review',          archived: false, createdAt: new Date() },
  // { id: 't8',  projectId: 'p2', name: 'Style guide',            archived: false, createdAt: new Date() },
  // // Research
  // { id: 't9',  projectId: 'p3', name: 'User interviews',        archived: false, createdAt: new Date() },
  // { id: 't10', projectId: 'p3', name: 'Competitive analysis',   archived: false, createdAt: new Date() },
  // { id: 't11', projectId: 'p3', name: 'Literature review',      archived: false, createdAt: new Date() },
  // { id: 't12', projectId: 'p3', name: 'Synthesis',              archived: false, createdAt: new Date() },
  // // Admin
  // { id: 't13', projectId: 'p4', name: 'Email',                  archived: false, createdAt: new Date() },
  // { id: 't14', projectId: 'p4', name: 'Meetings',               archived: false, createdAt: new Date() },
  // { id: 't15', projectId: 'p4', name: 'Reports',                archived: false, createdAt: new Date() },
  // { id: 't16', projectId: 'p4', name: '1-on-1s',                archived: false, createdAt: new Date() },
];

function makeSession(
  id: string, projectId: string, taskId: string, taskName: string,
  projectName: string, color: string, agoHours: number, durSeconds: number
): Session {
  const now = Date.now();
  const startedAt = new Date(now - agoHours * 3600 * 1000);
  const endedAt   = new Date(startedAt.getTime() + durSeconds * 1000);
  return {
    id, projectId, taskId, taskName, projectName, projectColor: color,
    startedAt, endedAt, durationSeconds: durSeconds,
    status: 'completed', pauseIntervals: [],
  };
}

export const SEED_SESSIONS: Session[] = [
  // makeSession('s1','p1','t4','Feature dev',   'Product', '#7c6af5', 0.5, 5400),
  // makeSession('s2','p3','t9','User interviews','Research','#2fd8a0', 2,   3600),
  // makeSession('s3','p2','t5','Wireframes',     'Design',  '#e85d75', 5,   2700),
  // makeSession('s4','p1','t2','Code review',    'Product', '#7c6af5', 8,   1800),
  // makeSession('s5','p4','t14','Meetings',      'Admin',   '#f5a623', 26,  4500),
  // makeSession('s6','p3','t12','Synthesis',     'Research','#2fd8a0', 28,  3000),
  // makeSession('s7','p2','t6','Prototyping',    'Design',  '#e85d75', 50,  7200),
  // makeSession('s8','p1','t3','Bug fixes',      'Product', '#7c6af5', 74,  2100),
  // makeSession('s9','p4','t15','Reports',       'Admin',   '#f5a623', 98,  1500),
  // makeSession('s10','p3','t11','Literature review','Research','#2fd8a0',122,4800),
];
