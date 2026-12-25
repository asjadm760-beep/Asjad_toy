import { FOODS_CATALOG } from './catalog';
import { PetEntity, PetopiaSave, PetSpecies } from './types';

export const SAVE_KEY = 'petopia_world_save_v1';

export function getTodayKey(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export function createStarterInventory(): Record<string, number> {
  const inv: Record<string, number> = {};
  for (const food of FOODS_CATALOG) {
    inv[food.id] = food.starterStock;
  }
  return inv;
}

export function createNewPet(species: PetSpecies, name: string): PetEntity {
  const now = Date.now();
  return {
    id: `pet-${now}-${Math.random().toString(36).slice(2, 7)}`,
    species,
    name: name.trim() || species,
    xp: 0,
    stats: {
      hunger: 78,
      happiness: 84,
      energy: 86,
      cleanliness: 82,
      health: 95,
    },
    isSleeping: false,
    equippedAccessory: null,
    adoptedAt: new Date(now).toISOString(),
    lastUpdated: now,
    totalPets: 0,
    totalFeeds: 0,
    totalBaths: 0,
    totalPlays: 0,
  };
}

export function createDefaultSave(): PetopiaSave {
  return {
    version: 1,
    coins: 180,
    pets: [],
    activePetId: null,
    foodInventory: createStarterInventory(),
    ownedDecor: ['wall_pastel'],
    ownedAccessories: [],
    equippedRoom: {
      wallpaper: 'wall_pastel',
      rug: null,
      bed: null,
      toy: null,
      decor: null,
    },
    unlockedAchievements: [],
    claimedAchievements: [],
    counters: {
      feeds: 0,
      drinks: 0,
      baths: 0,
      pets: 0,
      fetches: 0,
      miniGamesPlayed: 0,
      bestCatchScore: 0,
      bestBubbleScore: 0,
      totalCoinsEarned: 180,
    },
    soundEnabled: true,
    dailyStreak: 0,
    lastClaimDate: null,
    lastSavedAt: Date.now(),
  };
}

export function loadSave(): PetopiaSave {
  if (typeof window === 'undefined') {
    return createDefaultSave();
  }
  try {
    const raw = window.localStorage.getItem(SAVE_KEY);
    if (!raw) return createDefaultSave();
    const parsed = JSON.parse(raw) as Partial<PetopiaSave>;
    const base = createDefaultSave();
    return {
      ...base,
      ...parsed,
      foodInventory: {
        ...base.foodInventory,
        ...(parsed.foodInventory ?? {}),
      },
      equippedRoom: {
        ...base.equippedRoom,
        ...(parsed.equippedRoom ?? {}),
      },
      counters: {
        ...base.counters,
        ...(parsed.counters ?? {}),
      },
      pets: Array.isArray(parsed.pets) ? parsed.pets : [],
      ownedDecor: Array.isArray(parsed.ownedDecor)
        ? Array.from(new Set(['wall_pastel', ...parsed.ownedDecor]))
        : ['wall_pastel'],
      ownedAccessories: Array.isArray(parsed.ownedAccessories) ? parsed.ownedAccessories : [],
      unlockedAchievements: Array.isArray(parsed.unlockedAchievements) ? parsed.unlockedAchievements : [],
      claimedAchievements: Array.isArray(parsed.claimedAchievements) ? parsed.claimedAchievements : [],
    };
  } catch {
    return createDefaultSave();
  }
}

export function persistSave(save: PetopiaSave): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(
      SAVE_KEY,
      JSON.stringify({ ...save, lastSavedAt: Date.now() })
    );
  } catch {
    // Ignore storage quota errors
  }
}

export function clampStat(val: number): number {
  return Math.max(0, Math.min(100, Math.round(val)));
}

export function computeHealthTarget(
  hunger: number,
  happiness: number,
  energy: number,
  cleanliness: number
): number {
  return clampStat((hunger + happiness + energy + cleanliness) / 4 + 8);
}

export function canClaimDaily(lastClaimDate: string | null): boolean {
  return lastClaimDate !== getTodayKey();
}

export function getNextStreak(lastClaimDate: string | null, currentStreak: number): number {
  if (!lastClaimDate) return 1;
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  const yKey = `${yesterday.getFullYear()}-${String(yesterday.getMonth() + 1).padStart(2, '0')}-${String(yesterday.getDate()).padStart(2, '0')}`;
  if (lastClaimDate === yKey) {
    return currentStreak >= 7 ? 1 : currentStreak + 1;
  }
  return 1;
}
