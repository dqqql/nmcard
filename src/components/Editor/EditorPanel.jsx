import React from 'react';
import CardTypeTabs from './CardTypeTabs';
import BasicInfoEditor from './BasicInfoEditor';
import EnvironmentEditor from './EnvironmentEditor';
import FactionEditor from './FactionEditor';
import LocationEditor from './LocationEditor';
import StrongholdEditor from './StrongholdEditor';
import EnemyEditor from './EnemyEditor';
import NpcEditor from './NpcEditor';
import TraitsEditor from './TraitsEditor';
import ImageEditor from './ImageEditor';

export default function EditorPanel({
  cardState,
  updateField,
  switchCardType,
  onRequestTemplateChange
}) {
  const renderTypeEditor = () => {
    switch (cardState.cardType) {
      case 'environment':
        return <EnvironmentEditor cardState={cardState} updateField={updateField} />;
      case 'faction':
        return <FactionEditor cardState={cardState} updateField={updateField} />;
      case 'location':
        return <LocationEditor cardState={cardState} updateField={updateField} />;
      case 'stronghold':
        return <StrongholdEditor cardState={cardState} updateField={updateField} />;
      case 'enemy':
        return (
          <EnemyEditor
            cardState={cardState}
            updateField={updateField}
            onRequestTemplateChange={onRequestTemplateChange}
          />
        );
      case 'npc':
        return <NpcEditor cardState={cardState} updateField={updateField} />;
      default:
        return null;
    }
  };

  return (
    <aside className="editor-panel" aria-label="卡片编辑器表单">
      <div className="editor-inner">
        {/* Top Type Switcher */}
        <CardTypeTabs
          activeType={cardState.cardType}
          onSelectType={switchCardType}
        />

        {/* Basic Information */}
        <BasicInfoEditor
          cardState={cardState}
          updateField={updateField}
        />

        {/* Type Specific Fields */}
        {renderTypeEditor()}

        {/* Common Traits */}
        <TraitsEditor
          traits={cardState.traits || []}
          onChangeTraits={traits => updateField('traits', traits)}
        />

        {/* Image / Artwork */}
        <ImageEditor
          image={cardState.image || {}}
          onChangeImage={img => updateField('image', img)}
        />
      </div>
    </aside>
  );
}
