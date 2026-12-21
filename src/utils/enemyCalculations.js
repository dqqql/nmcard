import { getObsessionTrack } from './enemyObsessions.js';

/**
 * Enemy Template & Combat State Calculations
 */

export function getHPUnit(realm) {
  const map = { '练气': 10, '筑基': 20, '金丹': 30, '元婴': 40, '化神': 50 };
  return map[realm] || 10;
}

export function getObsessionCount(nemesis) {
  const map = { '次要宿敌': 4, '主要宿敌': 6, '终极宿敌': 10 };
  return map[nemesis] || 0;
}

export const ENEMY_ATTRIBUTE_LABELS = ['仙躯', '身法', '神魂', '灵蕴'];
export const ENEMY_ATTRIBUTE_PRESETS = ['仙躯型', '身法型', '神魂型', '灵蕴型'];

const QI_ATTRIBUTE_PRESETS = {
  '仙躯型': [3, 1, 0, 1],
  '身法型': [0, 3, 1, 0],
  '神魂型': [0, 1, 3, 1],
  '灵蕴型': [1, 0, 1, 3]
};
const ADVANCED_ATTRIBUTE_PRESETS = {
  '仙躯型': [4, 2, 1, 0],
  '身法型': [0, 4, 2, 1],
  '神魂型': [1, 0, 4, 2],
  '灵蕴型': [2, 1, 0, 4]
};

export function getEnemyAttributePreset(realm, preset = '仙躯型') {
  const table = realm === '练气' ? QI_ATTRIBUTE_PRESETS : ADVANCED_ATTRIBUTE_PRESETS;
  return [...(table[preset] || table['仙躯型'])];
}

export function getTemplateMultiplier(tpl, x = 1) {
  if (tpl === '精英') return 2;
  if (tpl === '大敌') return Math.max(1, x);
  return 1;
}

export function getTemplateChanges(prevTpl, newTpl, prevX, newX, state) {
  const changes = [];
  const prevMult = getTemplateMultiplier(prevTpl, prevX || 1);
  const newMult = getTemplateMultiplier(newTpl, newX || 1);

  // HP / Qi multipliers
  if (newMult !== prevMult) {
    if (state.enemyHP > 0) {
      changes.push({
        label: '血量格',
        type: 'mult',
        base: state.enemyHP,
        fromDisp: state.enemyHP * prevMult,
        toDisp: state.enemyHP * newMult
      });
    }
    if (state.enemyQi > 0) {
      changes.push({
        label: '灵气格',
        type: 'mult',
        base: state.enemyQi,
        fromDisp: state.enemyQi * prevMult,
        toDisp: state.enemyQi * newMult
      });
    }
  }

  // Assigned attributes (rounds, counter, guard)
  if (newTpl === '精英') {
    if (state.enemyRounds !== 2) changes.push({ label: '回合数', type: 'assign', from: state.enemyRounds, to: 2 });
    if (state.enemyCounterTimes !== 2) changes.push({ label: '拆招次数', type: 'assign', from: state.enemyCounterTimes, to: 2 });
  } else if (newTpl === '大敌') {
    const xVal = Math.max(1, newX || 1);
    if (state.enemyRounds !== xVal) changes.push({ label: '回合数', type: 'assign', from: state.enemyRounds, to: xVal });
    if (state.enemyCounterTimes !== xVal) changes.push({ label: '拆招次数', type: 'assign', from: state.enemyCounterTimes, to: xVal });
    if (state.enemyGuard !== Math.max(0, xVal - 1)) changes.push({ label: '护体格', type: 'assign', from: state.enemyGuard, to: Math.max(0, xVal - 1) });
  } else if (newTpl === '杂兵' || newTpl === '普通') {
    if (state.enemyRounds !== 1) changes.push({ label: '回合数', type: 'assign', from: state.enemyRounds, to: 1 });
    if (state.enemyCounterTimes !== 1) changes.push({ label: '拆招次数', type: 'assign', from: state.enemyCounterTimes, to: 1 });
    if (state.enemyGuard !== 0) changes.push({ label: '护体格', type: 'assign', from: state.enemyGuard, to: 0 });
  }

  return changes;
}

export function getTemplateModified(state) {
  const tpl = state.enemyTemplate || '普通';
  const x = state.enemyTemplateX || 1;
  const result = {
    hp: state.enemyHP ?? 4,
    qi: state.enemyQi ?? 8,
    shentong: state.enemyShentong ?? 2,
    mifa: state.enemyMifa ?? 1,
    rounds: state.enemyRounds ?? 1,
    counter: state.enemyCounterTimes ?? 1,
    meditation: 1,
    guard: state.enemyGuard ?? 1
  };

  if (tpl === '精英') {
    result.hp = (state.enemyHP ?? 4) * 2;
    result.qi = (state.enemyQi ?? 8) * 2;
    result.shentong *= 2;
    result.mifa *= 2;
    result.guard = state.enemyGuard ?? 1;
  } else if (tpl === '大敌') {
    result.hp = (state.enemyHP ?? 4) * x;
    result.qi = (state.enemyQi ?? 8) * x;
    result.shentong *= x;
    result.mifa *= x;
    result.guard = state.enemyGuard ?? Math.max(0, x - 1);
  }
  if (tpl === '杂兵') result.guard = state.enemyGuard ?? 0;

  return result;
}

export function syncEnemyGridStates(cardState) {
  const mod = getTemplateModified(cardState);
  const obsession = getObsessionTrack(cardState);
  const hpState = [...(cardState.enemyHPState || [])];
  while (hpState.length < mod.hp) hpState.push('full');
  while (hpState.length > mod.hp) hpState.pop();

  const qiCount = mod.shentong * 2 + mod.mifa * 4;
  const qiState = [...(cardState.enemyResourceVersion !== 1 && cardState.enemyQiConversionState?.length
    ? cardState.enemyQiConversionState : cardState.enemyQiState || [])];
  while (qiState.length < qiCount) qiState.push('full');
  qiState.length = qiCount;

  const guardState = [...(cardState.enemyGuardState || [])];
  while (guardState.length < mod.guard) guardState.push('full');
  while (guardState.length > mod.guard) guardState.pop();

  const roundsState = [...(cardState.enemyRoundsState || [])];
  const roundCount = Math.max(1, Math.min(12, cardState.enemyRoundCount ?? 3));
  while (roundsState.length < mod.rounds * roundCount) roundsState.push('active');
  while (roundsState.length > mod.rounds * roundCount) roundsState.pop();

  const counterState = [...(cardState.enemyCounterState || [])];
  while (counterState.length < mod.counter * roundCount) counterState.push('active');
  while (counterState.length > mod.counter * roundCount) counterState.pop();

  const meditationState = [...(cardState.enemyMeditationState || [])];
  while (meditationState.length < mod.meditation * roundCount) meditationState.push('active');
  while (meditationState.length > mod.meditation * roundCount) meditationState.pop();

  const shentongState = [...(cardState.enemyShentongState || [])];
  while (shentongState.length < mod.shentong) shentongState.push('full');
  shentongState.length = mod.shentong;
  const mifaState = [...(cardState.enemyMifaState || [])];
  while (mifaState.length < mod.mifa) mifaState.push('full');
  mifaState.length = mod.mifa;

  return {
    ...cardState,
    ...(cardState.cardType === 'enemy' ? {
      enemyObsessionName: obsession.name,
      enemyObsessions: obsession.cells,
      enemyMeditationTimes: 1
    } : {}),
    enemyAttributePreset: cardState.cardType === 'enemy' && !cardState.enemyAttributePreset && !cardState.enemyAttributesCustomized
      ? '仙躯型' : cardState.enemyAttributePreset,
    enemyAttributes: cardState.cardType === 'enemy' && !cardState.enemyAttributePreset && !cardState.enemyAttributesCustomized
      ? getEnemyAttributePreset(cardState.enemyRealm) : cardState.enemyAttributes,
    enemyHPState: hpState,
    enemyQiState: qiState,
    enemyResourceVersion: 1,
    enemyGuardState: guardState,
    enemyRoundsState: roundsState,
    enemyCounterState: counterState,
    enemyMeditationState: meditationState,
    enemyShentongState: shentongState,
    enemyMifaState: mifaState,
    enemyShentongProgress: Math.max(0, Math.min(1, Math.trunc(Number(cardState.enemyShentongProgress) || 0))),
    enemyMifaProgress: Math.max(0, Math.min(3, Math.trunc(Number(cardState.enemyMifaProgress) || 0)))
  };
}
