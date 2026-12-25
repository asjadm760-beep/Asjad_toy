import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Bath,
  Droplets,
  Gamepad2,
  Gift,
  Heart,
  Home,
  Moon,
  Palette,
  ShoppingBag,
  Sparkles,
  Sun,
  Trophy,
  Utensils,
  Volume2,
  VolumeX,
  Zap,
} from 'lucide-react';
import { AdoptionView } from './components/AdoptionView';
import { BubblePopGame, CatchTreatsGame } from './components/MiniGames';
import { PetCharacter } from './components/PetCharacter';
import {
  AchievementsModal,
  DailyRewardsModal,
  DecorateModal,
  PetsModal,
  ShopModal,
  getAchievementProgress,
} from './components/PetModals';
import { RoomDecorLayer } from './components/RoomDecorLayer';
import { playPetVoice, playSfx, setSoundEnabled } from './game/audio';
import {
  ACCESSORIES_CATALOG,
  ACHIEVEMENTS_CATALOG,
  DAILY_REWARDS,
  DECOR_CATALOG,
  FOODS_CATALOG,
  SCENE_IMAGES,
  getGrowthInfo,
  getSpeciesProfile,
} from './game/catalog';
import {
  canClaimDaily,
  clampStat,
  computeHealthTarget,
  createNewPet,
  getNextStreak,
  getTodayKey,
  loadSave,
  persistSave,
} from './game/storage';
import {
  FloatingEffect,
  PetEntity,
  PetMoodAnim,
  PetopiaSave,
  PetSpecies,
  RoomId,
} from './game/types';

type ScreenMode = 'loading' | 'title' | 'adopt' | 'playing';
type ActiveModal = null | 'shop' | 'decorate' | 'daily' | 'achievements' | 'pets' | 'catch' | 'bubbles';
type BathTool = 'none' | 'sponge' | 'shower';

interface FetchToyState {
  active: boolean;
  x: number;
  y: number;
  throwing: boolean;
}

export default function App() {
  const [save, setSave] = useState<PetopiaSave>(() => loadSave());
  const [screen, setScreen] = useState<ScreenMode>('loading');
  const [loadPct, setLoadPct] = useState(12);
  const [room, setRoom] = useState<RoomId>('home');
  const [modal, setModal] = useState<ActiveModal>(null);
  const [moodOverride, setMoodOverride] = useState<PetMoodAnim | null>(null);
  const [effects, setEffects] = useState<FloatingEffect[]>([]);
  const [toast, setToast] = useState<string | null>(null);
  const [lookOffset, setLookOffset] = useState({ x: 0, y: 0 });
  const [bathTool, setBathTool] = useState<BathTool>('none');
  const [foamCount, setFoamCount] = useState(0);
  const [petStageX, setPetStageX] = useState(50);
  const [fetchToy, setFetchToy] = useState<FetchToyState>({
    active: false,
    x: 78,
    y: 74,
    throwing: false,
  });
  const [fetchCombo, setFetchCombo] = useState(0);
  const [petSize, setPetSize] = useState(() =>
    typeof window !== 'undefined' && window.innerWidth < 640 ? 204 : 262
  );

  const stageRef = useRef<HTMLDivElement | null>(null);
  const moodTimerRef = useRef<number | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const effectIdRef = useRef(1);

  useEffect(() => {
    const onResize = () => {
      setPetSize(window.innerWidth < 640 ? 204 : window.innerWidth < 1024 ? 236 : 262);
    };
    onResize();
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  const activePet: PetEntity | null = useMemo(() => {
    if (!save.pets.length) return null;
    return save.pets.find((p) => p.id === save.activePetId) ?? save.pets[0];
  }, [save.pets, save.activePetId]);

  const activeProfile = activePet ? getSpeciesProfile(activePet.species) : null;
  const activeGrowth = activePet ? getGrowthInfo(activePet.xp) : null;

  // Boot loading screen animation
  useEffect(() => {
    const start = Date.now();
    const duration = 950;
    const interval = window.setInterval(() => {
      const pct = Math.min(100, Math.round(((Date.now() - start) / duration) * 100));
      setLoadPct(pct);
      if (pct >= 100) {
        window.clearInterval(interval);
        window.setTimeout(() => {
          setScreen('title');
        }, 160);
      }
    }, 45);
    return () => window.clearInterval(interval);
  }, []);

  // Sync audio preference & persist save
  useEffect(() => {
    setSoundEnabled(save.soundEnabled);
    persistSave(save);
  }, [save]);

  // Helper: temporary toast banner
  const showToast = useCallback((msg: string) => {
    setToast(msg);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToast(null), 2800);
  }, []);

  // Helper: spawn floating particle text / bubble / heart
  const spawnEffect = useCallback(
    (
      text: string,
      opts?: { x?: number; y?: number; color?: string; kind?: FloatingEffect['kind'] }
    ) => {
      const id = `fx-${effectIdRef.current++}`;
      const fx: FloatingEffect = {
        id,
        text,
        x: opts?.x ?? 42 + Math.random() * 16,
        y: opts?.y ?? 42 + Math.random() * 10,
        color: opts?.color ?? '#352B42',
        kind: opts?.kind ?? 'text',
      };
      setEffects((prev) => [...prev.slice(-14), fx]);
      window.setTimeout(() => {
        setEffects((prev) => prev.filter((item) => item.id !== id));
      }, 1450);
    },
    []
  );

  // Helper: temporary reaction animation
  const triggerMood = useCallback((mood: PetMoodAnim, durationMs = 1500) => {
    setMoodOverride(mood);
    if (moodTimerRef.current) window.clearTimeout(moodTimerRef.current);
    moodTimerRef.current = window.setTimeout(() => {
      setMoodOverride(null);
    }, durationMs);
  }, []);

  // Update active pet helper
  const updateActivePet = useCallback(
    (updater: (pet: PetEntity) => PetEntity) => {
      setSave((prev) => {
        const targetId = prev.activePetId ?? prev.pets[0]?.id;
        if (!targetId) return prev;
        let leveledUpStage: string | null = null;
        const nextPets = prev.pets.map((p) => {
          if (p.id !== targetId) return p;
          const beforeStage = getGrowthInfo(p.xp).stage;
          const updated = updater({ ...p, lastUpdated: Date.now() });
          const afterStage = getGrowthInfo(updated.xp).stage;
          if (afterStage !== beforeStage) {
            leveledUpStage = `${updated.name} grew into a ${afterStage}!`;
          }
          return updated;
        });
        if (leveledUpStage) {
          window.setTimeout(() => {
            playSfx('levelUp');
            showToast(`🌟 ${leveledUpStage}`);
            spawnEffect('LEVEL UP! 🌟', { x: 50, y: 26, color: '#D97706' });
          }, 120);
        }
        return { ...prev, pets: nextPets };
      });
    },
    [showToast, spawnEffect]
  );

  // Gentle real-time stat decay & sleep energy recovery
  useEffect(() => {
    if (screen !== 'playing' || !activePet) return;
    const interval = window.setInterval(() => {
      setSave((prev) => {
        const targetId = prev.activePetId ?? prev.pets[0]?.id;
        if (!targetId) return prev;
        return {
          ...prev,
          pets: prev.pets.map((p) => {
            if (p.id !== targetId) return p;
            const hunger = clampStat(p.stats.hunger - (p.isSleeping ? 0.4 : 1.0));
            const cleanliness = clampStat(p.stats.cleanliness - (p.isSleeping ? 0.2 : 0.7));
            const energy = p.isSleeping
              ? clampStat(p.stats.energy + 4.5)
              : clampStat(p.stats.energy - 0.65);
            const happiness = clampStat(p.stats.happiness - (p.isSleeping ? 0.15 : 0.65));
            const targetHealth = computeHealthTarget(hunger, happiness, energy, cleanliness);
            const health = clampStat(p.stats.health + (targetHealth > p.stats.health ? 0.8 : -0.6));
            const wokeUp = p.isSleeping && energy >= 100;
            return {
              ...p,
              isSleeping: wokeUp ? false : p.isSleeping,
              stats: { hunger, happiness, energy, cleanliness, health },
            };
          }),
        };
      });
    }, 9000);
    return () => window.clearInterval(interval);
  }, [screen, activePet?.id]);

  // Reset bath & fetch visual state on room switch
  useEffect(() => {
    setBathTool('none');
    setFoamCount(0);
    setPetStageX(50);
    setFetchToy((t) => ({ ...t, active: false, throwing: false }));
  }, [room]);

  // Daily reward & unclaimed achievement badge counts
  const dailyAvailable = canClaimDaily(save.lastClaimDate);
  const nextStreakDay = getNextStreak(save.lastClaimDate, save.dailyStreak);

  const unclaimedBadgesCount = useMemo(() => {
    return ACHIEVEMENTS_CATALOG.filter((ach) => {
      const progress = getAchievementProgress(save, ach.id);
      return progress >= ach.target && !save.claimedAchievements.includes(ach.id);
    }).length;
  }, [save]);

  // Adopt starter pet
  const handleAdoptFirstPet = (species: PetSpecies, name: string) => {
    const newPet = createNewPet(species, name);
    setSave((prev) => ({
      ...prev,
      pets: [newPet],
      activePetId: newPet.id,
    }));
    setRoom('home');
    setScreen('playing');
    playPetVoice(species);
    triggerMood('happy', 2200);
    spawnEffect('Welcome Home! 💖', { x: 50, y: 28, color: '#EC4899' });
    showToast(`${newPet.name} moved into Petopia!`);
  };

  // Pet / cuddle interaction
  const handlePetInteraction = () => {
    if (!activePet) return;
    if (room === 'bath' && bathTool === 'sponge') {
      handleScrubBubble();
      return;
    }
    if (room === 'bath' && bathTool === 'shower') {
      handleRinsePet();
      return;
    }
    if (activePet.isSleeping) {
      updateActivePet((p) => ({ ...p, isSleeping: false }));
      showToast(`${activePet.name} woke up smiling!`);
      playPetVoice(activePet.species);
      triggerMood('happy', 1200);
      return;
    }

    playPetVoice(activePet.species);
    playSfx('heart');
    triggerMood('petted', 1200);
    spawnEffect('💖', { x: 45 + Math.random() * 14, y: 34, kind: 'heart' });
    spawnEffect('+5 🪙', { x: 56, y: 26, color: '#D97706' });

    const adultBonus = getGrowthInfo(activePet.xp).stage === 'Adult' ? 2 : 0;
    const coinGain = 5 + adultBonus;

    setSave((prev) => ({
      ...prev,
      coins: prev.coins + coinGain,
      counters: {
        ...prev.counters,
        pets: prev.counters.pets + 1,
        totalCoinsEarned: prev.counters.totalCoinsEarned + coinGain,
      },
    }));

    updateActivePet((p) => ({
      ...p,
      xp: p.xp + 6,
      totalPets: p.totalPets + 1,
      stats: {
        ...p.stats,
        happiness: clampStat(p.stats.happiness + 8),
        health: clampStat(p.stats.health + 2),
      },
    }));
  };

  // Feed / drink / vitamin
  const handleUseFood = (foodId: string) => {
    if (!activePet) return;
    const food = FOODS_CATALOG.find((f) => f.id === foodId);
    if (!food) return;
    const qty = save.foodInventory[foodId] ?? 0;

    if (qty <= 0) {
      if (save.coins >= food.cost) {
        // Quick buy 1 & serve immediately!
        setSave((prev) => ({
          ...prev,
          coins: prev.coins - food.cost,
          foodInventory: { ...prev.foodInventory, [foodId]: 1 },
        }));
      } else {
        showToast(`Need ${food.cost} coins for ${food.name}!`);
        return;
      }
    }

    playSfx(food.kind === 'drink' ? 'sip' : 'chomp');
    triggerMood('eat', 1350);
    spawnEffect(food.emoji, { x: 50, y: 40 });
    spawnEffect(`+${food.xpGain} XP`, { x: 56, y: 26, color: '#0284C7' });
    spawnEffect('+8 🪙', { x: 40, y: 30, color: '#D97706' });

    const isFavorite =
      activeProfile &&
      activeProfile.favoriteFood.toLowerCase().includes(food.name.toLowerCase().split(' ')[0]);
    const bonusHappiness = isFavorite ? 10 : 0;

    setSave((prev) => ({
      ...prev,
      coins: prev.coins + 8,
      foodInventory: {
        ...prev.foodInventory,
        [foodId]: Math.max(0, (prev.foodInventory[foodId] ?? 1) - 1),
      },
      counters: {
        ...prev.counters,
        feeds: food.kind === 'food' ? prev.counters.feeds + 1 : prev.counters.feeds,
        drinks: food.kind === 'drink' ? prev.counters.drinks + 1 : prev.counters.drinks,
        totalCoinsEarned: prev.counters.totalCoinsEarned + 8,
      },
    }));

    updateActivePet((p) => ({
      ...p,
      isSleeping: false,
      xp: p.xp + food.xpGain,
      totalFeeds: p.totalFeeds + 1,
      stats: {
        hunger: clampStat(p.stats.hunger + food.hungerGain),
        happiness: clampStat(p.stats.happiness + food.happinessGain + bonusHappiness),
        energy: clampStat(p.stats.energy + food.energyGain),
        cleanliness: clampStat(p.stats.cleanliness - (food.kind === 'food' ? 2 : 0)),
        health: clampStat(p.stats.health + food.healthGain),
      },
    }));

    if (isFavorite) {
      showToast(`${activePet.name} LOVES ${food.name}! Bonus +10 joy!`);
    }
  };

  // Bath interactions
  const handleScrubBubble = () => {
    if (!activePet) return;
    playSfx('bubble');
    triggerMood('bathe', 900);
    setFoamCount((c) => Math.min(8, c + 2));
    spawnEffect('🫧', { x: 35 + Math.random() * 30, y: 55, kind: 'bubble' });
    spawnEffect('🫧', { x: 40 + Math.random() * 26, y: 42, kind: 'bubble' });
  };

  const handleRinsePet = () => {
    if (!activePet) return;
    playSfx('heart');
    triggerMood('happy', 1500);
    const coinReward = foamCount >= 2 ? 16 : 8;
    const xpReward = foamCount >= 2 ? 16 : 8;
    const hadFoam = foamCount > 0;
    setFoamCount(0);
    setBathTool('none');
    spawnEffect('✨', { x: 44, y: 30, kind: 'sparkle' });
    spawnEffect(`+${coinReward} 🪙`, { x: 54, y: 24, color: '#D97706' });

    setSave((prev) => ({
      ...prev,
      coins: prev.coins + coinReward,
      counters: {
        ...prev.counters,
        baths: prev.counters.baths + 1,
        totalCoinsEarned: prev.counters.totalCoinsEarned + coinReward,
      },
    }));

    updateActivePet((p) => ({
      ...p,
      isSleeping: false,
      xp: p.xp + xpReward,
      totalBaths: p.totalBaths + 1,
      stats: {
        ...p.stats,
        cleanliness: hadFoam ? 100 : clampStat(p.stats.cleanliness + 35),
        happiness: clampStat(p.stats.happiness + 12),
        health: clampStat(p.stats.health + 10),
      },
    }));
    showToast(hadFoam ? `${activePet.name} is sparkling clean! ✨` : `${activePet.name} feels fresh!`);
  };

  // Toggle sleep
  const handleToggleSleep = () => {
    if (!activePet) return;
    const goingToSleep = !activePet.isSleeping;
    if (goingToSleep) {
      setRoom('home');
      playSfx('sleep');
      showToast(`${activePet.name} is taking a cozy nap...`);
    } else {
      playPetVoice(activePet.species);
      triggerMood('happy', 1200);
      showToast(`${activePet.name} feels refreshed!`);
    }
    updateActivePet((p) => ({
      ...p,
      isSleeping: goingToSleep,
      stats: goingToSleep
        ? { ...p.stats, energy: clampStat(p.stats.energy + 18) }
        : p.stats,
    }));
  };

  // Garden fetch / toy chase
  const handleThrowToy = (clientX?: number, clientY?: number) => {
    if (!activePet || room !== 'garden' || fetchToy.throwing) return;
    let targetX = 24 + Math.random() * 52;
    let targetY = 66 + Math.random() * 14;
    if (clientX !== undefined && clientY !== undefined && stageRef.current) {
      const rect = stageRef.current.getBoundingClientRect();
      targetX = Math.max(14, Math.min(86, ((clientX - rect.left) / rect.width) * 100));
      targetY = Math.max(54, Math.min(82, ((clientY - rect.top) / rect.height) * 100));
    }

    playSfx('boing');
    setFetchToy({ active: true, x: targetX, y: targetY, throwing: true });
    triggerMood('play', 950);

    // Move pet smoothly to chase the toy!
    window.setTimeout(() => {
      setPetStageX(targetX);
    }, 120);

    window.setTimeout(() => {
      playPetVoice(activePet.species);
      playSfx('coin');
      const nextCombo = fetchCombo + 1;
      setFetchCombo(nextCombo);
      const reward = 10 + Math.min(10, nextCombo * 2);
      setFetchToy((t) => ({ ...t, throwing: false, active: false }));
      spawnEffect(`+${reward} 🪙`, { x: targetX, y: 38, color: '#D97706' });
      spawnEffect('🎉', { x: targetX - 6, y: 30 });

      setSave((prev) => ({
        ...prev,
        coins: prev.coins + reward,
        counters: {
          ...prev.counters,
          fetches: prev.counters.fetches + 1,
          totalCoinsEarned: prev.counters.totalCoinsEarned + reward,
        },
      }));

      updateActivePet((p) => ({
        ...p,
        isSleeping: false,
        xp: p.xp + 12,
        totalPlays: p.totalPlays + 1,
        stats: {
          ...p.stats,
          happiness: clampStat(p.stats.happiness + 14),
          energy: clampStat(p.stats.energy - 5),
          hunger: clampStat(p.stats.hunger - 3),
        },
      }));
    }, 820);
  };

  // Shop & Decor handlers
  const handleBuyFood = (foodId: string) => {
    const food = FOODS_CATALOG.find((f) => f.id === foodId);
    if (!food || save.coins < food.cost) return;
    playSfx('purchase');
    setSave((prev) => ({
      ...prev,
      coins: prev.coins - food.cost,
      foodInventory: {
        ...prev.foodInventory,
        [foodId]: (prev.foodInventory[foodId] ?? 0) + 1,
      },
    }));
    showToast(`Bought ${food.emoji} ${food.name}!`);
  };

  const handleBuyAccessory = (accId: string) => {
    const acc = ACCESSORIES_CATALOG.find((a) => a.id === accId);
    if (!acc || save.coins < acc.cost || save.ownedAccessories.includes(accId)) return;
    playSfx('purchase');
    setSave((prev) => ({
      ...prev,
      coins: prev.coins - acc.cost,
      ownedAccessories: [...prev.ownedAccessories, accId],
    }));
    updateActivePet((p) => ({ ...p, equippedAccessory: accId }));
    triggerMood('happy', 1500);
    showToast(`Equipped ${acc.emoji} ${acc.name}!`);
  };

  const handleEquipAccessory = (accId: string | null) => {
    playSfx('click');
    updateActivePet((p) => ({ ...p, equippedAccessory: accId }));
  };

  const handleBuyDecor = (decorId: string) => {
    const item = DECOR_CATALOG.find((d) => d.id === decorId);
    if (!item || save.coins < item.cost || save.ownedDecor.includes(decorId)) return;
    playSfx('purchase');
    setSave((prev) => ({
      ...prev,
      coins: prev.coins - item.cost,
      ownedDecor: [...prev.ownedDecor, decorId],
      equippedRoom: {
        ...prev.equippedRoom,
        [item.category]: decorId,
      },
    }));
    showToast(`Placed ${item.emoji} ${item.name} in room!`);
  };

  const handleEquipDecor = (decorId: string) => {
    const item = DECOR_CATALOG.find((d) => d.id === decorId);
    if (!item) return;
    playSfx('click');
    setSave((prev) => ({
      ...prev,
      equippedRoom: {
        ...prev.equippedRoom,
        [item.category]: prev.equippedRoom[item.category] === decorId && item.category !== 'wallpaper'
          ? null
          : decorId,
      },
    }));
  };

  const handleAdoptExtraPet = (species: PetSpecies, name: string) => {
    const sp = getSpeciesProfile(species);
    if (save.coins < sp.adoptCost) return;
    const pet = createNewPet(species, name);
    playSfx('levelUp');
    playPetVoice(species);
    setSave((prev) => ({
      ...prev,
      coins: prev.coins - sp.adoptCost,
      pets: [...prev.pets, pet],
      activePetId: pet.id,
    }));
    setModal(null);
    setRoom('home');
    triggerMood('happy', 2000);
    showToast(`${pet.name} the ${sp.label} joined your family! 🎉`);
  };

  // Daily Login Reward
  const handleClaimDaily = () => {
    if (!dailyAvailable) return;
    const streak = nextStreakDay;
    const reward = DAILY_REWARDS[streak - 1] ?? 50;
    playSfx('levelUp');
    setSave((prev) => ({
      ...prev,
      coins: prev.coins + reward,
      dailyStreak: streak,
      lastClaimDate: getTodayKey(),
      foodInventory:
        streak === 7
          ? { ...prev.foodInventory, star_fruit: (prev.foodInventory.star_fruit ?? 0) + 1 }
          : prev.foodInventory,
      counters: {
        ...prev.counters,
        totalCoinsEarned: prev.counters.totalCoinsEarned + reward,
      },
    }));
    spawnEffect(`+${reward} 🪙`, { x: 50, y: 28, color: '#D97706' });
    showToast(
      streak === 7
        ? `Day 7 Bonus! +${reward} coins & free Star Fruit!`
        : `Daily Gift Claimed: +${reward} coins!`
    );
  };

  // Claim achievement reward
  const handleClaimAchievement = (id: string) => {
    const ach = ACHIEVEMENTS_CATALOG.find((a) => a.id === id);
    if (!ach || save.claimedAchievements.includes(id)) return;
    playSfx('levelUp');
    setSave((prev) => ({
      ...prev,
      coins: prev.coins + ach.rewardCoins,
      claimedAchievements: [...prev.claimedAchievements, id],
      counters: {
        ...prev.counters,
        totalCoinsEarned: prev.counters.totalCoinsEarned + ach.rewardCoins,
      },
    }));
    showToast(`Badge Claimed: ${ach.title} (+${ach.rewardCoins} coins)!`);
  };

  // Mini-game finish reward
  const handleMiniGameFinish = (
    kind: 'catch' | 'bubbles',
    score: number,
    coinsEarned: number,
    xpEarned: number
  ) => {
    setSave((prev) => ({
      ...prev,
      coins: prev.coins + coinsEarned,
      counters: {
        ...prev.counters,
        miniGamesPlayed: prev.counters.miniGamesPlayed + 1,
        bestCatchScore:
          kind === 'catch' ? Math.max(prev.counters.bestCatchScore, score) : prev.counters.bestCatchScore,
        bestBubbleScore:
          kind === 'bubbles'
            ? Math.max(prev.counters.bestBubbleScore, score)
            : prev.counters.bestBubbleScore,
        totalCoinsEarned: prev.counters.totalCoinsEarned + coinsEarned,
      },
    }));
    updateActivePet((p) => ({
      ...p,
      xp: p.xp + xpEarned,
      totalPlays: p.totalPlays + 1,
      stats: {
        ...p.stats,
        happiness: clampStat(p.stats.happiness + 18),
        energy: clampStat(p.stats.energy - 8),
        hunger: clampStat(p.stats.hunger - 5),
      },
    }));
    triggerMood('happy', 1800);
    showToast(`Mini-game complete! +${coinsEarned} coins & +${xpEarned} XP!`);
  };

  // Track cursor for lively eye movement
  const handleStagePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!stageRef.current) return;
    const rect = stageRef.current.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
    setLookOffset({ x: nx, y: ny });
  };

  // Compute current mood automatically
  const currentMood: PetMoodAnim = useMemo(() => {
    if (moodOverride) return moodOverride;
    if (!activePet) return 'idle';
    if (activePet.isSleeping) return 'sleep';
    const avg =
      (activePet.stats.hunger +
        activePet.stats.happiness +
        activePet.stats.energy +
        activePet.stats.cleanliness) /
      4;
    if (avg < 36 || activePet.stats.health < 45) return 'sad';
    return 'idle';
  }, [moodOverride, activePet]);

  /* ------------------ LOADING SCREEN ------------------ */
  if (screen === 'loading') {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-6 bg-gradient-to-b from-[#9AE4FF] via-[#DDF6FF] to-[#FFEAF3]">
        <div className="anim-bob mb-4">
          <PetCharacter species="dragon" size={140} mood="happy" showShadow={false} />
        </div>
        <h1 className="font-display text-5xl sm:text-6xl font-bold tracking-tight text-[#352B42] drop-shadow-[0_3px_0_rgba(255,255,255,0.9)]">
          PETOPIA
        </h1>
        <p className="mt-1 font-display font-semibold text-base text-[#66557C]">
          Preparing your magical pet world...
        </p>
        <div className="mt-6 w-64 h-4 rounded-full bg-white/80 p-1 shadow-inner overflow-hidden">
          <div
            className="h-full rounded-full bg-gradient-to-r from-[#FF7A59] via-[#FBBF24] to-[#22C55E] transition-all duration-100"
            style={{ width: `${loadPct}%` }}
          />
        </div>
      </div>
    );
  }

  /* ------------------ TITLE SCREEN ------------------ */
  if (screen === 'title') {
    const hasSave = Boolean(activePet);
    return (
      <div className="relative min-h-screen w-full overflow-hidden flex flex-col items-center justify-center p-5 text-center">
        <img
          src={SCENE_IMAGES.title}
          alt="Magical Petopia village meadow"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover object-center"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-b from-[#23325B]/25 via-[#23325B]/15 to-[#1F3A2E]/45"
        />

        <div className="relative z-10 max-w-xl w-full flex flex-col items-center anim-title-pop">
          <div className="mb-3 flex items-center justify-center -space-x-6">
            <div className="anim-bob" style={{ animationDelay: '0s' }}>
              <PetCharacter species="cat" size={96} mood="happy" showShadow={false} />
            </div>
            <div className="anim-bob z-10" style={{ animationDelay: '0.35s' }}>
              <PetCharacter species="dragon" size={122} mood="happy" showShadow={false} />
            </div>
            <div className="anim-bob" style={{ animationDelay: '0.7s' }}>
              <PetCharacter species="dog" size={96} mood="happy" showShadow={false} />
            </div>
          </div>

          <h1
            className="font-display text-6xl sm:text-7xl font-bold tracking-tight text-white"
            style={{ textShadow: '0 6px 0 #CC5538, 0 14px 30px rgba(32,20,55,0.4)' }}
          >
            PETOPIA
          </h1>
          <p
            className="mt-2 font-display text-xl sm:text-2xl font-semibold text-[#FFF8E6]"
            style={{ textShadow: '0 2px 8px rgba(32,20,55,0.5)' }}
          >
            My Virtual Pet World
          </p>

          <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3.5 w-full sm:w-auto">
            <button
              type="button"
              onClick={() => {
                playSfx('boing');
                if (hasSave) {
                  setScreen('playing');
                } else {
                  setScreen('adopt');
                }
              }}
              className="w-full sm:w-auto toy-btn px-10 py-4 rounded-3xl bg-[#FF7A59] text-white font-display font-bold text-xl shadow-[0_6px_0_#C44528,0_16px_30px_rgba(0,0,0,0.28)]"
            >
              {hasSave ? `Play with ${activePet?.name}!` : 'Start Adventure!'}
            </button>

            {hasSave && (
              <button
                type="button"
                onClick={() => {
                  playSfx('click');
                  setScreen('adopt');
                }}
                className="w-full sm:w-auto toy-btn px-6 py-4 rounded-3xl bg-white/92 text-[#352B42] font-display font-bold text-base shadow-[0_5px_0_rgba(180,170,200,0.85)]"
              >
                New Pet
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  /* ------------------ ADOPTION SCREEN ------------------ */
  if (screen === 'adopt' || !activePet || !activeProfile || !activeGrowth) {
    return <AdoptionView onAdopt={handleAdoptFirstPet} />;
  }

  const statItems = [
    {
      label: 'Hunger',
      value: activePet.stats.hunger,
      icon: Utensils,
      bar: 'bg-[#F97316]',
      text: 'text-[#C2410C]',
      room: 'kitchen' as RoomId,
    },
    {
      label: 'Happy',
      value: activePet.stats.happiness,
      icon: Heart,
      bar: 'bg-[#EC4899]',
      text: 'text-[#BE185D]',
      room: 'garden' as RoomId,
    },
    {
      label: 'Energy',
      value: activePet.stats.energy,
      icon: Zap,
      bar: 'bg-[#EAB308]',
      text: 'text-[#A16207]',
      room: 'home' as RoomId,
    },
    {
      label: 'Clean',
      value: activePet.stats.cleanliness,
      icon: Droplets,
      bar: 'bg-[#0EA5E9]',
      text: 'text-[#0369A1]',
      room: 'bath' as RoomId,
    },
    {
      label: 'Health',
      value: activePet.stats.health,
      icon: Sparkles,
      bar: 'bg-[#22C55E]',
      text: 'text-[#15803D]',
      room: 'kitchen' as RoomId,
    },
  ];

  const dirtyLevel = Math.max(0, (100 - activePet.stats.cleanliness) / 100);

  return (
    <div className="min-h-screen h-[100dvh] flex flex-col bg-[#FFF7EC] text-[#352B42] overflow-hidden">
      {/* ---------------- COMPACT TOP HUD ---------------- */}
      <header className="relative z-30 px-2.5 sm:px-5 pt-2.5 pb-2 bg-white/92 backdrop-blur-md border-b-2 border-[#F1E8FA] shadow-sm">
        <div className="max-w-6xl mx-auto flex items-center justify-between gap-2">
          {/* Active Pet Info Button */}
          <button
            type="button"
            onClick={() => {
              playSfx('click');
              setModal('pets');
            }}
            className="flex items-center gap-2.5 pr-3 py-1 rounded-2xl bg-[#FFF4FA] border-2 border-[#F9D5E8] hover:bg-[#FFECF6] transition-colors shrink-0"
          >
            <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center overflow-hidden shadow-xs shrink-0">
              <PetCharacter species={activePet.species} size={38} showShadow={false} />
            </div>
            <div className="text-left leading-tight">
              <div className="font-display font-bold text-sm sm:text-base text-[#352B42] truncate max-w-[100px] sm:max-w-[160px]">
                {activePet.name}
              </div>
              <div className="flex items-center gap-1.5 text-[10px] sm:text-[11px] font-bold text-[#EC4899]">
                <span>{activeGrowth.stage}</span>
                <span>·</span>
                <span className="tabular-nums">{activePet.xp} XP</span>
              </div>
            </div>
          </button>

          {/* Coins + Utility buttons */}
          <div className="flex items-center gap-1.5 sm:gap-2">
            <div className="px-2.5 sm:px-3.5 py-1.5 rounded-full bg-[#FFFBEB] border-2 border-[#FCD34D] font-display font-bold text-xs sm:text-sm text-[#B45309] tabular-nums shrink-0">
              🪙 {save.coins}
            </div>

            <button
              type="button"
              onClick={() => {
                playSfx('click');
                setModal('daily');
              }}
              aria-label="Daily rewards"
              className="relative w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-[#FFF0F6] border-2 border-[#FBCFE8] flex items-center justify-center text-[#DB2777] hover:scale-105 transition-transform shrink-0"
            >
              <Gift className="w-4 h-4 sm:w-5 sm:h-5" />
              {dailyAvailable && (
                <span className="absolute -top-1 -right-1 w-3 h-3 rounded-full bg-[#EF4444] border-2 border-white" />
              )}
            </button>

            <button
              type="button"
              onClick={() => {
                playSfx('click');
                setModal('achievements');
              }}
              aria-label="Achievements"
              className="relative w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-[#FEF9C3] border-2 border-[#FDE047] flex items-center justify-center text-[#B45309] hover:scale-105 transition-transform shrink-0"
            >
              <Trophy className="w-4 h-4 sm:w-5 sm:h-5" />
              {unclaimedBadgesCount > 0 && (
                <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-[#22C55E] border-2 border-white text-[9px] font-bold text-white flex items-center justify-center">
                  {unclaimedBadgesCount}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => {
                const next = !save.soundEnabled;
                setSave((prev) => ({ ...prev, soundEnabled: next }));
                setSoundEnabled(next);
                if (next) playSfx('pop');
              }}
              aria-label={save.soundEnabled ? 'Mute sound' : 'Turn sound on'}
              className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-[#EFF6FF] border-2 border-[#BFDBFE] flex items-center justify-center text-[#2563EB] hover:scale-105 transition-transform shrink-0"
            >
              {save.soundEnabled ? (
                <Volume2 className="w-4 h-4 sm:w-5 sm:h-5" />
              ) : (
                <VolumeX className="w-4 h-4 sm:w-5 sm:h-5" />
              )}
            </button>
          </div>
        </div>

        {/* 5 Live Stat Meters */}
        <div className="max-w-6xl mx-auto mt-2 grid grid-cols-5 gap-1.5 sm:gap-3">
          {statItems.map((st) => {
            const Icon = st.icon;
            const low = st.value < 35;
            return (
              <button
                key={st.label}
                type="button"
                onClick={() => {
                  playSfx('click');
                  setRoom(st.room);
                }}
                className={`px-2 py-1 rounded-xl bg-[#FAF7FD] border transition-colors text-left ${
                  low ? 'border-[#FCA5A5] bg-[#FEF2F2]' : 'border-[#ECE4F5]'
                }`}
              >
                <div className="flex items-center justify-between gap-1 text-[10px] sm:text-xs font-bold">
                  <span className={`inline-flex items-center gap-1 ${st.text}`}>
                    <Icon className="w-3 h-3 shrink-0" />
                    <span className="hidden sm:inline">{st.label}</span>
                  </span>
                  <span className="tabular-nums text-[#352B42]">{st.value}%</span>
                </div>
                <div className="mt-1 w-full h-1.5 rounded-full bg-[#E5DFEE] overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${st.bar}`}
                    style={{ width: `${st.value}%` }}
                  />
                </div>
              </button>
            );
          })}
        </div>
      </header>

      {/* ---------------- MAIN INTERACTIVE WORLD STAGE ---------------- */}
      <main
        ref={stageRef}
        onPointerMove={handleStagePointerMove}
        onClick={(e) => {
          if (room === 'garden' && e.target === e.currentTarget) {
            handleThrowToy(e.clientX, e.clientY);
          }
        }}
        className={`relative flex-1 w-full overflow-hidden flex items-center justify-center ${
          room === 'garden' ? 'cursor-crosshair' : ''
        }`}
      >
        {/* Room Background Scene */}
        <img
          src={SCENE_IMAGES[room]}
          alt={`Petopia ${room} scene`}
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover object-center pointer-events-none transition-opacity duration-300"
        />

        {/* Room Decorations inside Bedroom */}
        {room === 'home' && <RoomDecorLayer equippedRoom={save.equippedRoom} />}

        {/* Cozy Sleep Night Overlay */}
        {activePet.isSleeping && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[#1B1A45]/52 transition-opacity duration-500"
          />
        )}

        {/* Interactive Clickable Garden Surface */}
        {room === 'garden' && (
          <div
            onClick={(e) => handleThrowToy(e.clientX, e.clientY)}
            className="absolute inset-0 z-10 cursor-pointer"
            aria-label="Tap anywhere in the garden to toss toy"
          />
        )}

        {/* Subtle Garden Fetch Hint */}
        {room === 'garden' && !fetchToy.active && (
          <div className="pointer-events-none absolute top-4 left-1/2 -translate-x-1/2 z-20 px-4 py-1.5 rounded-full bg-white/88 backdrop-blur-sm border-2 border-white shadow-md font-display font-semibold text-xs sm:text-sm text-[#352B42]">
            Tap the lawn to throw {activePet.name}&apos;s {activeProfile.toyEmoji} {activeProfile.favoriteToy}!
          </div>
        )}

        {/* Subtle Toast Banner */}
        {toast && (
          <div
            role="status"
            aria-live="polite"
            className="pointer-events-none absolute top-4 left-1/2 -translate-x-1/2 z-40 px-5 py-2.5 rounded-2xl bg-[#352B42]/92 text-white font-display font-semibold text-sm shadow-xl anim-title-pop whitespace-nowrap max-w-[92vw] truncate"
          >
            {toast}
          </div>
        )}

        {/* Thrown Toy Physics Element */}
        {room === 'garden' && fetchToy.active && (
          <div
            style={{ left: `${fetchToy.x}%`, top: `${fetchToy.y}%` }}
            className="pointer-events-none absolute z-25 -translate-x-1/2 -translate-y-1/2 text-4xl sm:text-5xl transition-all duration-700 ease-out drop-shadow-[0_12px_10px_rgba(0,0,0,0.28)]"
          >
            <span className="inline-block anim-ball-spin">{activeProfile.toyEmoji}</span>
          </div>
        )}

        {/* Living Animated 3D Pet */}
        <div
          style={{ left: `${petStageX}%` }}
          className="absolute bottom-[9%] sm:bottom-[10%] z-20 -translate-x-1/2 transition-[left] duration-500 ease-out"
        >
          {/* Soap Foam Bubbles while bathing */}
          {foamCount > 0 && (
            <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-30">
              {Array.from({ length: foamCount }, (_, i) => (
                <span
                  key={i}
                  style={{
                    left: `${18 + ((i * 23) % 64)}%`,
                    top: `${18 + ((i * 19) % 52)}%`,
                  }}
                  className="absolute text-3xl sm:text-4xl drop-shadow-sm anim-bob"
                >
                  🫧
                </span>
              ))}
            </div>
          )}

          <PetCharacter
            species={activePet.species}
            stage={activeGrowth.stage}
            accessory={activePet.equippedAccessory}
            mood={currentMood}
            lookOffset={lookOffset}
            size={petSize}
            interactive
            dirtyLevel={dirtyLevel}
            onClick={handlePetInteraction}
          />
        </div>

        {/* Floating Effects (+coins, hearts, bubbles, sparkles) */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-30 overflow-hidden">
          {effects.map((fx) => (
            <span
              key={fx.id}
              style={{ left: `${fx.x}%`, top: `${fx.y}%`, color: fx.color }}
              className={`absolute font-display font-bold whitespace-nowrap drop-shadow-[0_2px_4px_rgba(255,255,255,0.85)] ${
                fx.kind === 'bubble'
                  ? 'text-4xl anim-bubble'
                  : fx.kind === 'heart'
                    ? 'text-3xl anim-float-up'
                    : 'text-xl sm:text-2xl anim-float-up'
              }`}
            >
              {fx.text}
            </span>
          ))}
        </div>

        {/* Contextual Bath Mode Floating Banner */}
        {room === 'bath' && (
          <div className="pointer-events-none absolute top-4 left-1/2 -translate-x-1/2 z-20 px-4 py-1.5 rounded-full bg-white/88 border-2 border-white shadow-md font-display font-semibold text-xs sm:text-sm text-[#0369A1]">
            {bathTool === 'sponge'
              ? `Scrub ${activePet.name} to make bubbles! (${foamCount}/8)`
              : bathTool === 'shower'
                ? 'Tap Rinse to sparkle clean!'
                : 'Pick Sponge or Shower below for bath time!'}
          </div>
        )}
      </main>

      {/* ---------------- BOTTOM ACTION & ROOM DOCK ---------------- */}
      <footer className="relative z-30 bg-white/95 backdrop-blur-md border-t-2 border-[#EFE8FA] px-2.5 sm:px-5 pt-2.5 pb-3 shadow-[0_-8px_24px_rgba(55,40,95,0.08)]">
        <div className="max-w-5xl mx-auto flex flex-col gap-2.5">
          {/* Room-Specific Interactive Actions */}
          <div className="flex items-center justify-center gap-2 overflow-x-auto pb-0.5">
            {room === 'home' && (
              <>
                <button
                  type="button"
                  onClick={handlePetInteraction}
                  className="toy-btn px-4 py-2 rounded-2xl bg-[#FF70A6] text-white font-display font-bold text-xs sm:text-sm shadow-[0_4px_0_#C93F75] inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
                >
                  <Heart className="w-4 h-4" />
                  Pet
                </button>
                <button
                  type="button"
                  onClick={handleToggleSleep}
                  className="toy-btn px-4 py-2 rounded-2xl bg-[#7C6AF0] text-white font-display font-bold text-xs sm:text-sm shadow-[0_4px_0_#5342C4] inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
                >
                  {activePet.isSleeping ? (
                    <>
                      <Sun className="w-4 h-4" />
                      Wake Up
                    </>
                  ) : (
                    <>
                      <Moon className="w-4 h-4" />
                      Sleep
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    playSfx('click');
                    setModal('decorate');
                  }}
                  className="toy-btn px-4 py-2 rounded-2xl bg-[#F59E0B] text-white font-display font-bold text-xs sm:text-sm shadow-[0_4px_0_#B45309] inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
                >
                  <Palette className="w-4 h-4" />
                  Decorate
                </button>
                <button
                  type="button"
                  onClick={() => {
                    playSfx('click');
                    setModal('pets');
                  }}
                  className="toy-btn px-4 py-2 rounded-2xl bg-[#10B981] text-white font-display font-bold text-xs sm:text-sm shadow-[0_4px_0_#047857] inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
                >
                  <Sparkles className="w-4 h-4" />
                  Dress Up
                </button>
              </>
            )}

            {room === 'kitchen' &&
              FOODS_CATALOG.map((food) => {
                const qty = save.foodInventory[food.id] ?? 0;
                return (
                  <button
                    key={food.id}
                    type="button"
                    onClick={() => handleUseFood(food.id)}
                    className="toy-btn px-3 py-1.5 rounded-2xl bg-[#FFF6E5] border-2 border-[#F6D59D] text-[#352B42] font-display font-bold text-xs flex items-center gap-1.5 shadow-[0_3px_0_#E6B975] whitespace-nowrap shrink-0"
                  >
                    <span className="text-lg">{food.emoji}</span>
                    <span className="hidden sm:inline">{food.name}</span>
                    <span className="text-[11px] font-bold px-1.5 py-0.5 rounded-full bg-white tabular-nums">
                      {qty > 0 ? qty : `🪙${food.cost}`}
                    </span>
                  </button>
                );
              })}

            {room === 'bath' && (
              <>
                <button
                  type="button"
                  onClick={() => {
                    setBathTool('sponge');
                    handleScrubBubble();
                  }}
                  className={`toy-btn px-5 py-2.5 rounded-2xl font-display font-bold text-sm inline-flex items-center gap-2 whitespace-nowrap shrink-0 ${
                    bathTool === 'sponge'
                      ? 'bg-[#38BDF8] text-white shadow-[0_4px_0_#0284C7] ring-2 ring-[#BAE6FD]'
                      : 'bg-[#E0F2FE] text-[#0369A1] shadow-[0_4px_0_#7DD3FC]'
                  }`}
                >
                  <span>🧽</span>
                  Scrub Bubbles
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setBathTool('shower');
                    handleRinsePet();
                  }}
                  className="toy-btn px-5 py-2.5 rounded-2xl bg-[#22C55E] text-white font-display font-bold text-sm shadow-[0_4px_0_#15803D] inline-flex items-center gap-2 whitespace-nowrap shrink-0"
                >
                  <span>🚿</span>
                  Rinse Clean
                </button>
              </>
            )}

            {room === 'garden' && (
              <>
                <button
                  type="button"
                  onClick={() => handleThrowToy()}
                  className="toy-btn px-4 py-2 rounded-2xl bg-[#FF7A59] text-white font-display font-bold text-xs sm:text-sm shadow-[0_4px_0_#C44528] inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
                >
                  <span>{activeProfile.toyEmoji}</span>
                  Throw Toy
                </button>
                <button
                  type="button"
                  onClick={() => {
                    playSfx('click');
                    setModal('catch');
                  }}
                  className="toy-btn px-4 py-2 rounded-2xl bg-[#22C55E] text-white font-display font-bold text-xs sm:text-sm shadow-[0_4px_0_#15803D] inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
                >
                  <Gamepad2 className="w-4 h-4" />
                  Catch Treats
                </button>
                <button
                  type="button"
                  onClick={() => {
                    playSfx('click');
                    setModal('bubbles');
                  }}
                  className="toy-btn px-4 py-2 rounded-2xl bg-[#8B5CF6] text-white font-display font-bold text-xs sm:text-sm shadow-[0_4px_0_#6D28D9] inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
                >
                  <span>🫧</span>
                  Bubble Pop
                </button>
              </>
            )}
          </div>

          {/* Primary Room Navigation Tabs */}
          <nav aria-label="Petopia Rooms" className="grid grid-cols-5 gap-1.5 sm:gap-3">
            {([
              { id: 'home', label: 'Room', icon: Home, color: 'bg-[#FF7A59] shadow-[0_3px_0_#CC4D2F]' },
              { id: 'kitchen', label: 'Kitchen', icon: Utensils, color: 'bg-[#F59E0B] shadow-[0_3px_0_#B45309]' },
              { id: 'bath', label: 'Bath', icon: Bath, color: 'bg-[#0EA5E9] shadow-[0_3px_0_#0284C7]' },
              { id: 'garden', label: 'Garden', icon: Gamepad2, color: 'bg-[#22C55E] shadow-[0_3px_0_#15803D]' },
            ] as { id: RoomId; label: string; icon: React.ComponentType<{ className?: string }>; color: string }[]).map(
              (nav) => {
                const Icon = nav.icon;
                const active = room === nav.id && modal !== 'shop';
                return (
                  <button
                    key={nav.id}
                    type="button"
                    onClick={() => {
                      playSfx('click');
                      setModal(null);
                      setRoom(nav.id);
                    }}
                    className={`toy-btn h-12 sm:h-13 rounded-2xl font-display font-bold text-xs sm:text-sm flex flex-col sm:flex-row items-center justify-center gap-0.5 sm:gap-2 transition-colors ${
                      active
                        ? `${nav.color} text-white`
                        : 'bg-[#F4F0FA] text-[#5B4F70] hover:bg-[#EAE2F5]'
                    }`}
                  >
                    <Icon className="w-4 h-4 sm:w-5 sm:h-5" />
                    <span>{nav.label}</span>
                  </button>
                );
              }
            )}

            <button
              type="button"
              onClick={() => {
                playSfx('click');
                setModal('shop');
              }}
              className="toy-btn h-12 sm:h-13 rounded-2xl font-display font-bold text-xs sm:text-sm flex flex-col sm:flex-row items-center justify-center gap-0.5 sm:gap-2 bg-[#8B5CF6] text-white shadow-[0_3px_0_#6D28D9]"
            >
              <ShoppingBag className="w-4 h-4 sm:w-5 sm:h-5" />
              <span>Shop</span>
            </button>
          </nav>
        </div>
      </footer>

      {/* ---------------- MODALS & MINI-GAMES ---------------- */}
      {modal === 'shop' && (
        <ShopModal
          save={save}
          activePet={activePet}
          onBuyFood={handleBuyFood}
          onBuyAccessory={handleBuyAccessory}
          onEquipAccessory={handleEquipAccessory}
          onBuyDecor={handleBuyDecor}
          onEquipDecor={handleEquipDecor}
          onAdoptExtraPet={handleAdoptExtraPet}
          onClose={() => setModal(null)}
        />
      )}

      {modal === 'decorate' && (
        <DecorateModal
          save={save}
          onBuyDecor={handleBuyDecor}
          onEquipDecor={handleEquipDecor}
          onClose={() => setModal(null)}
        />
      )}

      {modal === 'daily' && (
        <DailyRewardsModal
          save={save}
          canClaim={dailyAvailable}
          nextStreakDay={nextStreakDay}
          onClaim={handleClaimDaily}
          onClose={() => setModal(null)}
        />
      )}

      {modal === 'achievements' && (
        <AchievementsModal
          save={save}
          onClaimAchievement={handleClaimAchievement}
          onClose={() => setModal(null)}
        />
      )}

      {modal === 'pets' && (
        <PetsModal
          save={save}
          activePet={activePet}
          onSelectPet={(id) =>
            setSave((prev) => ({ ...prev, activePetId: id }))
          }
          onRenamePet={(id, name) => {
            setSave((prev) => ({
              ...prev,
              pets: prev.pets.map((p) => (p.id === id ? { ...p, name } : p)),
            }));
            showToast(`Renamed buddy to ${name}!`);
          }}
          onEquipAccessory={handleEquipAccessory}
          onOpenShop={() => setModal('shop')}
          onClose={() => setModal(null)}
        />
      )}

      {modal === 'catch' && (
        <CatchTreatsGame
          species={activePet.species}
          stage={activeGrowth.stage}
          accessory={activePet.equippedAccessory}
          petName={activePet.name}
          onFinish={(score, coins, xp) => handleMiniGameFinish('catch', score, coins, xp)}
          onClose={() => setModal(null)}
        />
      )}

      {modal === 'bubbles' && (
        <BubblePopGame
          species={activePet.species}
          petName={activePet.name}
          onFinish={(score, coins, xp) => handleMiniGameFinish('bubbles', score, coins, xp)}
          onClose={() => setModal(null)}
        />
      )}
    </div>
  );
}
