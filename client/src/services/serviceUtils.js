export function prepareList(items) {
  return items
    .filter((item) => item.visible !== false)
    .sort((a, b) => (a.displayOrder ?? 0) - (b.displayOrder ?? 0));
}
