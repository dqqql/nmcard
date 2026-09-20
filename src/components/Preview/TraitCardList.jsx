import React from 'react';
import RichText from '../../utils/markdown';

export default function TraitCardList({ traits = [] }) {
  if (!traits || traits.length === 0) return null;

  return (
    <div className="preview-traits-container">
      <div className="traits-column-header">
        <span className="traits-title">特性与秘录</span>
        <span className="traits-count">共 {traits.length} 项</span>
      </div>

      <div className="traits-grid">
        {traits.map((trait, idx) => {
          const isActive = (trait.status || 'active') === 'active';
          return (
            <div
              key={idx}
              className={`preview-trait-item ${isActive ? 'is-active' : 'is-inactive'}`}
            >
              <div className="trait-item-head">
                <div className="trait-item-title-wrap">
                  <span className="trait-item-name">{trait.name || '特性'}</span>
                  <span className="trait-item-kind">[{trait.type || '被动'}]</span>
                </div>

                <div className="trait-item-badges">
                  {trait.cost > 0 && (
                    <span className="trait-cost-badge">
                      消耗 {trait.cost} {trait.costType || '历练点'}
                    </span>
                  )}
                  <span className={`trait-status-dot ${isActive ? 'active' : 'inactive'}`} />
                </div>
              </div>

              {trait.desc && (
                <div className="trait-item-body">
                  <RichText text={trait.desc} />
                </div>
              )}

              {trait.flavor && (
                <div className="trait-item-flavor">
                  <RichText text={trait.flavor} />
                </div>
              )}

              {trait.source && (
                <div className="trait-item-source">
                  <span>来源：{trait.source}</span>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
