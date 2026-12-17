const paths = {
  moon: 'M21 13.2A9 9 0 0 1 10.8 3 9.1 9.1 0 1 0 21 13.2Z',
  sun: 'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0ZM12 1v2M12 21v2M1 12h2M21 12h2M4 4l1.5 1.5M18.5 18.5 20 20M20 4l-1.5 1.5M5.5 18.5 4 20',
  layers: 'M3 7 12 2l9 5-9 5ZM3 12l9 5 9-5M3 17l9 5 9-5',
  clock: 'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 6v6l4 2',
  pin: 'M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0ZM15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0Z',
  ticket: 'M3 5h18v5a2 2 0 0 0 0 4v5H3v-5a2 2 0 0 0 0-4ZM15 6v1M15 11v2M15 17v1',
  play: 'M7 4.5v15l12-7.5Z',
  pause: 'M6 4.5h4v15H6ZM14 4.5h4v15h-4Z',
  share:
    'M8.5 10.4l7-4M8.5 13.6l7 4M8.5 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0ZM21 5a3 3 0 1 1-6 0 3 3 0 1 1 6 0ZM21 19a3 3 0 1 1-6 0 3 3 0 1 1 6 0Z',
  info: 'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 11v6M12 7v.5',
  next: 'M9 5l7 7-7 7',
  prev: 'M15 5l-7 7 7 7',
  down: 'M6 9l6 6 6-6',
  up: 'M6 15l6-6 6 6',
  plus: 'M5 12h14M12 5v14',
  minus: 'M5 12h14',
  close: 'M6 6l12 12M18 6 6 18',
  fit: 'M3 9V5q0-2 2-2h4M15 3h4q2 0 2 2v4M21 15v4q0 2-2 2h-4M9 21H5q-2 0-2-2v-4M15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0Z',
  rotate: 'M3 10a9 9 0 1 1 2 8M3 4v6h6',
  copy: 'M9 8h10a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2V10a2 2 0 0 1 2-2ZM3 16V4q0-2 2-2h10',
  check: 'M4 12l5 5 11-11',
  map: 'm2.5 6 6-3 7 3 6-3v15l-6 3-7-3-6 3ZM8.5 3v15M15.5 6v15',
  route:
    'M8 18a2.75 2.75 0 1 1-5.5 0 2.75 2.75 0 1 1 5.5 0ZM21.5 6A2.75 2.75 0 1 1 16 6a2.75 2.75 0 1 1 5.5 0ZM8 18h10a3 3 0 0 0 0-6H6a3 3 0 0 1 0-6h10',
  bus: 'M4 17V6q0-3 3-3h10q3 0 3 3v11q0 2-2 2H6q-2 0-2-2ZM4 7h16M4 13h16M7 16h1M16 16h1M7 19v2M17 19v2',
  expand: 'M4 9V4h5M4 15v5h5M15 4h5v5M15 20h5v-5',
  collapse: 'M4 9h5V4M4 15h5v5M15 4v5h5M15 20v-5h5',
}
export function Icon({ name, size = 20 }: { name: keyof typeof paths; size?: number }) {
  const solid = name === 'play' || name === 'pause'
  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill={solid ? 'currentColor' : 'none'}
      stroke="currentColor"
      strokeWidth={solid ? 1 : 1.85}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={paths[name]} />
    </svg>
  )
}
