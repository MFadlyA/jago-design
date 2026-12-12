import React from 'react';
import { Upload } from 'lucide-react';
import { PRESET_GAMES } from '../../constants/gamePresets';
import { INITIAL_SHOWCASE_PS, INITIAL_TEMPLATE_2 } from '../../constants/templateDefaults';
import { SHOWCASE_PLATFORM_LABELS } from '../../constants/showcasePlatforms';
import AspectRatioSelector from '../common/AspectRatioSelector';
import ShowcaseBundleControls from './ShowcaseBundleControls';

const INPUT_CLASS =
  'w-full bg-[#0b0b0d] border border-white/[0.09] rounded-lg px-2.5 py-2 text-xs text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:border-[#e5b85b]/60 transition-colors';

export function Template2ImagesControls({
  t2Data,
  setT2Data,
  showcaseMode,
  selectedSlot,
  setSelectedSlot,
  triggerSlotUpload,
  showToast
}) {
  const isPs = showcaseMode === 'showcasePs';
  const defaultCover = isPs ? INITIAL_SHOWCASE_PS : INITIAL_TEMPLATE_2;
  const availablePlatforms = Object.keys(defaultCover.platforms);

  return (
    <div className="space-y-5">
      <AspectRatioSelector
        currentRatio={t2Data.aspectRatio || '1:1'}
        onSelectRatio={(ratio) => setT2Data({ ...t2Data, aspectRatio: ratio })}
      />

      <fieldset className="min-w-0 border-t border-white/[0.07] pt-2.5">
        <legend className="pr-2 text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
          Logo Platform
        </legend>
        <div className="grid grid-cols-2 gap-1.5">
          {availablePlatforms.map((platform) => (
            <label key={platform} className="flex cursor-pointer items-center gap-2 rounded-lg border border-white/[0.08] bg-[#18181b] px-2.5 py-2 text-xs text-zinc-200">
              <input
                type="checkbox"
                checked={Boolean(t2Data.platforms[platform])}
                onChange={(event) => {
                  const checked = event.target.checked;
                  setT2Data((current) => ({
                    ...current,
                    platforms: { ...current.platforms, [platform]: checked }
                  }));
                }}
                className="h-4 w-4 shrink-0 cursor-pointer accent-[#e5b85b]"
              />
              {SHOWCASE_PLATFORM_LABELS[platform]}
            </label>
          ))}
        </div>
      </fieldset>

      {t2Data.bundleCount ? (
        <ShowcaseBundleControls
          t2Data={t2Data}
          setT2Data={setT2Data}
          selectedSlot={selectedSlot}
          setSelectedSlot={setSelectedSlot}
          triggerSlotUpload={triggerSlotUpload}
          inputClass={INPUT_CLASS}
        />
      ) : (
        <section className="pt-4 border-t border-white/[0.07] space-y-3">
          <h3 className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
            Cover Game Utama
          </h3>
          <div className="flex gap-3 items-start">
            <div
              onClick={() => triggerSlotUpload({ template: 't2', type: 'cover' })}
              className="w-20 aspect-[3/4] rounded-lg overflow-hidden border border-white/[0.12] relative group cursor-pointer shrink-0 bg-[#0b0b0d]"
            >
              <img
                src={t2Data.gameCover}
                alt="Cover"
                className="w-full h-full object-contain p-1"
              />
              <div className="absolute inset-0 bg-black/70 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                <Upload className="w-4 h-4 text-zinc-100" />
              </div>
            </div>

            <div className="flex-1 space-y-2">
              <div className="flex gap-1.5">
                <button
                  type="button"
                  onClick={() => triggerSlotUpload({ template: 't2', type: 'cover' })}
                  className="flex-1 py-2 px-3 rounded-lg bg-zinc-100 hover:bg-white text-zinc-950 font-semibold text-xs flex items-center justify-center gap-1.5 transition-colors"
                >
                  <Upload className="w-3.5 h-3.5" />
                  <span>Upload Cover</span>
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedSlot({ template: 't2', type: 'cover' })}
                  className="py-2 px-2.5 rounded-lg bg-[#18181b] hover:bg-[#222226] text-zinc-200 border border-white/[0.08] text-xs font-medium transition-colors"
                >
                  Atur
                </button>
              </div>

              <button
                type="button"
                onClick={() =>
                  setT2Data({
                    ...t2Data,
                    gameCover: defaultCover.gameCover,
                    gameTitle: defaultCover.gameTitle,
                    gameSubtitle: defaultCover.gameSubtitle,
                    coverZoom: 1,
                    coverX: 0,
                    coverY: 0
                  })
                }
                className="w-full py-1.5 px-3 rounded-lg bg-[#161619] hover:bg-[#1e1e22] text-zinc-400 hover:text-zinc-200 border border-white/[0.07] text-xs font-medium transition-colors"
              >
                {isPs ? 'Kembalikan Cover Bawaan' : 'Kembalikan ke Enshrouded'}
              </button>
            </div>
          </div>
        </section>
      )}

      {/* Logo & Background */}
      <section className="pt-4 border-t border-white/[0.07] space-y-2.5">
        <h3 className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
          Logo &amp; Latar Belakang
        </h3>
        <div className="grid grid-cols-2 gap-1.5">
          <button
            type="button"
            onClick={() => {
              setSelectedSlot({ template: 't2', type: 'logo' });
              triggerSlotUpload({ template: 't2', type: 'logo' });
            }}
            className="py-2 px-2.5 rounded-lg bg-[#18181b] hover:bg-[#222226] border border-white/[0.08] text-zinc-200 text-xs font-medium flex items-center justify-center gap-1.5 transition-colors"
          >
            <Upload className="w-3.5 h-3.5 text-zinc-400" />
            <span>Upload Logo</span>
          </button>
          <button
            type="button"
            onClick={() => setSelectedSlot({ template: 't2', type: 'logo' })}
            className="py-2 px-2.5 rounded-lg bg-[#161619] hover:bg-[#1e1e22] text-zinc-300 border border-white/[0.08] text-xs font-medium transition-colors"
          >
            Atur Logo
          </button>
        </div>

        <div className="grid grid-cols-2 gap-1.5">
          <button
            type="button"
            onClick={() => {
              setSelectedSlot({ template: 't2', type: 'bgOverlay' });
              triggerSlotUpload({ template: 't2', type: 'bgOverlay' });
            }}
            className="py-2 px-2.5 rounded-lg bg-[#18181b] hover:bg-[#222226] border border-white/[0.08] text-zinc-200 text-xs font-medium flex items-center justify-center gap-1.5 transition-colors"
          >
            <Upload className="w-3.5 h-3.5 text-zinc-400" />
            <span>{t2Data.customBgOverlay ? 'Ganti Latar' : 'Upload Latar'}</span>
          </button>
          <button
            type="button"
            onClick={() => setSelectedSlot({ template: 't2', type: 'bgOverlay' })}
            className="py-2 px-2.5 rounded-lg bg-[#161619] hover:bg-[#1e1e22] text-zinc-300 border border-white/[0.08] text-xs font-medium transition-colors"
          >
            Atur Latar
          </button>
        </div>
        {t2Data.customBgOverlay && (
          <button
            type="button"
            onClick={() => {
              setT2Data({ ...t2Data, customBgOverlay: null, bgZoom: 1, bgX: 0, bgY: 0 });
              showToast('Latar kustom dihapus');
            }}
            className="w-full text-[11px] text-red-400 hover:text-red-300 text-center pt-1"
          >
            Hapus Latar Kustom
          </button>
        )}
      </section>

      {!t2Data.bundleCount && (
        <section className="pt-4 border-t border-white/[0.07] space-y-2.5">
          <h3 className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
            Preset Game Populer
          </h3>
          <div className="grid grid-cols-3 gap-1.5">
            {PRESET_GAMES.map((g, i) => (
              <button
                key={i}
                type="button"
                onClick={() => {
                  setT2Data({
                    ...t2Data,
                    gameCover: g.url,
                    gameTitle: g.title,
                    gameSubtitle: g.genre,
                    coverZoom: 1,
                    coverX: 0,
                    coverY: 0,
                    coverFit: 'contain'
                  });
                  showToast(`Preset ${g.name} diterapkan`);
                }}
                className="group text-left rounded-lg overflow-hidden border border-white/[0.07] hover:border-white/[0.2] transition-colors bg-[#161619]"
              >
                <div className="aspect-[4/3] overflow-hidden bg-[#0b0b0d]">
                  <img
                    src={g.url}
                    alt={g.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                </div>
                <p className="text-[11px] font-medium text-zinc-300 px-1.5 py-1 truncate">
                  {g.name}
                </p>
              </button>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

export function Template2TextsControls({ t2Data, setT2Data, showcaseMode }) {
  const isPs = showcaseMode === 'showcasePs';

  return (
    <div className="space-y-5">
      <section className="space-y-3">
        <h3 className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
          Judul &amp; Header Game
        </h3>
        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="text-[11px] text-zinc-400 block mb-1">{isPs ? 'Label Platform' : 'Plakat Atas'}</label>
            <input
              type="text"
              value={t2Data.topPlaque}
              onChange={(e) => setT2Data({ ...t2Data, topPlaque: e.target.value })}
              className={INPUT_CLASS}
            />
          </div>
          <div>
            <label className="text-[11px] text-zinc-400 block mb-1">{isPs ? 'Teks Pengantar' : 'Judul Poster'}</label>
            <input
              type="text"
              value={t2Data.mainTitle}
              onChange={(e) => setT2Data({ ...t2Data, mainTitle: e.target.value })}
              className={INPUT_CLASS}
            />
          </div>
        </div>
        {!t2Data.bundleCount && (
          <>
            <div>
              <label className="text-[11px] text-zinc-400 block mb-1">Nama Game</label>
              <input
                type="text"
                value={t2Data.gameTitle}
                onChange={(e) => setT2Data({ ...t2Data, gameTitle: e.target.value })}
                className={`${INPUT_CLASS} font-semibold`}
              />
            </div>
            <div>
              <label className="text-[11px] text-zinc-400 block mb-1">Genre</label>
              <input
                type="text"
                value={t2Data.gameSubtitle}
                onChange={(e) => setT2Data({ ...t2Data, gameSubtitle: e.target.value })}
                className={INPUT_CLASS}
              />
            </div>
          </>
        )}
      </section>

      <section className="pt-4 border-t border-white/[0.07] space-y-2.5">
        <h3 className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
          4 Poin Fitur &amp; Banner
        </h3>
        {t2Data.features.map((feat, idx) => (
          <div key={feat.id} className="flex gap-1.5">
            <input
              type="text"
              value={feat.text}
              onChange={(e) => {
                const updated = [...t2Data.features];
                updated[idx] = { ...feat, text: e.target.value };
                setT2Data({ ...t2Data, features: updated });
              }}
              className={INPUT_CLASS}
            />
            {idx === 0 && (
              <input
                type="text"
                value={feat.highlight}
                onChange={(e) => {
                  const updated = [...t2Data.features];
                  updated[idx] = { ...feat, highlight: e.target.value };
                  setT2Data({ ...t2Data, features: updated });
                }}
                className="w-20 bg-[#0b0b0d] border border-white/[0.09] rounded-lg px-2 py-2 text-xs font-semibold text-[#e5b85b] text-center focus:outline-none focus:border-[#e5b85b]/60 shrink-0"
              />
            )}
          </div>
        ))}

        <div className="pt-2">
          <label className="text-[11px] text-zinc-400 block mb-1">Banner Bawah</label>
          <input
            type="text"
            value={t2Data.bannerText}
            onChange={(e) => setT2Data({ ...t2Data, bannerText: e.target.value })}
            className={`${INPUT_CLASS} font-semibold`}
          />
        </div>
      </section>
    </div>
  );
}
