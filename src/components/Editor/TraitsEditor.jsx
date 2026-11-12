import React from 'react';
import { Plus, Trash2, Circle, X, Bookmark } from 'lucide-react';
import { normalizeTraitType, normalizeTraitCostType } from '../../constants/defaultState';

export default function TraitsEditor({ traits = [], onChangeTraits }) {
  const handleAddTrait = () => {
    const newTrait = {
      name: '新特性',
      type: '被动',
      cost: 0,
      costType: '历练点',
      desc: '',
      status: 'active',
      flavor: '',
      source: ''
    };
    onChangeTraits([...traits, newTrait]);
  };

  const handleUpdateTrait = (index, field, value) => {
    const next = [...traits];
    next[index] = { ...next[index], [field]: value };
    onChangeTraits(next);
  };

  const handleToggleStatus = (index) => {
    const next = [...traits];
    const current = next[index].status || 'active';
    next[index] = { ...next[index], status: current === 'active' ? 'inactive' : 'active' };
    onChangeTraits(next);
  };

  const handleRemoveTrait = (index) => {
    onChangeTraits(traits.filter((_, i) => i !== index));
  };

  return (
    <div className="editor-section traits-editor-section">
      <div className="section-title">
        <span>特性列表（{traits.length}条）</span>
        <button
          type="button"
          className="btn-primary-add"
          onClick={handleAddTrait}
        >
          <Plus size={14} />
          <span>增加一条特性</span>
        </button>
      </div>

      <div className="traits-list-wrap">
        {traits.map((trait, idx) => {
          const isActive = (trait.status || 'active') === 'active';
          return (
            <div
              key={idx}
              className={`trait-card-editor ${isActive ? 'status-active' : 'status-inactive'}`}
            >
              <div className="trait-card-top">
                <input
                  type="text"
                  className="form-input trait-name-input"
                  placeholder="特性名称（如：剑意冲霄）"
                  value={trait.name || ''}
                  onChange={e => handleUpdateTrait(idx, 'name', e.target.value)}
                />

                <select
                  className="form-select trait-type-select"
                  value={normalizeTraitType(trait.type)}
                  onChange={e => handleUpdateTrait(idx, 'type', e.target.value)}
                >
                  <option value="被动">被动特性</option>
                  <option value="主动">主动特性</option>
                  <option value="反应">反应特性</option>
                </select>

                <div className="trait-cost-wrap">
                  <input
                    type="number"
                    className="form-input trait-cost-input"
                    min={0}
                    max={20}
                    value={trait.cost ?? 0}
                    onChange={e => handleUpdateTrait(idx, 'cost', parseInt(e.target.value) || 0)}
                    title="消耗点数"
                  />
                  <select
                    className="form-select trait-cost-type-select"
                    value={normalizeTraitCostType(trait.costType)}
                    onChange={e => handleUpdateTrait(idx, 'costType', e.target.value)}
                  >
                    <option value="历练点">历练点</option>
                    <option value="灵气格">灵气格</option>
                    <option value="灵石">灵石</option>
                    <option value="血量格">血量格</option>
                    <option value="其他">其他</option>
                  </select>
                </div>

                <button
                  type="button"
                  className={`btn-trait-toggle ${isActive ? 'active' : 'inactive'}`}
                  onClick={() => handleToggleStatus(idx)}
                  title={isActive ? '当前状态：激活（点击禁用）' : '当前状态：禁用（点击激活）'}
                >
                  {isActive ? <Circle size={12} strokeWidth={2.5} /> : <X size={13} strokeWidth={2.5} />}
                  <span>{isActive ? '激活' : '禁用'}</span>
                </button>

                <button
                  type="button"
                  className="btn-item-del"
                  onClick={() => handleRemoveTrait(idx)}
                  title="删除此特性"
                >
                  <Trash2 size={14} />
                </button>
              </div>

              <div className="trait-card-desc">
                <textarea
                  className="form-textarea"
                  rows={2}
                  placeholder="特性具体生效机制，支持 ==高亮== 与 **粗体**..."
                  value={trait.desc || ''}
                  onChange={e => handleUpdateTrait(idx, 'desc', e.target.value)}
                />
              </div>

              <div className="trait-card-bottom">
                <div className="trait-flavor-wrap">
                  <input
                    type="text"
                    className="form-input trait-flavor-input"
                    placeholder="*风味叙事文本*——比如：“剑气纵横三万里，一剑光寒十九洲。”"
                    value={trait.flavor || ''}
                    onChange={e => handleUpdateTrait(idx, 'flavor', e.target.value)}
                  />
                </div>
                <div className="trait-source-wrap">
                  <input
                    type="text"
                    className="form-input trait-source-input"
                    placeholder="来源（如：青云剑诀）"
                    value={trait.source || ''}
                    onChange={e => handleUpdateTrait(idx, 'source', e.target.value)}
                  />
                </div>
              </div>
            </div>
          );
        })}

        {traits.length === 0 && (
          <div className="empty-traits-hint">
            <Bookmark size={20} className="text-muted" />
            <span>暂无特性，点击上方按钮添加第一条特性</span>
          </div>
        )}
      </div>
    </div>
  );
}
