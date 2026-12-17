import { useState, useEffect, useCallback, useRef } from 'react';
import { DEFAULT_STATE, deepClone, getDemoData } from '../constants/defaultState';
import { syncEnemyGridStates, getHPUnit, getObsessionCount, getEnemyAttributePreset } from '../utils/enemyCalculations';
import { loadTypeCache, saveTypeCache } from '../utils/storage';

export function useCardState() {
  const [typeCache, setTypeCache] = useState(() => loadTypeCache());
  const [cardState, setCardState] = useState(() => {
    const initialCache = loadTypeCache();
    return syncEnemyGridStates(initialCache['environment'] || getDemoData('environment'));
  });

  // Keep ref for current cardState to avoid stale closures in cache sync
  const cardStateRef = useRef(cardState);
  cardStateRef.current = cardState;

  // Persist cache to storage on changes
  useEffect(() => {
    saveTypeCache(typeCache);
  }, [typeCache]);

  // Update a single key or multiple keys
  const updateField = useCallback((key, value) => {
    setCardState(prev => {
      const next = { ...prev, [key]: value };

      // Realm change on enemy updates hp unit
      if (key === 'enemyRealm' && prev.cardType === 'enemy') {
        next.enemyHPUnit = getHPUnit(value);
        if (!prev.enemyAttributesCustomized) {
          next.enemyAttributes = getEnemyAttributePreset(value, prev.enemyAttributePreset);
        }
        return syncEnemyGridStates(next);
      }

      if (key === 'enemyAttributePreset' && prev.cardType === 'enemy') {
        next.enemyAttributes = getEnemyAttributePreset(prev.enemyRealm, value);
        next.enemyAttributesCustomized = false;
      }

      if (key === 'enemyAttributes' && prev.cardType === 'enemy') {
        next.enemyAttributesCustomized = true;
      }

      // Nemesis change on enemy syncs obsessions
      if (key === 'enemyNemesis' && prev.cardType === 'enemy') {
        const count = getObsessionCount(value);
        const obs = [...(next.enemyObsessions || [])];
        while (obs.length < count) obs.push({ status: 'empty', name: '', desc: '' });
        while (obs.length > count) obs.pop();
        next.enemyObsessions = obs;
      }

      // If enemy HP/Qi/Guard/Rounds modified, sync grid states
      if (
        [
          'enemyHP',
          'enemyQi',
          'enemyGuard',
          'enemyRounds',
          'enemyCounterTimes',
          'enemyMeditationTimes',
          'enemyTemplate',
          'enemyTemplateX'
          ,'enemyRoundCount'
          ,'enemyShentong'
          ,'enemyMifa'
        ].includes(key)
      ) {
        return syncEnemyGridStates(next);
      }

      return next;
    });
  }, []);

  // Batch update
  const updateMultipleFields = useCallback((fields) => {
    setCardState(prev => {
      const next = { ...prev, ...fields };
      if (next.cardType === 'enemy') {
        return syncEnemyGridStates(next);
      }
      return next;
    });
  }, []);

  // Switch card type with cache preservation
  const switchCardType = useCallback((newType) => {
    if (newType === cardStateRef.current.cardType) return;

    // 1. Save current state to cache
    const current = deepClone(cardStateRef.current);
    const updatedCache = {
      ...typeCache,
      [current.cardType]: current
    };
    setTypeCache(updatedCache);
    saveTypeCache(updatedCache);

    // 2. Load cached or demo data for new type
    const nextState = updatedCache[newType]
      ? deepClone(updatedCache[newType])
      : getDemoData(newType);

    setCardState(syncEnemyGridStates(nextState));
  }, [typeCache]);

  // Load an entire card (e.g. from JSON file or library)
  const loadCard = useCallback((newCard) => {
    const cloned = deepClone(newCard);
    const normalized = { ...DEFAULT_STATE, ...cloned };
    const synced = syncEnemyGridStates(normalized);
    setCardState(synced);

    // Update in cache for its type
    setTypeCache(prev => {
      const nextCache = { ...prev, [synced.cardType]: synced };
      saveTypeCache(nextCache);
      return nextCache;
    });
  }, []);

  // Reset to default demo data for current type
  const resetToDemo = useCallback(() => {
    const demo = getDemoData(cardState.cardType);
    const synced = syncEnemyGridStates(demo);
    setCardState(synced);
    setTypeCache(prev => {
      const nextCache = { ...prev, [cardState.cardType]: synced };
      saveTypeCache(nextCache);
      return nextCache;
    });
  }, [cardState.cardType]);

  return {
    cardState,
    updateField,
    updateMultipleFields,
    switchCardType,
    loadCard,
    resetToDemo,
    setCardState
  };
}
