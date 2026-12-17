// Inline SVG icons — stroke-based, currentColor. No emoji, no font icons.
// Minimal lucide-style set covering the app's needs.

export type IconName =
  | 'dashboard' | 'path' | 'project' | 'lab' | 'knowledge' | 'progress'
  | 'lock' | 'check' | 'bulb' | 'warn' | 'clock' | 'target' | 'note'
  | 'module' | 'back' | 'next' | 'send' | 'reset' | 'terminal' | 'play';

const PATHS: Record<IconName, string> = {
  dashboard: 'M3.5 3.5h7v7h-7zM13.5 3.5h7v7h-7zM3.5 13.5h7v7h-7zM13.5 13.5h7v7h-7z',
  path: 'M5 5.5a2 2 0 1 0 0-.01M19 18.5a2 2 0 1 0 0 .01M12 12a2 2 0 1 0 0 .01M6.8 6.8l3.4 3.4M13.8 13.8l3.4 3.4',
  project: 'M12 3l7.5 4.3v9.4L12 21l-7.5-4.3V7.3L12 3zM12 12l7.3-4.2M12 12v8.6M12 12L4.7 7.8',
  lab: 'M9.5 3.5h5M10.5 3.5V10l-4.6 7.8A2 2 0 0 0 7.6 20.5h8.8a2 2 0 0 0 1.7-2.7L13.5 10V3.5M8 14.5h8',
  knowledge: 'M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5V5.5zM4 20.5A2.5 2.5 0 0 1 6.5 18H20',
  progress: 'M3.5 17.5l5-5 4 4 8-9M16 7.5h4.5V12',
  lock: 'M7 11V8a5 5 0 0 1 10 0v3M6.5 11h11v9h-11zM12 15v2',
  check: 'M4.5 12.5l5 5 10-11',
  bulb: 'M9 18h6M10 21h4M12 3a6 6 0 0 1 3.6 10.8c-.6.5-.6 1.2-.6 2.2h-6c0-1 0-1.7-.6-2.2A6 6 0 0 1 12 3z',
  warn: 'M12 4L2.8 19.5h18.4L12 4zM12 10v4.5M12 17.5v.01',
  clock: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7.5V12l3 3',
  target: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 17a5 5 0 1 0 0-10 5 5 0 0 0 0 10zM12 13.5a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3z',
  note: 'M6 3.5h9l4 4v13H6zM14.5 3.5V8H19M9.5 12.5h5M9.5 16h5',
  module: 'M12 3l8 4.5v9L12 21l-8-4.5v-9L12 3zM8 8.2l4 2.3 4-2.3',
  back: 'M15 5l-7 7 7 7',
  next: 'M9 5l7 7-7 7',
  send: 'M4 12l16-8-5.5 16-3.5-6.5L4 12zM11 13.5l4.5-4.5',
  reset: 'M4 5v5h5M4.5 10a8 8 0 1 1-.7 4.5',
  terminal: 'M4 4.5h16v15H4zM7.5 9.5l3 3-3 3M12.5 15.5h4',
  play: 'M7 4.5l12 7.5-12 7.5z',
};

export function Icon({ name, size = 16, className, style }: {
  name: IconName; size?: number; className?: string; style?: React.CSSProperties;
}) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth={1.7} strokeLinecap="round"
      strokeLinejoin="round" aria-hidden="true" className={className}
      style={{ flexShrink: 0, verticalAlign: 'text-bottom', ...style }}>
      <path d={PATHS[name]} />
    </svg>
  );
}
