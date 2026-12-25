import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Trophy, X } from 'lucide-react';
import { playPetVoice, playSfx } from '../game/audio';
import { GrowthStage, PetSpecies } from '../game/types';
import { PetCharacter } from './PetCharacter';

interface CatchGameProps {
  species: PetSpecies;
  stage: GrowthStage;
  accessory: string | null;
  petName: string;
  onFinish: (score: number, coinsEarned: number, xpEarned: number) => void;
  onClose: () => void;
}

interface FallingItem {
  id: number;
  x: number; // % 6..94
  y: number; // % 0..100
  speed: number;
  kind: 'berry' | 'star' | 'coin' | 'mud';
  emoji: string;
  points: number;
}

export const CatchTreatsGame: React.FC<CatchGameProps> = ({
  species,
  stage,
  accessory,
  petName,
  onFinish,
  onClose,
}) => {
  const arenaRef = useRef<HTMLDivElement | null>(null);
  const nextIdRef = useRef(1);
  const petXRef = useRef(50);

  const [phase, setPhase] = useState<'ready' | 'playing' | 'done'>('ready');
  const [petX, setPetX] = useState(50);
  const [timeLeft, setTimeLeft] = useState(25);
  const [score, setScore] = useState(0);
  const [items, setItems] = useState<FallingItem[]>([]);
  const [popText, setPopText] = useState<{ id: number; x: number; y: number; text: string; color: string }[]>([]);
  const [petMood, setPetMood] = useState<'happy' | 'eat' | 'sad'>('happy');

  const scoreRef = useRef(0);
  scoreRef.current = score;

  const setClampedPetX = useCallback((pct: number) => {
    const clamped = Math.max(10, Math.min(90, pct));
    petXRef.current = clamped;
    setPetX(clamped);
  }, []);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (phase !== 'playing' || !arenaRef.current) return;
    const rect = arenaRef.current.getBoundingClientRect();
    const pct = ((e.clientX - rect.left) / rect.width) * 100;
    setClampedPetX(pct);
  };

  // Keyboard controls
  useEffect(() => {
    if (phase !== 'playing') return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft' || e.key.toLowerCase() === 'a') {
        setClampedPetX(petXRef.current - 7);
      } else if (e.key === 'ArrowRight' || e.key.toLowerCase() === 'd') {
        setClampedPetX(petXRef.current + 7);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [phase, setClampedPetX]);

  // Countdown timer
  useEffect(() => {
    if (phase !== 'playing') return;
    const timer = window.setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          setPhase('done');
          playSfx('levelUp');
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [phase]);

  // Spawner
  useEffect(() => {
    if (phase !== 'playing') return;
    const spawn = () => {
      const r = Math.random();
      let kind: FallingItem['kind'] = 'berry';
      let emoji = '🍓';
      let points = 1;
      if (r > 0.84) {
        kind = 'mud';
        emoji = '💩';
        points = -2;
      } else if (r > 0.68) {
        kind = 'star';
        emoji = '🌟';
        points = 3;
      } else if (r > 0.46) {
        kind = 'coin';
        emoji = '🪙';
        points = 2;
      } else if (r > 0.25) {
        kind = 'berry';
        emoji = '🧁';
        points = 1;
      }
      const item: FallingItem = {
        id: nextIdRef.current++,
        x: 8 + Math.random() * 84,
        y: -6,
        speed: 0.95 + Math.random() * 0.65,
        kind,
        emoji,
        points,
      };
      setItems((prev) => [...prev, item]);
    };
    spawn();
    const interval = window.setInterval(spawn, 760);
    return () => window.clearInterval(interval);
  }, [phase]);

  // Physics loop
  useEffect(() => {
    if (phase !== 'playing') return;
    let frameId = 0;
    let last = performance.now();

    const step = (now: number) => {
      const dt = Math.min(48, now - last) / 16.67;
      last = now;

      setItems((prev) => {
        const next: FallingItem[] = [];
        for (const item of prev) {
          const ny = item.y + item.speed * dt * 1.15;
          const dx = Math.abs(item.x - petXRef.current);
          // Catch zone near pet
          if (ny >= 68 && ny <= 88 && dx < 12) {
            if (item.kind === 'mud') {
              playSfx('miss');
              setPetMood('sad');
              setScore((s) => Math.max(0, s - 2));
              const id = nextIdRef.current++;
              setPopText((p) => [...p.slice(-5), { id, x: item.x, y: 68, text: '-2', color: '#E11D48' }]);
            } else {
              playSfx(item.kind === 'coin' ? 'coin' : 'pop');
              setPetMood('eat');
              setScore((s) => s + item.points);
              const id = nextIdRef.current++;
              setPopText((p) => [
                ...p.slice(-5),
                { id, x: item.x, y: 68, text: `+${item.points}`, color: '#16A34A' },
              ]);
            }
            window.setTimeout(() => setPetMood('happy'), 350);
            continue;
          }
          if (ny < 104) {
            next.push({ ...item, y: ny });
          }
        }
        return next;
      });

      frameId = window.requestAnimationFrame(step);
    };
    frameId = window.requestAnimationFrame(step);
    return () => window.cancelAnimationFrame(frameId);
  }, [phase]);

  const coinsReward = Math.max(12, Math.round(score * 3.5));
  const xpReward = Math.max(10, Math.round(score * 1.8));

  const startGame = () => {
    setScore(0);
    setTimeLeft(25);
    setItems([]);
    setPopText([]);
    setClampedPetX(50);
    setPhase('playing');
    playPetVoice(species);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-[#1C172B]/60 backdrop-blur-sm">
      <div className="relative w-full max-w-2xl rounded-3xl overflow-hidden bg-gradient-to-b from-[#9AE4FF] via-[#DDF6FF] to-[#A2E67E] border-4 border-white shadow-2xl">
        {/* Top bar */}
        <div className="relative z-20 flex items-center justify-between px-4 py-3 bg-white/80 backdrop-blur-sm border-b-2 border-white">
          <div className="flex items-center gap-3 font-display">
            <span className="text-lg font-bold text-[#352B42]">Catch the Treats</span>
            {phase === 'playing' && (
              <span className="text-sm font-bold text-[#0EA5E9] tabular-nums">
                {timeLeft}s
              </span>
            )}
          </div>
          <div className="flex items-center gap-3">
            <span className="font-display font-bold text-base text-[#D97706] tabular-nums">
              Score {score}
            </span>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close mini-game"
              className="w-9 h-9 rounded-full bg-[#F1F5F9] hover:bg-[#E2E8F0] flex items-center justify-center text-[#352B42]"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Play Arena */}
        <div
          ref={arenaRef}
          onPointerMove={handlePointerMove}
          onPointerDown={handlePointerMove}
          className="relative h-[400px] sm:h-[440px] w-full overflow-hidden touch-none select-none cursor-crosshair"
        >
          {/* Decorative clouds */}
          <div aria-hidden="true" className="absolute top-6 left-8 text-5xl opacity-85 anim-bob">☁️</div>
          <div aria-hidden="true" className="absolute top-12 right-10 text-4xl opacity-80 anim-bob" style={{ animationDelay: '0.8s' }}>☁️</div>
          {/* Meadow strip */}
          <div
            aria-hidden="true"
            className="absolute inset-x-0 bottom-0 h-[92px] bg-gradient-to-b from-[#7CD957] to-[#4DAE3A] border-t-4 border-[#A6EB82]"
          />

          {/* Falling treats */}
          {phase === 'playing' &&
            items.map((item) => (
              <div
                key={item.id}
                style={{ left: `${item.x}%`, top: `${item.y}%` }}
                className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 text-3xl sm:text-4xl drop-shadow-[0_4px_6px_rgba(0,0,0,0.2)]"
              >
                {item.emoji}
              </div>
            ))}

          {/* Score popups */}
          {popText.map((pt) => (
            <span
              key={pt.id}
              style={{ left: `${pt.x}%`, top: `${pt.y}%`, color: pt.color }}
              className="pointer-events-none absolute font-display font-bold text-xl anim-float-up drop-shadow-sm"
            >
              {pt.text}
            </span>
          ))}

          {/* Player pet */}
          <div
            style={{ left: `${petX}%` }}
            className="pointer-events-none absolute bottom-[12px] -translate-x-1/2 transition-[left] duration-75 ease-out"
          >
            <PetCharacter
              species={species}
              stage={stage}
              accessory={accessory}
              mood={phase === 'playing' ? petMood : 'happy'}
              size={118}
              showShadow
            />
          </div>

          {/* Ready overlay */}
          {phase === 'ready' && (
            <div className="absolute inset-0 z-20 flex flex-col items-center justify-center p-6 text-center bg-white/40 backdrop-blur-[2px]">
              <div className="text-5xl mb-2">🍓</div>
              <h3 className="font-display text-3xl font-bold text-[#352B42]">
                Help {petName} catch treats!
              </h3>
              <p className="mt-2 text-sm font-semibold text-[#4E4263] max-w-sm">
                Drag, move your mouse, or use arrow keys to catch berries, coins, and golden stars. Dodge the mud!
              </p>
              <button
                type="button"
                onClick={startGame}
                className="mt-6 toy-btn px-8 py-3.5 rounded-2xl bg-[#FF7A59] text-white font-display font-bold text-lg shadow-[0_5px_0_#CC4D2F]"
              >
                Start Game!
              </button>
            </div>
          )}

          {/* Done overlay */}
          {phase === 'done' && (
            <div className="absolute inset-0 z-20 flex flex-col items-center justify-center p-6 text-center bg-white/75 backdrop-blur-sm">
              <Trophy className="w-12 h-12 text-[#F59E0B] mb-2" />
              <h3 className="font-display text-3xl font-bold text-[#352B42]">
                Amazing Catch!
              </h3>
              <p className="mt-1 text-base font-bold text-[#5A4B70] tabular-nums">
                Final score: {score}
              </p>
              <div className="mt-4 flex items-center gap-4 font-display font-bold text-lg">
                <span className="px-4 py-2 rounded-2xl bg-[#FEF3C7] text-[#B45309] border-2 border-[#FCD34D]">
                  +{coinsReward} Coins
                </span>
                <span className="px-4 py-2 rounded-2xl bg-[#E0F2FE] text-[#0369A1] border-2 border-[#7DD3FC]">
                  +{xpReward} XP
                </span>
              </div>
              <div className="mt-6 flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    onFinish(score, coinsReward, xpReward);
                    onClose();
                  }}
                  className="toy-btn px-7 py-3 rounded-2xl bg-[#22C55E] text-white font-display font-bold text-base shadow-[0_5px_0_#15803D]"
                >
                  Collect Rewards
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onFinish(score, coinsReward, xpReward);
                    startGame();
                  }}
                  className="toy-btn px-5 py-3 rounded-2xl bg-[#38BDF8] text-white font-display font-bold text-base shadow-[0_5px_0_#0284C7]"
                >
                  Play Again
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

interface BubbleGameProps {
  species: PetSpecies;
  petName: string;
  onFinish: (score: number, coinsEarned: number, xpEarned: number) => void;
  onClose: () => void;
}

interface FloatingBubble {
  id: number;
  x: number;
  y: number;
  size: number;
  speed: number;
  emoji: string;
  points: number;
  tint: string;
}

export const BubblePopGame: React.FC<BubbleGameProps> = ({
  species,
  petName,
  onFinish,
  onClose,
}) => {
  const nextIdRef = useRef(1);
  const [phase, setPhase] = useState<'ready' | 'playing' | 'done'>('ready');
  const [timeLeft, setTimeLeft] = useState(20);
  const [score, setScore] = useState(0);
  const [bubbles, setBubbles] = useState<FloatingBubble[]>([]);

  useEffect(() => {
    if (phase !== 'playing') return;
    const timer = window.setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          setPhase('done');
          playSfx('levelUp');
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [phase]);

  useEffect(() => {
    if (phase !== 'playing') return;
    const spawn = () => {
      const isStar = Math.random() > 0.7;
      const isCoin = !isStar && Math.random() > 0.55;
      const bubble: FloatingBubble = {
        id: nextIdRef.current++,
        x: 10 + Math.random() * 80,
        y: 104,
        size: isStar ? 64 : 56 + Math.round(Math.random() * 18),
        speed: isStar ? 1.15 : 0.7 + Math.random() * 0.45,
        emoji: isStar ? '⭐' : isCoin ? '🪙' : '💖',
        points: isStar ? 3 : isCoin ? 2 : 1,
        tint: isStar
          ? 'from-[#FFFBEB]/90 to-[#FDE68A]/75 border-[#FBBF24]'
          : isCoin
            ? 'from-[#ECFEFF]/90 to-[#A5F3FC]/75 border-[#22D3EE]'
            : 'from-[#FDF2F8]/90 to-[#FBCFE8]/75 border-[#F472B6]',
      };
      setBubbles((prev) => [...prev.slice(-14), bubble]);
    };
    spawn();
    const interval = window.setInterval(spawn, 600);
    return () => window.clearInterval(interval);
  }, [phase]);

  useEffect(() => {
    if (phase !== 'playing') return;
    let frameId = 0;
    let last = performance.now();
    const step = (now: number) => {
      const dt = Math.min(48, now - last) / 16.67;
      last = now;
      setBubbles((prev) =>
        prev
          .map((b) => ({ ...b, y: b.y - b.speed * dt * 1.1 }))
          .filter((b) => b.y > -12)
      );
      frameId = window.requestAnimationFrame(step);
    };
    frameId = window.requestAnimationFrame(step);
    return () => window.cancelAnimationFrame(frameId);
  }, [phase]);

  const popBubble = (bubble: FloatingBubble) => {
    playSfx(bubble.points >= 2 ? 'coin' : 'pop');
    setScore((s) => s + bubble.points);
    setBubbles((prev) => prev.filter((b) => b.id !== bubble.id));
  };

  const coinsReward = Math.max(12, Math.round(score * 2.5));
  const xpReward = Math.max(10, Math.round(score * 1.5));

  const startGame = () => {
    setScore(0);
    setTimeLeft(20);
    setBubbles([]);
    setPhase('playing');
    playPetVoice(species);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-[#1C172B]/60 backdrop-blur-sm">
      <div className="relative w-full max-w-2xl rounded-3xl overflow-hidden bg-gradient-to-b from-[#A78BFA] via-[#C4E9FF] to-[#E0F2FE] border-4 border-white shadow-2xl">
        <div className="flex items-center justify-between px-4 py-3 bg-white/85 border-b-2 border-white">
          <div className="flex items-center gap-3 font-display">
            <span className="text-lg font-bold text-[#352B42]">Bubble Pop Party</span>
            {phase === 'playing' && (
              <span className="text-sm font-bold text-[#7C3AED] tabular-nums">
                {timeLeft}s
              </span>
            )}
          </div>
          <div className="flex items-center gap-3">
            <span className="font-display font-bold text-base text-[#D97706] tabular-nums">
              Score {score}
            </span>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close Bubble Pop"
              className="w-9 h-9 rounded-full bg-[#F1F5F9] hover:bg-[#E2E8F0] flex items-center justify-center text-[#352B42]"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="relative h-[400px] sm:h-[440px] w-full overflow-hidden select-none">
          {phase === 'playing' &&
            bubbles.map((bubble) => (
              <button
                key={bubble.id}
                type="button"
                onClick={() => popBubble(bubble)}
                style={{
                  left: `${bubble.x}%`,
                  top: `${bubble.y}%`,
                  width: bubble.size,
                  height: bubble.size,
                }}
                aria-label="Pop bubble"
                className={`absolute -translate-x-1/2 -translate-y-1/2 rounded-full bg-gradient-to-br ${bubble.tint} border-2 shadow-[0_8px_18px_rgba(65,45,115,0.22),inset_0_4px_8px_rgba(255,255,255,0.85)] flex items-center justify-center text-2xl active:scale-75 transition-transform`}
              >
                {bubble.emoji}
              </button>
            ))}

          {phase === 'ready' && (
            <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center bg-white/45 backdrop-blur-[2px]">
              <div className="text-5xl mb-2">🫧</div>
              <h3 className="font-display text-3xl font-bold text-[#352B42]">
                Pop bubbles with {petName}!
              </h3>
              <p className="mt-2 text-sm font-semibold text-[#4E4263] max-w-sm">
                Tap floating heart, coin, and golden star bubbles before they drift away!
              </p>
              <button
                type="button"
                onClick={startGame}
                className="mt-6 toy-btn px-8 py-3.5 rounded-2xl bg-[#8B5CF6] text-white font-display font-bold text-lg shadow-[0_5px_0_#6D28D9]"
              >
                Start Popping!
              </button>
            </div>
          )}

          {phase === 'done' && (
            <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center bg-white/75 backdrop-blur-sm">
              <Trophy className="w-12 h-12 text-[#F59E0B] mb-2" />
              <h3 className="font-display text-3xl font-bold text-[#352B42]">
                Sparkling Pop Master!
              </h3>
              <p className="mt-1 text-base font-bold text-[#5A4B70] tabular-nums">
                Final score: {score}
              </p>
              <div className="mt-4 flex items-center gap-4 font-display font-bold text-lg">
                <span className="px-4 py-2 rounded-2xl bg-[#FEF3C7] text-[#B45309] border-2 border-[#FCD34D]">
                  +{coinsReward} Coins
                </span>
                <span className="px-4 py-2 rounded-2xl bg-[#E0F2FE] text-[#0369A1] border-2 border-[#7DD3FC]">
                  +{xpReward} XP
                </span>
              </div>
              <div className="mt-6 flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    onFinish(score, coinsReward, xpReward);
                    onClose();
                  }}
                  className="toy-btn px-7 py-3 rounded-2xl bg-[#22C55E] text-white font-display font-bold text-base shadow-[0_5px_0_#15803D]"
                >
                  Collect Rewards
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onFinish(score, coinsReward, xpReward);
                    startGame();
                  }}
                  className="toy-btn px-5 py-3 rounded-2xl bg-[#8B5CF6] text-white font-display font-bold text-base shadow-[0_5px_0_#6D28D9]"
                >
                  Play Again
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
