import React from 'react';
import { Heart, Zap, Shield, RotateCcw } from 'lucide-react';
import RichText from '../../utils/markdown';
import { getTemplateModified, getEnemyAttributePreset, ENEMY_ATTRIBUTE_LABELS } from '../../utils/enemyCalculations';
import { getObsessionTrack, nextObsessionStatus, OBSESSION_LABELS, OBSESSION_MARKS } from '../../utils/enemyObsessions';

export default function EnemyCombatGrid({ cardState, onUpdateField }) {
  const mod = getTemplateModified(cardState);
  const hpUnit = cardState.enemyHPUnit || 20;
  const obsession = getObsessionTrack(cardState);
  const obsessionName = obsession.name || '执念';
  const toggleObsessionCell = (index) => {
    const next = [...obsession.cells];
    next[index] = { ...next[index], status: nextObsessionStatus(next[index].status) };
    onUpdateField('enemyObsessions', next);
  };

  const hpState = cardState.enemyHPState || [];
  const shentongState = cardState.enemyShentongState || [];
  const mifaState = cardState.enemyMifaState || [];
  const conversionState = cardState.enemyQiConversionState || [];
  const guardState = cardState.enemyGuardState || [];

  const roundsState = cardState.enemyRoundsState || [];
  const counterState = cardState.enemyCounterState || [];
  const meditationState = cardState.enemyMeditationState || [];

  // Toggle HP cell: full -> damaged -> broken -> full
  const toggleHpCell = (idx) => {
    const next = [...hpState];
    const curr = next[idx] || 'full';
    next[idx] = curr === 'full' ? 'damaged' : curr === 'damaged' ? 'broken' : 'full';
    onUpdateField('enemyHPState', next);
  };

  const toggleResourceCell = (field, values, idx) => {
    const next = [...values];
    next[idx] = (next[idx] || 'full') === 'full' ? 'damaged' : 'full';
    onUpdateField(field, next);
  };

  // Toggle Guard cell: full -> broken -> full
  const toggleGuardCell = (idx) => {
    const next = [...guardState];
    const curr = next[idx] || 'full';
    next[idx] = curr === 'full' ? 'broken' : 'full';
    onUpdateField('enemyGuardState', next);
  };

  // Toggle Action/Counter/Meditation cell: active -> used -> active
  const toggleActionCell = (fieldKey, stateArr, idx) => {
    const next = [...stateArr];
    const curr = next[idx] || 'active';
    next[idx] = curr === 'active' ? 'used' : 'active';
    onUpdateField(fieldKey, next);
  };

  // Reset combat tracks to all full
  const resetCombatCells = () => {
    onUpdateField('enemyHPState', Array(mod.hp).fill('full'));
    onUpdateField('enemyShentongState', Array(mod.shentong).fill('full'));
    onUpdateField('enemyMifaState', Array(mod.mifa).fill('full'));
    onUpdateField('enemyQiConversionState', Array((mod.shentong + mod.mifa * 2) * qiPerPoint).fill('full'));
    onUpdateField('enemyGuardState', Array(mod.guard).fill('full'));
    onUpdateField('enemyRoundsState', Array(roundCount * mod.rounds).fill('active'));
    onUpdateField('enemyCounterState', Array(roundCount * mod.counter).fill('active'));
    onUpdateField('enemyMeditationState', Array(roundCount * mod.meditation).fill('active'));
  };
  const roundCount = Math.max(1, Math.min(12, cardState.enemyRoundCount ?? 3));
  const qiPerPoint = ['金丹', '元婴', '化神'].includes(cardState.enemyRealm) ? 3 : 2;
  const actionTracks = [
    { key: 'enemyRoundsState', label: '行动', count: mod.rounds, stateArr: roundsState, cellClass: 'cell-rounds' },
    { key: 'enemyCounterState', label: '拆招', count: mod.counter, stateArr: counterState, cellClass: 'cell-counter' },
    ...(cardState.enemyTemplate === '大敌' ? [{ key: 'enemyMeditationState', label: '调息', count: mod.meditation, stateArr: meditationState, cellClass: 'cell-meditation' }] : [])
  ];

  // Abilities
  const abilities = cardState.enemyExtraAbilities || [];

  return (
    <div className="enemy-combat-container">
      <div className="combat-stats-header">
        <div className="combat-stat-pill">
          <span className="pill-label">难度</span>
          <span className="pill-value">{cardState.enemyDifficulty ?? 9}</span>
        </div>
        <button
          type="button"
          className="combat-reset-btn no-export"
          onClick={resetCombatCells}
          title="重置满血满气状态"
        >
          <RotateCcw size={12} />
          <span>重置状态</span>
        </button>
      </div>

      <div className="enemy-attributes-preview" aria-label="敌人四项属性">
        {ENEMY_ATTRIBUTE_LABELS.map((label, idx) =>
          <span key={label}><strong>{label}</strong> {(cardState.enemyAttributes || getEnemyAttributePreset(cardState.enemyRealm, cardState.enemyAttributePreset))[idx] ?? 0}</span>)}
      </div>

      {obsession.cells.length > 0 && (
        <div className="enemy-obsessions-preview">
          <div className="obsession-track-heading">{obsessionName}</div>
          <div className="obsessions-grid" role="group" aria-label={obsessionName}>
            {obsession.cells.map((cell, index) => (
              <button type="button" key={index}
                className={`obsession-card is-${cell.status}`}
                onClick={() => toggleObsessionCell(index)}
                title={`${obsessionName} 第${index + 1}格：${OBSESSION_LABELS[cell.status]}；点击切换为空白、勾或叉`}
                aria-label={`${obsessionName} 第${index + 1}格，${OBSESSION_LABELS[cell.status]}`}>
                {OBSESSION_MARKS[cell.status]}
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="combat-turns">
        <div className="turns-heading">行动与拆招记录 · 每轮可单独标记</div>
        {Array.from({ length: roundCount }, (_, round) => (
          <div className="combat-turn-row" key={round}>
            <span className="combat-turn-label">第{['一', '二', '三', '四', '五', '六', '七', '八', '九', '十', '十一', '十二'][round]}轮</span>
            {actionTracks.map(track => (
              <div className="combat-action-group" key={track.key}>
                <span className="action-group-label">{track.label}</span>
                <div className="action-cells-wrap">
                  {Array.from({ length: track.count }, (_, idx) => {
                    const position = round * track.count + idx;
                    const state = track.stateArr[position] || 'active';
                    return <button type="button" key={idx}
                      className={`combat-cell cell-action ${track.cellClass} state-${state}`}
                      onClick={() => toggleActionCell(track.key, track.stateArr, position)}
                      title={`第${round + 1}轮${track.label} ${idx + 1}：点击标记或擦除`}
                      aria-label={`第${round + 1}轮${track.label} ${idx + 1} ${state === 'active' ? '可用' : '已用'}`} />;
                  })}
                </div>
              </div>
            ))}
          </div>
        ))}
      </div>

      {/* HP Track */}
      <div className="combat-track-row">
        <div className="track-label-wrap">
          <span className="track-name">
            <Heart size={14} className="text-accent inline-icon" />
            血量格
          </span>
          <span className="track-hint">（每格 {hpUnit} 点 · 共 {mod.hp * hpUnit} 点）</span>
        </div>
        <div className="grid-cells-wrap">
          {Array.from({ length: mod.hp }).map((_, idx) => {
            const state = hpState[idx] || 'full';
            return (
              <div
                key={idx}
                className={`combat-cell cell-hp state-${state}`}
                onClick={() => toggleHpCell(idx)}
                title={`血量格 #${idx + 1}：点击切换 (当前: ${state === 'full' ? '满' : state === 'damaged' ? '半损' : '破损'})`}
              >
                <span className="cell-num">{idx + 1}</span>
              </div>
            );
          })}
        </div>
      </div>

      <div className="combat-track-row">
        <div className="track-label-wrap"><span className="track-name"><Zap size={14} className="text-warning inline-icon" />神通点 / 秘法点</span>
          <span className="track-hint">1 秘法点 = 2 神通点；1 神通点 = {qiPerPoint} 灵气格</span></div>
        <div className="resource-points-row">
          <span className="resource-label">神通</span>
          {Array.from({ length: mod.shentong }, (_, idx) => <button key={idx} type="button"
            className={`resource-point shentong-point state-${shentongState[idx] || 'full'}`}
            onClick={() => toggleResourceCell('enemyShentongState', shentongState, idx)}
            aria-label={`神通点 ${idx + 1}，${shentongState[idx] === 'damaged' ? '已扣除' : '可用'}`}
            title="点击扣除或恢复神通点" />)}
          <span className="resource-label">秘法</span>
          {Array.from({ length: mod.mifa }, (_, idx) => <button key={idx} type="button"
            className={`resource-point mifa-point state-${mifaState[idx] || 'full'}`}
            onClick={() => toggleResourceCell('enemyMifaState', mifaState, idx)}
            aria-label={`秘法点 ${idx + 1}，${mifaState[idx] === 'damaged' ? '已扣除' : '可用'}`}
            title="点击扣除或恢复秘法点" />)}
        </div>
        <div className="resource-conversion">
          <span className="resource-label">灵气折算</span>
          <div className="grid-cells-wrap">
            {Array.from({ length: (mod.shentong + mod.mifa * 2) * qiPerPoint }, (_, idx) =>
              <button key={idx} type="button"
                className={`combat-cell cell-qi state-${conversionState[idx] || 'full'}`}
                onClick={() => toggleResourceCell('enemyQiConversionState', conversionState, idx)}
                aria-label={`灵气格 ${idx + 1}，${conversionState[idx] === 'damaged' ? '已扣除' : '可用'}`}
                title="点击标记或擦除已扣除的灵气格" />)}
          </div>
        </div>
      </div>

      {/* Guard Track */}
      {mod.guard > 0 && (
        <div className="combat-track-row">
          <div className="track-label-wrap">
            <span className="track-name">
              <Shield size={14} className="text-info inline-icon" />
              护体格
            </span>
            <span className="track-hint">（破罡即碎）</span>
          </div>
          <div className="grid-cells-wrap">
            {Array.from({ length: mod.guard }).map((_, idx) => {
              const state = guardState[idx] || 'full';
              return (
                <div
                  key={idx}
                  className={`combat-cell cell-guard state-${state}`}
                  onClick={() => toggleGuardCell(idx)}
                  title={`护体格 #${idx + 1}：点击击碎/恢复`}
                >
                  <span className="cell-num">{idx + 1}</span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {cardState.enemyTemplate === '大敌' && mod.meditation > 0 && (
        <p className="combat-rule-note">调息：轻巧动作，恢复等同于上限一半的神通点与秘法点。</p>
      )}

      {/* Extra Abilities */}
      {abilities.length > 0 && (
        <div className="enemy-abilities-list">
          <div className="abilities-title">术法</div>
          <div className="abilities-grid">
            {abilities.map((ab, idx) => {
              const typeClass =
                ab.type === 'basic' ? 'ab-basic' : ab.type === 'secret' ? 'ab-secret' : 'ab-normal';
              const typeText =
                ab.type === 'basic' ? '普攻' : ab.type === 'secret' ? '秘法' : '神通';
              return (
                <div key={idx} className={`ability-card ${typeClass}`}>
                  <div className="ability-card-header">
                    <span className="ability-name">{ab.name || '招式'}</span>
                    <span className="ability-type-badge">{typeText}</span>
                  </div>
                  {ab.desc && (
                    <div className="ability-desc">
                      <RichText text={ab.desc} />
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
