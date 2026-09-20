import React, { useState } from 'react';
import {
  X,
  Download,
  Image as ImageIcon,
  FileCode,
  FileText,
  Archive,
  CheckCircle2,
  Loader2
} from 'lucide-react';
import {
  exportCardAsPng,
  exportCardAsJson,
  exportStandaloneHtml,
  exportBatchZip
} from '../../utils/exportUtils';
import { loadCardLibrary } from '../../utils/storage';
import { useToast } from '../../hooks/useToast';

export default function ExportModal({
  isOpen,
  onClose,
  cardState,
  cardDomRef
}) {
  const [isExportingPng, setIsExportingPng] = useState(false);
  const { showToast } = useToast();

  if (!isOpen) return null;

  const handleExportPng = async () => {
    if (!cardDomRef?.current) return;
    setIsExportingPng(true);
    try {
      await exportCardAsPng(cardDomRef.current, cardState.name || '逆命仙途卡片');
      showToast('高清 PNG 卡图已导出成功', 'success');
    } catch (err) {
      showToast('PNG 导出失败：' + err.message, 'error');
    } finally {
      setIsExportingPng(false);
    }
  };

  const handleExportJson = () => {
    exportCardAsJson(cardState);
    showToast('卡片 JSON 数据文件已下载', 'success');
  };

  const handleExportHtml = () => {
    exportStandaloneHtml(cardState, cardDomRef?.current);
    showToast('单文件自包含 HTML 已导出', 'success');
  };

  const handleExportZip = async () => {
    const library = loadCardLibrary();
    if (!library || library.length === 0) {
      showToast('卡库为空，无法打包导出', 'warning');
      return;
    }
    await exportBatchZip(library, `逆命仙途卡牌全集_${Date.now()}`);
    showToast(`已成功将 ${library.length} 张卡片打包为 ZIP`, 'success');
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card export-modal" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <div className="modal-title-wrap">
            <Download size={20} className="text-accent" />
            <h3 className="modal-title">卡片导出中心</h3>
          </div>
          <button type="button" className="modal-close-btn" onClick={onClose}>
            <X size={18} />
          </button>
        </div>

        <div className="modal-body">
          <div className="export-options-grid">
            {/* PNG Export */}
            <div className="export-card-item" onClick={handleExportPng}>
              <div className="export-icon-wrap icon-png">
                {isExportingPng ? <Loader2 size={24} className="animate-spin" /> : <ImageIcon size={24} />}
              </div>
              <div className="export-text-wrap">
                <div className="export-item-title">超清 PNG 卡面图</div>
                <div className="export-item-desc">2.5倍高分辨率渲染，水墨宣纸质感，适合跑团展示与打印</div>
              </div>
              <button type="button" className="btn-export-action" disabled={isExportingPng}>
                {isExportingPng ? '渲染中...' : '下载卡图'}
              </button>
            </div>

            {/* JSON Export */}
            <div className="export-card-item" onClick={handleExportJson}>
              <div className="export-icon-wrap icon-json">
                <FileCode size={24} />
              </div>
              <div className="export-text-wrap">
                <div className="export-item-title">卡片数据 (JSON)</div>
                <div className="export-item-desc">保存单张卡片所有字段，可在任何制卡器中重新导入编辑</div>
              </div>
              <button type="button" className="btn-export-action">
                下载 JSON
              </button>
            </div>

            {/* Standalone HTML Export */}
            <div className="export-card-item" onClick={handleExportHtml}>
              <div className="export-icon-wrap icon-html">
                <FileText size={24} />
              </div>
              <div className="export-text-wrap">
                <div className="export-item-title">独立单文件 (HTML)</div>
                <div className="export-item-desc">内置所有样式与卡面结构的 HTML 文件，脱机浏览器双击即看</div>
              </div>
              <button type="button" className="btn-export-action">
                导出 HTML
              </button>
            </div>

            {/* Batch ZIP Export */}
            <div className="export-card-item" onClick={handleExportZip}>
              <div className="export-icon-wrap icon-zip">
                <Archive size={24} />
              </div>
              <div className="export-text-wrap">
                <div className="export-item-title">全卡库打包 (ZIP)</div>
                <div className="export-item-desc">一键将本地卡牌仓库中的全部卡片压缩归档并导出</div>
              </div>
              <button type="button" className="btn-export-action">
                打包归档
              </button>
            </div>
          </div>
        </div>

        <div className="modal-footer">
          <button type="button" className="btn-modal-cancel" onClick={onClose}>
            关闭
          </button>
        </div>
      </div>
    </div>
  );
}
