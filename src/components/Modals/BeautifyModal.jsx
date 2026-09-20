import React from 'react';
import { X, Palette, Check, Sliders } from 'lucide-react';
import { useToast } from '../../hooks/useToast';

const PALETTES = [
  {
    key: 'ink',
    name: '墨韵 · 经典宣纸',
    desc: '玄墨如铁，古纸留温。纯正正统修仙水墨风',
    previewColor: '#1C1E21',
    accentColor: '#8C3A3A',
    bgColor: '#F9F8F5'
  },
  {
    key: 'bamboo',
    name: '苍竹 · 青云出岫',
    desc: '翠竹迎风，远山如黛。灵秀玄门仙宗风韵',
    previewColor: '#1c3527',
    accentColor: '#2e7a56',
    bgColor: '#eef5f1'
  },
  {
    key: 'cinnabar',
    name: '朱砂 · 煞火惊云',
    desc: '朱砂点命，煞气冲霄。魔道、大战与死斗氛围',
    previewColor: '#5c1818',
    accentColor: '#c0392b',
    bgColor: '#fdf5f0'
  },
  {
    key: 'custom',
    name: '自定 · 独家配色',
    desc: '自定义主色、点缀朱红与宣纸底色',
    previewColor: '#3a3637',
    accentColor: '#b8543a',
    bgColor: '#ffffff'
  }
];

export default function BeautifyModal({
  isOpen,
  onClose,
  cardState,
  updateField
}) {
  const { showToast } = useToast();
  if (!isOpen) return null;

  const currentPalette = cardState.palette || 'ink';
  const customColors = cardState.customColors || {
    primary: '#1C1E21',
    accent: '#8C3A3A',
    bgCard: '#F9F8F5',
    text: '#211D1D'
  };

  const handleSelectPalette = (pKey) => {
    updateField('palette', pKey);
    document.documentElement.setAttribute('data-palette', pKey);
    if (pKey !== 'custom') {
      document.documentElement.style.removeProperty('--color-primary');
      document.documentElement.style.removeProperty('--color-accent');
      document.documentElement.style.removeProperty('--color-bg-card');
      document.documentElement.style.removeProperty('--color-text');
    }
    showToast(`已切换主题至「${PALETTES.find(p => p.key === pKey)?.name}」`, 'success');
  };

  const handleCustomColorChange = (key, val) => {
    const next = { ...customColors, [key]: val };
    updateField('customColors', next);
    // Apply immediately to CSS vars if on custom
    if (currentPalette === 'custom') {
      if (key === 'primary') document.documentElement.style.setProperty('--color-primary', val);
      if (key === 'accent') document.documentElement.style.setProperty('--color-accent', val);
      if (key === 'bgCard') document.documentElement.style.setProperty('--color-bg-card', val);
      if (key === 'text') document.documentElement.style.setProperty('--color-text', val);
    }
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card beautify-modal" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <div className="modal-title-wrap">
            <Palette size={20} className="text-accent" />
            <h3 className="modal-title">卡片美化与调色盘</h3>
          </div>
          <button type="button" className="modal-close-btn" onClick={onClose}>
            <X size={18} />
          </button>
        </div>

        <div className="modal-body">
          <div className="palette-cards-grid">
            {PALETTES.map(p => {
              const isSelected = currentPalette === p.key;
              return (
                <div
                  key={p.key}
                  className={`palette-choice-card ${isSelected ? 'selected' : ''}`}
                  onClick={() => handleSelectPalette(p.key)}
                >
                  <div className="palette-color-preview">
                    <span className="color-swatch" style={{ background: p.previewColor }} />
                    <span className="color-swatch" style={{ background: p.accentColor }} />
                    <span className="color-swatch" style={{ background: p.bgColor, border: '1px solid #ccc' }} />
                  </div>

                  <div className="palette-card-content">
                    <div className="palette-card-title">
                      <span>{p.name}</span>
                      {isSelected && <Check size={16} className="text-accent" />}
                    </div>
                    <div className="palette-card-desc">{p.desc}</div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Custom Color Pickers */}
          {currentPalette === 'custom' && (
            <div className="custom-color-controls">
              <div className="section-title">
                <Sliders size={14} />
                <span>自定义色值调节</span>
              </div>

              <div className="form-grid-4">
                <div className="form-group">
                  <label className="form-label">墨色深调 (Primary)</label>
                  <div className="color-input-wrap">
                    <input
                      type="color"
                      value={customColors.primary || '#1C1E21'}
                      onChange={e => handleCustomColorChange('primary', e.target.value)}
                    />
                    <input
                      type="text"
                      className="form-input"
                      value={customColors.primary || '#1C1E21'}
                      onChange={e => handleCustomColorChange('primary', e.target.value)}
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">重点点缀 (Accent)</label>
                  <div className="color-input-wrap">
                    <input
                      type="color"
                      value={customColors.accent || '#8C3A3A'}
                      onChange={e => handleCustomColorChange('accent', e.target.value)}
                    />
                    <input
                      type="text"
                      className="form-input"
                      value={customColors.accent || '#8C3A3A'}
                      onChange={e => handleCustomColorChange('accent', e.target.value)}
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">卡纸底色 (Card BG)</label>
                  <div className="color-input-wrap">
                    <input
                      type="color"
                      value={customColors.bgCard || '#F9F8F5'}
                      onChange={e => handleCustomColorChange('bgCard', e.target.value)}
                    />
                    <input
                      type="text"
                      className="form-input"
                      value={customColors.bgCard || '#F9F8F5'}
                      onChange={e => handleCustomColorChange('bgCard', e.target.value)}
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">文字正文 (Text)</label>
                  <div className="color-input-wrap">
                    <input
                      type="color"
                      value={customColors.text || '#211D1D'}
                      onChange={e => handleCustomColorChange('text', e.target.value)}
                    />
                    <input
                      type="text"
                      className="form-input"
                      value={customColors.text || '#211D1D'}
                      onChange={e => handleCustomColorChange('text', e.target.value)}
                    />
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="modal-footer">
          <button type="button" className="btn-modal-cancel" onClick={onClose}>
            完成设置
          </button>
        </div>
      </div>
    </div>
  );
}
