import React from 'react';
import { Sparkles, RefreshCw, FileText, Copy, Layers, Image as ImageIcon } from 'lucide-react';
import gameLogo from '../../assets/game-logo.png';

export default function Header({
  cardState,
  onResetDemo,
  onTogglePageMode,
  onQuickExportPng
}) {
  const typeLabels = {
    environment: '环境卡',
    faction: '势力卡',
    location: '地点卡',
    stronghold: '据点卡',
    enemy: '敌人卡',
    npc: 'NPC卡'
  };

  return (
    <header className="app-header">
      <div className="header-left">
        <img src={gameLogo} alt="逆命仙途" className="header-logo" />
        <div className="header-title-wrap">
          <h1 className="header-title">逆命仙途 · 制卡工坊</h1>
          <span className="header-badge">{typeLabels[cardState.cardType] || '制卡器'}</span>
          <span className="header-subtitle">
            {cardState.name ? `「${cardState.name}」` : '新制卡片'}
          </span>
        </div>
      </div>

      <div className="header-right">
        {/* Page Mode Switcher (Double page available for all, recommended for Location and Enemy) */}
        <button
          type="button"
          className={`header-tool-btn ${cardState.cardPageMode === 'double' ? 'active' : ''}`}
          onClick={onTogglePageMode}
          title="切换单页 / 双页对开展式"
        >
          <Layers size={15} />
          <span>{cardState.cardPageMode === 'double' ? '双页卡面' : '单页卡面'}</span>
        </button>

        {/* Reset to Demo Button */}
        <button
          type="button"
          className="header-tool-btn"
          onClick={onResetDemo}
          title="恢复当前卡型的默认示范数据"
        >
          <RefreshCw size={14} />
          <span>重置范例</span>
        </button>

        {/* Quick PNG Export */}
        <button
          type="button"
          className="header-tool-btn highlight"
          onClick={onQuickExportPng}
          title="快速导出高清 PNG 卡图"
        >
          <ImageIcon size={15} />
          <span>导出卡图</span>
        </button>
      </div>
    </header>
  );
}
