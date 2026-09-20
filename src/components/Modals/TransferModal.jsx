import React, { useState, useEffect } from 'react';
import {
  X,
  PackagePlus,
  Plus,
  Trash2,
  Download,
  Upload,
  BookOpen,
  Sparkles,
  Shield,
  Layers
} from 'lucide-react';
import {
  DEFAULT_CARD_PACK,
  DEFAULT_COMMUNITY_PACK,
  TRANSFER_RESOURCE_LABELS
} from '../../constants/transferConfig';
import { loadTransferPacks, saveTransferPacks } from '../../utils/storage';
import { downloadFile, readJsonFile } from '../../utils/exportUtils';
import { useToast } from '../../hooks/useToast';

export default function TransferModal({ isOpen, onClose }) {
  const [activeTab, setActiveTab] = useState('cardPack'); // 'cardPack' | 'community'
  const [activeSection, setActiveSection] = useState('resources'); // 'resources' | 'talents' | 'treasures' | 'cards'
  const [selectedIndex, setSelectedIndex] = useState(0);

  const [cardPack, setCardPack] = useState(() => {
    const saved = loadTransferPacks();
    return saved.cardPack || DEFAULT_CARD_PACK;
  });

  const [communityPack, setCommunityPack] = useState(() => {
    const saved = loadTransferPacks();
    return saved.community || DEFAULT_COMMUNITY_PACK;
  });

  const { showToast } = useToast();

  useEffect(() => {
    if (isOpen) {
      const saved = loadTransferPacks();
      if (saved.cardPack) setCardPack(saved.cardPack);
      if (saved.community) setCommunityPack(saved.community);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const persistPacks = (newCardPack, newCommunity) => {
    saveTransferPacks(newCardPack || cardPack, newCommunity || communityPack);
  };

  // Card pack operations
  const updatePackMeta = (field, val) => {
    const next = { ...cardPack, [field]: val };
    setCardPack(next);
    persistPacks(next, null);
  };

  const handleAddCardPackItem = (section) => {
    const nextPack = { ...cardPack };
    const list = [...(nextPack[section] || [])];

    if (section === 'resources') {
      list.push({
        id: `res_${Date.now()}`,
        name: '新扩展资源',
        type: 'item',
        desc: '扩展物品或道具说明',
        tier: '黄'
      });
    } else if (section === 'talents') {
      list.push({
        id: `talent_${Date.now()}`,
        name: '新命数天赋',
        kind: 'talent', // 'talent' | 'punishment'
        tier: '玄',
        desc: '天赋效果叙事与规则加成'
      });
    } else if (section === 'treasures') {
      list.push({
        id: `treasure_${Date.now()}`,
        name: '新灵宝',
        desc: '灵宝威能与收服条件'
      });
    }

    nextPack[section] = list;
    setCardPack(nextPack);
    setSelectedIndex(list.length - 1);
    persistPacks(nextPack, null);
  };

  const handleUpdateItem = (section, idx, field, val) => {
    const nextPack = { ...cardPack };
    const list = [...(nextPack[section] || [])];
    list[idx] = { ...list[idx], [field]: val };
    nextPack[section] = list;
    setCardPack(nextPack);
    persistPacks(nextPack, null);
  };

  const handleDeleteItem = (section, idx) => {
    const nextPack = { ...cardPack };
    nextPack[section] = nextPack[section].filter((_, i) => i !== idx);
    setCardPack(nextPack);
    if (selectedIndex >= nextPack[section].length) {
      setSelectedIndex(Math.max(0, nextPack[section].length - 1));
    }
    persistPacks(nextPack, null);
  };

  // Export card pack
  const handleExportPack = () => {
    if (activeTab === 'cardPack') {
      const jsonStr = JSON.stringify(cardPack, null, 2);
      const filename = `${cardPack.id || 'card-pack'}.json`;
      downloadFile(jsonStr, filename, 'application/json');
      showToast(`已导出「${cardPack.name}」扩展卡包 JSON`, 'success');
    } else {
      const jsonStr = JSON.stringify(communityPack, null, 2);
      downloadFile(jsonStr, 'community_cards.json', 'application/json');
      showToast('已导出社区资源卡片 JSON', 'success');
    }
  };

  // Import pack
  const handleImportPack = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const data = await readJsonFile(file);
      if (data && (data.resources || data.talents || data.id)) {
        setCardPack(data);
        setActiveTab('cardPack');
        persistPacks(data, null);
        showToast(`已成功载入卡包「${data.name || data.id}」`, 'success');
      } else if (data && data.cards) {
        setCommunityPack(data);
        setActiveTab('community');
        persistPacks(null, data);
        showToast(`已成功载入社区包「${data.name}」`, 'success');
      } else {
        showToast('无法识别此 JSON 格式的扩展包', 'error');
      }
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  // Active list items
  const activeList = activeTab === 'cardPack' ? cardPack[activeSection] || [] : communityPack.cards || [];
  const currentItem = activeList[selectedIndex] || null;

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card transfer-modal" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <div className="modal-title-wrap">
            <PackagePlus size={20} className="text-accent" />
            <h3 className="modal-title">玩家扩展资源工坊（对齐角色卡构建器）</h3>
          </div>
          <button type="button" className="modal-close-btn" onClick={onClose}>
            <X size={18} />
          </button>
        </div>

        {/* Top Tab switcher */}
        <div className="transfer-tabs">
          <button
            type="button"
            className={`transfer-tab-btn ${activeTab === 'cardPack' ? 'active' : ''}`}
            onClick={() => {
              setActiveTab('cardPack');
              setActiveSection('resources');
              setSelectedIndex(0);
            }}
          >
            <span>扩展卡包（资源/天赋/灵宝）</span>
          </button>
          <button
            type="button"
            className={`transfer-tab-btn ${activeTab === 'community' ? 'active' : ''}`}
            onClick={() => {
              setActiveTab('community');
              setActiveSection('cards');
              setSelectedIndex(0);
            }}
          >
            <span>社区自制卡片集</span>
          </button>
        </div>

        <div className="transfer-modal-body">
          {/* Left Column: Sidebar with pack meta + item list */}
          <div className="transfer-sidebar">
            <div className="transfer-meta-section">
              <span className="sidebar-group-title">包信息配置</span>
              <div className="form-group">
                <input
                  type="text"
                  className="form-input form-input-sm"
                  placeholder="包 ID (如: custom.my-pack)"
                  value={cardPack.id || ''}
                  onChange={e => updatePackMeta('id', e.target.value)}
                />
              </div>
              <div className="form-group">
                <input
                  type="text"
                  className="form-input form-input-sm"
                  placeholder="卡包名称"
                  value={cardPack.name || ''}
                  onChange={e => updatePackMeta('name', e.target.value)}
                />
              </div>
              <div className="form-row">
                <input
                  type="text"
                  className="form-input form-input-sm flex-1"
                  placeholder="作者"
                  value={cardPack.author || ''}
                  onChange={e => updatePackMeta('author', e.target.value)}
                />
                <input
                  type="text"
                  className="form-input form-input-sm flex-1"
                  placeholder="版本"
                  value={cardPack.version || '1.0.0'}
                  onChange={e => updatePackMeta('version', e.target.value)}
                />
              </div>
            </div>

            {/* Sections Pills */}
            <div className="transfer-section-pills">
              <button
                type="button"
                className={`section-pill ${activeSection === 'resources' ? 'active' : ''}`}
                onClick={() => { setActiveSection('resources'); setSelectedIndex(0); }}
              >
                <span>扩展资源 ({cardPack.resources?.length || 0})</span>
              </button>
              <button
                type="button"
                className={`section-pill ${activeSection === 'talents' ? 'active' : ''}`}
                onClick={() => { setActiveSection('talents'); setSelectedIndex(0); }}
              >
                <span>天赋/天谴 ({cardPack.talents?.length || 0})</span>
              </button>
              <button
                type="button"
                className={`section-pill ${activeSection === 'treasures' ? 'active' : ''}`}
                onClick={() => { setActiveSection('treasures'); setSelectedIndex(0); }}
              >
                <span>灵宝 ({cardPack.treasures?.length || 0})</span>
              </button>
            </div>

            {/* Item List */}
            <div className="transfer-item-list">
              <div className="list-title-row">
                <span>条目列表</span>
                <button
                  type="button"
                  className="btn-add-item-sm"
                  onClick={() => handleAddCardPackItem(activeSection)}
                >
                  <Plus size={13} />
                  <span>添加</span>
                </button>
              </div>

              <div className="items-scroll">
                {activeList.map((item, idx) => (
                  <div
                    key={idx}
                    className={`transfer-item-row ${selectedIndex === idx ? 'active' : ''}`}
                    onClick={() => setSelectedIndex(idx)}
                  >
                    <span className="item-row-name">{item.name || '未命名'}</span>
                    <button
                      type="button"
                      className="btn-del-sm"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDeleteItem(activeSection, idx);
                      }}
                    >
                      <Trash2 size={12} />
                    </button>
                  </div>
                ))}

                {activeList.length === 0 && (
                  <div className="empty-items-text">点击右上角添加条目</div>
                )}
              </div>
            </div>
          </div>

          {/* Right Column: Item Editor Area */}
          <div className="transfer-main-editor">
            {currentItem ? (
              <div className="item-detail-form">
                <h4 className="detail-form-title">编辑条目属性</h4>

                <div className="form-row">
                  <div className="form-group flex-2">
                    <label className="form-label">条目名称</label>
                    <input
                      type="text"
                      className="form-input"
                      value={currentItem.name || ''}
                      onChange={e => handleUpdateItem(activeSection, selectedIndex, 'name', e.target.value)}
                    />
                  </div>

                  {activeSection === 'resources' && (
                    <div className="form-group flex-1">
                      <label className="form-label">资源类别</label>
                      <select
                        className="form-select"
                        value={currentItem.type || 'item'}
                        onChange={e => handleUpdateItem(activeSection, selectedIndex, 'type', e.target.value)}
                      >
                        {Object.entries(TRANSFER_RESOURCE_LABELS).map(([k, v]) => (
                          <option key={k} value={k}>{v}</option>
                        ))}
                      </select>
                    </div>
                  )}

                  {activeSection === 'talents' && (
                    <div className="form-group flex-1">
                      <label className="form-label">天赋 / 天谴</label>
                      <select
                        className="form-select"
                        value={currentItem.kind || 'talent'}
                        onChange={e => handleUpdateItem(activeSection, selectedIndex, 'kind', e.target.value)}
                      >
                        <option value="talent">天赋（正面增益）</option>
                        <option value="punishment">天谴（负面制约）</option>
                      </select>
                    </div>
                  )}
                </div>

                <div className="form-group">
                  <label className="form-label">效果机制与叙事说明</label>
                  <textarea
                    className="form-textarea"
                    rows={5}
                    value={currentItem.desc || ''}
                    placeholder="在角色卡构建器生效的具体数值、规则或故事背景..."
                    onChange={e => handleUpdateItem(activeSection, selectedIndex, 'desc', e.target.value)}
                  />
                </div>
              </div>
            ) : (
              <div className="empty-detail-hint">
                <Layers size={32} className="text-muted" />
                <span>从左侧选中或添加条目以展开详细配置</span>
              </div>
            )}
          </div>
        </div>

        {/* Modal Footer */}
        <div className="modal-footer">
          <div className="footer-left">
            <label className="btn-modal-secondary cursor-pointer">
              <Upload size={14} />
              <span>导入扩展包 JSON</span>
              <input
                type="file"
                style={{ display: 'none' }}
                accept=".json"
                onChange={handleImportPack}
              />
            </label>
          </div>

          <div className="footer-right">
            <button
              type="button"
              className="btn-modal-primary"
              onClick={handleExportPack}
            >
              <Download size={14} />
              <span>导出扩展包 JSON（可直装角色卡器）</span>
            </button>
            <button type="button" className="btn-modal-cancel" onClick={onClose}>
              关闭
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
