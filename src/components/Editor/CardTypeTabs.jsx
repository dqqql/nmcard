import React from 'react';
import { Compass, Users, MapPin, Castle, Skull, UserCheck } from 'lucide-react';

const CARD_TYPES = [
  { key: 'environment', label: '环境', icon: Compass, desc: '自然风貌与天地异象' },
  { key: 'faction', label: '势力', icon: Users, desc: '宗门门派与暗流纷争' },
  { key: 'location', label: '地点', icon: MapPin, desc: '秘境洞天与城镇绝域' },
  { key: 'stronghold', label: '据点', icon: Castle, desc: '防御关隘与守阵禁地' },
  { key: 'enemy', label: '敌人', icon: Skull, desc: '大敌宿命与激战交锋' },
  { key: 'npc', label: 'NPC', icon: UserCheck, desc: '修仙万象与人物因缘' }
];

export default function CardTypeTabs({ activeType, onSelectType }) {
  return (
    <div className="card-type-tabs" role="tablist">
      {CARD_TYPES.map(t => {
        const Icon = t.icon;
        const isActive = activeType === t.key;
        return (
          <button
            key={t.key}
            type="button"
            role="tab"
            aria-selected={isActive}
            className={`type-tab-btn ${isActive ? 'active' : ''}`}
            onClick={() => onSelectType(t.key)}
            title={t.desc}
          >
            <Icon size={16} className="type-tab-icon" />
            <span className="type-tab-label">{t.label}</span>
          </button>
        );
      })}
    </div>
  );
}
