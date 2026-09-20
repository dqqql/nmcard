import React from 'react';

export default function EnvironmentEditor({ cardState, updateField }) {
  return (
    <div className="editor-section">
      <div className="section-title">环境属性</div>

      <div className="form-row">
        <div className="form-group flex-1">
          <label className="form-label">环境类型</label>
          <select
            className="form-select"
            value={cardState.envType || '险境'}
            onChange={e => updateField('envType', e.target.value)}
          >
            <option value="探索">探索</option>
            <option value="社交">社交</option>
            <option value="险境">险境</option>
            <option value="事件">事件</option>
          </select>
        </div>

        <div className="form-group flex-1">
          <label className="form-label">环境检定难度</label>
          <input
            type="number"
            className="form-input"
            min={1}
            max={35}
            value={cardState.envDifficulty ?? 10}
            onChange={e => updateField('envDifficulty', parseInt(e.target.value) || 0)}
          />
        </div>
      </div>

      <div className="form-group">
        <label className="form-label">
          潜在风险
          <small className="form-sub-hint">（以顿号分隔）</small>
        </label>
        <input
          type="text"
          className="form-input"
          value={cardState.envRisks || ''}
          placeholder="例如：血魔狼、赤红鹰、毒雾暗穴"
          onChange={e => updateField('envRisks', e.target.value)}
        />
      </div>
    </div>
  );
}
