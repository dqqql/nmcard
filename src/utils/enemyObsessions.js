export const OBSESSION_STATES = ['empty', 'checked', 'crossed'];
export const OBSESSION_LABELS = { empty: '空白', checked: '打勾', crossed: '打叉' };
export const OBSESSION_MARKS = { empty: '', checked: '✓', crossed: '×' };

export function getObsessionTrack(cardState) {
  const cells = (cardState.enemyObsessions || []).map(cell => ({
    ...cell,
    status: cell.status === 'filled' ? 'checked'
      : OBSESSION_STATES.includes(cell.status) ? cell.status : 'empty'
  }));
  const legacyNames = [...new Set(cells.map(cell => cell.name).filter(Boolean))];
  return {
    name: cardState.enemyObsessionName ?? legacyNames.join('、'),
    cells
  };
}

export function resizeObsessionCells(cells, count) {
  const size = Math.max(0, Math.min(30, Math.trunc(Number(count)) || 0));
  return Array.from({ length: size }, (_, index) => cells[index] || { status: 'empty' });
}

export function nextObsessionStatus(status) {
  return OBSESSION_STATES[(OBSESSION_STATES.indexOf(status) + 1) % OBSESSION_STATES.length];
}
