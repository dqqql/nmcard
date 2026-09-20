import React from 'react';
import { Plus, Trash2 } from 'lucide-react';

export default function LocationEditor({ cardState, updateField }) {
  const subLocations = cardState.locSubLocations || [];

  const handleAddSubLocation = () => {
    const next = [...subLocations, { name: '', desc: '' }];
    updateField('locSubLocations', next);
  };

  const handleUpdateSubLocation = (index, field, value) => {
    const next = [...subLocations];
    next[index] = { ...next[index], [field]: value };
    updateField('locSubLocations', next);
  };

  const handleRemoveSubLocation = (index) => {
    const next = subLocations.filter((_, i) => i !== index);
    updateField('locSubLocations', next);
  };

  return (
    <div className="editor-section">
      <div className="section-title">地点属性</div>

      <div className="form-row">
        <div className="form-group flex-1">
          <label className="form-label">地势风貌</label>
          <input
            type="text"
            className="form-input"
            value={cardState.locTerrain || ''}
            placeholder="例如：群山环抱的幽深剑壑"
            onChange={e => updateField('locTerrain', e.target.value)}
          />
        </div>
        <div className="form-group flex-1">
          <label className="form-label">主题基调</label>
          <input
            type="text"
            className="form-input"
            value={cardState.locTheme || ''}
            placeholder="例如：仙凡有别，人心不足蛇吞象"
            onChange={e => updateField('locTheme', e.target.value)}
          />
        </div>
      </div>

      <div className="form-row">
        <div className="form-group flex-1">
          <label className="form-label">驻留 / 竞争势力</label>
          <input
            type="text"
            className="form-input"
            value={cardState.locFactions || ''}
            placeholder="例如：青云宗、百草阁"
            onChange={e => updateField('locFactions', e.target.value)}
          />
        </div>
        <div className="form-group flex-1">
          <label className="form-label">关联自然险境</label>
          <input
            type="text"
            className="form-input"
            value={cardState.locEnvs || ''}
            placeholder="例如：迷雾森林、极寒冰穴"
            onChange={e => updateField('locEnvs', e.target.value)}
          />
        </div>
      </div>

      <div className="form-row">
        <div className="form-group flex-1">
          <label className="form-label">凶险遭遇 / 危机</label>
          <input
            type="text"
            className="form-input"
            value={cardState.locDangers || ''}
            placeholder="例如：上古残破剑煞、魔气侵蚀"
            onChange={e => updateField('locDangers', e.target.value)}
          />
        </div>
        <div className="form-group flex-1">
          <label className="form-label">探索发现 / 机缘</label>
          <input
            type="text"
            className="form-input"
            value={cardState.locDiscoveries || ''}
            placeholder="例如：古修士坐化洞府、九叶灵芝草"
            onChange={e => updateField('locDiscoveries', e.target.value)}
          />
        </div>
      </div>

      <div className="form-group">
        <label className="form-label">常设事件 / 传闻</label>
        <input
          type="text"
          className="form-input"
          value={cardState.locMainEvents || ''}
          placeholder="例如：宗门百年大比、月圆之夜剑池鸣啸"
          onChange={e => updateField('locMainEvents', e.target.value)}
        />
      </div>

      {/* Sub Locations */}
      <div className="form-group sub-items-group">
        <div className="sub-header">
          <label className="form-label">子地点 / 区域（双页模式呈现）</label>
          <button
            type="button"
            className="btn-sub-add"
            onClick={handleAddSubLocation}
          >
            <Plus size={13} />
            <span>添加子地点</span>
          </button>
        </div>

        {subLocations.map((sub, idx) => (
          <div key={idx} className="sub-item-block">
            <div className="sub-item-header">
              <input
                type="text"
                className="form-input sub-name-input"
                placeholder="子地点名称（如：剑碑古道）"
                value={sub.name || ''}
                onChange={e => handleUpdateSubLocation(idx, 'name', e.target.value)}
              />
              <button
                type="button"
                className="btn-item-del"
                onClick={() => handleRemoveSubLocation(idx)}
                title="删除此子地点"
              >
                <Trash2 size={14} />
              </button>
            </div>
            <textarea
              className="form-textarea"
              rows={2}
              placeholder="子区域细节描述、特殊规则或互动..."
              value={sub.desc || ''}
              onChange={e => handleUpdateSubLocation(idx, 'desc', e.target.value)}
            />
          </div>
        ))}
      </div>
    </div>
  );
}
