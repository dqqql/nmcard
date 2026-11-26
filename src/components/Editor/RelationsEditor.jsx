import React, { useId } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { clampRelationScore, formatRelationScore, getRelations } from '../../utils/relations';

export default function RelationsEditor({ cardState, updateField }) {
  const id = useId();
  const list = getRelations(cardState);
  const key = cardState.cardType === 'faction' ? 'facRelations' : 'npcRelations';
  const update = (index, field, value) => updateField(key, list.map((item, i) => i === index ? { ...item, [field]: value } : item));
  return (
    <div className="form-group sub-items-group">
      <div className="sub-header">
        <div className="section-title">关系</div>
        <button type="button" className="btn-sub-add" onClick={() => updateField(key, [...list, { targetName: '', targetType: 'pc', score: 0, tag: '' }])}><Plus size={13} /><span>添加关系</span></button>
      </div>
      <p className="relation-help">记录与势力、玩家或 NPC 的关系，数值为 -6 至 +6；用标签补充具体内容。</p>
      {list.length === 0 && <p className="relation-help">暂无关系，点击「添加关系」开始记录。</p>}
      {list.map((item, index) => {
        const prefix = `${id}-${index}`;
        return (
          <div className="sub-item-block relation-editor-item" key={index}>
            <div className="relation-editor-fields">
              <label className="form-group flex-2">对象名称<input className="form-input" value={item.targetName || ''} placeholder="如：血魔教、全队道友" onChange={e => update(index, 'targetName', e.target.value)} /></label>
              <label className="form-group flex-1">对象类型<select className="form-select" value={item.targetType || 'npc'} onChange={e => update(index, 'targetType', e.target.value)}><option value="faction">势力</option><option value="pc">玩家</option><option value="npc">NPC</option></select></label>
              <button type="button" className="btn-item-del" title="删除此关系" aria-label={`删除与${item.targetName || '未命名对象'}的关系`} onClick={() => updateField(key, list.filter((_, i) => i !== index))}><Trash2 size={14} /></button>
            </div>
            <div className="relation-score-heading"><label htmlFor={`${prefix}-score`}>关系数值</label><output htmlFor={`${prefix}-score`}>{formatRelationScore(item.score)}</output></div>
            <input id={`${prefix}-score`} className="relation-slider" type="range" min="-6" max="6" step="1" value={clampRelationScore(item.score)} onChange={e => update(index, 'score', Number(e.target.value))} />
            <div className="relation-axis"><span>-6</span><span>0</span><span>+6</span></div>
            <label className="form-group">关系标签<input className="form-input" value={item.tag || ''} placeholder="如：死敌、同门挚友、互相利用" onChange={e => update(index, 'tag', e.target.value)} /></label>
          </div>
        );
      })}
    </div>
  );
}
