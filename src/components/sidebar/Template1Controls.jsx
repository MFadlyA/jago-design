import React from 'react';
import {
  Eye,
  Upload,
  Trash2,
  Image as ImageIcon,
  Layers
} from 'lucide-react';
import { PRESET_GAMES } from '../../constants/gamePresets';
import AspectRatioSelector from '../common/AspectRatioSelector';

const INPUT_CLASS =
  'w-full bg-[#0b0b0d] border border-white/[0.09] rounded-lg px-2.5 py-2 text-xs text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:border-[#e5b85b]/60 transition-colors';

export function Template1ImagesControls({
  t1Data,
  setT1Data,
  selectedSlot,
  setSelectedSlot,
  triggerSlotUpload,
  showToast
}) {
  const fillAllT1SampleImages = () => {
    setT1Data({
      ...t1Data,
      podiumSlots: t1Data.podiumSlots.map((s, idx) => ({
        ...s,
        image: PRESET_GAMES[idx % PRESET_GAMES.length].url,
        zoom: 1,
        x: 0,
        y: 0,
        fit: 'contain'
      })),
      categories: t1Data.categories.map((c, idx) => ({
        ...c,
        image: PRESET_GAMES[(idx + 2) % PRESET_GAMES.length].url,
        zoom: 1,
        x: 0,
        y: 0,
        fit: 'contain'
      }))
    });
    showToast('Semua slot poster diisi sampel game');
  };

  const clearAllT1Images = () => {
    setT1Data({
      ...t1Data,
      podiumSlots: t1Data.podiumSlots.map((s) => ({
        ...s,
        image: null,
        zoom: 1,
        x: 0,
        y: 0,
        fit: 'contain'
      })),
      categories: t1Data.categories.map((c) => ({
        ...c,
        image: null,
        zoom: 1,
        x: 0,
        y: 0,
        fit: 'contain'
      }))
    });
    showToast('Semua slot dikembalikan ke mode placeholder');
  };

  return (
    <div className="space-y-5">
      <AspectRatioSelector
        currentRatio={t1Data.catalogRatio || '3:4'}
        onSelectRatio={(ratio) => setT1Data({ ...t1Data, catalogRatio: ratio })}
      />

      {/* Quick Actions */}
      <div className="grid grid-cols-2 gap-1.5">
        <button
          type="button"
          onClick={fillAllT1SampleImages}
          className="py-2 px-2.5 rounded-lg bg-[#18181b] hover:bg-[#222226] border border-white/[0.08] text-zinc-200 font-medium text-xs flex items-center justify-center gap-1.5 transition-colors"
        >
          <Layers className="w-3.5 h-3.5 text-[#e5b85b]" />
          Isi Contoh Game
        </button>
        <button
          type="button"
          onClick={clearAllT1Images}
          className="py-2 px-2.5 rounded-lg bg-[#161619] hover:bg-[#1e1e22] border border-white/[0.07] text-zinc-400 hover:text-zinc-200 font-medium text-xs flex items-center justify-center gap-1.5 transition-colors"
        >
          <Eye className="w-3.5 h-3.5" />
          Placeholder
        </button>
      </div>

      {/* 4 Podium Slots */}
      <section className="pt-4 border-t border-white/[0.07] space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
            4 Bingkai Podium
          </h3>
          <div className="flex items-center gap-2.5 text-[11px]">
            <button
              type="button"
              onClick={() => setSelectedSlot({ template: 't1', type: 'centerpiece' })}
              className="text-[#e5b85b] hover:underline font-medium"
            >
              Atur PS5
            </button>
            <button
              type="button"
              onClick={() => triggerSlotUpload({ template: 't1', type: 'centerpiece' })}
              className="text-zinc-400 hover:text-zinc-200 transition-colors"
            >
              Ganti PS5
            </button>
          </div>
        </div>

        <div className="grid grid-cols-4 gap-2">
          {t1Data.podiumSlots.map((slot, idx) => {
            const isActive = selectedSlot?.type === 'podium' && selectedSlot?.index === idx;
            return (
              <div key={slot.id} className="space-y-1">
                <div
                  onClick={() =>
                    triggerSlotUpload({ template: 't1', type: 'podium', index: idx })
                  }
                  className={`aspect-[3/4] rounded-lg overflow-hidden border relative group cursor-pointer bg-[#0b0b0d] flex items-center justify-center transition-colors ${
                    isActive
                      ? 'border-[#e5b85b]/70'
                      : 'border-white/[0.08] hover:border-white/[0.2]'
                  }`}
                >
                  {slot.image ? (
                    <img
                      src={slot.image}
                      alt={`Slot ${idx + 1}`}
                      className="w-full h-full object-contain p-0.5"
                    />
                  ) : (
                    <span className="text-[10px] font-medium text-zinc-600">
                      #{idx + 1}
                    </span>
                  )}
                  <div className="absolute inset-0 bg-black/70 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                    <Upload className="w-3.5 h-3.5 text-zinc-100" />
                  </div>
                </div>
                <div className="flex items-center justify-between px-0.5">
                  <button
                    type="button"
                    onClick={() =>
                      setSelectedSlot({ template: 't1', type: 'podium', index: idx })
                    }
                    className={`text-[11px] font-medium transition-colors ${
                      isActive ? 'text-[#e5b85b]' : 'text-zinc-500 hover:text-zinc-200'
                    }`}
                  >
                    Atur #{idx + 1}
                  </button>
                  {slot.image && (
                    <button
                      type="button"
                      onClick={() => {
                        const updated = [...t1Data.podiumSlots];
                        updated[idx] = { ...slot, image: null };
                        setT1Data({ ...t1Data, podiumSlots: updated });
                      }}
                      className="text-zinc-600 hover:text-red-400 transition-colors"
                      title="Hapus gambar"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 3 Category Cards */}
      <section className="pt-4 border-t border-white/[0.07] space-y-2.5">
        <h3 className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
          3 Kartu Koleksi
        </h3>
        <div className="space-y-2">
          {t1Data.categories.map((cat, idx) => {
            const isActive = selectedSlot?.type === 'category' && selectedSlot?.index === idx;
            return (
              <div
                key={cat.id}
                onClick={() =>
                  setSelectedSlot({ template: 't1', type: 'category', index: idx })
                }
                className={`flex items-center gap-2.5 bg-[#161619] p-2 rounded-lg border transition-colors cursor-pointer ${
                  isActive
                    ? 'border-[#e5b85b]/50'
                    : 'border-white/[0.07] hover:border-white/[0.15]'
                }`}
              >
                <div
                  onClick={(e) => {
                    e.stopPropagation();
                    triggerSlotUpload({
                      template: 't1',
                      type: 'category',
                      index: idx
                    });
                  }}
                  className="w-11 aspect-[3/4] rounded-md overflow-hidden border border-white/[0.08] relative group shrink-0 bg-[#0b0b0d] flex items-center justify-center"
                >
                  {cat.image ? (
                    <img
                      src={cat.image}
                      alt={cat.line1}
                      className="w-full h-full object-contain p-0.5"
                    />
                  ) : (
                    <ImageIcon className="w-3.5 h-3.5 text-zinc-600" />
                  )}
                  <div className="absolute inset-0 bg-black/70 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                    <Upload className="w-3.5 h-3.5 text-zinc-100" />
                  </div>
                </div>

                <div className="flex-1 space-y-1.5 min-w-0">
                  <div className="flex gap-1.5">
                    <input
                      type="text"
                      value={cat.line1}
                      onChange={(e) => {
                        const updated = [...t1Data.categories];
                        updated[idx] = { ...cat, line1: e.target.value };
                        setT1Data({ ...t1Data, categories: updated });
                      }}
                      placeholder="Baris 1"
                      className="w-full bg-[#0b0b0d] border border-white/[0.09] rounded-md px-2 py-1 text-xs text-zinc-100 focus:outline-none focus:border-[#e5b85b]/60"
                    />
                    <input
                      type="text"
                      value={cat.line2}
                      onChange={(e) => {
                        const updated = [...t1Data.categories];
                        updated[idx] = { ...cat, line2: e.target.value };
                        setT1Data({ ...t1Data, categories: updated });
                      }}
                      placeholder="Baris 2"
                      className="w-20 bg-[#0b0b0d] border border-white/[0.09] rounded-md px-2 py-1 text-xs text-zinc-100 focus:outline-none focus:border-[#e5b85b]/60 shrink-0"
                    />
                  </div>
                  <div className="flex items-center justify-between text-[11px]">
                    <div className="flex items-center gap-2.5">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          triggerSlotUpload({
                            template: 't1',
                            type: 'category',
                            index: idx
                          });
                        }}
                        className="font-medium text-zinc-300 hover:text-zinc-100 flex items-center gap-1"
                      >
                        <Upload className="w-3 h-3 text-zinc-500" /> Upload
                      </button>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedSlot({
                            template: 't1',
                            type: 'category',
                            index: idx
                          });
                        }}
                        className="font-medium text-zinc-500 hover:text-[#e5b85b]"
                      >
                        Atur
                      </button>
                    </div>
                    {cat.image && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          const updated = [...t1Data.categories];
                          updated[idx] = { ...cat, image: null };
                          setT1Data({ ...t1Data, categories: updated });
                        }}
                        className="text-zinc-500 hover:text-red-400 transition-colors"
                      >
                        Hapus
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Logo & Background */}
      <section className="pt-4 border-t border-white/[0.07] space-y-2.5">
        <h3 className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
          Logo &amp; Latar Belakang
        </h3>
        <div className="grid grid-cols-2 gap-1.5">
          <button
            type="button"
            onClick={() => {
              setSelectedSlot({ template: 't1', type: 'logo' });
              triggerSlotUpload({ template: 't1', type: 'logo' });
            }}
            className="py-2 px-2.5 rounded-lg bg-[#18181b] hover:bg-[#222226] border border-white/[0.08] text-zinc-200 text-xs font-medium flex items-center justify-center gap-1.5 transition-colors"
          >
            <Upload className="w-3.5 h-3.5 text-zinc-400" />
            <span>Upload Logo</span>
          </button>
          <button
            type="button"
            onClick={() => setSelectedSlot({ template: 't1', type: 'logo' })}
            className="py-2 px-2.5 rounded-lg bg-[#161619] hover:bg-[#1e1e22] text-zinc-300 border border-white/[0.08] text-xs font-medium transition-colors"
          >
            Atur Logo
          </button>
        </div>

        <div className="grid grid-cols-2 gap-1.5">
          <button
            type="button"
            onClick={() => {
              setSelectedSlot({ template: 't1', type: 'bgOverlay' });
              triggerSlotUpload({ template: 't1', type: 'bgOverlay' });
            }}
            className="py-2 px-2.5 rounded-lg bg-[#18181b] hover:bg-[#222226] border border-white/[0.08] text-zinc-200 text-xs font-medium flex items-center justify-center gap-1.5 transition-colors"
          >
            <Upload className="w-3.5 h-3.5 text-zinc-400" />
            <span>{t1Data.customBgOverlay ? 'Ganti Latar' : 'Upload Latar'}</span>
          </button>
          <button
            type="button"
            onClick={() => setSelectedSlot({ template: 't1', type: 'bgOverlay' })}
            className="py-2 px-2.5 rounded-lg bg-[#161619] hover:bg-[#1e1e22] text-zinc-300 border border-white/[0.08] text-xs font-medium transition-colors"
          >
            Atur Latar
          </button>
        </div>
        {t1Data.customBgOverlay && (
          <button
            type="button"
            onClick={() => {
              setT1Data({ ...t1Data, customBgOverlay: null, bgZoom: 1, bgX: 0, bgY: 0 });
              showToast('Latar kustom dihapus');
            }}
            className="w-full text-[11px] text-red-400 hover:text-red-300 text-center pt-1"
          >
            Hapus Latar Kustom
          </button>
        )}
      </section>
    </div>
  );
}

export function Template1TextsControls({ t1Data, setT1Data }) {
  return (
    <div className="space-y-5">
      <section className="space-y-3">
        <h3 className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
          Judul &amp; Header
        </h3>
        <div>
          <label className="text-[11px] text-zinc-400 block mb-1">Judul Utama</label>
          <input
            type="text"
            value={t1Data.mainTitle}
            onChange={(e) => setT1Data({ ...t1Data, mainTitle: e.target.value })}
            className={`${INPUT_CLASS} font-semibold`}
          />
        </div>
        <div>
          <label className="text-[11px] text-zinc-400 block mb-1">Subjudul</label>
          <input
            type="text"
            value={t1Data.subTitle}
            onChange={(e) => setT1Data({ ...t1Data, subTitle: e.target.value })}
            className={INPUT_CLASS}
          />
        </div>
        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="text-[11px] text-zinc-400 block mb-1">Judul Koleksi</label>
            <input
              type="text"
              value={t1Data.collectionTitle}
              onChange={(e) =>
                setT1Data({ ...t1Data, collectionTitle: e.target.value })
              }
              className={INPUT_CLASS}
            />
          </div>
          <div>
            <label className="text-[11px] text-zinc-400 block mb-1">Judul Lengkung</label>
            <input
              type="text"
              value={t1Data.whyTitle}
              onChange={(e) => setT1Data({ ...t1Data, whyTitle: e.target.value })}
              className={INPUT_CLASS}
            />
          </div>
        </div>
      </section>

      <section className="pt-4 border-t border-white/[0.07] space-y-2.5">
        <h3 className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
          4 Poin Keunggulan
        </h3>
        {t1Data.features.map((feat, idx) => (
          <input
            key={feat.id}
            type="text"
            value={feat.text}
            onChange={(e) => {
              const updated = [...t1Data.features];
              updated[idx] = { ...feat, text: e.target.value };
              setT1Data({ ...t1Data, features: updated });
            }}
            className={INPUT_CLASS}
          />
        ))}
        <div className="pt-2">
          <label className="text-[11px] text-zinc-400 block mb-1">Banner Bawah</label>
          <input
            type="text"
            value={t1Data.bannerText}
            onChange={(e) => setT1Data({ ...t1Data, bannerText: e.target.value })}
            className={`${INPUT_CLASS} font-semibold`}
          />
        </div>
        <div>
          <label className="text-[11px] text-zinc-400 block mb-1">Catatan Kaki</label>
          <input
            type="text"
            value={t1Data.footerText}
            onChange={(e) => setT1Data({ ...t1Data, footerText: e.target.value })}
            className={INPUT_CLASS}
          />
        </div>
      </section>
    </div>
  );
}
