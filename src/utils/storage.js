import { getDemoData, deepClone, DEFAULT_STATE } from '../constants/defaultState';

const TYPE_CACHE_KEY = 'nm_card_type_cache_v2';
const GM_SLOTS_KEY = 'nm_gm_slots_v2';
const CARD_LIBRARY_KEY = 'nm_card_library_v2';
const TRANSFER_PACK_KEY = 'nm_transfer_card_pack_v2';
const TRANSFER_COMMUNITY_KEY = 'nm_transfer_community_v2';

/**
 * Type Caches
 */
export function loadTypeCache() {
  try {
    const raw = localStorage.getItem(TYPE_CACHE_KEY);
    if (raw) return JSON.parse(raw);
  } catch (e) {
    console.error('Failed to load type cache', e);
  }
  const initial = {};
  ['environment', 'faction', 'location', 'stronghold', 'enemy', 'npc'].forEach(t => {
    initial[t] = getDemoData(t);
  });
  return initial;
}

export function saveTypeCache(cache) {
  try {
    localStorage.setItem(TYPE_CACHE_KEY, JSON.stringify(cache));
  } catch (e) {
    console.error('Failed to save type cache', e);
  }
}

/**
 * GM 10 Fast Switch Slots
 */
export function loadGMSlots() {
  try {
    const raw = localStorage.getItem(GM_SLOTS_KEY);
    if (raw) return JSON.parse(raw);
  } catch (e) {
    console.error('Failed to load GM slots', e);
  }
  // 10 empty slots
  return Array.from({ length: 10 }, (_, i) => ({
    slot: i + 1,
    name: `槽位 ${i + 1}`,
    card: null,
    timestamp: null
  }));
}

export function saveGMSlots(slots) {
  try {
    localStorage.setItem(GM_SLOTS_KEY, JSON.stringify(slots));
  } catch (e) {
    console.error('Failed to save GM slots', e);
  }
}

/**
 * Card Library
 */
export function loadCardLibrary() {
  try {
    const raw = localStorage.getItem(CARD_LIBRARY_KEY);
    if (raw) return JSON.parse(raw);
  } catch (e) {
    console.error('Failed to load card library', e);
  }
  // Initialize with some demo library cards if empty
  const initial = ['environment', 'enemy', 'faction', 'location'].map(t => {
    const demo = getDemoData(t);
    return {
      id: `lib_${t}_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      type: t,
      name: demo.name,
      realm: demo.enemyRealm || demo.npcRealm || '',
      source: '预置示范',
      note: '预置官方范例卡牌',
      favorite: false,
      timestamp: Date.now(),
      card: demo
    };
  });
  saveCardLibrary(initial);
  return initial;
}

export function saveCardLibrary(cards) {
  try {
    localStorage.setItem(CARD_LIBRARY_KEY, JSON.stringify(cards));
  } catch (e) {
    console.error('Failed to save card library', e);
  }
}

/**
 * Transfer State Storage
 */
export function loadTransferPacks() {
  try {
    const cardPack = localStorage.getItem(TRANSFER_PACK_KEY);
    const community = localStorage.getItem(TRANSFER_COMMUNITY_KEY);
    return {
      cardPack: cardPack ? JSON.parse(cardPack) : null,
      community: community ? JSON.parse(community) : null
    };
  } catch (e) {
    console.error('Failed to load transfer packs', e);
    return { cardPack: null, community: null };
  }
}

export function saveTransferPacks(cardPack, community) {
  try {
    if (cardPack) localStorage.setItem(TRANSFER_PACK_KEY, JSON.stringify(cardPack));
    if (community) localStorage.setItem(TRANSFER_COMMUNITY_KEY, JSON.stringify(community));
  } catch (e) {
    console.error('Failed to save transfer packs', e);
  }
}
