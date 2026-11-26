import React from 'react';
import { clampRelationScore, formatRelationScore } from '../../utils/relations';

export default function RelationList({ list = [] }) {
  const visible = list.filter(item => item.targetName?.trim());
  if (!visible.length) return null;
  return (
    <div className="preview-relations">
      <div className="meta-label">关系</div>
      {visible.map((item, index) => {
        const score = clampRelationScore(item.score);
        return (
          <div className="preview-relation" key={index}>
            <div className="preview-relation-heading"><span className="chip-name">{item.targetName}</span><span className="relation-score">{formatRelationScore(score)}</span></div>
            <div className="relation-meter" role="meter" aria-label={`与${item.targetName}的关系`} aria-valuemin={-6} aria-valuemax={6} aria-valuenow={score}>
              <span className="relation-meter-fill" style={{ left: `${score < 0 ? (score + 6) / 12 * 100 : 50}%`, width: `${Math.abs(score) / 12 * 100}%`, background: score < 0 ? 'var(--color-accent)' : 'var(--color-primary)' }} />
              <span className="relation-meter-dot" style={{ left: `${(score + 6) / 12 * 100}%` }} />
            </div>
            <div className="relation-axis"><span>-6</span><span>0</span><span>+6</span></div>
            {item.tag && <div className="preview-relation-tag">{item.tag}</div>}
          </div>
        );
      })}
    </div>
  );
}
