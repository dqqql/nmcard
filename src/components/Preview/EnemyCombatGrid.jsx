import React from 'react';
import { Heart, Zap, Shield, RotateCcw } from 'lucide-react';
import RichText from '../../utils/markdown';
import { getTemplateModified } from '../../utils/enemyCalculations';

export default function EnemyCombatGrid({ cardState, onUpdateField }) {
  const mod = getTemplateModified(cardState);
  const hpUnit = cardState.enemyHPUnit || 20;

  const hpState = cardState.enemyHPState || [];
  const qiState = cardState.enemyQiState || [];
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

  // Toggle Qi cell: full -> damaged (used) -> full
  const toggleQiCell = (idx) => {
    const next = [...qiState];
    const curr = next[idx] || 'full';
    next[idx] = curr === 'full' ? 'damaged' : 'full';
    onUpdateField('enemyQiState', next);
  };

  // Toggle Guard cell: full -> broken -> full
  const toggleGuardCell = (idx) => {
    const next = [...guardState];
    const curr = next[idx] || 'full';
    next[idx] = curr === 'full' ? 'broken' : 'full';
    onUpdateField('enemyGuardState', next);
  };

  // Reset combat tracks to all full
  const resetCombatCells = () => {
    onUpdateField('enemyHPState', Array(mod.hp).fill('full'));
    onUpdateField('enemyQiState', Array(mod.qi).fill('full'));
    onUpdateField('enemyGuardState', Array(mod.guard).fill('full'));
    onUpdateField('enemyRoundsState', Array(mod.rounds).fill('active'));
    onUpdateField('enemyCounterState', Array(mod.counter).fill('active'));
    onUpdateField('enemyMeditationState', Array(mod.meditation).fill('active'));
  };

  // Abilities
  const abilities = cardState.enemyExtraAbilities || [];

  return (
    <div className="enemy-combat-container">
      <div className="combat-stats-header">
        <div className="combat-stat-pill">
          <span className="pill-label">检定值</span>
          <span className="pill-value">{mod.check}</span>
        </div>
        <div className="combat-stat-pill">
          <span className="pill-label">战斗难度</span>
          <span className="pill-value">{cardState.enemyDifficulty ?? 9}</span>
        </div>
        <div className="combat-stat-pill">
          <span className="pill-label">行动/拆招/调息</span>
          <span className="pill-value">
            {mod.rounds}动 / {mod.counter}拆 / {mod.meditation}息
          </span>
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

      {/* HP Track */}
      <div className="combat-track-row">
        <div className="track-label-wrap">
          <span className="track-name">
            <Heart size={14} className="text-accent inline-icon" />
            气血格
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
                title={`气血格 #${idx + 1}：点击切换 (当前: ${state === 'full' ? '满' : state === 'damaged' ? '半损' : '破损'})`}
              >
                <span className="cell-num">{idx + 1}</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Qi Track */}
      <div className="combat-track-row">
        <div className="track-label-wrap">
          <span className="track-name">
            <Zap size={14} className="text-warning inline-icon" />
            灵气格
          </span>
          <span className="track-hint">（共 {mod.qi} 格）</span>
        </div>
        <div className="grid-cells-wrap">
          {Array.from({ length: mod.qi }).map((_, idx) => {
            const state = qiState[idx] || 'full';
            return (
              <div
                key={idx}
                className={`combat-cell cell-qi state-${state}`}
                onClick={() => toggleQiCell(idx)}
                title={`灵气格 #${idx + 1}：点击消耗/恢复`}
              >
                <span className="cell-num">{idx + 1}</span>
              </div>
            );
          })}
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

      {/* Extra Abilities */}
      {abilities.length > 0 && (
        <div className="enemy-abilities-list">
          <div className="abilities-title">神通 / 秘法动作</div>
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
