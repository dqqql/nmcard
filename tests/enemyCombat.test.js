import test from 'node:test';
import assert from 'node:assert/strict';
import { getObsessionTrack, resizeObsessionCells, nextObsessionStatus } from '../src/utils/enemyObsessions.js';
import { getTemplateModified, syncEnemyGridStates } from '../src/utils/enemyCalculations.js';
import { getDemoData } from '../src/constants/defaultState.js';

test('legacy obsession names and filled cells migrate without mutating saved data', () => {
  const legacy = { enemyObsessions: [
    { name: '复仇', desc: '旧描述', status: 'filled' },
    { name: '守护', status: 'empty' },
    { name: '复仇', status: 'filled' }
  ] };
  const track = getObsessionTrack(legacy);
  assert.equal(track.name, '复仇、守护');
  assert.deepEqual(track.cells.map(cell => cell.status), ['checked', 'empty', 'checked']);
  assert.equal(track.cells[0].desc, '旧描述');
  assert.equal(legacy.enemyObsessions[0].status, 'filled');
  assert.equal(getObsessionTrack({ ...legacy, enemyObsessionName: '' }).name, '');
});

test('each obsession cell cycles empty, check, cross, empty independently', () => {
  let cells = resizeObsessionCells([], 3);
  for (const expected of ['checked', 'crossed', 'empty']) {
    cells = cells.map((cell, index) => index === 1 ? { status: nextObsessionStatus(cell.status) } : cell);
    assert.deepEqual(cells.map(cell => cell.status), ['empty', expected, 'empty']);
  }
});

test('resizing retains existing marks and supplies independent empty cells', () => {
  const cells = [{ status: 'crossed' }, { status: 'checked' }];
  const resized = resizeObsessionCells(cells, 5);
  assert.deepEqual(resized.map(cell => cell.status), ['crossed', 'checked', 'empty', 'empty', 'empty']);
  assert.notEqual(resized[2], resized[3]);
  assert.deepEqual(resizeObsessionCells(resized, 1), [cells[0]]);
  assert.deepEqual(resizeObsessionCells(cells, 0), []);
  assert.equal(resizeObsessionCells([], 999).length, 30);
  assert.equal(resizeObsessionCells([], -3).length, 0);
});

test('JSON round trip and combat synchronization preserve custom name, count and marks', () => {
  const state = { ...getDemoData('enemy'), enemyObsessionName: '守住山门',
    enemyObsessions: [{ status: 'crossed' }, { status: 'checked' }, { status: 'empty' }] };
  const loaded = syncEnemyGridStates(JSON.parse(JSON.stringify(state)));
  assert.equal(loaded.enemyObsessionName, state.enemyObsessionName);
  assert.deepEqual(loaded.enemyObsessions, state.enemyObsessions);
  assert.deepEqual(syncEnemyGridStates(loaded), loaded);
});

test('old meditation count cannot override the fixed one cell per round', () => {
  for (const count of [0, 1, 6]) {
    const state = { ...getDemoData('enemy'), enemyTemplate: '大敌',
      enemyMeditationTimes: count, enemyRoundCount: 4,
      enemyMeditationState: ['used', 'active', 'active', 'used', 'used'] };
    assert.equal(getTemplateModified(state).meditation, 1);
    const loaded = syncEnemyGridStates(state);
    assert.equal(loaded.enemyMeditationTimes, 1);
    assert.deepEqual(loaded.enemyMeditationState, ['used', 'active', 'active', 'used']);
    assert.equal('check' in getTemplateModified(state), false);
  }
});
