import React from 'react';
import RichText from '../../utils/markdown';
import { getTemplateModified } from '../../utils/enemyCalculations';
import { ENEMY_RESOURCE_RULES } from '../../utils/enemyResources';

export function EnemyResourcePoints({ cardState, onUpdateField, resource }) {
  const rule = ENEMY_RESOURCE_RULES[resource];
  const count = getTemplateModified(cardState)[resource];
  const values = cardState[rule.field] || [];
  return <div className={`resource-points-row ${resource}-resources`} role="group" aria-label={`${rule.name}点`}>
    <span className="resource-label">{rule.name}点</span>
    {count === 0 && <span className="track-hint">0</span>}
    {Array.from({ length: count }, (_, index) => {
      const status = values[index] || 'full';
      return <button key={index} type="button" className={`resource-point ${resource}-point state-${status}`}
        onClick={() => {
          const next = Array.from({ length: count }, (_, i) => values[i] || 'full');
          next[index] = status === 'damaged' ? 'full' : 'damaged';
          onUpdateField(rule.field, next);
        }}
        aria-label={`${rule.name}点 ${index + 1}，${status === 'damaged' ? '已扣除' : '可用'}`}
        aria-pressed={status === 'damaged'} title={`点击扣除或恢复${rule.name}点`} />;
    })}
  </div>;
}

export default function EnemyAbilities({ cardState, onUpdateField, secret = false }) {
  const abilities = (cardState.enemyExtraAbilities || []).filter(ability => (ability.type === 'secret') === secret);
  return <div className={`enemy-abilities-list ${secret ? 'enemy-secret-abilities' : 'enemy-normal-abilities'}`}>
    <div className="abilities-title">
      <span>{secret ? '秘法' : '术法'}</span>
      <EnemyResourcePoints cardState={cardState} onUpdateField={onUpdateField} resource={secret ? 'mifa' : 'shentong'} />
    </div>
    <div className="abilities-grid">
      {abilities.map((ability, index) => <div key={index} className={`ability-card ab-${ability.type === 'basic' ? 'basic' : secret ? 'secret' : 'normal'}`}>
        <div className="ability-card-header">
          <span className="ability-name">{ability.name || '招式'}</span>
          <span className="ability-type-badge">{ability.type === 'basic' ? '普攻' : secret ? '秘法' : '神通'}</span>
        </div>
        {ability.desc && <div className="ability-desc"><RichText text={ability.desc} /></div>}
      </div>)}
    </div>
  </div>;
}
