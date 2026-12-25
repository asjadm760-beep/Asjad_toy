import {
  AccessoryItem,
  AchievementDef,
  DecorItem,
  FoodItem,
  GrowthStage,
  PetSpecies,
  RoomId,
} from './types';

export const SCENE_IMAGES: Record<RoomId | 'title', string> = {
  title: '/src/assets/images/petopia_title_world_1798175322562.jpg',
  home: '/src/assets/images/petopia_room_pastel_1798175322503.jpg',
  kitchen: '/src/assets/images/petopia_kitchen_cafe_1798175322478.jpg',
  bath: '/src/assets/images/petopia_bath_spa_1798175322845.jpg',
  garden: '/src/assets/images/petopia_garden_playground_1798175322343.jpg',
};

export interface SpeciesProfile {
  id: PetSpecies;
  label: string;
  defaultName: string;
  personality: string;
  favoriteFood: string;
  favoriteToy: string;
  toyEmoji: string;
  accentColor: string;
  cardBg: string;
  adoptCost: number; // extra pets after first free choice
  voiceLabel: string;
}

export const SPECIES_CATALOG: SpeciesProfile[] = [
  {
    id: 'cat',
    label: 'Cat',
    defaultName: 'Mochi',
    personality: 'Cozy & curious',
    favoriteFood: 'Salmon Bowl',
    favoriteToy: 'Yarn Ball',
    toyEmoji: '🧶',
    accentColor: '#F59E0B',
    cardBg: 'from-[#FFF6E5] to-[#FFE7C4]',
    adoptCost: 220,
    voiceLabel: 'Soft purr meow',
  },
  {
    id: 'dog',
    label: 'Dog',
    defaultName: 'Biscuit',
    personality: 'Sunny & loyal',
    favoriteFood: 'Honey Biscuit',
    favoriteToy: 'Tennis Ball',
    toyEmoji: '🎾',
    accentColor: '#EA580C',
    cardBg: 'from-[#FFF3E8] to-[#FFDFC2]',
    adoptCost: 220,
    voiceLabel: 'Happy playful bark',
  },
  {
    id: 'rabbit',
    label: 'Rabbit',
    defaultName: 'Clover',
    personality: 'Gentle & hoppy',
    favoriteFood: 'Sweet Carrot',
    favoriteToy: 'Ribbon Bell',
    toyEmoji: '🎀',
    accentColor: '#EC4899',
    cardBg: 'from-[#FFF0F6] to-[#FFD9E9]',
    adoptCost: 240,
    voiceLabel: 'Tiny bunny squeak',
  },
  {
    id: 'panda',
    label: 'Panda',
    defaultName: 'Boba',
    personality: 'Chill & cuddly',
    favoriteFood: 'Bamboo Steam',
    favoriteToy: 'Bouncy Ball',
    toyEmoji: '⚽',
    accentColor: '#10B981',
    cardBg: 'from-[#EDFCF5] to-[#D0F5E5]',
    adoptCost: 260,
    voiceLabel: 'Warm happy hum',
  },
  {
    id: 'fox',
    label: 'Fox',
    defaultName: 'Ember',
    personality: 'Playful & clever',
    favoriteFood: 'Berry Tart',
    favoriteToy: 'Feather Dart',
    toyEmoji: '🪶',
    accentColor: '#F97316',
    cardBg: 'from-[#FFF2EA] to-[#FFDCC7]',
    adoptCost: 280,
    voiceLabel: 'Bright fox yip',
  },
  {
    id: 'dragon',
    label: 'Baby Dragon',
    defaultName: 'Pip',
    personality: 'Magical & brave',
    favoriteFood: 'Star Fruit',
    favoriteToy: 'Glow Orb',
    toyEmoji: '🔮',
    accentColor: '#0EA5E9',
    cardBg: 'from-[#EAF8FF] to-[#CCEFFF]',
    adoptCost: 340,
    voiceLabel: 'Sparkly dragon chirp',
  },
];

export const FOODS_CATALOG: FoodItem[] = [
  {
    id: 'berry_tart',
    name: 'Berry Tart',
    emoji: '🧁',
    kind: 'food',
    cost: 15,
    hungerGain: 22,
    happinessGain: 12,
    energyGain: 6,
    healthGain: 2,
    xpGain: 12,
    description: 'Sweet oven-baked tart topped with berries.',
    starterStock: 3,
  },
  {
    id: 'sweet_carrot',
    name: 'Sweet Carrot',
    emoji: '🥕',
    kind: 'food',
    cost: 10,
    hungerGain: 16,
    happinessGain: 6,
    energyGain: 5,
    healthGain: 5,
    xpGain: 10,
    description: 'Crunchy garden carrot packed with vitamins.',
    starterStock: 3,
  },
  {
    id: 'salmon_bowl',
    name: 'Salmon Bowl',
    emoji: '🍣',
    kind: 'food',
    cost: 24,
    hungerGain: 34,
    happinessGain: 14,
    energyGain: 10,
    healthGain: 6,
    xpGain: 16,
    description: 'Hearty bowl loved by cats and hungry pals.',
    starterStock: 2,
  },
  {
    id: 'bamboo_steam',
    name: 'Bamboo Steam',
    emoji: '🎍',
    kind: 'food',
    cost: 18,
    hungerGain: 26,
    happinessGain: 10,
    energyGain: 12,
    healthGain: 8,
    xpGain: 14,
    description: 'Fresh steamed bamboo shoots for calm energy.',
    starterStock: 2,
  },
  {
    id: 'star_fruit',
    name: 'Star Fruit',
    emoji: '🌟',
    kind: 'food',
    cost: 35,
    hungerGain: 30,
    happinessGain: 26,
    energyGain: 16,
    healthGain: 12,
    xpGain: 28,
    description: 'Magical glowing treat bursting with XP.',
    starterStock: 1,
  },
  {
    id: 'spring_water',
    name: 'Spring Water',
    emoji: '💧',
    kind: 'drink',
    cost: 5,
    hungerGain: 6,
    happinessGain: 6,
    energyGain: 10,
    healthGain: 6,
    xpGain: 6,
    description: 'Cool refreshing water to stay bright.',
    starterStock: 6,
  },
  {
    id: 'strawberry_milk',
    name: 'Berry Milk',
    emoji: '🥛',
    kind: 'drink',
    cost: 14,
    hungerGain: 12,
    happinessGain: 16,
    energyGain: 14,
    healthGain: 4,
    xpGain: 11,
    description: 'Creamy pink milk with a cozy sweetness.',
    starterStock: 2,
  },
  {
    id: 'sunny_vitamin',
    name: 'Sunny Tonic',
    emoji: '🍯',
    kind: 'medicine',
    cost: 28,
    hungerGain: 4,
    happinessGain: 10,
    energyGain: 14,
    healthGain: 38,
    xpGain: 12,
    description: 'Golden honey drops that restore pet health.',
    starterStock: 2,
  },
];

export const DECOR_CATALOG: DecorItem[] = [
  // Wallpapers (ambient lighting/style overlays for the bedroom!)
  {
    id: 'wall_pastel',
    name: 'Sunlit Pastel',
    category: 'wallpaper',
    cost: 0,
    emoji: '☀️',
    description: 'Warm morning cream & mint glow.',
    tint: 'transparent',
  },
  {
    id: 'wall_lavender',
    name: 'Lavender Dream',
    category: 'wallpaper',
    cost: 65,
    emoji: '💜',
    description: 'Soft dreamy lilac atmosphere.',
    tint: 'rgba(182, 146, 255, 0.22)',
  },
  {
    id: 'wall_blossom',
    name: 'Cherry Blossom',
    category: 'wallpaper',
    cost: 80,
    emoji: '🌸',
    description: 'Rosy petal glow with floating petals.',
    tint: 'rgba(255, 168, 200, 0.24)',
  },
  {
    id: 'wall_starry',
    name: 'Starry Dusk',
    category: 'wallpaper',
    cost: 110,
    emoji: '🌙',
    description: 'Cozy twilight blue with twinkling stars.',
    tint: 'rgba(54, 72, 145, 0.36)',
  },
  {
    id: 'wall_meadow',
    name: 'Mint Breeze',
    category: 'wallpaper',
    cost: 70,
    emoji: '🌿',
    description: 'Fresh sunlit botanical tint.',
    tint: 'rgba(116, 224, 179, 0.20)',
  },

  // Rugs
  {
    id: 'rug_cloud',
    name: 'Cloud Rug',
    category: 'rug',
    cost: 45,
    emoji: '☁️',
    description: 'Fluffy cream cloud beneath your pet.',
  },
  {
    id: 'rug_rainbow',
    name: 'Rainbow Rug',
    category: 'rug',
    cost: 75,
    emoji: '🌈',
    description: 'Cheerful braided pastel arcs.',
  },
  {
    id: 'rug_starlight',
    name: 'Starlight Mat',
    category: 'rug',
    cost: 95,
    emoji: '✨',
    description: 'Velvet indigo rug sprinkled with stars.',
  },

  // Beds
  {
    id: 'bed_cushion',
    name: 'Peach Cushion',
    category: 'bed',
    cost: 60,
    emoji: '🛋️',
    description: 'Soft quilted nap pillow.',
  },
  {
    id: 'bed_cloud',
    name: 'Moon Cradle',
    category: 'bed',
    cost: 130,
    emoji: '🛏️',
    description: 'Crescent moon bed for sweet dreams.',
  },
  {
    id: 'bed_royal',
    name: 'Royal Pillow',
    category: 'bed',
    cost: 160,
    emoji: '👑',
    description: 'Gold-trimmed plush throne cushion.',
  },

  // Toys
  {
    id: 'toy_ball',
    name: 'Beach Ball',
    category: 'toy',
    cost: 40,
    emoji: '🏐',
    description: 'Colorful bouncy room toy.',
  },
  {
    id: 'toy_blocks',
    name: 'Pastel Blocks',
    category: 'toy',
    cost: 55,
    emoji: '🧸',
    description: 'Cute plush teddy & stacking blocks.',
  },
  {
    id: 'toy_duck',
    name: 'Golden Duck',
    category: 'toy',
    cost: 85,
    emoji: '🦆',
    description: 'Cheerful squeaky duck keepsake.',
  },

  // Decorations
  {
    id: 'decor_plant',
    name: 'Tulip Pot',
    category: 'decor',
    cost: 45,
    emoji: '🌷',
    description: 'Blooming pastel tulips by the floor.',
  },
  {
    id: 'decor_lights',
    name: 'Fairy Garland',
    category: 'decor',
    cost: 90,
    emoji: '🪔',
    description: 'Warm glowing lanterns overhead.',
  },
  {
    id: 'decor_trophy',
    name: 'Star Banner',
    category: 'decor',
    cost: 120,
    emoji: '🎏',
    description: 'Festive pennants celebrating your pet.',
  },
];

export const ACCESSORIES_CATALOG: AccessoryItem[] = [
  {
    id: 'acc_flower_crown',
    name: 'Flower Crown',
    cost: 55,
    emoji: '🌼',
    description: 'Handwoven daisies & rosy buds.',
  },
  {
    id: 'acc_scarf',
    name: 'Cozy Scarf',
    cost: 65,
    emoji: '🧣',
    description: 'Soft striped coral knit scarf.',
  },
  {
    id: 'acc_glasses',
    name: 'Star Shades',
    cost: 80,
    emoji: '🕶️',
    description: 'Playful glossy tinted sunglasses.',
  },
  {
    id: 'acc_bell',
    name: 'Golden Bell',
    cost: 50,
    emoji: '🔔',
    description: 'Shiny ribbon collar with chime bell.',
  },
  {
    id: 'acc_wizard',
    name: 'Wizard Hat',
    cost: 120,
    emoji: '🧙',
    description: 'Starry velvet hat of tiny wonders.',
  },
  {
    id: 'acc_crown',
    name: 'Royal Crown',
    cost: 180,
    emoji: '👑',
    description: 'Sparkling golden crown for top pals.',
  },
];

export const DAILY_REWARDS = [40, 60, 80, 100, 130, 160, 250];

export const ACHIEVEMENTS_CATALOG: AchievementDef[] = [
  {
    id: 'first_bite',
    title: 'First Snack',
    description: 'Feed your pet a tasty treat',
    emoji: '🧁',
    rewardCoins: 30,
    target: 1,
  },
  {
    id: 'chef_pal',
    title: 'Happy Kitchen',
    description: 'Serve 10 meals or drinks',
    emoji: '🍱',
    rewardCoins: 80,
    target: 10,
  },
  {
    id: 'bubble_master',
    title: 'Squeaky Clean',
    description: 'Give your pet 3 bubble baths',
    emoji: '🛁',
    rewardCoins: 60,
    target: 3,
  },
  {
    id: 'best_friends',
    title: 'Heart Melter',
    description: 'Pet your buddy 12 times',
    emoji: '💖',
    rewardCoins: 55,
    target: 12,
  },
  {
    id: 'fetch_star',
    title: 'Toy Champion',
    description: 'Complete 5 fetch or toy throws',
    emoji: '🎾',
    rewardCoins: 75,
    target: 5,
  },
  {
    id: 'catch_ace',
    title: 'Treat Catcher',
    description: 'Score 12+ in Catch the Treats',
    emoji: '🍓',
    rewardCoins: 90,
    target: 12,
  },
  {
    id: 'bubble_ace',
    title: 'Bubble Popper',
    description: 'Pop 18+ stars in Bubble Pop',
    emoji: '🫧',
    rewardCoins: 90,
    target: 18,
  },
  {
    id: 'decorator',
    title: 'Room Designer',
    description: 'Own 4 room decorations',
    emoji: '🏡',
    rewardCoins: 85,
    target: 4,
  },
  {
    id: 'fashionista',
    title: 'Style Icon',
    description: 'Own 2 pet accessories',
    emoji: '👑',
    rewardCoins: 75,
    target: 2,
  },
  {
    id: 'all_grown',
    title: 'All Grown Up',
    description: 'Grow any pet to Adult stage',
    emoji: '🌟',
    rewardCoins: 200,
    target: 500,
  },
];

export const GROWTH_THRESHOLDS: { stage: GrowthStage; minXp: number; maxXp: number; scale: number }[] = [
  { stage: 'Baby', minXp: 0, maxXp: 100, scale: 0.84 },
  { stage: 'Kid', minXp: 100, maxXp: 250, scale: 0.94 },
  { stage: 'Teen', minXp: 250, maxXp: 500, scale: 1.03 },
  { stage: 'Adult', minXp: 500, maxXp: 500, scale: 1.12 },
];

export function getGrowthInfo(xp: number): {
  stage: GrowthStage;
  nextStage: GrowthStage | null;
  progressPct: number;
  scale: number;
} {
  if (xp >= 500) {
    return { stage: 'Adult', nextStage: null, progressPct: 100, scale: 1.12 };
  }
  if (xp >= 250) {
    return {
      stage: 'Teen',
      nextStage: 'Adult',
      progressPct: Math.round(((xp - 250) / 250) * 100),
      scale: 1.03,
    };
  }
  if (xp >= 100) {
    return {
      stage: 'Kid',
      nextStage: 'Teen',
      progressPct: Math.round(((xp - 100) / 150) * 100),
      scale: 0.94,
    };
  }
  return {
    stage: 'Baby',
    nextStage: 'Kid',
    progressPct: Math.round((xp / 100) * 100),
    scale: 0.84,
  };
}

export function getSpeciesProfile(species: PetSpecies): SpeciesProfile {
  return SPECIES_CATALOG.find((s) => s.id === species) ?? SPECIES_CATALOG[0];
}
