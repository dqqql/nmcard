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
    if (state.enemyGuard !== 2) changes.push({ label: '护体格', type: 'assign', from: state.enemyGuard, to: 2 });
  } else if (newTpl === '杂兵' || newTpl === '普通') {
    if (state.enemyRounds !== 1) changes.push({ label: '回合数', type: 'assign', from: state.enemyRounds, to: 1 });
    if (state.enemyCounterTimes !== 1) changes.push({ label: '拆招次数', type: 'assign', from: state.enemyCounterTimes, to: 1 });
    if (state.enemyGuard !== 1) changes.push({ label: '护体格', type: 'assign', from: state.enemyGuard, to: 1 });
  }

  return changes;
}

export function getTemplateModified(state) {
  const tpl = state.enemyTemplate || '普通';
  const x = state.enemyTemplateX || 1;
  const result = {
    hp: state.enemyHP || 4,
    qi: state.enemyQi || 8,
    rounds: state.enemyRounds || 1,
    counter: state.enemyCounterTimes || 1,
    meditation: state.enemyMeditationTimes || 1,
    guard: state.enemyGuard || 1,
    check: state.enemyCheckValue || 3
  };

  if (tpl === '精英') {
    result.hp = (state.enemyHP || 4) * 2;
    result.qi = (state.enemyQi || 8) * 2;
  } else if (tpl === '大敌') {
    result.hp = (state.enemyHP || 4) * x;
    result.qi = (state.enemyQi || 8) * x;
    result.guard = state.enemyGuard || 2;
    result.check = (state.enemyCheckValue || 3) + 1;
  }

  return result;
}

export function syncEnemyGridStates(cardState) {
  const mod = getTemplateModified(cardState);
  const hpState = [...(cardState.enemyHPState || [])];
  while (hpState.length < mod.hp) hpState.push('full');
  while (hpState.length > mod.hp) hpState.pop();

  const qiState = [...(cardState.enemyQiState || [])];
  while (qiState.length < mod.qi) qiState.push('full');
  while (qiState.length > mod.qi) qiState.pop();

  const guardState = [...(cardState.enemyGuardState || [])];
  while (guardState.length < mod.guard) guardState.push('full');
  while (guardState.length > mod.guard) guardState.pop();

  const roundsState = [...(cardState.enemyRoundsState || [])];
  while (roundsState.length < mod.rounds) roundsState.push('active');
  while (roundsState.length > mod.rounds) roundsState.pop();

  const counterState = [...(cardState.enemyCounterState || [])];
  while (counterState.length < mod.counter) counterState.push('active');
  while (counterState.length > mod.counter) counterState.pop();

  const meditationState = [...(cardState.enemyMeditationState || [])];
  while (meditationState.length < mod.meditation) meditationState.push('active');
  while (meditationState.length > mod.meditation) meditationState.pop();

  return {
    ...cardState,
    enemyHPState: hpState,
    enemyQiState: qiState,
    enemyGuardState: guardState,
    enemyRoundsState: roundsState,
    enemyCounterState: counterState,
    enemyMeditationState: meditationState
  };
}
