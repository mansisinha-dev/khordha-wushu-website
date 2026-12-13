export function getGridClass(count) {
  if (count === 1) return "grid grid--1";
  if (count === 2 || count === 4) return "grid grid--2";
  return "grid grid--3";
}
