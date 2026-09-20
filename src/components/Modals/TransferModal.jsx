import React, { useState, useEffect } from 'react';
import {
  X,
  PackagePlus,
  Plus,
  Trash2,
  Download,
  Upload,
  Layers,
  FileText
} from 'lucide-react';
import {
  DEFAULT_CARD_PACK,
  DEFAULT_COMMUNITY_PACK,
  TRANSFER_RESOURCE_LABELS,
  COMMUNITY_CARD_TYPES,
  COMMUNITY_FATE_TIERS
} from '../../constants/transferConfig';
import { loadTransferPacks, saveTransferPacks } from '../../utils/storage';
import { downloadFile, readJsonFile } from '../../utils/exportUtils';
import { useToast } from '../../hooks/useToast';

export default function TransferModal({ isOpen, onClose }) {
  const [activeTab, setActiveTab] = useState('cardPack'); // 'cardPack' | 'community'

  // Card pack state
  const [cardPackSection, setCardPackSection] = useState('resources'); // 'resources' | 'talents' | 'treasures'
  const [cardPackIndex, setCardPackIndex] = useState(0);

  // Community pack state
  const [communityFilter, setCommunityFilter] = useState('all'); // 'all' | 'spells' | 'arts' | 'insights' | 'treasures' | 'fate'
  const [communityIndex, setCommunityIndex] = useState(0);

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

  // ----------------------------------------------------
  // Card Pack Operations
  // ----------------------------------------------------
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
        kind: 'talent',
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
    setCardPackIndex(list.length - 1);
    persistPacks(nextPack, null);
  };

  const handleUpdateCardPackItem = (section, idx, field, val) => {
    const nextPack = { ...cardPack };
    const list = [...(nextPack[section] || [])];
    list[idx] = { ...list[idx], [field]: val };
    nextPack[section] = list;
    setCardPack(nextPack);
    persistPacks(nextPack, null);
  };

  const handleDeleteCardPackItem = (section, idx) => {
    const nextPack = { ...cardPack };
    nextPack[section] = nextPack[section].filter((_, i) => i !== idx);
    setCardPack(nextPack);
    if (cardPackIndex >= nextPack[section].length) {
      setCardPackIndex(Math.max(0, nextPack[section].length - 1));
    }
    persistPacks(nextPack, null);
  };

  // ----------------------------------------------------
  // Community Pack Operations
  // ----------------------------------------------------
  const updateCommunityMeta = (field, val) => {
    const next = { ...communityPack, [field]: val };
    setCommunityPack(next);
    persistPacks(null, next);
  };

  const handleAddCommunityCard = (typeHint) => {
    const nextPack = { ...communityPack };
    const cards = [...(nextPack.cards || [])];
    let cardType = 'spells';
    if (typeHint && typeHint !== 'all') {
      if (typeHint === 'fate') cardType = 'talent';
      else if (typeHint === 'insights') cardType = 'insights';
      else cardType = typeHint;
    }

    const isFate = cardType === 'talent' || cardType === 'punishment';
    const newCard = {
      type: cardType,
      name: '新自制卡片',
      text: '',
      ...(isFate ? { tier: '凡' } : {})
    };

    cards.push(newCard);
    nextPack.cards = cards;
    setCommunityPack(nextPack);
    setCommunityIndex(cards.length - 1);
    persistPacks(null, nextPack);
  };

  const handleUpdateCommunityCard = (index, field, val) => {
    const nextPack = { ...communityPack };
    const cards = [...(nextPack.cards || [])];
    if (!cards[index]) return;

    const updated = { ...cards[index], [field]: val };
    if (field === 'type') {
      if (val === 'talent' || val === 'punishment') {
        if (!updated.tier) updated.tier = '凡';
      } else {
        delete updated.tier;
      }
    }
    cards[index] = updated;
    nextPack.cards = cards;
    setCommunityPack(nextPack);
    persistPacks(null, nextPack);
  };

  const handleDeleteCommunityCard = (index) => {
    const nextPack = { ...communityPack };
    const cards = (nextPack.cards || []).filter((_, i) => i !== index);
    nextPack.cards = cards;
    setCommunityPack(nextPack);
    if (communityIndex >= cards.length) {
      setCommunityIndex(Math.max(0, cards.length - 1));
    }
    persistPacks(null, nextPack);
  };

  // ----------------------------------------------------
  // Import & Export
  // ----------------------------------------------------
  const handleExportPack = () => {
    if (activeTab === 'cardPack') {
      const jsonStr = JSON.stringify(cardPack, null, 2);
      const filename = `${cardPack.id || 'card-pack'}.json`;
      downloadFile(jsonStr, filename, 'application/json');
      showToast(`已导出「${cardPack.name}」扩展卡包 JSON`, 'success');
    } else {
      const jsonStr = JSON.stringify(communityPack, null, 2);
      const filename = `${communityPack.name || 'community_cards'}.json`;
      downloadFile(jsonStr, filename, 'application/json');
      showToast(`已导出「${communityPack.name}」社区自制卡片集 JSON`, 'success');
    }
  };

  const handleImportPack = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const data = await readJsonFile(file);
      if (data && (data.resources || data.talents || (data.id && !data.cards))) {
        setCardPack(data);
        setActiveTab('cardPack');
        persistPacks(data, null);
        showToast(`已成功载入扩展卡包「${data.name || data.id}」`, 'success');
      } else if (data && data.cards && Array.isArray(data.cards)) {
        setCommunityPack(data);
        setActiveTab('community');
        persistPacks(null, data);
        showToast(`已成功载入社区卡片集「${data.name || '未命名'}」共 ${data.cards.length} 张卡片`, 'success');
      } else {
        showToast('无法识别此 JSON 格式的扩展包', 'error');
      }
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  // Active items for card pack
  const activeCardPackList = cardPack[cardPackSection] || [];
  const currentCardPackItem = activeCardPackList[cardPackIndex] || null;

  // Active items for community pack
  const allCommunityCards = communityPack.cards || [];
  const filteredCommunityCards = allCommunityCards.map((card, originalIndex) => ({
    ...card,
    originalIndex
  })).filter(card => {
    if (communityFilter === 'all') return true;
    if (communityFilter === 'insights') return card.type === 'insights' || card.type === 'originInsights';
    if (communityFilter === 'fate') return card.type === 'talent' || card.type === 'punishment';
    return card.type === communityFilter;
  });

  const currentCommunityCard = allCommunityCards[communityIndex] || null;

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
              setCardPackIndex(0);
            }}
          >
            <span>扩展卡包（资源/天赋/灵宝）</span>
          </button>
          <button
            type="button"
            className={`transfer-tab-btn ${activeTab === 'community' ? 'active' : ''}`}
            onClick={() => {
              setActiveTab('community');
              setCommunityIndex(0);
            }}
          >
            <span>社区自制卡片集（共创卡片）</span>
          </button>
        </div>

        <div className="transfer-modal-body">
          {/* ==================================================== */}
          {/* TAB 1: 扩展卡包 */}
          {/* ==================================================== */}
          {activeTab === 'cardPack' ? (
            <>
              {/* Left Column: Sidebar with pack meta + item list */}
              <div className="transfer-sidebar">
                <div className="transfer-meta-section">
                  <span className="sidebar-group-title">卡包元信息</span>
                  <div className="form-group">
                    <label className="form-sublabel">包唯一 ID (格式: custom.xxx)</label>
                    <input
                      type="text"
                      className="form-input form-input-sm"
                      placeholder="包 ID (如: custom.my-pack)"
                      value={cardPack.id || ''}
                      onChange={e => updatePackMeta('id', e.target.value)}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-sublabel">卡包名称</label>
                    <input
                      type="text"
                      className="form-input form-input-sm"
                      placeholder="卡包名称"
                      value={cardPack.name || ''}
                      onChange={e => updatePackMeta('name', e.target.value)}
                    />
                  </div>
                  <div className="form-row">
                    <div className="flex-1">
                      <label className="form-sublabel">作者</label>
                      <input
                        type="text"
                        className="form-input form-input-sm w-full"
                        placeholder="作者"
                        value={cardPack.author || ''}
                        onChange={e => updatePackMeta('author', e.target.value)}
                      />
                    </div>
                    <div className="flex-1">
                      <label className="form-sublabel">版本</label>
                      <input
                        type="text"
                        className="form-input form-input-sm w-full"
                        placeholder="版本"
                        value={cardPack.version || '1.0.0'}
                        onChange={e => updatePackMeta('version', e.target.value)}
                      />
                    </div>
                  </div>
                  <div className="form-group">
                    <label className="form-sublabel">卡包简介</label>
                    <input
                      type="text"
                      className="form-input form-input-sm"
                      placeholder="扩展包简述..."
                      value={cardPack.description || ''}
                      onChange={e => updatePackMeta('description', e.target.value)}
                    />
                  </div>
                </div>

                {/* Sections Pills */}
                <div className="transfer-section-pills">
                  <button
                    type="button"
                    className={`section-pill ${cardPackSection === 'resources' ? 'active' : ''}`}
                    onClick={() => { setCardPackSection('resources'); setCardPackIndex(0); }}
                  >
                    <span>扩展资源 ({cardPack.resources?.length || 0})</span>
                  </button>
                  <button
                    type="button"
                    className={`section-pill ${cardPackSection === 'talents' ? 'active' : ''}`}
                    onClick={() => { setCardPackSection('talents'); setCardPackIndex(0); }}
                  >
                    <span>天赋/天谴 ({cardPack.talents?.length || 0})</span>
                  </button>
                  <button
                    type="button"
                    className={`section-pill ${cardPackSection === 'treasures' ? 'active' : ''}`}
                    onClick={() => { setCardPackSection('treasures'); setCardPackIndex(0); }}
                  >
                    <span>灵宝 ({cardPack.treasures?.length || 0})</span>
                  </button>
                </div>

                {/* Item List */}
                <div className="transfer-item-list">
                  <div className="list-title-row">
                    <span>
                      {cardPackSection === 'resources' ? '扩展资源' : cardPackSection === 'talents' ? '天赋/天谴' : '灵宝'}列表 ({activeCardPackList.length})
                    </span>
                    <button
                      type="button"
                      className="btn-add-item-sm"
                      onClick={() => handleAddCardPackItem(cardPackSection)}
                    >
                      <Plus size={13} />
                      <span>添加条目</span>
                    </button>
                  </div>

                  <div className="items-scroll">
                    {activeCardPackList.map((item, idx) => (
                      <div
                        key={idx}
                        className={`transfer-item-row ${cardPackIndex === idx ? 'active' : ''}`}
                        onClick={() => setCardPackIndex(idx)}
                      >
                        <span className="item-row-name">{item.name || '未命名条目'}</span>
                        <button
                          type="button"
                          className="btn-del-sm"
                          title="删除此条目"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDeleteCardPackItem(cardPackSection, idx);
                          }}
                        >
                          <Trash2 size={12} />
                        </button>
                      </div>
                    ))}

                    {activeCardPackList.length === 0 && (
                      <div className="empty-items-text">点击右上角「添加条目」</div>
                    )}
                  </div>
                </div>
              </div>

              {/* Right Column: Item Editor Area */}
              <div className="transfer-main-editor">
                {currentCardPackItem ? (
                  <div className="item-detail-form">
                    <h4 className="detail-form-title">
                      编辑条目属性（{cardPackSection === 'resources' ? '扩展资源' : cardPackSection === 'talents' ? '天赋/天谴' : '灵宝'}）
                    </h4>

                    <div className="form-row">
                      <div className="form-group flex-2">
                        <label className="form-label">条目名称</label>
                        <input
                          type="text"
                          className="form-input"
                          value={currentCardPackItem.name || ''}
                          onChange={e => handleUpdateCardPackItem(cardPackSection, cardPackIndex, 'name', e.target.value)}
                        />
                      </div>

                      {cardPackSection === 'resources' && (
                        <>
                          <div className="form-group flex-1">
                            <label className="form-label">资源类别</label>
                            <select
                              className="form-select"
                              value={currentCardPackItem.type || 'item'}
                              onChange={e => handleUpdateCardPackItem(cardPackSection, cardPackIndex, 'type', e.target.value)}
                            >
                              {Object.entries(TRANSFER_RESOURCE_LABELS).map(([k, v]) => (
                                <option key={k} value={k}>{v}</option>
                              ))}
                            </select>
                          </div>
                          <div className="form-group flex-1">
                            <label className="form-label">品阶 / 等级</label>
                            <input
                              type="text"
                              className="form-input"
                              placeholder="如: 黄 / 玄 / 地 / 天"
                              value={currentCardPackItem.tier || ''}
                              onChange={e => handleUpdateCardPackItem(cardPackSection, cardPackIndex, 'tier', e.target.value)}
                            />
                          </div>
                        </>
                      )}

                      {cardPackSection === 'talents' && (
                        <>
                          <div className="form-group flex-1">
                            <label className="form-label">天赋 / 天谴</label>
                            <select
                              className="form-select"
                              value={currentCardPackItem.kind || 'talent'}
                              onChange={e => handleUpdateCardPackItem(cardPackSection, cardPackIndex, 'kind', e.target.value)}
                            >
                              <option value="talent">天赋（正面增益）</option>
                              <option value="punishment">天谴（负面制约）</option>
                            </select>
                          </div>
                          <div className="form-group flex-1">
                            <label className="form-label">命数品阶</label>
                            <select
                              className="form-select"
                              value={currentCardPackItem.tier || '凡'}
                              onChange={e => handleUpdateCardPackItem(cardPackSection, cardPackIndex, 'tier', e.target.value)}
                            >
                              {COMMUNITY_FATE_TIERS.map(t => (
                                <option key={t} value={t}>{t}阶</option>
                              ))}
                            </select>
                          </div>
                        </>
                      )}
                    </div>

                    <div className="form-group">
                      <label className="form-label">效果机制与叙事说明</label>
                      <textarea
                        className="form-textarea"
                        rows={7}
                        value={currentCardPackItem.desc || ''}
                        placeholder="在角色卡构建器生效的具体数值、规则或故事背景..."
                        onChange={e => handleUpdateCardPackItem(cardPackSection, cardPackIndex, 'desc', e.target.value)}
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
            </>
          ) : (
            /* ==================================================== */
            /* TAB 2: 社区自制卡片集 */
            /* ==================================================== */
            <>
              {/* Left Column: Sidebar with community pack meta + card list */}
              <div className="transfer-sidebar">
                <div className="transfer-meta-section">
                  <span className="sidebar-group-title">社区卡包信息</span>
                  <div className="form-group">
                    <label className="form-sublabel">资源包名称</label>
                    <input
                      type="text"
                      className="form-input form-input-sm"
                      placeholder="如: 逆命道友共创包"
                      value={communityPack.name || ''}
                      onChange={e => updateCommunityMeta('name', e.target.value)}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-sublabel">创作者</label>
                    <input
                      type="text"
                      className="form-input form-input-sm"
                      placeholder="作者昵称"
                      value={communityPack.author || ''}
                      onChange={e => updateCommunityMeta('author', e.target.value)}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-sublabel">卡包说明</label>
                    <input
                      type="text"
                      className="form-input form-input-sm"
                      placeholder="资源包内容与背景简介..."
                      value={communityPack.description || ''}
                      onChange={e => updateCommunityMeta('description', e.target.value)}
                    />
                  </div>
                </div>

                {/* Filter Pills */}
                <div className="transfer-section-pills">
                  <button
                    type="button"
                    className={`section-pill ${communityFilter === 'all' ? 'active' : ''}`}
                    onClick={() => setCommunityFilter('all')}
                  >
                    <span>全部卡片 ({allCommunityCards.length})</span>
                  </button>
                  <button
                    type="button"
                    className={`section-pill ${communityFilter === 'spells' ? 'active' : ''}`}
                    onClick={() => setCommunityFilter('spells')}
                  >
                    <span>神通 ({allCommunityCards.filter(c => c.type === 'spells').length})</span>
                  </button>
                  <button
                    type="button"
                    className={`section-pill ${communityFilter === 'arts' ? 'active' : ''}`}
                    onClick={() => setCommunityFilter('arts')}
                  >
                    <span>秘法 ({allCommunityCards.filter(c => c.type === 'arts').length})</span>
                  </button>
                  <button
                    type="button"
                    className={`section-pill ${communityFilter === 'insights' ? 'active' : ''}`}
                    onClick={() => setCommunityFilter('insights')}
                  >
                    <span>感悟 ({allCommunityCards.filter(c => c.type === 'insights' || c.type === 'originInsights').length})</span>
                  </button>
                  <button
                    type="button"
                    className={`section-pill ${communityFilter === 'treasures' ? 'active' : ''}`}
                    onClick={() => setCommunityFilter('treasures')}
                  >
                    <span>灵宝 ({allCommunityCards.filter(c => c.type === 'treasures').length})</span>
                  </button>
                  <button
                    type="button"
                    className={`section-pill ${communityFilter === 'fate' ? 'active' : ''}`}
                    onClick={() => setCommunityFilter('fate')}
                  >
                    <span>天赋/天谴 ({allCommunityCards.filter(c => c.type === 'talent' || c.type === 'punishment').length})</span>
                  </button>
                </div>

                {/* Community Cards List */}
                <div className="transfer-item-list">
                  <div className="list-title-row">
                    <span>卡片列表 ({filteredCommunityCards.length})</span>
                    <button
                      type="button"
                      className="btn-add-item-sm"
                      onClick={() => handleAddCommunityCard(communityFilter)}
                    >
                      <Plus size={13} />
                      <span>添加卡片</span>
                    </button>
                  </div>

                  <div className="items-scroll">
                    {filteredCommunityCards.map((card) => (
                      <div
                        key={card.originalIndex}
                        className={`transfer-item-row ${communityIndex === card.originalIndex ? 'active' : ''}`}
                        onClick={() => setCommunityIndex(card.originalIndex)}
                      >
                        <div className="item-row-left">
                          <span className="item-row-badge">
                            {COMMUNITY_CARD_TYPES[card.type] || card.type}
                            {(card.type === 'talent' || card.type === 'punishment') && card.tier ? `·${card.tier}` : ''}
                          </span>
                          <span className="item-row-name">{card.name || '未命名卡片'}</span>
                        </div>
                        <button
                          type="button"
                          className="btn-del-sm"
                          title="删除此卡片"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDeleteCommunityCard(card.originalIndex);
                          }}
                        >
                          <Trash2 size={12} />
                        </button>
                      </div>
                    ))}

                    {filteredCommunityCards.length === 0 && (
                      <div className="empty-items-text">点击右上角「添加卡片」</div>
                    )}
                  </div>
                </div>
              </div>

              {/* Right Column: Community Card Editor Area */}
              <div className="transfer-main-editor">
                {currentCommunityCard ? (
                  <div className="item-detail-form">
                    <h4 className="detail-form-title">
                      编辑自制卡片：{currentCommunityCard.name || '未命名'}
                      <span className="badge-type-pill">
                        {COMMUNITY_CARD_TYPES[currentCommunityCard.type] || currentCommunityCard.type}
                      </span>
                    </h4>

                    <div className="form-row">
                      <div className="form-group flex-2">
                        <label className="form-label">卡片名称</label>
                        <input
                          type="text"
                          className="form-input"
                          placeholder="例如: 焚天离火诀、九幽魔瞳..."
                          value={currentCommunityCard.name || ''}
                          onChange={e => handleUpdateCommunityCard(communityIndex, 'name', e.target.value)}
                        />
                      </div>

                      <div className="form-group flex-1">
                        <label className="form-label">卡片类型</label>
                        <select
                          className="form-select"
                          value={currentCommunityCard.type || 'spells'}
                          onChange={e => handleUpdateCommunityCard(communityIndex, 'type', e.target.value)}
                        >
                          {Object.entries(COMMUNITY_CARD_TYPES).map(([k, v]) => (
                            <option key={k} value={k}>{v}</option>
                          ))}
                        </select>
                      </div>

                      {(currentCommunityCard.type === 'talent' || currentCommunityCard.type === 'punishment') && (
                        <div className="form-group flex-1">
                          <label className="form-label">命数品阶</label>
                          <select
                            className="form-select"
                            value={currentCommunityCard.tier || '凡'}
                            onChange={e => handleUpdateCommunityCard(communityIndex, 'tier', e.target.value)}
                          >
                            {COMMUNITY_FATE_TIERS.map(t => (
                              <option key={t} value={t}>{t}阶</option>
                            ))}
                          </select>
                        </div>
                      )}
                    </div>

                    <div className="form-group">
                      <label className="form-label">卡片正文与叙事规则效果</label>
                      <textarea
                        className="form-textarea"
                        rows={8}
                        value={currentCommunityCard.text || ''}
                        placeholder="在此输入卡片正文、修仙功法口诀、招式威能、消耗真元或检定规则..."
                        onChange={e => handleUpdateCommunityCard(communityIndex, 'text', e.target.value)}
                      />
                    </div>
                  </div>
                ) : (
                  <div className="empty-detail-hint">
                    <FileText size={32} className="text-muted" />
                    <span>从左侧选中或添加卡片以展开详细配置</span>
                  </div>
                )}
              </div>
            </>
          )}
        </div>

        {/* Modal Footer */}
        <div className="modal-footer">
          <div className="footer-left">
            <label className="btn-modal-secondary cursor-pointer">
              <Upload size={14} />
              <span>
                {activeTab === 'cardPack' ? '导入扩展包 JSON' : '导入社区卡片集 JSON'}
              </span>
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
              <span>
                {activeTab === 'cardPack'
                  ? '导出扩展包 JSON（可直装角色卡器）'
                  : '导出社区卡片集 JSON（可直接导入构建器）'}
              </span>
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
