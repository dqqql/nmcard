import React from 'react';
import { Plus, Trash2 } from 'lucide-react';

export default function StrongholdEditor({ cardState, updateField }) {
  const allies = cardState.strAllies || [];

  const handleAddAlly = () => {
    const next = [...allies, { name: '', desc: '' }];
    updateField('strAllies', next);
  };

  const handleUpdateAlly = (index, field, value) => {
    const next = [...allies];
    next[index] = { ...next[index], [field]: value };
    updateField('strAllies', next);
  };

  const handleRemoveAlly = (index) => {
    const next = allies.filter((_, i) => i !== index);
    updateField('strAllies', next);
  };

  return (
    <div className="editor-section">
      <div className="section-title">据点属性</div>

      <div className="form-group">
        <label className="form-label">据点防御难度</label>
        <input
          type="number"
          className="form-input"
          min={1}
          max={35}
          value={cardState.strDifficulty ?? 8}
          onChange={e => updateField('strDifficulty', parseInt(e.target.value) || 0)}
        />
      </div>

      {/* Allies / Guards */}
      <div className="form-group sub-items-group">
        <div className="sub-header">
          <label className="form-label">镇守盟友 / 阵法护卫</label>
          <button
            type="button"
            className="btn-sub-add"
            onClick={handleAddAlly}
          >
            <Plus size={13} />
            <span>添加盟友/守卫</span>
          </button>
        </div>

        {allies.map((ally, idx) => (
          <div key={idx} className="sub-item-block">
            <div className="sub-item-header">
              <input
                type="text"
                className="form-input sub-name-input"
                placeholder="守卫/盟友名（如：守山长老、破煞傀儡）"
                value={ally.name || ''}
                onChange={e => handleUpdateAlly(idx, 'name', e.target.value)}
              />
              <button
                type="button"
                className="btn-item-del"
                onClick={() => handleRemoveAlly(idx)}
                title="删除"
              >
                <Trash2 size={14} />
              </button>
            </div>
            <textarea
              className="form-textarea"
              rows={2}
              placeholder="盟友能力、守御机制或特殊剧情..."
              value={ally.desc || ''}
              onChange={e => handleUpdateAlly(idx, 'desc', e.target.value)}
            />
          </div>
        ))}
      </div>
    </div>
  );
}
