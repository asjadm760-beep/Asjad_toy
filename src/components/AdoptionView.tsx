import React, { useState } from 'react';
import { Volume2 } from 'lucide-react';
import { SCENE_IMAGES, SPECIES_CATALOG } from '../game/catalog';
import { playPetVoice, playSfx } from '../game/audio';
import { PetSpecies } from '../game/types';
import { PetCharacter } from './PetCharacter';

interface AdoptionViewProps {
  onAdopt: (species: PetSpecies, name: string) => void;
}

export const AdoptionView: React.FC<AdoptionViewProps> = ({ onAdopt }) => {
  const [selected, setSelected] = useState<PetSpecies>('cat');
  const current = SPECIES_CATALOG.find((s) => s.id === selected) ?? SPECIES_CATALOG[0];
  const [name, setName] = useState(current.defaultName);

  const handleSelect = (species: PetSpecies) => {
    setSelected(species);
    const sp = SPECIES_CATALOG.find((s) => s.id === species);
    if (sp) {
      setName(sp.defaultName);
      playPetVoice(species);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    playSfx('levelUp');
    onAdopt(selected, name.trim() || current.defaultName);
  };

  return (
    <div className="relative min-h-screen w-full overflow-hidden flex flex-col items-center justify-center p-4 sm:p-8 bg-gradient-to-b from-[#9BE4FF] via-[#DDF6FF] to-[#C8F5BA]">
      <img
        src={SCENE_IMAGES.title}
        alt=""
        aria-hidden="true"
        referrerPolicy="no-referrer"
        className="absolute inset-0 w-full h-full object-cover opacity-35"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-b from-[#FFFDF7]/60 via-[#FFFDF7]/50 to-[#EAFCE4]/75"
      />

      <div className="relative z-10 w-full max-w-5xl rounded-[2rem] bg-white/88 backdrop-blur-md border-4 border-white shadow-[0_24px_60px_rgba(45,35,85,0.22)] p-5 sm:p-8">
        <div className="text-center mb-6">
          <h1 className="font-display text-3xl sm:text-5xl font-bold text-[#352B42]">
            Choose Your First Pet!
          </h1>
          <p className="mt-1.5 text-sm sm:text-base font-semibold text-[#645578]">
            Tap any buddy to hear their voice, then give them a special name.
          </p>
        </div>

        {/* 6 Species Grid */}
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3 sm:gap-4">
          {SPECIES_CATALOG.map((sp) => {
            const isSelected = sp.id === selected;
            return (
              <button
                key={sp.id}
                type="button"
                onClick={() => handleSelect(sp.id)}
                className={`relative p-3 sm:p-4 rounded-3xl bg-gradient-to-b ${sp.cardBg} border-4 transition-all flex flex-col items-center text-center ${
                  isSelected
                    ? 'border-[#FF7A59] scale-[1.03] shadow-[0_12px_26px_rgba(255,122,89,0.28)]'
                    : 'border-white hover:border-[#FFD1C4]'
                }`}
              >
                <PetCharacter
                  species={sp.id}
                  mood={isSelected ? 'happy' : 'idle'}
                  size={104}
                  showShadow
                />
                <span className="font-display font-bold text-lg text-[#352B42] mt-1">
                  {sp.label}
                </span>
                <span className="text-xs font-bold text-[#665679]">
                  {sp.personality}
                </span>
                <span className="text-[11px] font-semibold text-[#7E6F90] mt-0.5">
                  Loves {sp.toyEmoji} {sp.favoriteToy}
                </span>
              </button>
            );
          })}
        </div>

        {/* Name & Confirm Bar */}
        <form
          onSubmit={handleSubmit}
          className="mt-6 p-4 rounded-3xl bg-[#F8F3FF] border-2 border-[#E6DCFA] flex flex-col sm:flex-row items-stretch sm:items-center gap-3"
        >
          <div className="flex-1 flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => playPetVoice(selected)}
              aria-label={`Hear ${current.label} sound`}
              className="w-11 h-11 rounded-2xl bg-white border-2 border-[#E6DCFA] flex items-center justify-center text-[#8B5CF6] hover:bg-[#F3EEFF] shrink-0"
            >
              <Volume2 className="w-5 h-5" />
            </button>
            <input
              type="text"
              maxLength={16}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={`Name your ${current.label}...`}
              aria-label="Pet name"
              className="flex-1 min-w-0 h-11 px-4 rounded-2xl bg-white border-2 border-[#DDD0F7] font-display font-bold text-base text-[#352B42] focus:outline-none focus:border-[#FF7A59]"
            />
          </div>

          <button
            type="submit"
            className="toy-btn px-8 h-12 rounded-2xl bg-[#FF7A59] text-white font-display font-bold text-lg shadow-[0_5px_0_#CC4D2F] whitespace-nowrap"
          >
            Welcome {name.trim() || current.defaultName}!
          </button>
        </form>
      </div>
    </div>
  );
};
