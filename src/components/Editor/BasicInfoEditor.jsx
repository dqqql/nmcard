import React from 'react';
import { HelpCircle } from 'lucide-react';

export default function BasicInfoEditor({ cardState, updateField }) {
  return (
    <div className="editor-section">
      <div className="section-title">
        <span>基础信息</span>
        <div className="markdown-hint-tooltip" title="支持 **粗体**、*斜体*、==高亮==、以及【动作/招式】方括号">
          <HelpCircle size={14} />
          <span>支持格式语法</span>
        </div>
      </div>

      <div className="form-row">
        <div className="form-group flex-2">
          <label className="form-label">卡片名称</label>
          <input
            type="text"
            className="form-input"
            value={cardState.name || ''}
            placeholder="例如：黑风煞主 / 青云宗 / 陨仙剑池"
            onChange={e => updateField('name', e.target.value)}
          />
        </div>

        <div className="form-group flex-1">
          <label className="form-label">称号 / 位阶</label>
          <input
            type="text"
            className="form-input"
            value={cardState.rank || ''}
            placeholder="例如：魔道巨擘 / 外门执事"
            onChange={e => updateField('rank', e.target.value)}
          />
        </div>
      </div>

      <div className="form-group">
        <label className="form-label">
          叙事描述
          <small className="form-sub-hint">（卡片核心故事与背景设定）</small>
        </label>
        <textarea
          className="form-textarea"
          rows={3}
          value={cardState.description || ''}
          placeholder="可用 ==高亮== 突出重点，**粗体** 强调关键词，【动作】标记技能..."
          onChange={e => updateField('description', e.target.value)}
        />
      </div>

      <div className="form-group">
        <label className="form-label">
          行动趋向 / 核心特质
          <small className="form-sub-hint">（以顿号分隔）</small>
        </label>
        <input
          type="text"
          className="form-input"
          value={cardState.tendencies || ''}
          placeholder="例如：嗜血贪婪、睚眦必报、夺宝狂热"
          onChange={e => updateField('tendencies', e.target.value)}
        />
      </div>
    </div>
  );
}
