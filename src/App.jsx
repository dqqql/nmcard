import React, { useState, useRef } from 'react';
import Header from './components/Header/Header';
import ToolRail from './components/ToolRail/ToolRail';
import EditorPanel from './components/Editor/EditorPanel';
import CardPreview from './components/Preview/CardPreview';
import LibraryModal from './components/Modals/LibraryModal';
import GMSwitchModal from './components/Modals/GMSwitchModal';
import BeautifyModal from './components/Modals/BeautifyModal';
import TransferModal from './components/Modals/TransferModal';
import ExportModal from './components/Modals/ExportModal';
import TemplateConfirmModal from './components/Modals/TemplateConfirmModal';
import { useCardState } from './hooks/useCardState';
import { useToast } from './hooks/useToast';
import { getTemplateChanges } from './utils/enemyCalculations';
import { exportCardAsPng, readJsonFile } from './utils/exportUtils';
import './app.css';

export default function App() {
  const {
    cardState,
    updateField,
    updateMultipleFields,
    switchCardType,
    loadCard,
    resetToDemo
  } = useCardState();

  const { showToast } = useToast();
  const cardRef = useRef(null);
  const fileInputRef = useRef(null);

  // Active side rail modal: null | 'gm' | 'library' | 'beautify' | 'transfer' | 'export'
  const [activeModal, setActiveModal] = useState(null);

  // Sync palette to document element
  React.useEffect(() => {
    const palette = cardState.palette || 'ink';
    document.documentElement.setAttribute('data-palette', palette);
    if (palette === 'custom' && cardState.customColors) {
      document.documentElement.style.setProperty('--color-primary', cardState.customColors.primary || '#1C1E21');
      document.documentElement.style.setProperty('--color-accent', cardState.customColors.accent || '#8C3A3A');
      document.documentElement.style.setProperty('--color-bg-card', cardState.customColors.bgCard || '#F9F8F5');
      document.documentElement.style.setProperty('--color-text', cardState.customColors.text || '#211D1D');
    } else {
      document.documentElement.style.removeProperty('--color-primary');
      document.documentElement.style.removeProperty('--color-accent');
      document.documentElement.style.removeProperty('--color-bg-card');
      document.documentElement.style.removeProperty('--color-text');
    }
  }, [cardState.palette, cardState.customColors]);

  // Template confirm modal state
  const [templateConfirm, setTemplateConfirm] = useState({
    isOpen: false,
    targetTemplate: '',
    targetX: 1,
    changes: []
  });

  // Toggle single / double page mode
  const handleTogglePageMode = () => {
    const nextMode = cardState.cardPageMode === 'double' ? 'single' : 'double';
    updateField('cardPageMode', nextMode);
    showToast(`已切换为${nextMode === 'double' ? '双页对开' : '单页'}版式`, 'info');
  };

  // Quick PNG export
  const handleQuickExportPng = async () => {
    if (!cardRef.current) return;
    try {
      await exportCardAsPng(cardRef.current, cardState.name || '逆命仙途卡片');
      showToast('高清 PNG 卡图已导出成功', 'success');
    } catch (err) {
      showToast('导出失败：' + err.message, 'error');
    }
  };

  // Request enemy template change
  const handleRequestTemplateChange = (newTemplate, newX = 1) => {
    const prevTemplate = cardState.enemyTemplate || '普通';
    const prevX = cardState.enemyTemplateX || 1;

    const changes = getTemplateChanges(prevTemplate, newTemplate, prevX, newX, cardState);

    if (changes.length > 0) {
      setTemplateConfirm({
        isOpen: true,
        targetTemplate: newTemplate,
        targetX: newX,
        changes
      });
    } else {
      updateMultipleFields({
        enemyTemplate: newTemplate,
        enemyTemplateX: newX
      });
    }
  };

  // Confirm template change
  const handleConfirmTemplate = () => {
    const { targetTemplate, targetX, changes } = templateConfirm;
    const updates = {
      enemyTemplate: targetTemplate,
      enemyTemplateX: targetX
    };

    // Apply assigned changes (rounds, counter, guard)
    changes.forEach(c => {
      if (c.type === 'assign') {
        if (c.label === '回合数') updates.enemyRounds = c.to;
        if (c.label === '拆招次数') updates.enemyCounterTimes = c.to;
        if (c.label === '护体格') updates.enemyGuard = c.to;
      }
    });

    updateMultipleFields(updates);
    setTemplateConfirm({ isOpen: false, targetTemplate: '', targetX: 1, changes: [] });
    showToast(`已应用「${targetTemplate}」敌人模板`, 'success');
  };

  // Single card JSON import handler
  const handleImportJsonFile = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const data = await readJsonFile(file);
      if (data && data.cardType) {
        loadCard(data);
        showToast(`已成功导入卡片「${data.name || '未命名'}」`, 'success');
      } else {
        showToast('此文件不包含有效的卡片数据', 'error');
      }
    } catch (err) {
      showToast('导入失败：' + err.message, 'error');
    } finally {
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  return (
    <div className="app-container">
      {/* Top Header */}
      <Header
        cardState={cardState}
        onResetDemo={resetToDemo}
        onTogglePageMode={handleTogglePageMode}
        onQuickExportPng={handleQuickExportPng}
      />

      {/* Main Workbench */}
      <main className="workbench-layout">
        {/* Left Form Editor */}
        <EditorPanel
          cardState={cardState}
          updateField={updateField}
          switchCardType={switchCardType}
          onRequestTemplateChange={handleRequestTemplateChange}
        />

        {/* Center Live Preview Canvas */}
        <CardPreview
          cardState={cardState}
          onUpdateField={updateField}
          onUpdateFields={updateMultipleFields}
          cardRef={cardRef}
        />

        {/* Right Floating Tool Rail */}
        <ToolRail
          activeModal={activeModal}
          setActiveModal={setActiveModal}
          onTriggerImport={() => fileInputRef.current?.click()}
        />
      </main>

      {/* Hidden File Input for ToolRail Import */}
      <input
        type="file"
        ref={fileInputRef}
        style={{ display: 'none' }}
        accept=".json"
        onChange={handleImportJsonFile}
      />

      {/* Modals */}
      <GMSwitchModal
        isOpen={activeModal === 'gm'}
        onClose={() => setActiveModal(null)}
        currentCard={cardState}
        onLoadCard={loadCard}
      />

      <LibraryModal
        isOpen={activeModal === 'library'}
        onClose={() => setActiveModal(null)}
        currentCard={cardState}
        onLoadCard={loadCard}
      />

      <BeautifyModal
        isOpen={activeModal === 'beautify'}
        onClose={() => setActiveModal(null)}
        cardState={cardState}
        updateField={updateField}
      />

      <TransferModal
        isOpen={activeModal === 'transfer'}
        onClose={() => setActiveModal(null)}
      />

      <ExportModal
        isOpen={activeModal === 'export'}
        onClose={() => setActiveModal(null)}
        cardState={cardState}
        cardDomRef={cardRef}
      />

      <TemplateConfirmModal
        isOpen={templateConfirm.isOpen}
        targetTemplate={templateConfirm.targetTemplate}
        targetX={templateConfirm.targetX}
        changes={templateConfirm.changes}
        onConfirm={handleConfirmTemplate}
        onCancel={() => setTemplateConfirm({ isOpen: false, targetTemplate: '', targetX: 1, changes: [] })}
      />
    </div>
  );
}
