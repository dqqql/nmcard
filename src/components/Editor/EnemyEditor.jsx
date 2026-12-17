import React from 'react';
import { Plus, Trash2, Shield, Heart, Zap, Sparkles, AlertCircle } from 'lucide-react';
import { getTemplateModified, getEnemyAttributePreset, ENEMY_ATTRIBUTE_LABELS, ENEMY_ATTRIBUTE_PRESETS } from '../../utils/enemyCalculations';

export default function EnemyEditor({
  cardState,
  updateField,
  onRequestTemplateChange
}) {
  const abilities = cardState.enemyExtraAbilities || [];
  const obsessions = cardState.enemyObsessions || [];
  const modified = getTemplateModified(cardState);

  const handleAddAbility = () => {
    const next = [...abilities, { name: '新招式', desc: '', type: 'normal' }];
    updateField('enemyExtraAbilities', next);
  };

  const handleUpdateAbility = (index, field, value) => {
    const next = [...abilities];
    next[index] = { ...next[index], [field]: value };
    updateField('enemyExtraAbilities', next);
  };

  const handleRemoveAbility = (index) => {
    const next = abilities.filter((_, i) => i !== index);
    updateField('enemyExtraAbilities', next);
  };

  const handleUpdateObsession = (index, field, value) => {
    const next = [...obsessions];
    next[index] = { ...next[index], [field]: value };
    updateField('enemyObsessions', next);
  };

  return (
    <div className="editor-section">
      <div className="section-title">敌人核心属性与战斗数值</div>

      {/* Realm & Nemesis */}
      <div className="form-row">
        <div className="form-group flex-1">
          <label className="form-label">境界品阶</label>
          <select
            className="form-select"
            value={cardState.enemyRealm || '筑基'}
            onChange={e => updateField('enemyRealm', e.target.value)}
          >
            <option value="练气">练气（10 HP/格）</option>
            <option value="筑基">筑基（20 HP/格）</option>
            <option value="金丹">金丹（30 HP/格）</option>
            <option value="元婴">元婴（40 HP/格）</option>
            <option value="化神">化神（50 HP/格）</option>
          </select>
        </div>

        <div className="form-group flex-1">
          <label className="form-label">宿敌级别</label>
          <select
            className="form-select"
            value={cardState.enemyNemesis || '普通'}
            onChange={e => updateField('enemyNemesis', e.target.value)}
          >
            <option value="普通">普通角色（无执念）</option>
            <option value="次要宿敌">次要宿敌（4 执念格）</option>
            <option value="主要宿敌">主要宿敌（6 执念格）</option>
            <option value="终极宿敌">终极宿敌（10 执念格）</option>
          </select>
        </div>
      </div>

      {/* Enemy Template */}
      <div className="form-row">
        <div className="form-group flex-2">
          <label className="form-label">敌人模板规范</label>
          <select
            className="form-select"
            value={cardState.enemyTemplate || '精英'}
            onChange={e => onRequestTemplateChange(e.target.value, cardState.enemyTemplateX || 1)}
          >
            <option value="杂兵">杂兵（基础值，1动1拆）</option>
            <option value="精英">精英（血/气×2，2动2拆）</option>
            <option value="大敌">大敌（X 倍率，检定+1，2护体）</option>
            <option value="集群">集群（伤害+1级，险境后仅轻巧动作）</option>
            <option value="自定义">自定义（完全自由配置）</option>
          </select>
        </div>

        {cardState.enemyTemplate === '大敌' && (
          <div className="form-group flex-1">
            <label className="form-label">大敌倍率 X</label>
            <input
              type="number"
              className="form-input"
              min={1}
              max={6}
              value={cardState.enemyTemplateX || 1}
              onChange={e => {
                const val = Math.max(1, Math.min(6, parseInt(e.target.value) || 1));
                onRequestTemplateChange('大敌', val);
              }}
            />
          </div>
        )}
      </div>

      {/* Template indicator badge */}
      <div className="template-calc-banner">
        <Sparkles size={14} />
        <span>
          当前模板：{cardState.enemyTemplate} | 实战显示：
          <strong>血量 {modified.hp} 格</strong>（{modified.hp * (cardState.enemyHPUnit || 20)} 点） ·{' '}
          <strong>神通点 {modified.shentong}</strong> ·{' '}
          <strong>秘法点 {modified.mifa}</strong> ·{' '}
          <strong>护体 {modified.guard} 格</strong> ·{' '}
          <strong>检定值 {modified.check}</strong>
        </span>
      </div>

      <div className="form-group">
        <label className="form-label">属性套组（仙躯 / 身法 / 神魂 / 灵蕴）</label>
        <div className="enemy-preset-options">
          {ENEMY_ATTRIBUTE_PRESETS.map(preset => (
            <button type="button" key={preset}
              className={`enemy-preset-button ${!cardState.enemyAttributesCustomized && cardState.enemyAttributePreset === preset ? 'is-selected' : ''}`}
              onClick={() => updateField('enemyAttributePreset', preset)}>
              <strong>{preset}</strong>
              <span>{getEnemyAttributePreset(cardState.enemyRealm, preset).join('')}</span>
            </button>
          ))}
        </div>
        <div className="form-grid-4">
          {ENEMY_ATTRIBUTE_LABELS.map((label, index) => (
            <div className="form-group" key={label}>
              <label className="form-label">{label}</label>
              <input className="form-input" type="number" min={0} max={9}
                value={(cardState.enemyAttributes || getEnemyAttributePreset(cardState.enemyRealm))[index] ?? 0}
                onChange={e => {
                  const next = [...(cardState.enemyAttributes || getEnemyAttributePreset(cardState.enemyRealm))];
                  next[index] = Math.max(0, Math.min(9, Number(e.target.value) || 0));
                  updateField('enemyAttributes', next);
                }} />
            </div>
          ))}
        </div>
        <span className="form-hint">点选套组填入数值；下方可逐项微调。切换境界时，未微调的套组会同步更新。</span>
      </div>

      {/* Combat numbers grid */}
      <div className="form-grid-4">
        <div className="form-group">
          <label className="form-label">
            <Heart size={13} className="text-accent" /> 基础血量格
          </label>
          <input
            type="number"
            className="form-input"
            min={1}
            max={30}
            value={cardState.enemyHP || 4}
            onChange={e => updateField('enemyHP', parseInt(e.target.value) || 1)}
          />
        </div>

        <div className="form-group">
          <label className="form-label">
            <Zap size={13} className="text-warning" /> 基础神通点
          </label>
          <input
            type="number"
            className="form-input"
            min={1}
            max={30}
            value={cardState.enemyShentong ?? 2}
            onChange={e => updateField('enemyShentong', Math.max(0, parseInt(e.target.value) || 0))}
          />
        </div>

        <div className="form-group">
          <label className="form-label">
            <Shield size={13} className="text-info" /> 护体格数
          </label>
          <input
            type="number"
            className="form-input"
            min={0}
            max={10}
            value={cardState.enemyGuard ?? 1}
            onChange={e => updateField('enemyGuard', parseInt(e.target.value) || 0)}
          />
        </div>

        <div className="form-group">
          <label className="form-label">检定值</label>
          <input
            type="number"
            className="form-input"
            min={1}
            max={10}
            value={cardState.enemyCheckValue || 3}
            onChange={e => updateField('enemyCheckValue', parseInt(e.target.value) || 1)}
          />
        </div>
      </div>

      <div className="form-grid-3">
        <div className="form-group">
          <label className="form-label">基础秘法点</label>
          <input type="number" className="form-input" min={0} max={30}
            value={cardState.enemyMifa ?? 1}
            onChange={e => updateField('enemyMifa', Math.max(0, parseInt(e.target.value) || 0))} />
        </div>
        <div className="form-group">
          <label className="form-label">记录轮数</label>
          <input type="number" className="form-input" min={1} max={12}
            value={cardState.enemyRoundCount ?? 3}
            onChange={e => updateField('enemyRoundCount', Math.max(1, Math.min(12, parseInt(e.target.value) || 1)))} />
        </div>
        <div className="form-group">
          <label className="form-label">难度（可调整）</label>
          <input type="number" className="form-input" min={0} max={30}
            value={cardState.enemyDifficulty ?? 9}
            onChange={e => updateField('enemyDifficulty', Math.max(0, parseInt(e.target.value) || 0))} />
        </div>
      </div>

      <div className="form-grid-3">
        <div className="form-group">
          <label className="form-label">每轮行动次数</label>
          <input
            type="number"
            className="form-input"
            min={1}
            max={6}
            value={cardState.enemyRounds || 1}
            onChange={e => updateField('enemyRounds', parseInt(e.target.value) || 1)}
          />
        </div>
        <div className="form-group">
          <label className="form-label">拆招次数</label>
          <input
            type="number"
            className="form-input"
            min={0}
            max={6}
            value={cardState.enemyCounterTimes ?? 1}
            onChange={e => updateField('enemyCounterTimes', parseInt(e.target.value) || 0)}
          />
        </div>
        <div className="form-group">
          <label className="form-label">调息次数（仅大敌）</label>
          <input
            type="number"
            className="form-input"
            min={0}
            max={6}
            value={cardState.enemyMeditationTimes ?? 1}
            onChange={e => updateField('enemyMeditationTimes', parseInt(e.target.value) || 0)}
          />
        </div>
      </div>

      {/* Extra Abilities: Basic, Normal, Secret */}
      <div className="form-group sub-items-group">
        <div className="sub-header">
          <label className="form-label">神通 / 秘法 / 动作招式</label>
          <button
            type="button"
            className="btn-sub-add"
            onClick={handleAddAbility}
          >
            <Plus size={13} />
            <span>添加招式</span>
          </button>
        </div>

        {abilities.map((ability, idx) => (
          <div key={idx} className="sub-item-block">
            <div className="sub-item-header">
              <input
                type="text"
                className="form-input sub-name-input"
                placeholder="招式名称（如：普攻、烈火剑法）"
                value={ability.name || ''}
                onChange={e => handleUpdateAbility(idx, 'name', e.target.value)}
              />
              <select
                className="form-select flex-1"
                value={ability.type || 'normal'}
                onChange={e => handleUpdateAbility(idx, 'type', e.target.value)}
              >
                <option value="basic">普攻</option>
                <option value="normal">神通</option>
                <option value="secret">秘法</option>
              </select>
              <button
                type="button"
                className="btn-item-del"
                onClick={() => handleRemoveAbility(idx)}
                title="删除此招式"
              >
                <Trash2 size={14} />
              </button>
            </div>
            <textarea
              className="form-textarea"
              rows={2}
              placeholder="动作类型、神通点或秘法点消耗、作用范围与伤害效果..."
              value={ability.desc || ''}
              onChange={e => handleUpdateAbility(idx, 'desc', e.target.value)}
            />
          </div>
        ))}
      </div>

      {/* Obsessions (if nemesis != 普通) */}
      {obsessions.length > 0 && (
        <div className="form-group sub-items-group">
          <div className="sub-header">
            <label className="form-label">
              宿敌执念槽位（{obsessions.length}格）
            </label>
          </div>

          <div className="obsessions-editor-list">
            {obsessions.map((obs, idx) => (
              <div key={idx} className="sub-item-block obsession-block">
                <div className="sub-item-header">
                  <span className="obsession-tag">执念 #{idx + 1}</span>
                  <input
                    type="text"
                    className="form-input flex-2"
                    placeholder="执念名称（如：杀子之仇）"
                    value={obs.name || ''}
                    onChange={e => handleUpdateObsession(idx, 'name', e.target.value)}
                  />
                  <select
                    className="form-select flex-1"
                    value={obs.status || 'empty'}
                    onChange={e => handleUpdateObsession(idx, 'status', e.target.value)}
                  >
                    <option value="empty">未达成</option>
                    <option value="filled">已翻开/已达成</option>
                  </select>
                </div>
                <input
                  type="text"
                  className="form-input"
                  placeholder="破除条件或执念效果描述..."
                  value={obs.desc || ''}
                  onChange={e => handleUpdateObsession(idx, 'desc', e.target.value)}
                />
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
