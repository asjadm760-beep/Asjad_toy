import React from 'react';
import { DECOR_CATALOG } from '../game/catalog';
import { RoomEquipped } from '../game/types';

interface RoomDecorLayerProps {
  equippedRoom: RoomEquipped;
}

/**
 * Renders the user's purchased wallpaper mood overlay, rugs, beds, toys,
 * and ceiling decorations visually right inside the Pet House Bedroom!
 */
export const RoomDecorLayer: React.FC<RoomDecorLayerProps> = ({ equippedRoom }) => {
  const wallpaper = DECOR_CATALOG.find((d) => d.id === equippedRoom.wallpaper);
  const tint = wallpaper?.tint ?? 'transparent';
  const isStarry = equippedRoom.wallpaper === 'wall_starry';
  const isBlossom = equippedRoom.wallpaper === 'wall_blossom';

  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      {/* Wallpaper ambient color mood */}
      {tint !== 'transparent' && (
        <div
          className="absolute inset-0 transition-colors duration-500"
          style={{ backgroundColor: tint, mixBlendMode: isStarry ? 'multiply' : 'soft-light' }}
        />
      )}

      {/* Starry Dusk twinkling stars */}
      {isStarry && (
        <div className="absolute inset-x-0 top-0 h-[55%]">
          {[
            { left: '14%', top: '18%', d: '0s' },
            { left: '28%', top: '34%', d: '0.6s' },
            { left: '44%', top: '14%', d: '1.1s' },
            { left: '62%', top: '26%', d: '0.3s' },
            { left: '78%', top: '16%', d: '1.4s' },
            { left: '88%', top: '36%', d: '0.9s' },
          ].map((star, idx) => (
            <span
              key={idx}
              style={{ left: star.left, top: star.top, animationDelay: star.d }}
              className="absolute text-xl text-[#FFF3B0] anim-sparkle"
            >
              ✦
            </span>
          ))}
        </div>
      )}

      {/* Cherry Blossom falling petals */}
      {isBlossom && (
        <div className="absolute inset-0">
          {[
            { left: '12%', top: '16%', d: '0s' },
            { left: '34%', top: '22%', d: '0.7s' },
            { left: '66%', top: '14%', d: '1.2s' },
            { left: '82%', top: '26%', d: '0.4s' },
          ].map((p, idx) => (
            <span
              key={idx}
              style={{ left: p.left, top: p.top, animationDelay: p.d }}
              className="absolute text-2xl opacity-80 anim-bob"
            >
              🌸
            </span>
          ))}
        </div>
      )}

      {/* Ceiling Decor */}
      {equippedRoom.decor === 'decor_lights' && (
        <div className="absolute inset-x-6 top-2 flex items-center justify-around">
          {['#FFE066', '#FFB4A2', '#A8F5DF', '#FFE066', '#C4B5FD', '#FFB4A2', '#FFE066'].map(
            (color, idx) => (
              <div key={idx} className="flex flex-col items-center">
                <span className="w-0.5 h-4 bg-[#7C5C47]/50" />
                <span
                  className="w-5 h-5 rounded-full anim-sparkle"
                  style={{
                    backgroundColor: color,
                    boxShadow: `0 0 18px 6px ${color}`,
                    animationDelay: `${idx * 0.25}s`,
                  }}
                />
              </div>
            )
          )}
        </div>
      )}

      {equippedRoom.decor === 'decor_trophy' && (
        <div className="absolute inset-x-8 top-3 flex items-center justify-between text-3xl sm:text-4xl drop-shadow-md">
          <span>🎏</span>
          <span className="text-2xl text-[#FFE066] anim-sparkle">⭐</span>
          <span className="text-2xl text-[#FF9BB8] anim-sparkle" style={{ animationDelay: '0.5s' }}>
            ✨
          </span>
          <span>🎏</span>
        </div>
      )}

      {equippedRoom.decor === 'decor_plant' && (
        <div className="absolute left-[8%] sm:left-[12%] bottom-[16%] text-5xl sm:text-6xl drop-shadow-[0_10px_8px_rgba(45,32,65,0.28)]">
          🌷
        </div>
      )}

      {/* Bed on left side of room */}
      {equippedRoom.bed === 'bed_cushion' && (
        <div className="absolute left-[10%] sm:left-[16%] bottom-[13%] flex flex-col items-center">
          <div className="w-24 sm:w-32 h-11 rounded-[50%] bg-gradient-to-b from-[#FFCBC1] to-[#F4978E] border-4 border-[#FFF0EC] shadow-[0_10px_18px_rgba(65,35,45,0.3)]" />
        </div>
      )}

      {equippedRoom.bed === 'bed_cloud' && (
        <div className="absolute left-[9%] sm:left-[14%] bottom-[13%] flex flex-col items-center">
          <div className="w-28 sm:w-36 h-12 rounded-full bg-gradient-to-b from-[#FFFDF2] to-[#C8E7FF] border-4 border-white shadow-[0_10px_22px_rgba(45,75,125,0.28)] flex items-center justify-center text-xl">
            🌙
          </div>
        </div>
      )}

      {equippedRoom.bed === 'bed_royal' && (
        <div className="absolute left-[9%] sm:left-[14%] bottom-[13%] flex flex-col items-center">
          <div className="w-28 sm:w-36 h-13 rounded-2xl bg-gradient-to-b from-[#C084FC] to-[#7E22CE] border-4 border-[#FBBF24] shadow-[0_12px_24px_rgba(60,25,95,0.35)] flex items-center justify-center text-2xl">
            👑
          </div>
        </div>
      )}

      {/* Floor Rug right underneath the pet */}
      {equippedRoom.rug === 'rug_cloud' && (
        <div
          className="absolute left-1/2 -translate-x-1/2 bottom-[9%] w-[240px] sm:w-[340px] h-[64px] sm:h-[82px] rounded-[50%] bg-gradient-to-b from-[#FFFFFF] to-[#E9EEF7] border-4 border-white shadow-[0_10px_20px_rgba(55,40,85,0.2)]"
        />
      )}

      {equippedRoom.rug === 'rug_rainbow' && (
        <div
          className="absolute left-1/2 -translate-x-1/2 bottom-[9%] w-[250px] sm:w-[350px] h-[66px] sm:h-[86px] rounded-[50%] border-[8px] border-[#FF9BB8] shadow-[0_10px_22px_rgba(55,40,85,0.24)]"
          style={{
            background:
              'radial-gradient(ellipse at center, #FFF5BA 0%, #FFF5BA 30%, #A8F5DF 31%, #A8F5DF 56%, #B4D8FF 57%, #B4D8FF 80%, #FFB8D0 81%)',
          }}
        />
      )}

      {equippedRoom.rug === 'rug_starlight' && (
        <div
          className="absolute left-1/2 -translate-x-1/2 bottom-[9%] w-[250px] sm:w-[350px] h-[66px] sm:h-[84px] rounded-[50%] bg-gradient-to-b from-[#4F46E5] to-[#312E81] border-4 border-[#FDE68A] shadow-[0_12px_24px_rgba(30,27,75,0.38)] flex items-center justify-around px-8 text-[#FDE68A] text-sm"
        >
          <span>✦</span>
          <span>★</span>
          <span>✦</span>
        </div>
      )}

      {/* Toy on right side of room */}
      {equippedRoom.toy === 'toy_ball' && (
        <div className="absolute right-[10%] sm:right-[15%] bottom-[13%] text-5xl sm:text-6xl drop-shadow-[0_10px_8px_rgba(45,32,65,0.28)] anim-bob">
          🏐
        </div>
      )}
      {equippedRoom.toy === 'toy_blocks' && (
        <div className="absolute right-[10%] sm:right-[15%] bottom-[13%] text-5xl sm:text-6xl drop-shadow-[0_10px_8px_rgba(45,32,65,0.28)]">
          🧸
        </div>
      )}
      {equippedRoom.toy === 'toy_duck' && (
        <div className="absolute right-[10%] sm:right-[15%] bottom-[13%] text-5xl sm:text-6xl drop-shadow-[0_10px_8px_rgba(45,32,65,0.28)] anim-bob">
          🦆
        </div>
      )}
    </div>
  );
};
