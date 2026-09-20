import React from 'react';
import {
  Zap,
  LibraryBig,
  Palette,
  PackagePlus,
  Download,
  Upload,
  Layers
} from 'lucide-react';

export default function ToolRail({
  activeModal,
  setActiveModal,
  onTriggerImport
}) {
  const toggleModal = (modalName) => {
    setActiveModal(prev => (prev === modalName ? null : modalName));
  };

  return (
    <aside className="tool-rail" aria-label="侧边快捷工具轨">
      <div className="tool-rail-buttons">
        <button
          type="button"
          className={`rail-btn ${activeModal === 'gm' ? 'active' : ''}`}
          onClick={() => toggleModal('gm')}
          title="常用速切 / 当前场景轮转"
        >
          <Zap size={20} />
          <span className="rail-btn-text">速切</span>
        </button>

        <button
          type="button"
          className={`rail-btn ${activeModal === 'library' ? 'active' : ''}`}
          onClick={() => toggleModal('library')}
          title="本地卡牌仓库"
        >
          <LibraryBig size={20} />
          <span className="rail-btn-text">卡库</span>
        </button>

        <button
          type="button"
          className={`rail-btn ${activeModal === 'beautify' ? 'active' : ''}`}
          onClick={() => toggleModal('beautify')}
          title="外观配色与水墨美化"
        >
          <Palette size={20} />
          <span className="rail-btn-text">美化</span>
        </button>

        <button
          type="button"
          className={`rail-btn ${activeModal === 'transfer' ? 'active' : ''}`}
          onClick={() => toggleModal('transfer')}
          title="创建角色卡车卡器扩展资源包"
        >
          <PackagePlus size={20} />
          <span className="rail-btn-text">资源包</span>
        </button>

        <div className="rail-divider" />

        <button
          type="button"
          className={`rail-btn ${activeModal === 'export' ? 'active' : ''}`}
          onClick={() => toggleModal('export')}
          title="卡片与卡包导出中心"
        >
          <Download size={20} />
          <span className="rail-btn-text">导出</span>
        </button>

        <button
          type="button"
          className="rail-btn"
          onClick={onTriggerImport}
          title="导入卡片 JSON 文件"
        >
          <Upload size={20} />
          <span className="rail-btn-text">导入</span>
        </button>
      </div>
    </aside>
  );
}
