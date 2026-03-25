// Arc geometry for the 12-hour clock face.
// Full circle (360°) = 12 hours.  12 o'clock = -90° (top of circle).

export const CLOCK_HOURS = 12;
export const DEG_PER_HOUR = 360 / CLOCK_HOURS; // 30°

/** Convert a Date to its clock-face angle in degrees (0° = right / 3 o'clock). */
export function timeToAngle(date: Date): number {
  const h = date.getHours() % 12;
  const m = date.getMinutes();
  const s = date.getSeconds();
  return (h + m / 60 + s / 3600) * DEG_PER_HOUR - 90;
}

/** Convert polar coords to cartesian. */
export function polar(cx: number, cy: number, r: number, deg: number) {
  const rad = (deg * Math.PI) / 180;
  return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) };
}

/**
 * Build an SVG arc path string.
 * startDeg / endDeg are in the standard SVG coordinate system (0° = right).
 */
export function arcPath(
  cx: number, cy: number, r: number,
  startDeg: number, endDeg: number,
): string {
  const sweep = ((endDeg - startDeg) + 360) % 360;
  if (sweep < 0.1) return '';
  const s = polar(cx, cy, r, startDeg);
  const e = polar(cx, cy, r, endDeg);
  const large = sweep > 180 ? 1 : 0;
  return `M${s.x.toFixed(3)} ${s.y.toFixed(3)} A${r} ${r} 0 ${large} 1 ${e.x.toFixed(3)} ${e.y.toFixed(3)}`;
}

/** Format elapsed seconds as HH:MM:SS. */
export function formatDuration(totalSeconds: number): string {
  const s = Math.max(0, Math.floor(totalSeconds));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}`;
}

/** Format seconds as "Xh Ym" for stat display. */
export function formatHoursMinutes(totalSeconds: number): string {
  const s = Math.max(0, Math.floor(totalSeconds));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  return `${h}h ${m}m`;
}

/** Compute the true worked seconds for a session (subtracting pause intervals). */
export function computeDuration(
  startedAt: Date,
  endedAt: Date | null,
  pauseIntervals: { pausedAt: Date; resumedAt: Date | null }[],
): number {
  const end = endedAt ?? new Date();
  const totalMs = end.getTime() - startedAt.getTime();
  const pausedMs = pauseIntervals.reduce((acc, p) => {
    const r = p.resumedAt ?? new Date();
    return acc + (r.getTime() - p.pausedAt.getTime());
  }, 0);
  return Math.max(0, Math.round((totalMs - pausedMs) / 1000));
}
