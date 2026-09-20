import React from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { RELATION_LABELS } from '../../constants/defaultState';

export default function FactionEditor({ cardState, updateField }) {
  const otherRelations = cardState.facOtherRelations || [];

  const handleAddOtherRelation = () => {
    const next = [...otherRelations, { targetName: '', relation: 4, relationType: 'faction' }];
    updateField('facOtherRelations', next);
  };

  const handleUpdateOtherRelation = (index, field, value) => {
    const next = [...otherRelations];
    next[index] = { ...next[index], [field]: value };
    updateField('facOtherRelations', next);
  };

  const handleRemoveOtherRelation = (index) => {
    const next = otherRelations.filter((_, i) => i !== index);
    updateField('facOtherRelations', next);
  };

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

        <div className="form-group flex-1">
          <label className="form-label">默认关系（对玩家）</label>
          <select
            className="form-select"
            value={cardState.facRelation ?? -1}
            onChange={e => updateField('facRelation', parseInt(e.target.value))}
          >
            <option value={-1}>— 未指定 —</option>
            {RELATION_LABELS.map((label, idx) => (
              <option key={idx} value={idx}>{label}</option>
            ))}
          </select>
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

      {/* Other Relations */}
      <div className="form-group sub-items-group">
        <div className="sub-header">
          <label className="form-label">与其它势力/人物的关系</label>
          <button
            type="button"
            className="btn-sub-add"
            onClick={handleAddOtherRelation}
          >
            <Plus size={13} />
            <span>添加关系</span>
          </button>
        </div>

        {otherRelations.map((rel, idx) => (
          <div key={idx} className="sub-item-row">
            <input
              type="text"
              className="form-input flex-2"
              placeholder="对象名称"
              value={rel.targetName || ''}
              onChange={e => handleUpdateOtherRelation(idx, 'targetName', e.target.value)}
            />
            <select
              className="form-select flex-1"
              value={rel.relationType || 'faction'}
              onChange={e => handleUpdateOtherRelation(idx, 'relationType', e.target.value)}
            >
              <option value="faction">势力</option>
              <option value="person">人物</option>
            </select>
            <select
              className="form-select flex-1"
              value={rel.relation ?? 4}
              onChange={e => handleUpdateOtherRelation(idx, 'relation', parseInt(e.target.value))}
            >
              {RELATION_LABELS.map((label, lIdx) => (
                <option key={lIdx} value={lIdx}>{label}</option>
              ))}
            </select>
            <button
              type="button"
              className="btn-item-del"
              onClick={() => handleRemoveOtherRelation(idx)}
              title="删除此关系"
            >
              <Trash2 size={14} />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
