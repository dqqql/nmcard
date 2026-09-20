import React from 'react';
import { AlertCircle, Check, X } from 'lucide-react';

export default function TemplateConfirmModal({
  isOpen,
  targetTemplate,
  targetX,
  changes = [],
  onConfirm,
  onCancel
}) {
  if (!isOpen) return null;

  return (
    <div className="modal-backdrop" onClick={onCancel}>
      <div className="modal-card template-confirm-modal" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <div className="modal-title-wrap">
            <AlertCircle size={20} className="text-accent" />
            <h3 className="modal-title">应用敌人模板：{targetTemplate} {targetTemplate === '大敌' ? `(X=${targetX})` : ''}</h3>
          </div>
          <button type="button" className="modal-close-btn" onClick={onCancel}>
            <X size={18} />
          </button>
        </div>

        <div className="modal-body">
          <p className="confirm-desc">
            切换至「{targetTemplate}」模板将按规则自动调整以下战斗数值：
          </p>

          <div className="changes-list">
            {changes.map((c, idx) => (
              <div key={idx} className="change-item">
                <span className="change-label">{c.label}</span>
                {c.type === 'mult' ? (
                  <span className="change-val">
                    显示值由 <strong>{c.fromDisp}</strong> 调整为 <strong className="text-accent">{c.toDisp}</strong>
                    <small className="text-muted">（基础值 {c.base} 保持不变）</small>
                  </span>
                ) : (
                  <span className="change-val">
                    数值由 <strong>{c.from}</strong> 直接更新为 <strong className="text-accent">{c.to}</strong>
                  </span>
                )}
              </div>
            ))}
          </div>

          <div className="confirm-tip">
            确定应用后，后续仍可在编辑器中自由微调各项具体数值。
          </div>
        </div>

        <div className="modal-footer">
          <button type="button" className="btn-modal-cancel" onClick={onCancel}>
            取消
          </button>
          <button type="button" className="btn-modal-confirm" onClick={onConfirm}>
            <Check size={16} />
            <span>应用模板</span>
          </button>
        </div>
      </div>
    </div>
  );
}
