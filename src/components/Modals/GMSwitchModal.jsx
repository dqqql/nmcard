import React, { useState, useEffect } from 'react';
import { X, Zap, Save, Play, Trash2, Clock } from 'lucide-react';
import { loadGMSlots, saveGMSlots } from '../../utils/storage';
import { useToast } from '../../hooks/useToast';

export default function GMSwitchModal({
  isOpen,
  onClose,
  currentCard,
  onLoadCard
}) {
  const [slots, setSlots] = useState(() => loadGMSlots());
  const { showToast } = useToast();

  useEffect(() => {
    if (isOpen) {
      setSlots(loadGMSlots());
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSaveToSlot = (slotIdx) => {
    const next = [...slots];
    next[slotIdx] = {
      ...next[slotIdx],
      name: currentCard.name || `槽位 ${slotIdx + 1}`,
      card: JSON.parse(JSON.stringify(currentCard)),
      timestamp: Date.now()
    };
    setSlots(next);
    saveGMSlots(next);
    showToast(`已将「${currentCard.name || '当前卡片'}」保存至槽位 ${slotIdx + 1}`, 'success');
  };

  const handleLoadFromSlot = (slot) => {
    if (!slot.card) return;
    onLoadCard(slot.card);
    showToast(`已载入槽位「${slot.name}」到工作台`, 'success');
    onClose();
  };

  const handleClearSlot = (slotIdx) => {
    const next = [...slots];
    next[slotIdx] = {
      slot: slotIdx + 1,
      name: `槽位 ${slotIdx + 1}`,
      card: null,
      timestamp: null
    };
    setSlots(next);
    saveGMSlots(next);
    showToast(`槽位 ${slotIdx + 1} 已清空`, 'info');
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card gm-switch-modal" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <div className="modal-title-wrap">
            <Zap size={20} className="text-warning" />
            <h3 className="modal-title">常用速切 · 当前场景卡轮转</h3>
          </div>
          <button type="button" className="modal-close-btn" onClick={onClose}>
            <X size={18} />
          </button>
        </div>

        <div className="modal-body">
          <div className="gm-slots-grid">
            {slots.map((slot, idx) => {
              const hasCard = !!slot.card;
              return (
                <div key={idx} className={`gm-slot-card ${hasCard ? 'has-card' : 'empty'}`}>
                  <div className="slot-head">
                    <span className="slot-badge">槽位 {slot.slot}</span>
                    {hasCard && slot.card.cardType && (
                      <span className="slot-type-tag">{slot.card.cardType}</span>
                    )}
                  </div>

                  <div className="slot-title">
                    {hasCard ? slot.card.name || '未命名卡片' : '空闲槽位'}
                  </div>

                  {hasCard && slot.timestamp && (
                    <div className="slot-time">
                      <Clock size={11} />
                      <span>{new Date(slot.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                    </div>
                  )}

                  <div className="slot-actions">
                    {hasCard ? (
                      <>
                        <button
                          type="button"
                          className="btn-slot-load"
                          onClick={() => handleLoadFromSlot(slot)}
                          title="切换调入工作台"
                        >
                          <Play size={13} />
                          <span>切入</span>
                        </button>
                        <button
                          type="button"
                          className="btn-slot-save"
                          onClick={() => handleSaveToSlot(idx)}
                          title="用当前卡片覆盖更新"
                        >
                          <Save size={13} />
                          <span>覆写</span>
                        </button>
                        <button
                          type="button"
                          className="btn-slot-clear"
                          onClick={() => handleClearSlot(idx)}
                          title="清空此槽"
                        >
                          <Trash2 size={13} />
                        </button>
                      </>
                    ) : (
                      <button
                        type="button"
                        className="btn-slot-save-empty"
                        onClick={() => handleSaveToSlot(idx)}
                      >
                        <Save size={13} />
                        <span>存入当前卡</span>
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="modal-footer">
          <button type="button" className="btn-modal-cancel" onClick={onClose}>
            关闭面板
          </button>
        </div>
      </div>
    </div>
  );
}
