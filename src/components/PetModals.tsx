import React, { useState } from 'react';
import { Check, Gift, Sparkles, Trophy, X } from 'lucide-react';
import {
  ACCESSORIES_CATALOG,
  ACHIEVEMENTS_CATALOG,
  DAILY_REWARDS,
  DECOR_CATALOG,
  FOODS_CATALOG,
  SPECIES_CATALOG,
  getGrowthInfo,
  getSpeciesProfile,
} from '../game/catalog';
import { playPetVoice } from '../game/audio';
import {
  DecorCategory,
  PetEntity,
  PetopiaSave,
  PetSpecies,
} from '../game/types';
import { PetCharacter } from './PetCharacter';

/* ---------------- SHOP MODAL ---------------- */
type ShopTab = 'foods' | 'accessories' | 'decor' | 'pets';

interface ShopModalProps {
  save: PetopiaSave;
  activePet: PetEntity;
  onBuyFood: (foodId: string) => void;
  onBuyAccessory: (accId: string) => void;
  onEquipAccessory: (accId: string | null) => void;
  onBuyDecor: (decorId: string) => void;
  onEquipDecor: (decorId: string) => void;
  onAdoptExtraPet: (species: PetSpecies, name: string) => void;
  onClose: () => void;
}

export const ShopModal: React.FC<ShopModalProps> = ({
  save,
  activePet,
  onBuyFood,
  onBuyAccessory,
  onEquipAccessory,
  onBuyDecor,
  onEquipDecor,
  onAdoptExtraPet,
  onClose,
}) => {
  const [tab, setTab] = useState<ShopTab>('foods');
  const [newPetName, setNewPetName] = useState('');

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-[#1C172B]/55 backdrop-blur-sm">
      <div className="w-full max-w-3xl max-h-[88vh] flex flex-col rounded-3xl bg-[#FFFDF9] border-4 border-white shadow-2xl overflow-hidden">
        <div className="px-5 py-4 flex items-center justify-between bg-gradient-to-r from-[#FFE8B6] via-[#FFD8E4] to-[#D4F5FF] border-b-2 border-white">
          <div className="flex items-center gap-3">
            <span className="text-2xl">🛍️</span>
            <h2 className="font-display text-2xl font-bold text-[#352B42]">Petopia Shop</h2>
          </div>
          <div className="flex items-center gap-3">
            <div className="px-3.5 py-1.5 rounded-full bg-white/90 border-2 border-[#FCD34D] font-display font-bold text-[#B45309] tabular-nums">
              🪙 {save.coins}
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close shop"
              className="w-9 h-9 rounded-full bg-white/90 hover:bg-white flex items-center justify-center text-[#352B42]"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Category Tabs */}
        <div className="px-5 pt-3 pb-2 flex items-center gap-2 overflow-x-auto border-b border-[#EDE7F2]">
          {([
            { id: 'foods', label: 'Foods & Drinks' },
            { id: 'accessories', label: 'Accessories' },
            { id: 'decor', label: 'Room Decor' },
            { id: 'pets', label: 'Adopt Pets' },
          ] as { id: ShopTab; label: string }[]).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`px-4 py-2 rounded-2xl text-sm font-display font-semibold whitespace-nowrap shrink-0 transition-colors ${
                tab === t.id
                  ? 'bg-[#FF7A59] text-white shadow-[0_3px_0_#CC4D2F]'
                  : 'bg-[#F3EFF8] text-[#5B4F70] hover:bg-[#E7E0F0]'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="p-5 overflow-y-auto flex-1">
          {tab === 'foods' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {FOODS_CATALOG.map((food) => {
                const qty = save.foodInventory[food.id] ?? 0;
                const canAfford = save.coins >= food.cost;
                return (
                  <div
                    key={food.id}
                    className="p-4 rounded-2xl bg-[#FFF8EE] border-2 border-[#F5E4C8] flex items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="text-4xl shrink-0">{food.emoji}</span>
                      <div className="min-w-0">
                        <p className="font-display font-bold text-[#352B42] truncate">
                          {food.name}
                        </p>
                        <p className="text-xs font-semibold text-[#6F6180]">{food.description}</p>
                        <p className="text-xs font-bold text-[#16A34A] mt-1 tabular-nums">
                          Owned: {qty} · +{food.xpGain} XP
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      disabled={!canAfford}
                      onClick={() => onBuyFood(food.id)}
                      className="toy-btn px-3.5 py-2 rounded-xl bg-[#F59E0B] text-white font-display font-bold text-sm shadow-[0_3px_0_#B45309] disabled:opacity-40 whitespace-nowrap shrink-0"
                    >
                      🪙 {food.cost}
                    </button>
                  </div>
                );
              })}
            </div>
          )}

          {tab === 'accessories' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {ACCESSORIES_CATALOG.map((acc) => {
                const owned = save.ownedAccessories.includes(acc.id);
                const equipped = activePet.equippedAccessory === acc.id;
                const canAfford = save.coins >= acc.cost;
                return (
                  <div
                    key={acc.id}
                    className="p-4 rounded-2xl bg-[#FDF4FF] border-2 border-[#F0D9FA] flex items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="text-4xl shrink-0">{acc.emoji}</span>
                      <div className="min-w-0">
                        <p className="font-display font-bold text-[#352B42]">{acc.name}</p>
                        <p className="text-xs font-semibold text-[#6F6180]">{acc.description}</p>
                      </div>
                    </div>
                    {owned ? (
                      <button
                        type="button"
                        onClick={() => onEquipAccessory(equipped ? null : acc.id)}
                        className={`toy-btn px-3.5 py-2 rounded-xl font-display font-bold text-xs whitespace-nowrap shrink-0 ${
                          equipped
                            ? 'bg-[#22C55E] text-white shadow-[0_3px_0_#15803D]'
                            : 'bg-[#8B5CF6] text-white shadow-[0_3px_0_#6D28D9]'
                        }`}
                      >
                        {equipped ? 'Wearing ✓' : 'Wear'}
                      </button>
                    ) : (
                      <button
                        type="button"
                        disabled={!canAfford}
                        onClick={() => onBuyAccessory(acc.id)}
                        className="toy-btn px-3.5 py-2 rounded-xl bg-[#F59E0B] text-white font-display font-bold text-sm shadow-[0_3px_0_#B45309] disabled:opacity-40 whitespace-nowrap shrink-0"
                      >
                        🪙 {acc.cost}
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {tab === 'decor' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {DECOR_CATALOG.map((item) => {
                const owned = save.ownedDecor.includes(item.id);
                const equipped =
                  save.equippedRoom[item.category as DecorCategory] === item.id;
                const canAfford = save.coins >= item.cost;
                return (
                  <div
                    key={item.id}
                    className="p-4 rounded-2xl bg-[#F0FBF6] border-2 border-[#C8EEE0] flex items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="text-4xl shrink-0">{item.emoji}</span>
                      <div className="min-w-0">
                        <p className="font-display font-bold text-[#352B42]">
                          {item.name}
                        </p>
                        <p className="text-xs font-semibold text-[#5B6E68] capitalize">
                          {item.category} · {item.description}
                        </p>
                      </div>
                    </div>
                    {owned ? (
                      <button
                        type="button"
                        onClick={() => onEquipDecor(item.id)}
                        className={`toy-btn px-3.5 py-2 rounded-xl font-display font-bold text-xs whitespace-nowrap shrink-0 ${
                          equipped
                            ? 'bg-[#22C55E] text-white shadow-[0_3px_0_#15803D]'
                            : 'bg-[#0EA5E9] text-white shadow-[0_3px_0_#0284C7]'
                        }`}
                      >
                        {equipped ? 'Placed ✓' : 'Place'}
                      </button>
                    ) : (
                      <button
                        type="button"
                        disabled={!canAfford}
                        onClick={() => onBuyDecor(item.id)}
                        className="toy-btn px-3.5 py-2 rounded-xl bg-[#F59E0B] text-white font-display font-bold text-sm shadow-[0_3px_0_#B45309] disabled:opacity-40 whitespace-nowrap shrink-0"
                      >
                        🪙 {item.cost}
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {tab === 'pets' && (
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center gap-2 bg-[#F5F1FA] p-3.5 rounded-2xl">
                <label htmlFor="new-pet-name" className="text-xs font-bold text-[#5A4B70] whitespace-nowrap">
                  Name for new buddy:
                </label>
                <input
                  id="new-pet-name"
                  type="text"
                  maxLength={16}
                  value={newPetName}
                  onChange={(e) => setNewPetName(e.target.value)}
                  placeholder="Optional custom name..."
                  className="flex-1 h-9 px-3 rounded-xl border-2 border-white bg-white text-sm font-semibold text-[#352B42]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
                {SPECIES_CATALOG.map((sp) => {
                  const alreadyHave = save.pets.some((p) => p.species === sp.id);
                  const canAfford = save.coins >= sp.adoptCost;
                  return (
                    <div
                      key={sp.id}
                      className={`p-4 rounded-2xl bg-gradient-to-b ${sp.cardBg} border-2 border-white flex flex-col items-center text-center`}
                    >
                      <PetCharacter
                        species={sp.id}
                        size={96}
                        mood="idle"
                        interactive
                        onClick={() => playPetVoice(sp.id)}
                      />
                      <p className="font-display font-bold text-lg text-[#352B42]">
                        {sp.label}
                      </p>
                      <p className="text-xs font-semibold text-[#5E516F]">
                        {sp.personality}
                      </p>
                      <button
                        type="button"
                        disabled={!canAfford}
                        onClick={() => {
                          onAdoptExtraPet(sp.id, newPetName.trim() || sp.defaultName);
                          setNewPetName('');
                        }}
                        className="mt-3 w-full toy-btn py-2 rounded-xl bg-[#FF7A59] text-white font-display font-bold text-sm shadow-[0_3px_0_#CC4D2F] disabled:opacity-40"
                      >
                        {alreadyHave ? `Adopt Another · 🪙 ${sp.adoptCost}` : `Adopt · 🪙 ${sp.adoptCost}`}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

/* ---------------- DECORATOR DRAWER MODAL ---------------- */
interface DecorateModalProps {
  save: PetopiaSave;
  onBuyDecor: (decorId: string) => void;
  onEquipDecor: (decorId: string) => void;
  onClose: () => void;
}

export const DecorateModal: React.FC<DecorateModalProps> = ({
  save,
  onBuyDecor,
  onEquipDecor,
  onClose,
}) => {
  const [cat, setCat] = useState<DecorCategory>('wallpaper');
  const filtered = DECOR_CATALOG.filter((d) => d.category === cat);

  return (
    <div className="fixed inset-x-0 bottom-0 z-50 p-3 sm:p-5 flex justify-center pointer-events-none">
      <div className="pointer-events-auto w-full max-w-3xl rounded-3xl bg-[#FFFDF9]/95 backdrop-blur-md border-4 border-white shadow-[0_18px_48px_rgba(40,28,70,0.3)] overflow-hidden">
        <div className="px-5 py-3 flex items-center justify-between bg-[#FFF4E0] border-b border-[#F2E3C9]">
          <div className="flex items-center gap-2 font-display font-bold text-lg text-[#352B42]">
            <span>🎨</span>
            <span>Decorate Room</span>
          </div>
          <div className="flex items-center gap-3">
            <span className="font-display font-bold text-sm text-[#B45309] tabular-nums">
              🪙 {save.coins}
            </span>
            <button
              type="button"
              onClick={onClose}
              className="px-3.5 py-1.5 rounded-xl bg-[#22C55E] text-white font-display font-bold text-xs shadow-[0_2px_0_#15803D]"
            >
              Done
            </button>
          </div>
        </div>

        <div className="px-4 pt-3 flex items-center gap-1.5 overflow-x-auto">
          {([
            { id: 'wallpaper', label: 'Wallpaper' },
            { id: 'rug', label: 'Rugs' },
            { id: 'bed', label: 'Beds' },
            { id: 'toy', label: 'Toys' },
            { id: 'decor', label: 'Decor' },
          ] as { id: DecorCategory; label: string }[]).map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => setCat(c.id)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-display font-bold whitespace-nowrap ${
                cat === c.id
                  ? 'bg-[#8B5CF6] text-white'
                  : 'bg-[#F3EFF8] text-[#5B4F70]'
              }`}
            >
              {c.label}
            </button>
          ))}
        </div>

        <div className="p-4 flex items-stretch gap-3 overflow-x-auto">
          {filtered.map((item) => {
            const owned = save.ownedDecor.includes(item.id);
            const equipped = save.equippedRoom[item.category] === item.id;
            const canAfford = save.coins >= item.cost;
            return (
              <div
                key={item.id}
                className={`min-w-[148px] p-3 rounded-2xl border-2 flex flex-col items-center text-center shrink-0 ${
                  equipped
                    ? 'bg-[#ECFDF5] border-[#22C55E]'
                    : 'bg-white border-[#EAE4F2]'
                }`}
              >
                <span className="text-3xl mb-1">{item.emoji}</span>
                <p className="font-display font-bold text-xs text-[#352B42]">
                  {item.name}
                </p>
                <button
                  type="button"
                  disabled={!owned && !canAfford}
                  onClick={() => (owned ? onEquipDecor(item.id) : onBuyDecor(item.id))}
                  className={`mt-2.5 w-full py-1.5 rounded-xl font-display font-bold text-xs disabled:opacity-40 ${
                    equipped
                      ? 'bg-[#22C55E] text-white'
                      : owned
                        ? 'bg-[#0EA5E9] text-white'
                        : 'bg-[#F59E0B] text-white'
                  }`}
                >
                  {equipped ? 'Placed ✓' : owned ? 'Place' : `🪙 ${item.cost}`}
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

/* ---------------- DAILY REWARDS MODAL ---------------- */
interface DailyModalProps {
  save: PetopiaSave;
  canClaim: boolean;
  nextStreakDay: number;
  onClaim: () => void;
  onClose: () => void;
}

export const DailyRewardsModal: React.FC<DailyModalProps> = ({
  save,
  canClaim,
  nextStreakDay,
  onClaim,
  onClose,
}) => {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#1C172B]/55 backdrop-blur-sm">
      <div className="w-full max-w-lg rounded-3xl bg-[#FFFDF9] border-4 border-white shadow-2xl overflow-hidden">
        <div className="px-5 py-4 flex items-center justify-between bg-gradient-to-r from-[#FFE596] to-[#FFC4D6]">
          <div className="flex items-center gap-2.5">
            <Gift className="w-6 h-6 text-[#B45309]" />
            <h2 className="font-display text-2xl font-bold text-[#352B42]">
              Daily Login Gift
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close daily rewards"
            className="w-9 h-9 rounded-full bg-white/90 flex items-center justify-center text-[#352B42]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5">
          <p className="text-sm font-semibold text-[#5E516F] text-center mb-4">
            Visit Petopia every day to earn bigger coin treasures! Current streak:{' '}
            <span className="font-bold text-[#D97706] tabular-nums">
              {save.dailyStreak} {save.dailyStreak === 1 ? 'day' : 'days'}
            </span>
          </p>

          <div className="grid grid-cols-4 gap-2.5">
            {DAILY_REWARDS.map((amount, idx) => {
              const dayNum = idx + 1;
              const isClaimed =
                !canClaim
                  ? dayNum <= save.dailyStreak
                  : dayNum < nextStreakDay;
              const isToday = canClaim && dayNum === nextStreakDay;
              return (
                <div
                  key={dayNum}
                  className={`p-3 rounded-2xl border-2 flex flex-col items-center text-center ${
                    isToday
                      ? 'bg-[#FFFBEB] border-[#F59E0B] ring-2 ring-[#FDE68A]'
                      : isClaimed
                        ? 'bg-[#ECFDF5] border-[#6EE7B7]'
                        : 'bg-[#F8F5FC] border-[#E7DFF2]'
                  } ${dayNum === 7 ? 'col-span-2' : ''}`}
                >
                  <span className="text-[11px] font-bold text-[#6F6180]">
                    Day {dayNum}
                  </span>
                  <span className="text-2xl my-1">
                    {isClaimed ? '✅' : dayNum === 7 ? '🎁' : '🪙'}
                  </span>
                  <span className="font-display font-bold text-sm text-[#B45309] tabular-nums">
                    +{amount}
                  </span>
                </div>
              );
            })}
          </div>

          <button
            type="button"
            disabled={!canClaim}
            onClick={onClaim}
            className="mt-5 w-full toy-btn py-3.5 rounded-2xl bg-[#FF7A59] text-white font-display font-bold text-lg shadow-[0_5px_0_#CC4D2F] disabled:opacity-50 disabled:bg-[#9CA3AF] disabled:shadow-none"
          >
            {canClaim
              ? `Claim Day ${nextStreakDay} Reward (+${DAILY_REWARDS[nextStreakDay - 1]} Coins)`
              : 'Already Claimed Today — Come Back Tomorrow!'}
          </button>
        </div>
      </div>
    </div>
  );
};

/* ---------------- ACHIEVEMENTS MODAL ---------------- */
interface AchievementsModalProps {
  save: PetopiaSave;
  onClaimAchievement: (id: string) => void;
  onClose: () => void;
}

export function getAchievementProgress(save: PetopiaSave, id: string): number {
  const maxXp = save.pets.reduce((m, p) => Math.max(m, p.xp), 0);
  switch (id) {
    case 'first_bite':
      return save.counters.feeds;
    case 'chef_pal':
      return save.counters.feeds + save.counters.drinks;
    case 'bubble_master':
      return save.counters.baths;
    case 'best_friends':
      return save.counters.pets;
    case 'fetch_star':
      return save.counters.fetches;
    case 'catch_ace':
      return save.counters.bestCatchScore;
    case 'bubble_ace':
      return save.counters.bestBubbleScore;
    case 'decorator':
      return save.ownedDecor.filter((d) => d !== 'wall_pastel').length;
    case 'fashionista':
      return save.ownedAccessories.length;
    case 'all_grown':
      return maxXp;
    default:
      return 0;
  }
}

export const AchievementsModal: React.FC<AchievementsModalProps> = ({
  save,
  onClaimAchievement,
  onClose,
}) => {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-[#1C172B]/55 backdrop-blur-sm">
      <div className="w-full max-w-2xl max-h-[86vh] flex flex-col rounded-3xl bg-[#FFFDF9] border-4 border-white shadow-2xl overflow-hidden">
        <div className="px-5 py-4 flex items-center justify-between bg-gradient-to-r from-[#E0F2FE] to-[#EDE9FE]">
          <div className="flex items-center gap-2.5">
            <Trophy className="w-6 h-6 text-[#D97706]" />
            <h2 className="font-display text-2xl font-bold text-[#352B42]">
              Badges &amp; Achievements
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close achievements"
            className="w-9 h-9 rounded-full bg-white/90 flex items-center justify-center text-[#352B42]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 overflow-y-auto space-y-3">
          {ACHIEVEMENTS_CATALOG.map((ach) => {
            const current = Math.min(ach.target, getAchievementProgress(save, ach.id));
            const pct = Math.round((current / ach.target) * 100);
            const unlocked = current >= ach.target;
            const claimed = save.claimedAchievements.includes(ach.id);
            return (
              <div
                key={ach.id}
                className={`p-4 rounded-2xl border-2 flex items-center justify-between gap-4 ${
                  claimed
                    ? 'bg-[#ECFDF5] border-[#6EE7B7]'
                    : unlocked
                      ? 'bg-[#FFFBEB] border-[#FBBF24]'
                      : 'bg-white border-[#ECE6F2]'
                }`}
              >
                <div className="flex items-center gap-3.5 flex-1 min-w-0">
                  <span className={`text-3xl ${unlocked ? '' : 'grayscale opacity-50'}`}>
                    {ach.emoji}
                  </span>
                  <div className="flex-1 min-w-0">
                    <p className="font-display font-bold text-[#352B42]">{ach.title}</p>
                    <p className="text-xs font-semibold text-[#6F6180]">{ach.description}</p>
                    <div className="mt-2 flex items-center gap-2">
                      <div className="flex-1 h-2 rounded-full bg-[#EAE4F2] overflow-hidden">
                        <div
                          className={`h-full transition-all ${unlocked ? 'bg-[#22C55E]' : 'bg-[#38BDF8]'}`}
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                      <span className="text-[11px] font-bold text-[#5E516F] tabular-nums">
                        {current}/{ach.target}
                      </span>
                    </div>
                  </div>
                </div>

                {claimed ? (
                  <span className="inline-flex items-center gap-1 text-xs font-bold text-[#15803D] whitespace-nowrap">
                    <Check className="w-4 h-4" />
                    Claimed
                  </span>
                ) : unlocked ? (
                  <button
                    type="button"
                    onClick={() => onClaimAchievement(ach.id)}
                    className="toy-btn px-3.5 py-2 rounded-xl bg-[#F59E0B] text-white font-display font-bold text-xs shadow-[0_3px_0_#B45309] whitespace-nowrap"
                  >
                    Claim +{ach.rewardCoins}
                  </button>
                ) : (
                  <span className="text-xs font-bold text-[#8B7FA0] whitespace-nowrap tabular-nums">
                    🪙 {ach.rewardCoins}
                  </span>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

/* ---------------- PETS & WARDROBE MODAL ---------------- */
interface PetsModalProps {
  save: PetopiaSave;
  activePet: PetEntity;
  onSelectPet: (petId: string) => void;
  onRenamePet: (petId: string, name: string) => void;
  onEquipAccessory: (accId: string | null) => void;
  onOpenShop: () => void;
  onClose: () => void;
}

export const PetsModal: React.FC<PetsModalProps> = ({
  save,
  activePet,
  onSelectPet,
  onRenamePet,
  onEquipAccessory,
  onOpenShop,
  onClose,
}) => {
  const [nameDraft, setNameDraft] = useState(activePet.name);
  const growth = getGrowthInfo(activePet.xp);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-[#1C172B]/55 backdrop-blur-sm">
      <div className="w-full max-w-2xl max-h-[88vh] flex flex-col rounded-3xl bg-[#FFFDF9] border-4 border-white shadow-2xl overflow-hidden">
        <div className="px-5 py-4 flex items-center justify-between bg-gradient-to-r from-[#FFD6E7] to-[#D8F3FF]">
          <div className="flex items-center gap-2.5">
            <Sparkles className="w-6 h-6 text-[#EC4899]" />
            <h2 className="font-display text-2xl font-bold text-[#352B42]">
              My Pets &amp; Style
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close pets modal"
            className="w-9 h-9 rounded-full bg-white/90 flex items-center justify-center text-[#352B42]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 overflow-y-auto space-y-6">
          {/* Active pet rename & growth card */}
          <div className="p-4 rounded-2xl bg-[#FFF6FB] border-2 border-[#FAD5E7] flex flex-col sm:flex-row items-center gap-4">
            <PetCharacter
              species={activePet.species}
              stage={growth.stage}
              accessory={activePet.equippedAccessory}
              size={112}
              mood="happy"
            />
            <div className="flex-1 w-full">
              <p className="text-xs font-bold text-[#EC4899]">
                {getSpeciesProfile(activePet.species).label} · {growth.stage} Stage
              </p>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (nameDraft.trim()) onRenamePet(activePet.id, nameDraft.trim());
                }}
                className="mt-1.5 flex items-center gap-2"
              >
                <input
                  type="text"
                  maxLength={16}
                  value={nameDraft}
                  onChange={(e) => setNameDraft(e.target.value)}
                  className="flex-1 h-9 px-3 rounded-xl border-2 border-[#F4C2DC] bg-white font-display font-bold text-[#352B42]"
                />
                <button
                  type="submit"
                  className="toy-btn px-3.5 h-9 rounded-xl bg-[#EC4899] text-white font-display font-bold text-xs shadow-[0_3px_0_#BE185D]"
                >
                  Save
                </button>
              </form>
              <div className="mt-3">
                <div className="flex justify-between text-xs font-bold text-[#5E516F] mb-1 tabular-nums">
                  <span>XP: {activePet.xp}</span>
                  <span>
                    {growth.nextStage ? `Next: ${growth.nextStage}` : 'Max Adult Stage!'}
                  </span>
                </div>
                <div className="w-full h-2.5 rounded-full bg-white overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-[#38BDF8] to-[#8B5CF6]"
                    style={{ width: `${growth.progressPct}%` }}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Wardrobe accessories */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <h3 className="font-display font-bold text-base text-[#352B42]">
                Wardrobe
              </h3>
              <button
                type="button"
                onClick={onOpenShop}
                className="text-xs font-bold text-[#8B5CF6] hover:underline"
              >
                Get more in Shop →
              </button>
            </div>
            {save.ownedAccessories.length === 0 ? (
              <p className="text-xs font-semibold text-[#6F6180] bg-[#F5F1FA] p-3.5 rounded-2xl">
                No accessories yet. Visit the Shop to unlock hats, crowns, glasses, and scarves!
              </p>
            ) : (
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => onEquipAccessory(null)}
                  className={`px-3 py-2 rounded-xl text-xs font-display font-bold border-2 ${
                    activePet.equippedAccessory === null
                      ? 'bg-[#22C55E] text-white border-[#16A34A]'
                      : 'bg-white text-[#5E516F] border-[#E4DDF0]'
                  }`}
                >
                  None
                </button>
                {save.ownedAccessories.map((id) => {
                  const acc = ACCESSORIES_CATALOG.find((a) => a.id === id);
                  if (!acc) return null;
                  const active = activePet.equippedAccessory === id;
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => onEquipAccessory(id)}
                      className={`px-3 py-2 rounded-xl text-xs font-display font-bold border-2 flex items-center gap-1.5 ${
                        active
                          ? 'bg-[#8B5CF6] text-white border-[#6D28D9]'
                          : 'bg-white text-[#352B42] border-[#E4DDF0]'
                      }`}
                    >
                      <span>{acc.emoji}</span>
                      <span>{acc.name}</span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* All adopted pets */}
          <div>
            <h3 className="font-display font-bold text-base text-[#352B42] mb-2">
              Your Pet Family ({save.pets.length})
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {save.pets.map((p) => {
                const isSelected = p.id === activePet.id;
                const g = getGrowthInfo(p.xp);
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => {
                      onSelectPet(p.id);
                      setNameDraft(p.name);
                      playPetVoice(p.species);
                    }}
                    className={`p-3 rounded-2xl border-2 flex flex-col items-center text-center transition-all ${
                      isSelected
                        ? 'bg-[#ECFDF5] border-[#22C55E]'
                        : 'bg-[#F8F5FC] border-white hover:border-[#C4B5FD]'
                    }`}
                  >
                    <PetCharacter
                      species={p.species}
                      stage={g.stage}
                      accessory={p.equippedAccessory}
                      size={74}
                      showShadow={false}
                    />
                    <span className="font-display font-bold text-sm text-[#352B42] mt-1">
                      {p.name}
                    </span>
                    <span className="text-[11px] font-semibold text-[#6F6180]">
                      {g.stage} · {getSpeciesProfile(p.species).label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
