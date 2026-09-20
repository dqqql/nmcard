import React, { useState, useEffect, useMemo } from 'react';
import {
  X,
  LibraryBig,
  Search,
  Star,
  Plus,
  Trash2,
  Download,
  Upload,
  Play,
  Bookmark
} from 'lucide-react';
import { loadCardLibrary, saveCardLibrary } from '../../utils/storage';
import { downloadFile, readJsonFile } from '../../utils/exportUtils';
import { useToast } from '../../hooks/useToast';

const FILTER_TYPES = [
  { key: 'all', label: '全部' },
  { key: 'environment', label: '环境' },
  { key: 'faction', label: '势力' },
  { key: 'location', label: '地点' },
  { key: 'stronghold', label: '据点' },
  { key: 'enemy', label: '敌人' },
  { key: 'npc', label: 'NPC' }
];

export default function LibraryModal({
  isOpen,
  onClose,
  currentCard,
  onLoadCard
}) {
  const [library, setLibrary] = useState(() => loadCardLibrary());
  const [selectedType, setSelectedType] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [onlyFavorites, setOnlyFavorites] = useState(false);
  const { showToast } = useToast();

  useEffect(() => {
    if (isOpen) {
      setLibrary(loadCardLibrary());
    }
  }, [isOpen]);

  const filteredCards = useMemo(() => {
    return library.filter(item => {
      if (selectedType !== 'all' && item.type !== selectedType) return false;
      if (onlyFavorites && !item.favorite) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const nameMatch = (item.name || '').toLowerCase().includes(q);
        const noteMatch = (item.note || '').toLowerCase().includes(q);
        const sourceMatch = (item.source || '').toLowerCase().includes(q);
        if (!nameMatch && !noteMatch && !sourceMatch) return false;
      }
      return true;
    });
  }, [library, selectedType, onlyFavorites, searchQuery]);

  if (!isOpen) return null;

  // Save current active card to library
  const handleSaveCurrentToLibrary = () => {
    const newItem = {
      id: `lib_${cardState_name(currentCard)}_${Date.now()}`,
      type: currentCard.cardType || 'environment',
      name: currentCard.name || '未命名卡片',
      realm: currentCard.enemyRealm || currentCard.npcRealm || '',
      source: '自制卡牌',
      note: currentCard.description ? currentCard.description.substring(0, 40) : '',
      favorite: false,
      timestamp: Date.now(),
      card: JSON.parse(JSON.stringify(currentCard))
    };

    const next = [newItem, ...library];
    setLibrary(next);
    saveCardLibrary(next);
    showToast(`已将「${newItem.name}」存入本地卡库`, 'success');
  };

  const cardState_name = (card) => (card?.name || 'card').replace(/\s+/g, '_');

  const handleToggleFavorite = (id) => {
    const next = library.map(item =>
      item.id === id ? { ...item, favorite: !item.favorite } : item
    );
    setLibrary(next);
    saveCardLibrary(next);
  };

  const handleDeleteCard = (id) => {
    const next = library.filter(item => item.id !== id);
    setLibrary(next);
    saveCardLibrary(next);
    showToast('卡片已从卡库移除', 'info');
  };

  const handleExportLibrary = () => {
    const jsonStr = JSON.stringify(library, null, 2);
    downloadFile(jsonStr, `逆命仙途卡库_${new Date().toISOString().slice(0, 10)}.json`, 'application/json');
    showToast('卡库备份 JSON 已下载', 'success');
  };

  const handleImportLibrary = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const data = await readJsonFile(file);
      if (Array.isArray(data)) {
        const next = [...data, ...library];
        setLibrary(next);
        saveCardLibrary(next);
        showToast(`成功导入 ${data.length} 张卡片至卡库`, 'success');
      } else if (data && data.cardType) {
        // Single card import into library
        const single = {
          id: `lib_imported_${Date.now()}`,
          type: data.cardType,
          name: data.name || '导入卡片',
          realm: data.enemyRealm || data.npcRealm || '',
          source: '外部导入',
          note: '',
          favorite: false,
          timestamp: Date.now(),
          card: data
        };
        const next = [single, ...library];
        setLibrary(next);
        saveCardLibrary(next);
        showToast(`已将单卡「${single.name}」存入卡库`, 'success');
      }
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleLoadCard = (item) => {
    if (!item.card) return;
    onLoadCard(item.card);
    showToast(`已载入「${item.name}」到工作台`, 'success');
    onClose();
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card library-modal" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <div className="modal-title-wrap">
            <LibraryBig size={20} className="text-accent" />
            <h3 className="modal-title">本地卡牌仓库（共 {library.length} 张）</h3>
          </div>
          <button type="button" className="modal-close-btn" onClick={onClose}>
            <X size={18} />
          </button>
        </div>

        {/* Search & Filter Bar */}
        <div className="library-toolbar">
          <div className="search-box">
            <Search size={15} className="text-muted" />
            <input
              type="text"
              className="search-input"
              placeholder="搜索卡片名称、注释或来源..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
            />
          </div>

          <div className="type-filter-pills">
            {FILTER_TYPES.map(f => (
              <button
                key={f.key}
                type="button"
                className={`filter-pill ${selectedType === f.key ? 'active' : ''}`}
                onClick={() => setSelectedType(f.key)}
              >
                {f.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            className={`btn-fav-filter ${onlyFavorites ? 'active' : ''}`}
            onClick={() => setOnlyFavorites(prev => !prev)}
            title="仅查看标星收藏"
          >
            <Star size={14} fill={onlyFavorites ? 'currentColor' : 'none'} />
            <span>收藏</span>
          </button>
        </div>

        {/* Card List Area */}
        <div className="modal-body library-body">
          <div className="library-cards-grid">
            {filteredCards.map(item => (
              <div key={item.id} className="lib-card-entry">
                <div className="lib-card-top">
                  <span className="lib-type-tag">{item.type}</span>
                  {item.realm && <span className="lib-realm-tag">{item.realm}</span>}
                  <button
                    type="button"
                    className={`btn-star ${item.favorite ? 'starred' : ''}`}
                    onClick={() => handleToggleFavorite(item.id)}
                    title={item.favorite ? '取消标星' : '标星收藏'}
                  >
                    <Star size={15} fill={item.favorite ? 'currentColor' : 'none'} />
                  </button>
                </div>

                <div className="lib-card-name" title={item.name}>
                  {item.name || '未命名卡片'}
                </div>

                {item.note && <div className="lib-card-desc">{item.note}</div>}

                <div className="lib-card-actions">
                  <button
                    type="button"
                    className="btn-lib-load"
                    onClick={() => handleLoadCard(item)}
                  >
                    <Play size={13} />
                    <span>调入工作台</span>
                  </button>
                  <button
                    type="button"
                    className="btn-lib-del"
                    onClick={() => handleDeleteCard(item.id)}
                    title="删除卡片"
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              </div>
            ))}

            {filteredCards.length === 0 && (
              <div className="empty-library-hint">
                <Bookmark size={24} className="text-muted" />
                <span>没有找到匹配的卡片</span>
              </div>
            )}
          </div>
        </div>

        {/* Bottom Actions */}
        <div className="modal-footer library-footer">
          <div className="footer-left">
            <button
              type="button"
              className="btn-save-current"
              onClick={handleSaveCurrentToLibrary}
            >
              <Plus size={15} />
              <span>保存当前工作台卡片到卡库</span>
            </button>
          </div>

          <div className="footer-right">
            <label className="btn-modal-secondary cursor-pointer">
              <Upload size={14} />
              <span>导入卡片/备份</span>
              <input
                type="file"
                style={{ display: 'none' }}
                accept=".json"
                onChange={handleImportLibrary}
              />
            </label>

            <button
              type="button"
              className="btn-modal-secondary"
              onClick={handleExportLibrary}
            >
              <Download size={14} />
              <span>导出全库备份</span>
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
