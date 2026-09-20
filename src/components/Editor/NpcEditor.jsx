import React from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { RELATION_LABELS, NPC_FAVOR_LABELS } from '../../constants/defaultState';

export default function NpcEditor({ cardState, updateField }) {
  const facRelations = cardState.npcFacRelations || [];
  const pcRelations = cardState.npcPCRelations || [];
  const npcRelations = cardState.npcNPCRelations || [];

  // Faction relations handlers
  const handleAddFacRel = () => {
    updateField('npcFacRelations', [...facRelations, { targetName: '', relation: 4 }]);
  };
  const handleUpdateFacRel = (index, field, value) => {
    const next = [...facRelations];
    next[index] = { ...next[index], [field]: value };
    updateField('npcFacRelations', next);
  };
  const handleRemoveFacRel = (index) => {
    updateField('npcFacRelations', facRelations.filter((_, i) => i !== index));
  };

  // PC relations handlers
  const handleAddPCRel = () => {
    updateField('npcPCRelations', [...pcRelations, { targetName: '', factionRelation: 4, personRelation: 4 }]);
  };
  const handleUpdatePCRel = (index, field, value) => {
    const next = [...pcRelations];
    next[index] = { ...next[index], [field]: value };
    updateField('npcPCRelations', next);
  };
  const handleRemovePCRel = (index) => {
    updateField('npcPCRelations', pcRelations.filter((_, i) => i !== index));
  };

  // NPC-NPC relations handlers
  const handleAddNPCRel = () => {
    updateField('npcNPCRelations', [...npcRelations, { targetName: '', factionRelation: 4, personRelation: 4 }]);
  };
  const handleUpdateNPCRel = (index, field, value) => {
    const next = [...npcRelations];
    next[index] = { ...next[index], [field]: value };
    updateField('npcNPCRelations', next);
  };
  const handleRemoveNPCRel = (index) => {
    updateField('npcNPCRelations', npcRelations.filter((_, i) => i !== index));
  };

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

      {/* Relation: Faction */}
      <div className="form-group sub-items-group">
        <div className="sub-header">
          <label className="form-label">对各势力立场关系</label>
          <button type="button" className="btn-sub-add" onClick={handleAddFacRel}>
            <Plus size={13} />
            <span>添加势力立场</span>
          </button>
        </div>
        {facRelations.map((rel, idx) => (
          <div key={idx} className="sub-item-row">
            <input
              type="text"
              className="form-input flex-2"
              placeholder="势力名称（如：血魔教）"
              value={rel.targetName || ''}
              onChange={e => handleUpdateFacRel(idx, 'targetName', e.target.value)}
            />
            <select
              className="form-select flex-1"
              value={rel.relation ?? 4}
              onChange={e => handleUpdateFacRel(idx, 'relation', parseInt(e.target.value))}
            >
              {RELATION_LABELS.map((label, lIdx) => (
                <option key={lIdx} value={lIdx}>{label}</option>
              ))}
            </select>
            <button type="button" className="btn-item-del" onClick={() => handleRemoveFacRel(idx)}>
              <Trash2 size={14} />
            </button>
          </div>
        ))}
      </div>

      {/* Relation: PC (Players) */}
      <div className="form-group sub-items-group">
        <div className="sub-header">
          <label className="form-label">与玩家角色（PC）关系</label>
          <button type="button" className="btn-sub-add" onClick={handleAddPCRel}>
            <Plus size={13} />
            <span>添加玩家关系</span>
          </button>
        </div>
        {pcRelations.map((rel, idx) => (
          <div key={idx} className="sub-item-row">
            <input
              type="text"
              className="form-input flex-2"
              placeholder="玩家/队伍名（如：全体道友）"
              value={rel.targetName || ''}
              onChange={e => handleUpdatePCRel(idx, 'targetName', e.target.value)}
            />
            <select
              className="form-select flex-1"
              value={rel.factionRelation ?? 4}
              title="阵营立场关系"
              onChange={e => handleUpdatePCRel(idx, 'factionRelation', parseInt(e.target.value))}
            >
              <option disabled>— 阵营 —</option>
              {RELATION_LABELS.map((label, lIdx) => (
                <option key={lIdx} value={lIdx}>{label}</option>
              ))}
            </select>
            <select
              className="form-select flex-1"
              value={rel.personRelation ?? 4}
              title="个人私交好感"
              onChange={e => handleUpdatePCRel(idx, 'personRelation', parseInt(e.target.value))}
            >
              <option disabled>— 私交 —</option>
              {NPC_FAVOR_LABELS.map((label, lIdx) => (
                <option key={lIdx} value={lIdx}>{label}</option>
              ))}
            </select>
            <button type="button" className="btn-item-del" onClick={() => handleRemovePCRel(idx)}>
              <Trash2 size={14} />
            </button>
          </div>
        ))}
      </div>

      {/* Relation: other NPCs */}
      <div className="form-group sub-items-group">
        <div className="sub-header">
          <label className="form-label">与其它重要 NPC 关系</label>
          <button type="button" className="btn-sub-add" onClick={handleAddNPCRel}>
            <Plus size={13} />
            <span>添加人物因缘</span>
          </button>
        </div>
        {npcRelations.map((rel, idx) => (
          <div key={idx} className="sub-item-row">
            <input
              type="text"
              className="form-input flex-2"
              placeholder="NPC 名字（如：丹霞仙子）"
              value={rel.targetName || ''}
              onChange={e => handleUpdateNPCRel(idx, 'targetName', e.target.value)}
            />
            <select
              className="form-select flex-1"
              value={rel.factionRelation ?? 4}
              title="门派/立场关系"
              onChange={e => handleUpdateNPCRel(idx, 'factionRelation', parseInt(e.target.value))}
            >
              <option disabled>— 立场 —</option>
              {RELATION_LABELS.map((label, lIdx) => (
                <option key={lIdx} value={lIdx}>{label}</option>
              ))}
            </select>
            <select
              className="form-select flex-1"
              value={rel.personRelation ?? 4}
              title="个人私交好感"
              onChange={e => handleUpdateNPCRel(idx, 'personRelation', parseInt(e.target.value))}
            >
              <option disabled>— 私交 —</option>
              {NPC_FAVOR_LABELS.map((label, lIdx) => (
                <option key={lIdx} value={lIdx}>{label}</option>
              ))}
            </select>
            <button type="button" className="btn-item-del" onClick={() => handleRemoveNPCRel(idx)}>
              <Trash2 size={14} />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
