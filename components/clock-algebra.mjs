// Numeric residues and visual positions are deliberately separate.
// 12/5 display zero. Description (1) is drawn at the top of the 5-dial.
export const concepts = Object.freeze([
  'Description', 'Connection', 'Execution', 'Distribution', 'Consumption'
]);

export const mod = (n, size) => ((n % size) + size) % size;
export const displayHour = (n, size) => mod(n, size) || size;
export const add = (a, b, size) => displayHour(a + b, size);
export const inverse = (a, size) => displayHour(-a, size);
export const concept = hour => concepts[displayHour(hour, 5) - 1];
export const nextBeat = hour => add(hour, 1, 5);

// On a conventional watch, zero is at the top. In our five-concept watch,
// one is at the top. A clockwise movement still adds one per sector.
export const angle = (hour, size, topHour) =>
  mod(hour - topHour, size) * 2 * Math.PI / size;

export const point = (hour, size, topHour, radius, cx = 240, cy = 190) => {
  const a = angle(hour, size, topHour);
  return { x: cx + Math.sin(a) * radius, y: cy - Math.cos(a) * radius };
};

// Transition for the rhythm's scan: a reset is not an arithmetic operation.
export const advance = (hour, action) =>
  action === 'reset' ? 1 : nextBeat(hour);
