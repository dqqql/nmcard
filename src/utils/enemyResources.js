export const ENEMY_RESOURCE_RULES = {
  shentong: { name: '神通', cost: 2, field: 'enemyShentongState', progress: 'enemyShentongProgress' },
  mifa: { name: '秘法', cost: 4, field: 'enemyMifaState', progress: 'enemyMifaProgress' }
};

// One click spends one qi; completed progress spends one available point.
// Shared with the standalone HTML so both versions settle resources identically.
export function spendEnemyQi(qi, points, progress, cost) {
  const qiIndex = qi.findIndex(value => value !== 'damaged');
  const pointIndex = points.findIndex(value => value !== 'damaged');
  if (qiIndex < 0 || pointIndex < 0) return null;
  const nextQi = [...qi];
  const nextPoints = [...points];
  nextQi[qiIndex] = 'damaged';
  let nextProgress = progress + 1;
  if (nextProgress >= cost) {
    nextPoints[pointIndex] = 'damaged';
    nextProgress = 0;
  }
  return { qi: nextQi, points: nextPoints, progress: nextProgress };
}
