import React from 'react';
import { RELATION_LABELS, NPC_FAVOR_LABELS } from '../../constants/defaultState';

export function getRelationClass(relationVal) {
  if (relationVal <= 1) return 'rel-deadly';     // 死敌, 交战
  if (relationVal <= 3) return 'rel-hostile';    // 敌对, 不和
  if (relationVal === 4) return 'rel-neutral';   // 无关
  if (relationVal <= 6) return 'rel-friendly';   // 相识/初识, 友善
  return 'rel-allied';                           // 合作, 同盟, 知己, 至交
}

export function RelationChip({ name, relation, relationType, isNpc = false }) {
  if (!name) return null;
  const labels = isNpc ? NPC_FAVOR_LABELS : RELATION_LABELS;
  const label = labels[relation] || '中立';
  const relClass = getRelationClass(relation ?? 4);

  return (
    <div className={`relation-chip ${relClass}`}>
      <span className="chip-name">{name}</span>
      {relationType && <span className="chip-type-tag">[{relationType === 'person' ? '人物' : '势力'}]</span>}
      <span className="chip-badge">{label}</span>
    </div>
  );
}

export default function RelationList({ list = [], title, isNpc = false }) {
  if (!list || list.length === 0) return null;

  return (
    <div className="preview-meta-row relation-list-row">
      <span className="meta-label">{title}</span>
      <div className="relation-chips-wrap">
        {list.map((item, idx) => (
          <RelationChip
            key={idx}
            name={item.targetName}
            relation={item.relation ?? item.personRelation ?? item.factionRelation}
            relationType={item.relationType}
            isNpc={isNpc}
          />
        ))}
      </div>
    </div>
  );
}
