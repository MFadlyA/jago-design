import React from 'react';
import { Upload } from 'lucide-react';
import { PlatformLogosStrip } from '../badges';

export default function ShowcaseBundleGrid({ t2Data, triggerSlotUpload }) {
  const { aspectRatio, bundleCount, bundleGames, cardGlowColor, platforms } = t2Data;
  const isWide = aspectRatio === '16:9' || aspectRatio === '2:1';
  const rowCount = Math.ceil(bundleCount / (aspectRatio === '3:4' ? 4 : 5));
  const columnCount = Math.ceil(bundleCount / rowCount);

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="flex min-h-0 flex-1 flex-col justify-center gap-3">
        {Array.from({ length: rowCount }, (_, rowIndex) => {
          const start = rowIndex * columnCount;
          const games = bundleGames.slice(start, Math.min(start + columnCount, bundleCount));

          return (
            <div key={rowIndex} className="flex min-h-0 flex-1 items-center justify-center gap-3">
              {games.map((game, index) => {
                const slotIndex = start + index;
                const title = game.title.trim() || `Game ${slotIndex + 1}`;

                return (
                  <figure
                    key={slotIndex}
                    className="flex h-full min-h-0 min-w-0 flex-col rounded-md border bg-[#0c101c] p-2"
                    style={{
                      width: `calc((100% - ${(columnCount - 1) * 12}px) / ${columnCount})`,
                      maxWidth: rowCount > 1 || columnCount > 3 ? 230 : 300,
                      maxHeight: isWide ? 320 : 395,
                      borderColor: cardGlowColor,
                      boxShadow: `0 0 16px ${cardGlowColor}55, inset 0 0 10px ${cardGlowColor}22`
                    }}
                  >
                    <button
                      type="button"
                      onClick={() => triggerSlotUpload({ template: 't2', type: 'bundleCover', index: slotIndex })}
                      aria-label={`Upload cover Game ${slotIndex + 1}`}
                      className="relative flex min-h-0 w-full flex-1 items-center justify-center overflow-hidden rounded-sm border border-slate-700/80 bg-slate-950 text-slate-500"
                    >
                      {game.image ? (
                        <>
                          {game.fit === 'contain' && (
                            <img src={game.image} alt="" className="absolute inset-0 h-full w-full scale-110 object-cover opacity-35 blur-md" />
                          )}
                          <img
                            src={game.image}
                            alt={title}
                            className={`relative h-full w-full ${game.fit === 'cover' ? 'object-cover' : 'object-contain'}`}
                            style={{ transform: `scale(${game.zoom}) translate(${game.x}px, ${game.y}px)` }}
                          />
                        </>
                      ) : <Upload className="h-6 w-6" />}
                    </button>
                    <figcaption
                      title={title}
                      className={`gold-3d-heading mt-1.5 shrink-0 truncate text-center font-luxury font-black uppercase ${columnCount <= 3 ? 'text-[19px]' : 'text-[15px]'}`}
                    >
                      {title}
                    </figcaption>
                  </figure>
                );
              })}
            </div>
          );
        })}
      </div>
      <PlatformLogosStrip platforms={platforms} />
    </div>
  );
}
