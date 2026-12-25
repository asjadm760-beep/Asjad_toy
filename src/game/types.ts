export type PetSpecies = 'cat' | 'dog' | 'rabbit' | 'panda' | 'fox' | 'dragon';

export type RoomId = 'home' | 'kitchen' | 'bath' | 'garden';

export type PetMoodAnim =
  | 'idle'
  | 'happy'
  | 'eat'
  | 'bathe'
  | 'sleep'
  | 'play'
  | 'petted'
  | 'sad';

export type GrowthStage = 'Baby' | 'Kid' | 'Teen' | 'Adult';

export interface PetStats {
  hunger: number;      // 0..100
  happiness: number;   // 0..100
  energy: number;      // 0..100
  cleanliness: number; // 0..100
  health: number;      // 0..100
}

export interface PetEntity {
  id: string;
  species: PetSpecies;
  name: string;
  xp: number;
  stats: PetStats;
  isSleeping: boolean;
  equippedAccessory: string | null;
  adoptedAt: string;
  lastUpdated: number;
  totalPets: number;
  totalFeeds: number;
  totalBaths: number;
  totalPlays: number;
}

export type FoodKind = 'food' | 'drink' | 'medicine';

export interface FoodItem {
  id: string;
  name: string;
  emoji: string;
  kind: FoodKind;
  cost: number;
  hungerGain: number;
  happinessGain: number;
  energyGain: number;
  healthGain: number;
  xpGain: number;
  description: string;
  starterStock: number;
}

export type DecorCategory = 'wallpaper' | 'rug' | 'bed' | 'toy' | 'decor';

export interface DecorItem {
  id: string;
  name: string;
  category: DecorCategory;
  cost: number;
  emoji: string;
  description: string;
  tint?: string;
}

export interface AccessoryItem {
  id: string;
  name: string;
  cost: number;
  emoji: string;
  description: string;
  minStage?: GrowthStage;
}

export interface AchievementDef {
  id: string;
  title: string;
  description: string;
  emoji: string;
  rewardCoins: number;
  target: number;
}

export interface ProgressCounters {
  feeds: number;
  drinks: number;
  baths: number;
  pets: number;
  fetches: number;
  miniGamesPlayed: number;
  bestCatchScore: number;
  bestBubbleScore: number;
  totalCoinsEarned: number;
}

export interface FloatingEffect {
  id: string;
  x: number; // percentage 0..100
  y: number; // percentage 0..100
  text: string;
  color?: string;
  kind?: 'text' | 'bubble' | 'heart' | 'sparkle';
}

export interface RoomEquipped {
  wallpaper: string;
  rug: string | null;
  bed: string | null;
  toy: string | null;
  decor: string | null;
}

export interface PetopiaSave {
  version: number;
  coins: number;
  pets: PetEntity[];
  activePetId: string | null;
  foodInventory: Record<string, number>;
  ownedDecor: string[];
  ownedAccessories: string[];
  equippedRoom: RoomEquipped;
  unlockedAchievements: string[];
  claimedAchievements: string[];
  counters: ProgressCounters;
  soundEnabled: boolean;
  dailyStreak: number;
  lastClaimDate: string | null;
  lastSavedAt: number;
}
