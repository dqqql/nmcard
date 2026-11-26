import React from 'react';
import RelationsEditor from './RelationsEditor';

export default function NpcEditor({ cardState, updateField }) {
  return (
    <div className="editor-section">
      <div className="section-title">NPC 人物属性与因缘关系</div>

      <div className="form-row">
        <div className="form-group flex-2">
          <label className="form-label">所属门派 / 归属势力</label>
          <input
            type="text"
            className="form-input"
            value={cardState.npcAffiliation || ''}
            placeholder="例如：青云宗外门"
            onChange={e => updateField('npcAffiliation', e.target.value)}
          />
        </div>

        <div className="form-group flex-1">
          <label className="form-label">修为境界</label>
          <select
            className="form-select"
            value={cardState.npcRealm || '筑基'}
            onChange={e => updateField('npcRealm', e.target.value)}
          >
            <option value="练气">练气</option>
            <option value="筑基">筑基</option>
            <option value="金丹">金丹</option>
            <option value="元婴">元婴</option>
            <option value="化神">化神</option>
          </select>
        </div>
      </div>

      <div className="form-row">
        <div className="form-group flex-1">
          <label className="form-label">表面行动动机</label>
          <input
            type="text"
            className="form-input"
            value={cardState.npcMotive || ''}
            placeholder="例如：寻求延寿丹药、护持家族子弟"
            onChange={e => updateField('npcMotive', e.target.value)}
          />
        </div>

        <div className="form-group flex-1">
          <label className="form-label">性格特质（顿号分隔）</label>
          <input
            type="text"
            className="form-input"
            value={cardState.npcTraits || ''}
            placeholder="例如：深藏不露、精打细算、重诺轻生"
            onChange={e => updateField('npcTraits', e.target.value)}
          />
        </div>
      </div>

      <RelationsEditor cardState={cardState} updateField={updateField} />
    </div>
  );
}
