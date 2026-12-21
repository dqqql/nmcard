import test from 'node:test';
import assert from 'node:assert/strict';
import { ENEMY_RESOURCE_RULES, spendEnemyQi } from '../src/utils/enemyResources.js';
import { syncEnemyGridStates } from '../src/utils/enemyCalculations.js';

for (const [resource, rule] of Object.entries(ENEMY_RESOURCE_RULES)) {
  test(`${resource} consumes one qi per click and one point only at its fixed threshold`, () => {
    const initialQi = Array(12).fill('full');
    const initialPoints = ['damaged', 'full', 'full'];
    let result = { qi: initialQi, points: initialPoints, progress: 0 };
    for (let i = 1; i <= rule.cost * 2; i++) {
      result = spendEnemyQi(result.qi, result.points, result.progress, rule.cost);
      assert.equal(result.qi.filter(value => value === 'damaged').length, i);
      assert.equal(result.points.filter(value => value === 'damaged').length, 1 + Math.floor(i / rule.cost));
      assert.equal(result.progress, i % rule.cost);
    }
    assert.deepEqual(initialQi, Array(12).fill('full'));
    assert.deepEqual(initialPoints, ['damaged', 'full', 'full']);
    assert.equal(spendEnemyQi(result.qi, result.points, result.progress, rule.cost), null);
  });
}

test('insufficient qi preserves partial progress and cannot overspend', () => {
  const result = spendEnemyQi(['full', 'damaged'], ['full'], 0, 4);
  assert.equal(result.progress, 1);
  assert.deepEqual(result.points, ['full']);
  assert.equal(spendEnemyQi(result.qi, result.points, result.progress, 4), null);
  assert.equal(spendEnemyQi(['full'], [], 0, 2), null);
});

test('legacy conversion marks migrate once and cannot replace later qi edits', () => {
  const legacy = { cardType: 'enemy', enemyShentong: 1, enemyMifa: 1, enemyTemplate: '自定义',
    enemyQiState: ['full'], enemyQiConversionState: ['damaged', 'full', 'damaged'] };
  const synced = syncEnemyGridStates(legacy);
  assert.deepEqual(synced.enemyQiState, ['damaged', 'full', 'damaged', 'full', 'full', 'full']);
  synced.enemyQiState = Array(6).fill('full');
  assert.deepEqual(syncEnemyGridStates(synced).enemyQiState, Array(6).fill('full'));
});

test('every realm uses 1:2 divine and 1:4 arcane, preserving marks and both progress values', () => {
  assert.equal(ENEMY_RESOURCE_RULES.shentong.cost, 2);
  assert.equal(ENEMY_RESOURCE_RULES.mifa.cost, 4);
  for (const enemyRealm of ['练气', '筑基', '金丹', '元婴', '化神']) {
    const state = { cardType: 'enemy', enemyRealm, enemyTemplate: '精英', enemyShentong: 3, enemyMifa: 2,
      enemyQiState: ['damaged'], enemyShentongProgress: 1, enemyMifaProgress: 3 };
    const synced = syncEnemyGridStates(state);
    assert.equal(synced.enemyQiState.length, 28);
    assert.equal(synced.enemyQiState[0], 'damaged');
    assert.equal(synced.enemyShentongProgress, 1);
    assert.equal(synced.enemyMifaProgress, 3);
    assert.deepEqual(syncEnemyGridStates(JSON.parse(JSON.stringify(synced))), synced);
  }
});
