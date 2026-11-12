import React from 'react';
import RichText from '../../utils/markdown';
import EnemyCombatGrid from './EnemyCombatGrid';
import TraitCardList from './TraitCardList';
import RelationList, { RelationChip } from './RelationChips';
import { getTemplateModified } from '../../utils/enemyCalculations';

export default function CardPreview({ cardState, onUpdateField, cardRef }) {
  const isDouble = cardState.cardPageMode === 'double';
  const type = cardState.cardType;
  const image = cardState.image || {};

  // Build type info tag string
  const getTypeInfoString = () => {
    switch (type) {
      case 'environment':
        return `${cardState.envType || '险境'} · 难度 ${cardState.envDifficulty ?? 10}`;
      case 'faction':
        return `势力 · 难度 ${cardState.facDifficulty ?? 12}`;
      case 'location':
        return '地点';
      case 'stronghold':
        return `据点 · 难度 ${cardState.strDifficulty ?? 8}`;
      case 'enemy': {
        const mod = getTemplateModified(cardState);
        const tplStr = cardState.enemyTemplate === '大敌'
          ? `大敌(${cardState.enemyTemplateX || 1})`
          : cardState.enemyTemplate || '精英';
        return `敌人 · ${cardState.enemyRealm || '筑基'} · ${tplStr} · 难度 ${cardState.enemyDifficulty ?? 9}`;
      }
      case 'npc':
        return `NPC · ${cardState.npcRealm || '筑基'}`;
      default:
        return '卡片';
    }
  };

  // Ink style filter for artwork
  const getInkFilterStyle = () => {
    switch (image.inkStyle) {
      case 'wash':
        return 'grayscale(80%) contrast(110%) brightness(105%) opacity(0.85)';
      case 'contrast':
        return 'grayscale(100%) contrast(220%) brightness(90%)';
      case 'silhouette':
        return 'grayscale(100%) contrast(300%) brightness(40%)';
      default:
        return 'none';
    }
  };

  // Render left column content based on type
  const renderLeftMeta = () => {
    switch (type) {
      case 'environment':
        return (
          <div className="card-meta-list">
            {cardState.envRisks && (
              <div className="preview-meta-row">
                <span className="meta-label">潜在风险</span>
                <span className="meta-value">{cardState.envRisks}</span>
              </div>
            )}
          </div>
        );

      case 'faction':
        return (
          <div className="card-meta-list">
            {cardState.facLocation && (
              <div className="preview-meta-row">
                <span className="meta-label">常驻地点</span>
                <span className="meta-value"><RichText text={cardState.facLocation} /></span>
              </div>
            )}
            {cardState.facKeyNPCs && (
              <div className="preview-meta-row">
                <span className="meta-label">关键 NPC</span>
                <span className="meta-value">{cardState.facKeyNPCs}</span>
              </div>
            )}
            {cardState.facRisks && (
              <div className="preview-meta-row">
                <span className="meta-label">潜在威胁</span>
                <span className="meta-value">{cardState.facRisks}</span>
              </div>
            )}
            {cardState.facAllies && (
              <div className="preview-meta-row">
                <span className="meta-label">潜在盟友</span>
                <span className="meta-value">{cardState.facAllies}</span>
              </div>
            )}
            {cardState.facRelation != null && cardState.facRelation >= 0 && (
              <div className="preview-meta-row">
                <span className="meta-label">默认关系</span>
                <RelationChip name="玩家" relation={cardState.facRelation} />
              </div>
            )}
            <RelationList list={cardState.facOtherRelations} title="对外关系" />
          </div>
        );

      case 'location':
        return (
          <div className="card-meta-grid-location">
            {cardState.locTerrain && (
              <div className="loc-grid-cell">
                <span className="loc-cell-label">地势风貌</span>
                <span className="loc-cell-value">{cardState.locTerrain}</span>
              </div>
            )}
            {cardState.locTheme && (
              <div className="loc-grid-cell">
                <span className="loc-cell-label">主题基调</span>
                <span className="loc-cell-value">{cardState.locTheme}</span>
              </div>
            )}
            {cardState.locFactions && (
              <div className="loc-grid-cell">
                <span className="loc-cell-label">驻留势力</span>
                <span className="loc-cell-value">{cardState.locFactions}</span>
              </div>
            )}
            {cardState.locEnvs && (
              <div className="loc-grid-cell">
                <span className="loc-cell-label">关联险境</span>
                <span className="loc-cell-value">{cardState.locEnvs}</span>
              </div>
            )}
            {cardState.locMainEvents && (
              <div className="loc-grid-cell full-width">
                <span className="loc-cell-label">常设事件</span>
                <span className="loc-cell-value">{cardState.locMainEvents}</span>
              </div>
            )}
            {cardState.locDangers && (
              <div className="loc-grid-cell">
                <span className="loc-cell-label">凶险遭遇</span>
                <span className="loc-cell-value">{cardState.locDangers}</span>
              </div>
            )}
            {cardState.locDiscoveries && (
              <div className="loc-grid-cell">
                <span className="loc-cell-label">机缘发现</span>
                <span className="loc-cell-value">{cardState.locDiscoveries}</span>
              </div>
            )}
          </div>
        );

      case 'stronghold':
        return (
          <div className="card-meta-list">
            {(cardState.strAllies || []).length > 0 && (
              <div className="stronghold-allies-block">
                <div className="meta-label">镇守盟友 / 守山护卫</div>
                <div className="allies-cards-grid">
                  {cardState.strAllies.map((ally, idx) => (
                    <div key={idx} className="ally-mini-card">
                      <span className="ally-mini-name">{ally.name || '守卫'}</span>
                      <div className="ally-mini-desc">
                        <RichText text={ally.desc} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        );

      case 'enemy':
        return (
          <EnemyCombatGrid
            cardState={cardState}
            onUpdateField={onUpdateField}
          />
        );

      case 'npc':
        return (
          <div className="card-meta-list">
            <div className="preview-meta-row-group">
              {cardState.npcAffiliation && (
                <div className="preview-meta-row">
                  <span className="meta-label">归属门派</span>
                  <span className="meta-value">{cardState.npcAffiliation}</span>
                </div>
              )}
              {cardState.npcMotive && (
                <div className="preview-meta-row">
                  <span className="meta-label">行动动机</span>
                  <span className="meta-value"><RichText text={cardState.npcMotive} /></span>
                </div>
              )}
              {cardState.npcTraits && (
                <div className="preview-meta-row">
                  <span className="meta-label">显著特质</span>
                  <span className="meta-value">{cardState.npcTraits}</span>
                </div>
              )}
            </div>

            <RelationList list={cardState.npcFacRelations} title="势力立场" />
            <RelationList list={cardState.npcPCRelations} title="对玩家态度" isNpc={true} />
            <RelationList list={cardState.npcNPCRelations} title="人物因缘" isNpc={true} />
          </div>
        );

      default:
        return null;
    }
  };

  // Toggle trait active / inactive directly from preview card
  const handleToggleTrait = (idx) => {
    const next = [...(cardState.traits || [])];
    if (!next[idx]) return;
    const isActive = (next[idx].status || 'active') === 'active';
    next[idx] = { ...next[idx], status: isActive ? 'inactive' : 'active' };
    onUpdateField('traits', next);
  };

  // Render Page 2 (for Double Page mode)
  const renderDoublePageTwo = () => {
    if (!isDouble) return null;

    if (type === 'location') {
      const subLocs = cardState.locSubLocations || [];
      return (
        <div className="card-page card-page-secondary">
          <div className="page-header-secondary">
            <span className="page-sub-title">分岔境域 · 子地点探索</span>
            <span className="page-sub-stamp">秘境录</span>
          </div>

          <div className="sub-locations-container">
            {subLocs.length > 0 ? (
              subLocs.map((sub, idx) => (
                <div key={idx} className="sub-location-card">
                  <div className="sub-loc-header">
                    <span className="sub-loc-badge">区域 #{idx + 1}</span>
                    <span className="sub-loc-name">{sub.name || '隐秘处'}</span>
                  </div>
                  {sub.desc && (
                    <div className="sub-loc-desc">
                      <RichText text={sub.desc} />
                    </div>
                  )}
                </div>
              ))
            ) : (
              <div className="empty-subloc-hint">暂无子地点，可在左侧添加</div>
            )}
          </div>

          <TraitCardList traits={cardState.traits || []} onToggleTrait={handleToggleTrait} />
        </div>
      );
    }

    if (type === 'enemy') {
      const obs = cardState.enemyObsessions || [];
      const toggleObsessionPreview = (idx) => {
        const next = [...obs];
        next[idx] = {
          ...next[idx],
          status: next[idx].status === 'filled' ? 'empty' : 'filled'
        };
        onUpdateField('enemyObsessions', next);
      };

      return (
        <div className="card-page card-page-secondary">
          <div className="page-header-secondary">
            <span className="page-sub-title">宿敌秘录 · 终极执念</span>
            <span className="page-sub-stamp">宿命盘</span>
          </div>

          {obs.length > 0 && (
            <div className="enemy-obsessions-preview">
              <div className="obsessions-grid">
                {obs.map((o, idx) => {
                  const isFilled = o.status === 'filled';
                  return (
                    <div
                      key={idx}
                      className={`obsession-card ${isFilled ? 'is-filled' : 'is-empty'} cursor-pointer`}
                      onClick={() => toggleObsessionPreview(idx)}
                      title="点击切换达成/未破除状态"
                    >
                      <div className="obsession-head">
                        <span className="obsession-num">执念 {idx + 1}</span>
                        <span className="obsession-state-text">
                          {isFilled ? '已破除' : '未解'}
                        </span>
                      </div>
                      <div className="obsession-title">{o.name || '无名执念'}</div>
                      {o.desc && (
                        <div className="obsession-desc">
                          <RichText text={o.desc} />
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          <TraitCardList traits={cardState.traits || []} onToggleTrait={handleToggleTrait} />
        </div>
      );
    }

    // Default double page right side: expanded traits and lore
    return (
      <div className="card-page card-page-secondary">
        <div className="page-header-secondary">
          <span className="page-sub-title">附录 · 叙事机锋</span>
          <span className="page-sub-stamp">卷二</span>
        </div>
        <TraitCardList traits={cardState.traits || []} onToggleTrait={handleToggleTrait} />
      </div>
    );
  };

  const PALETTE_THEMES = {
    ink: {
      '--color-primary': '#1c1e21',
      '--color-accent': '#8c3a3a',
      '--color-accent-light': 'rgba(140, 58, 58, 0.15)',
      '--color-bg-card': '#f9f8f5',
      '--color-border': '#3d3a39',
      '--color-divider': '#e0dcd4',
      '--color-text': '#211d1d'
    },
    bamboo: {
      '--color-primary': '#1c3527',
      '--color-accent': '#2e7a56',
      '--color-accent-light': 'rgba(46, 122, 86, 0.18)',
      '--color-bg-card': '#eef5f1',
      '--color-border': '#234d36',
      '--color-divider': '#bed4c8',
      '--color-text': '#192b21'
    },
    cinnabar: {
      '--color-primary': '#5c1818',
      '--color-accent': '#c0392b',
      '--color-accent-light': 'rgba(192, 57, 43, 0.18)',
      '--color-bg-card': '#fdf5f0',
      '--color-border': '#6b2323',
      '--color-divider': '#e8d0c8',
      '--color-text': '#2b1818'
    }
  };

  const activePalette = cardState.palette || 'ink';
  const paletteStyle = activePalette === 'custom' && cardState.customColors ? {
    '--color-primary': cardState.customColors.primary || '#1C1E21',
    '--color-accent': cardState.customColors.accent || '#8C3A3A',
    '--color-accent-light': `${cardState.customColors.accent || '#8C3A3A'}26`,
    '--color-bg-card': cardState.customColors.bgCard || '#F9F8F5',
    '--color-border': cardState.customColors.primary || '#3D3A39',
    '--color-divider': '#E0DCD4',
    '--color-text': cardState.customColors.text || '#211D1D'
  } : (PALETTE_THEMES[activePalette] || PALETTE_THEMES.ink);

  return (
    <section className="preview-viewport">
      <div
        ref={cardRef}
        id="cardPreviewElement"
        data-palette={activePalette}
        className={`card-sheet ${isDouble ? 'sheet-double' : 'sheet-single'}`}
        style={paletteStyle}
      >
        {/* Background Artwork / Ink Wash Layer */}
        {image.src && (
          <div
            className="card-artwork-layer"
            style={{
              backgroundImage: `url(${image.src})`,
              backgroundPosition: `${image.posX ?? 50}% ${image.posY ?? 50}%`,
              backgroundSize: `${image.scale ?? 100}%`,
              opacity: image.opacity ?? 0.2,
              filter: getInkFilterStyle()
            }}
          />
        )}

        {/* Paper texture overlay */}
        <div className="paper-texture-overlay" />

        {/* Page 1 (Main Page) */}
        <div className="card-page card-page-main">
          {/* Card Title Banner */}
          <div className="card-header-banner">
            <div className="card-title-group">
              <h2 className="card-title">
                {cardState.name || '未命名卡片'}
                {cardState.rank && (
                  <span className="card-rank-suffix">· {cardState.rank}</span>
                )}
              </h2>
            </div>
            <div className="card-stamp-badge">
              <span>{getTypeInfoString()}</span>
            </div>
          </div>

          <div className="card-body-columns">
            {/* Left Column: Narrative, Attributes & Combat */}
            <div className="card-body-left">
              {cardState.description && (
                <div className="card-narrative-desc">
                  <RichText text={cardState.description} />
                </div>
              )}

              {cardState.tendencies && (
                <div className="card-tendencies-row">
                  <span className="tendencies-tag">趋向</span>
                  <span className="tendencies-text">{cardState.tendencies}</span>
                </div>
              )}

              {renderLeftMeta()}
            </div>

            {/* Right Column: Traits (in single page mode) */}
            {!isDouble && (
              <div className="card-body-right">
                <TraitCardList traits={cardState.traits || []} onToggleTrait={handleToggleTrait} />
              </div>
            )}
          </div>
        </div>

        {/* Page 2 (for Double Page Mode) */}
        {renderDoublePageTwo()}
      </div>
    </section>
  );
}
