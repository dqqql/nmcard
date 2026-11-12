import React from 'react';
import { Circle, X } from 'lucide-react';
import RichText from '../../utils/markdown';
import { normalizeTraitType, normalizeTraitCostType } from '../../constants/defaultState';

export default function TraitCardList({ traits = [], onToggleTrait }) {
  if (!traits || traits.length === 0) return null;

  return (
    <div className="preview-traits-container">
      <div className="traits-column-header">
        <span className="traits-title">特性</span>
        <span className="traits-count">共 {traits.length} 项</span>
      </div>

      <div className="traits-grid">
        {traits.map((trait, idx) => {
          const isActive = (trait.status || 'active') === 'active';
          const displayType = normalizeTraitType(trait.type);
          const displayCostType = normalizeTraitCostType(trait.costType);
          return (
            <div
              key={idx}
              className={`preview-trait-item ${isActive ? 'is-active' : 'is-inactive'}`}
            >
              <div className="trait-item-head">
                <div className="trait-item-title-wrap">
                  <span className="trait-item-name">{trait.name || '特性'}</span>
                  <span className="trait-item-kind">[{displayType}]</span>
                </div>

                <div className="trait-item-badges">
                  {trait.cost > 0 && (
                    <span className="trait-cost-badge">
                      消耗 {trait.cost} {displayCostType}
                    </span>
                  )}
                  <button
                    type="button"
                    className={`trait-status-toggle ${isActive ? 'active' : 'inactive'}`}
                    onClick={() => onToggleTrait && onToggleTrait(idx)}
                    title={isActive ? '当前状态：激活（点击禁用）' : '当前状态：禁用（点击激活）'}
                    aria-label={isActive ? '激活（点击禁用）' : '禁用（点击激活）'}
                    aria-pressed={isActive}
                  >
                    <Circle size={12} strokeWidth={2.6} className="trait-icon-active" aria-hidden="true" />
                    <X size={13} strokeWidth={2.6} className="trait-icon-inactive" aria-hidden="true" />
                  </button>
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
