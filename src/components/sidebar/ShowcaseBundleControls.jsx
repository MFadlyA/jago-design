import React from 'react';
import { Upload } from 'lucide-react';
import { PRESET_GAMES } from '../../constants/gamePresets';
import { MAX_BUNDLE_GAMES, MIN_BUNDLE_GAMES } from '../../constants/templateDefaults';
import { updateBundleGame } from '../../utils/slotAdjustments';

export default function ShowcaseBundleControls({
  t2Data,
  setT2Data,
  selectedSlot,
  setSelectedSlot,
  triggerSlotUpload,
  inputClass
}) {
  const { bundleCount, bundleGames } = t2Data;

  const changeCount = (count) => {
    setT2Data((current) => ({ ...current, bundleCount: count }));
    if (selectedSlot?.type === 'bundleCover' && selectedSlot.index >= count) {
      setSelectedSlot(null);
    }
  };

  return (
    <section className="pt-4 border-t border-white/[0.07] space-y-3">
      <label className="block space-y-1.5">
        <span className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">Jumlah Game</span>
        <select
          className={inputClass}
          value={bundleCount}
          onChange={(event) => changeCount(Number(event.target.value))}
        >
          {Array.from({ length: MAX_BUNDLE_GAMES - MIN_BUNDLE_GAMES + 1 }, (_, index) => {
            const count = index + MIN_BUNDLE_GAMES;
            return <option key={count} value={count}>{count} game</option>;
          })}
        </select>
      </label>

      {bundleGames.slice(0, bundleCount).map((game, index) => {
        const label = `Game ${index + 1}`;
        const slot = { template: 't2', type: 'bundleCover', index };

        return (
          <fieldset key={index} className="rounded-lg border border-white/[0.08] px-2.5 pb-2.5">
            <legend className="px-1 text-[11px] font-semibold text-zinc-400">{label}</legend>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => triggerSlotUpload(slot)}
                aria-label={`Upload cover ${label}`}
                className="flex w-12 shrink-0 items-center justify-center overflow-hidden rounded-md border border-white/[0.09] bg-[#0b0b0d] text-zinc-400 hover:border-[#e5b85b]/60"
              >
                {game.image
                  ? <img src={game.image} alt="" className="h-full w-full object-contain" />
                  : <Upload className="h-4 w-4" />}
              </button>
              <div className="min-w-0 flex-1 space-y-1.5">
                <input
                  type="text"
                  aria-label={`Judul ${label}`}
                  placeholder="Judul game"
                  value={game.title}
                  className={inputClass}
                  onChange={(event) => updateBundleGame(setT2Data, index, { title: event.target.value })}
                />
                <select
                  aria-label={`Preset ${label}`}
                  className={inputClass}
                  value=""
                  onChange={(event) => {
                    const preset = PRESET_GAMES.find((item) => item.title === event.target.value);
                    if (preset) {
                      updateBundleGame(setT2Data, index, {
                        title: preset.name, image: preset.url, zoom: 1, x: 0, y: 0, fit: 'contain'
                      });
                    }
                  }}
                >
                  <option value="" disabled>Pilih preset game</option>
                  {PRESET_GAMES.map((preset) => (
                    <option key={preset.title} value={preset.title}>{preset.name}</option>
                  ))}
                </select>
              </div>
              <button
                type="button"
                onClick={() => setSelectedSlot(slot)}
                aria-label={`Atur cover ${label}`}
                className="self-end rounded-lg border border-white/[0.08] bg-[#18181b] px-2 py-2 text-xs text-zinc-200 hover:bg-[#222226]"
              >
                Atur
              </button>
            </div>
          </fieldset>
        );
      })}
    </section>
  );
}
