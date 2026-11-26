import React from 'react';
import RelationsEditor from './RelationsEditor';

export default function FactionEditor({ cardState, updateField }) {
  return (
    <div className="editor-section">
      <div className="section-title">势力属性</div>

      <div className="form-row">
        <div className="form-group flex-1">
          <label className="form-label">势力难度</label>
          <input
            type="number"
            className="form-input"
            min={1}
            max={35}
            value={cardState.facDifficulty ?? 12}
            onChange={e => updateField('facDifficulty', parseInt(e.target.value) || 0)}
          />
        </div>
      </div>

      <div className="form-row">
        <div className="form-group flex-1">
          <label className="form-label">潜在风险</label>
          <input
            type="text"
            className="form-input"
            value={cardState.facRisks || ''}
            placeholder="例如：魔修探子渗透、灵矿争端"
            onChange={e => updateField('facRisks', e.target.value)}
          />
        </div>
        <div className="form-group flex-1">
          <label className="form-label">潜在盟友</label>
          <input
            type="text"
            className="form-input"
            value={cardState.facAllies || ''}
            placeholder="例如：天剑门、万法宗"
            onChange={e => updateField('facAllies', e.target.value)}
          />
        </div>
      </div>

      <div className="form-row">
        <div className="form-group flex-1">
          <label className="form-label">常驻地点</label>
          <input
            type="text"
            className="form-input"
            value={cardState.facLocation || ''}
            placeholder="例如：青云山宗门主脉"
            onChange={e => updateField('facLocation', e.target.value)}
          />
        </div>
        <div className="form-group flex-1">
          <label className="form-label">关键 NPC</label>
          <input
            type="text"
            className="form-input"
            value={cardState.facKeyNPCs || ''}
            placeholder="例如：掌门玄明子、刑罚堂长老"
            onChange={e => updateField('facKeyNPCs', e.target.value)}
          />
        </div>
      </div>

      <RelationsEditor cardState={cardState} updateField={updateField} />
    </div>
  );
}
