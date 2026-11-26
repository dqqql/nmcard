import { RELATION_LABELS, NPC_FAVOR_LABELS } from '../constants/defaultState';

const LEGACY_SCORES = [-6, -4, -3, -1, 0, 1, 3, 4, 6];

export function clampRelationScore(value) {
  const number = Number(value);
  return Number.isFinite(number) ? Math.max(-6, Math.min(6, Math.round(number))) : 0;
}

export function formatRelationScore(value) {
  const score = clampRelationScore(value);
  return score > 0 ? `+${score}` : `${score}`;
}

function fromLegacy(item, targetType) {
  const index = item.personRelation ?? item.relation ?? item.factionRelation ?? 4;
  const labels = item.personRelation != null ? NPC_FAVOR_LABELS : RELATION_LABELS;
  const tags = [];
  if (item.factionRelation >= 0) tags.push(`立场：${RELATION_LABELS[item.factionRelation] || '无关'}`);
  if (index >= 0) tags.push(labels[index] || '无关');
  return { ...item, targetType, score: LEGACY_SCORES[index] ?? 0, tag: tags.join(' · ') };
}

// Older cards remain readable; editing a list establishes the new source of truth.
export function getRelations(card) {
  const key = card.cardType === 'faction' ? 'facRelations' : 'npcRelations';
  if (Array.isArray(card[key])) return card[key];
  if (card.cardType === 'faction') {
    const defaults = card.facRelation >= 0 ? [fromLegacy({ targetName: '玩家', relation: card.facRelation }, 'pc')] : [];
    return [...defaults, ...(card.facOtherRelations || []).map(item => fromLegacy(item, item.relationType === 'person' ? 'npc' : 'faction'))];
  }
  return [
    ...(card.npcFacRelations || []).map(item => fromLegacy(item, 'faction')),
    ...(card.npcPCRelations || []).map(item => fromLegacy(item, 'pc')),
    ...(card.npcNPCRelations || []).map(item => fromLegacy(item, 'npc'))
  ];
}
