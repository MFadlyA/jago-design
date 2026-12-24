import React from 'react';
import {
  Upload,
  RotateCcw,
  Plus,
  Trash2,
  Check
} from 'lucide-react';

import { GAME_SPECS_PRESETS, INITIAL_TEMPLATE_3 } from '../data/templatePresets';
import AspectRatioSelector from './common/AspectRatioSelector';

const INPUT_CLASS =
  'w-full bg-[#0b0b0d] border border-white/[0.09] rounded-lg px-2.5 py-2 text-xs text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:border-[#e5b85b]/60 transition-colors';

const SPEC_INPUT_FIELDS = [
  { key: 'os', label: 'Sistem Operasi (OS)' },
  { key: 'processor', label: 'Prosesor (CPU)' },
  { key: 'memory', label: 'Memori (RAM)' },
  { key: 'graphics', label: 'Kartu Grafis (GPU)' },
  { key: 'directx', label: 'DirectX' },
  { key: 'network', label: 'Jaringan' },
  { key: 'storage', label: 'Penyimpanan' }
];

// ============================================================================
// TEMPLATE 3 (Q & A) CONTROLS
// ============================================================================
export const Template3ImagesControls = ({
  t3Data,
  setT3Data,
  selectedSlot,
  setSelectedSlot,
  triggerSlotUpload,
  showToast
}) => (
  <div className="space-y-5">
    <AspectRatioSelector
      currentRatio={t3Data.aspectRatio || '1:1'}
      onSelectRatio={(ratio) => setT3Data({ ...t3Data, aspectRatio: ratio })}
    />

    {/* Brand Logo */}
    <section className="pt-4 border-t border-white/[0.07] space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
          Logo Brand
        </h3>
        {setSelectedSlot && (
          <button
            type="button"
            onClick={() => setSelectedSlot({ template: 't3', type: 'logo' })}
            className="text-[11px] font-medium text-[#e5b85b] hover:underline"
          >
            Atur Posisi
          </button>
        )}
      </div>
      <div className="flex gap-3 items-center">
        <div
          onClick={() => {
            if (setSelectedSlot) setSelectedSlot({ template: 't3', type: 'logo' });
            triggerSlotUpload({ template: 't3', type: 'logo' });
          }}
          className={`w-14 h-14 rounded-lg border relative group cursor-pointer bg-[#0b0b0d] flex items-center justify-center overflow-hidden shrink-0 ${
            selectedSlot?.template === 't3' && selectedSlot?.type === 'logo'
              ? 'border-[#e5b85b]/70'
              : 'border-white/[0.1]'
          }`}
        >
          {t3Data.logoCustom ? (
            <img src={t3Data.logoCustom} alt="Brand Logo" className="w-full h-full object-contain p-1" />
          ) : (
            <span className="text-[10px] font-semibold text-zinc-500 text-center px-1">
              LOGO
            </span>
          )}
          <div className="absolute inset-0 bg-black/70 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
            <Upload className="w-4 h-4 text-zinc-100" />
          </div>
        </div>

        <div className="flex-1 space-y-1.5">
          <button
            type="button"
            onClick={() => {
              if (setSelectedSlot) setSelectedSlot({ template: 't3', type: 'logo' });
              triggerSlotUpload({ template: 't3', type: 'logo' });
            }}
            className="w-full py-2 px-3 rounded-lg bg-zinc-100 hover:bg-white text-zinc-950 font-semibold text-xs flex items-center justify-center gap-1.5 transition-colors"
          >
            <Upload className="w-3.5 h-3.5" />
            <span>Upload Logo</span>
          </button>
          <div className="flex items-center gap-1.5">
            {setSelectedSlot && (
              <button
                type="button"
                onClick={() => setSelectedSlot({ template: 't3', type: 'logo' })}
                className="flex-1 py-1.5 px-2 bg-[#18181b] hover:bg-[#222226] border border-white/[0.08] text-zinc-300 text-[11px] font-medium rounded-lg transition-colors text-center"
              >
                Atur Posisi
              </button>
            )}
            {t3Data.logoCustom && (
              <button
                type="button"
                onClick={() =>
                  setT3Data({ ...t3Data, logoCustom: null, logoZoom: 1, logoX: 0, logoY: 0 })
                }
                className="py-1.5 px-2 text-zinc-500 hover:text-red-400 text-[11px] transition-colors"
              >
                Reset
              </button>
            )}
          </div>
        </div>
      </div>
    </section>

    {/* Custom Background */}
    <section className="pt-4 border-t border-white/[0.07] space-y-2.5">
      <div className="flex items-center justify-between">
        <h3 className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
          Latar Belakang Kustom
        </h3>
        {t3Data.customBgOverlay && setSelectedSlot && (
          <button
            type="button"
            onClick={() => setSelectedSlot({ template: 't3', type: 'bgOverlay' })}
            className="text-[11px] font-medium text-[#e5b85b] hover:underline"
          >
            Atur Posisi
          </button>
        )}
      </div>
      <div className="flex gap-1.5">
        <button
          type="button"
          onClick={() => {
            if (setSelectedSlot) setSelectedSlot({ template: 't3', type: 'bgOverlay' });
            triggerSlotUpload({ template: 't3', type: 'bgOverlay' });
          }}
          className="flex-1 py-2 px-3 rounded-lg bg-[#18181b] hover:bg-[#222226] border border-white/[0.08] text-zinc-200 font-medium text-xs flex items-center justify-center gap-1.5 transition-colors"
        >
          <Upload className="w-3.5 h-3.5 text-zinc-400" />
          <span>{t3Data.customBgOverlay ? 'Ganti Latar' : 'Upload Latar'}</span>
        </button>
        {t3Data.customBgOverlay && (
          <>
            {setSelectedSlot && (
              <button
                type="button"
                onClick={() => setSelectedSlot({ template: 't3', type: 'bgOverlay' })}
                className="py-2 px-3 rounded-lg bg-[#161619] hover:bg-[#1e1e22] text-zinc-300 border border-white/[0.08] text-xs font-medium transition-colors"
              >
                Atur
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                setT3Data({ ...t3Data, customBgOverlay: null, bgZoom: 1, bgX: 0, bgY: 0 });
                showToast('Latar kustom dihapus');
              }}
              className="px-3 py-2 rounded-lg bg-red-500/10 hover:bg-red-500/20 border border-red-500/25 text-red-300 text-xs font-medium transition-colors"
            >
              Hapus
            </button>
          </>
        )}
      </div>
    </section>

    {/* Reset Q&A */}
    <section className="pt-4 border-t border-white/[0.07] space-y-2">
      <h3 className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
        Reset Konten
      </h3>
      <button
        type="button"
        onClick={() => {
          setT3Data({ ...t3Data, qas: INITIAL_TEMPLATE_3.qas });
          showToast('Daftar pertanyaan dikembalikan ke awal');
        }}
        className="w-full py-2 px-3 rounded-lg bg-[#161619] hover:bg-[#1e1e22] text-zinc-300 border border-white/[0.08] text-xs font-medium flex items-center justify-center gap-1.5 transition-colors"
      >
        <RotateCcw className="w-3.5 h-3.5 text-zinc-400" />
        <span>Kembalikan 6 Pertanyaan Bawaan</span>
      </button>
    </section>
  </div>
);

export const Template3TextsControls = ({ t3Data, setT3Data, showToast }) => {
  const addQA = () => {
    const newId = `qa-${Date.now()}`;
    setT3Data({
      ...t3Data,
      qas: [
        ...t3Data.qas,
        {
          id: newId,
          question: 'Pertanyaan Baru Anda?',
          answer: 'Jawaban detail penjelasan informasi di sini.'
        }
      ]
    });
    showToast('Pertanyaan baru ditambahkan');
  };

  const removeQA = (idx) => {
    if (t3Data.qas.length <= 1) {
      showToast('Minimal harus ada 1 pertanyaan.');
      return;
    }
    const updated = t3Data.qas.filter((_, i) => i !== idx);
    setT3Data({ ...t3Data, qas: updated });
  };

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
            value={t3Data.mainTitle}
            onChange={(e) => setT3Data({ ...t3Data, mainTitle: e.target.value })}
            className={`${INPUT_CLASS} font-semibold`}
          />
        </div>
        <div>
          <label className="text-[11px] text-zinc-400 block mb-1">Subjudul</label>
          <input
            type="text"
            value={t3Data.subTitle}
            onChange={(e) => setT3Data({ ...t3Data, subTitle: e.target.value })}
            className={INPUT_CLASS}
          />
        </div>
        <div>
          <label className="text-[11px] text-zinc-400 block mb-1">Teks Footer</label>
          <input
            type="text"
            value={t3Data.footerBadge}
            onChange={(e) => setT3Data({ ...t3Data, footerBadge: e.target.value })}
            className={INPUT_CLASS}
          />
        </div>
      </section>

      <section className="pt-4 border-t border-white/[0.07] space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
            Daftar Pertanyaan ({t3Data.qas.length})
          </h3>
          <button
            type="button"
            onClick={addQA}
            className="text-[11px] font-medium text-[#e5b85b] hover:underline flex items-center gap-1"
          >
            <Plus className="w-3.5 h-3.5" /> Tambah
          </button>
        </div>

        <div className="space-y-2.5 max-h-[480px] overflow-y-auto pr-1">
          {t3Data.qas.map((qa, idx) => (
            <div
              key={qa.id || idx}
              className="bg-[#161619] border border-white/[0.07] rounded-lg p-2.5 space-y-2"
            >
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-medium text-zinc-400">Pertanyaan #{idx + 1}</span>
                <button
                  type="button"
                  onClick={() => removeQA(idx)}
                  className="text-zinc-500 hover:text-red-400 transition-colors p-0.5"
                  title="Hapus pertanyaan"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>

              <input
                type="text"
                value={qa.question}
                onChange={(e) => {
                  const updated = [...t3Data.qas];
                  updated[idx] = { ...qa, question: e.target.value };
                  setT3Data({ ...t3Data, qas: updated });
                }}
                className={`${INPUT_CLASS} font-medium`}
                placeholder="Tulis pertanyaan..."
              />

              <textarea
                value={qa.answer}
                rows={3}
                onChange={(e) => {
                  const updated = [...t3Data.qas];
                  updated[idx] = { ...qa, answer: e.target.value };
                  setT3Data({ ...t3Data, qas: updated });
                }}
                className={`${INPUT_CLASS} resize-none leading-relaxed`}
                placeholder="Tulis jawaban..."
              />
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};

// ============================================================================
// TEMPLATE 4 (SYSTEM REQUIREMENTS) CONTROLS
// ============================================================================
export const Template4ImagesControls = ({
  t4Data,
  setT4Data,
  selectedSlot,
  setSelectedSlot,
  triggerSlotUpload,
  showToast
}) => (
  <div className="space-y-5">
    <AspectRatioSelector
      currentRatio={t4Data.aspectRatio || '1:1'}
      onSelectRatio={(ratio) => setT4Data({ ...t4Data, aspectRatio: ratio })}
    />

    {/* Game Spec Presets */}
    <section className="pt-4 border-t border-white/[0.07] space-y-2.5">
      <h3 className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
        Preset Spesifikasi Game
      </h3>
      <div className="grid grid-cols-1 gap-1.5">
        {GAME_SPECS_PRESETS.map((p, idx) => {
          const isMatch = t4Data.gameTitle === p.title;
          return (
            <button
              key={idx}
              type="button"
              onClick={() => {
                setT4Data({
                  ...t4Data,
                  gameTitle: p.title,
                  minimum: { ...p.minimum },
                  recommended: { ...p.recommended }
                });
                showToast(`Spesifikasi ${p.name} diterapkan`);
              }}
              className={`px-3 py-2 rounded-lg border text-left flex items-center justify-between transition-colors ${
                isMatch
                  ? 'bg-[#e5b85b]/10 border-[#e5b85b]/45 text-zinc-100'
                  : 'bg-[#161619] border-white/[0.07] text-zinc-300 hover:bg-[#1c1c20]'
              }`}
            >
              <span className="font-medium text-xs">{p.name}</span>
              {isMatch && <Check className="w-3.5 h-3.5 text-[#e5b85b]" />}
            </button>
          );
        })}
      </div>
    </section>

    {/* Brand Logo */}
    <section className="pt-4 border-t border-white/[0.07] space-y-2.5">
      <div className="flex items-center justify-between">
        <h3 className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
          Logo Brand
        </h3>
        {setSelectedSlot && (
          <button
            type="button"
            onClick={() => setSelectedSlot({ template: 't4', type: 'logo' })}
            className="text-[11px] font-medium text-[#e5b85b] hover:underline"
          >
            Atur Posisi
          </button>
        )}
      </div>
      <div className="flex gap-1.5">
        <button
          type="button"
          onClick={() => {
            if (setSelectedSlot) setSelectedSlot({ template: 't4', type: 'logo' });
            triggerSlotUpload({ template: 't4', type: 'logo' });
          }}
          className="flex-1 py-2 px-3 rounded-lg bg-[#18181b] hover:bg-[#222226] border border-white/[0.08] text-zinc-200 font-medium text-xs flex items-center justify-center gap-1.5 transition-colors"
        >
          <Upload className="w-3.5 h-3.5 text-zinc-400" />
          <span>Ganti Logo</span>
        </button>
        {setSelectedSlot && (
          <button
            type="button"
            onClick={() => setSelectedSlot({ template: 't4', type: 'logo' })}
            className={`py-2 px-3 rounded-lg text-xs font-medium border transition-colors ${
              selectedSlot?.template === 't4' && selectedSlot?.type === 'logo'
                ? 'bg-[#e5b85b]/12 border-[#e5b85b]/50 text-[#f2d089]'
                : 'bg-[#161619] hover:bg-[#1e1e22] text-zinc-300 border-white/[0.08]'
            }`}
          >
            Atur
          </button>
        )}
      </div>
      {t4Data.logoCustom && (
        <button
          type="button"
          onClick={() =>
            setT4Data({ ...t4Data, logoCustom: null, logoZoom: 1, logoX: 0, logoY: 0 })
          }
          className="w-full text-[11px] text-zinc-500 hover:text-red-400 text-center transition-colors"
        >
          Kembalikan Logo Bawaan
        </button>
      )}
    </section>

    {/* Custom Background */}
    <section className="pt-4 border-t border-white/[0.07] space-y-2.5">
      <div className="flex items-center justify-between">
        <h3 className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
          Latar Belakang Kustom
        </h3>
        {t4Data.customBgOverlay && setSelectedSlot && (
          <button
            type="button"
            onClick={() => setSelectedSlot({ template: 't4', type: 'bgOverlay' })}
            className="text-[11px] font-medium text-[#e5b85b] hover:underline"
          >
            Atur Posisi
          </button>
        )}
      </div>
      <div className="flex gap-1.5">
        <button
          type="button"
          onClick={() => {
            if (setSelectedSlot) setSelectedSlot({ template: 't4', type: 'bgOverlay' });
            triggerSlotUpload({ template: 't4', type: 'bgOverlay' });
          }}
          className="flex-1 py-2 px-3 rounded-lg bg-[#18181b] hover:bg-[#222226] border border-white/[0.08] text-zinc-200 font-medium text-xs flex items-center justify-center gap-1.5 transition-colors"
        >
          <Upload className="w-3.5 h-3.5 text-zinc-400" />
          <span>{t4Data.customBgOverlay ? 'Ganti Latar' : 'Upload Latar'}</span>
        </button>
        {t4Data.customBgOverlay && (
          <>
            {setSelectedSlot && (
              <button
                type="button"
                onClick={() => setSelectedSlot({ template: 't4', type: 'bgOverlay' })}
                className="py-2 px-3 rounded-lg bg-[#161619] hover:bg-[#1e1e22] text-zinc-300 border border-white/[0.08] text-xs font-medium transition-colors"
              >
                Atur
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                setT4Data({ ...t4Data, customBgOverlay: null, bgZoom: 1, bgX: 0, bgY: 0 });
                showToast('Latar kustom dihapus');
              }}
              className="px-3 py-2 rounded-lg bg-red-500/10 hover:bg-red-500/20 border border-red-500/25 text-red-300 text-xs font-medium transition-colors"
            >
              Hapus
            </button>
          </>
        )}
      </div>
    </section>
  </div>
);

export const Template4TextsControls = ({ t4Data, setT4Data }) => {
  const updateSpec = (type, field, val) => {
    setT4Data({
      ...t4Data,
      [type]: {
        ...t4Data[type],
        [field]: val
      }
    });
  };

  return (
    <div className="space-y-5">
      <section className="space-y-3">
        <h3 className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
          Judul &amp; Catatan
        </h3>
        <div>
          <label className="text-[11px] text-zinc-400 block mb-1">Nama Game</label>
          <input
            type="text"
            value={t4Data.gameTitle}
            onChange={(e) => setT4Data({ ...t4Data, gameTitle: e.target.value })}
            className={`${INPUT_CLASS} font-semibold`}
          />
        </div>
        <div>
          <label className="text-[11px] text-zinc-400 block mb-1">Catatan Bawah</label>
          <input
            type="text"
            value={t4Data.footerNote}
            onChange={(e) => setT4Data({ ...t4Data, footerNote: e.target.value })}
            className={INPUT_CLASS}
          />
        </div>
      </section>

      {[
        { type: 'minimum', title: 'Minimum Requirements' },
        { type: 'recommended', title: 'Recommended Requirements' }
      ].map((group) => (
        <section key={group.type} className="pt-4 border-t border-white/[0.07] space-y-2.5">
          <h3 className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
            {group.title}
          </h3>
          {SPEC_INPUT_FIELDS.map((field) => (
            <div key={field.key}>
              <label className="text-[11px] text-zinc-500 block mb-1">{field.label}</label>
              <input
                type="text"
                value={t4Data[group.type][field.key]}
                onChange={(e) => updateSpec(group.type, field.key, e.target.value)}
                className={INPUT_CLASS}
              />
            </div>
          ))}
        </section>
      ))}
    </div>
  );
};

// ============================================================================
// TEMPLATE 5 (GAMEPLAY SCREENSHOTS) CONTROLS
// ============================================================================
export const Template5ImagesControls = ({
  t5Data,
  setT5Data,
  selectedSlot,
  setSelectedSlot,
  triggerSlotUpload,
  showToast
}) => (
  <div className="space-y-5">
    <AspectRatioSelector
      currentRatio={t5Data.aspectRatio || '1:1'}
      onSelectRatio={(ratio) => setT5Data({ ...t5Data, aspectRatio: ratio })}
    />

    {/* 4 Screenshot Slots */}
    <section className="pt-4 border-t border-white/[0.07] space-y-3">
      <h3 className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
        4 Slot Screenshot
      </h3>
      <div className="grid grid-cols-2 gap-2.5">
        {t5Data.screenshots.map((s, idx) => {
          const isActive = selectedSlot?.template === 't5' && selectedSlot?.index === idx;
          return (
            <div key={s.id || idx} className="space-y-1">
              <div
                onClick={() => {
                  setSelectedSlot({ template: 't5', type: 'screenshot', index: idx });
                  triggerSlotUpload({ template: 't5', type: 'screenshot', index: idx });
                }}
                className={`aspect-[4/3] rounded-lg overflow-hidden border relative group cursor-pointer bg-[#0b0b0d] flex items-center justify-center transition-colors ${
                  isActive
                    ? 'border-[#e5b85b]/70'
                    : 'border-white/[0.08] hover:border-white/[0.2]'
                }`}
              >
                {s.image ? (
                  <img src={s.image} alt={s.title} className="w-full h-full object-contain p-0.5" />
                ) : (
                  <span className="text-[11px] text-zinc-600 font-medium">#{idx + 1}</span>
                )}
                <div className="absolute inset-0 bg-black/70 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                  <Upload className="w-4 h-4 text-zinc-100" />
                </div>
              </div>

              <div className="flex items-center justify-between px-0.5">
                <button
                  type="button"
                  onClick={() =>
                    setSelectedSlot({ template: 't5', type: 'screenshot', index: idx })
                  }
                  className={`text-[11px] font-medium transition-colors ${
                    isActive ? 'text-[#e5b85b]' : 'text-zinc-500 hover:text-zinc-200'
                  }`}
                >
                  Atur #{idx + 1}
                </button>
                {s.image && (
                  <button
                    type="button"
                    onClick={() => {
                      const updated = [...t5Data.screenshots];
                      updated[idx] = { ...s, image: null };
                      setT5Data({ ...t5Data, screenshots: updated });
                    }}
                    className="text-zinc-600 hover:text-red-400 transition-colors"
                    title="Hapus foto"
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

    {/* Game Screenshot Presets */}
    <section className="pt-4 border-t border-white/[0.07] space-y-2.5">
      <h3 className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
        Preset Galeri Game
      </h3>
      <div className="grid grid-cols-2 gap-1.5">
        {GAME_SPECS_PRESETS.map((p, idx) => (
          <button
            key={idx}
            type="button"
            onClick={() => {
              setT5Data({
                ...t5Data,
                gameTitle: p.title,
                screenshots: p.screenshots.map((imgUrl, i) => ({
                  id: `ss-${i + 1}`,
                  title: `Scene ${i + 1}`,
                  image: imgUrl,
                  zoom: 1,
                  x: 0,
                  y: 0
                }))
              });
              showToast(`Galeri ${p.name} diterapkan`);
            }}
            className="px-2.5 py-2 rounded-lg bg-[#161619] hover:bg-[#1e1e22] border border-white/[0.07] hover:border-white/[0.15] text-left transition-colors"
          >
            <span className="text-xs font-medium text-zinc-300 block truncate">
              {p.name}
            </span>
          </button>
        ))}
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
            if (setSelectedSlot) setSelectedSlot({ template: 't5', type: 'logo' });
            triggerSlotUpload({ template: 't5', type: 'logo' });
          }}
          className="py-2 px-2.5 rounded-lg bg-[#18181b] hover:bg-[#222226] border border-white/[0.08] text-zinc-200 text-xs font-medium flex items-center justify-center gap-1.5 transition-colors"
        >
          <Upload className="w-3.5 h-3.5 text-zinc-400" />
          <span>Upload Logo</span>
        </button>
        <button
          type="button"
          onClick={() => {
            if (setSelectedSlot) setSelectedSlot({ template: 't5', type: 'logo' });
          }}
          className="py-2 px-2.5 rounded-lg bg-[#161619] hover:bg-[#1e1e22] text-zinc-300 border border-white/[0.08] text-xs font-medium transition-colors"
        >
          Atur Logo
        </button>
      </div>

      <div className="grid grid-cols-2 gap-1.5">
        <button
          type="button"
          onClick={() => {
            if (setSelectedSlot) setSelectedSlot({ template: 't5', type: 'bgOverlay' });
            triggerSlotUpload({ template: 't5', type: 'bgOverlay' });
          }}
          className="py-2 px-2.5 rounded-lg bg-[#18181b] hover:bg-[#222226] border border-white/[0.08] text-zinc-200 text-xs font-medium flex items-center justify-center gap-1.5 transition-colors"
        >
          <Upload className="w-3.5 h-3.5 text-zinc-400" />
          <span>{t5Data.customBgOverlay ? 'Ganti Latar' : 'Upload Latar'}</span>
        </button>
        <button
          type="button"
          onClick={() => {
            if (setSelectedSlot) setSelectedSlot({ template: 't5', type: 'bgOverlay' });
          }}
          className="py-2 px-2.5 rounded-lg bg-[#161619] hover:bg-[#1e1e22] text-zinc-300 border border-white/[0.08] text-xs font-medium transition-colors"
        >
          Atur Latar
        </button>
      </div>
      {t5Data.customBgOverlay && (
        <button
          type="button"
          onClick={() => {
            setT5Data({ ...t5Data, customBgOverlay: null, bgZoom: 1, bgX: 0, bgY: 0 });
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

export const Template5TextsControls = ({ t5Data, setT5Data }) => (
  <section className="space-y-3">
    <h3 className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
      Judul &amp; Header Galeri
    </h3>
    <div>
      <label className="text-[11px] text-zinc-400 block mb-1">Judul Utama</label>
      <input
        type="text"
        value={t5Data.mainTitle}
        onChange={(e) => setT5Data({ ...t5Data, mainTitle: e.target.value })}
        className={`${INPUT_CLASS} font-semibold`}
      />
    </div>
    <div>
      <label className="text-[11px] text-zinc-400 block mb-1">Nama Game</label>
      <input
        type="text"
        value={t5Data.gameTitle}
        onChange={(e) => setT5Data({ ...t5Data, gameTitle: e.target.value })}
        className={INPUT_CLASS}
      />
    </div>
    <div>
      <label className="text-[11px] text-zinc-400 block mb-1">Teks Footer</label>
      <input
        type="text"
        value={t5Data.footerBadge}
        onChange={(e) => setT5Data({ ...t5Data, footerBadge: e.target.value })}
        className={INPUT_CLASS}
      />
    </div>
    <label className="block">
      <span className="text-[11px] text-zinc-400 block mb-1">Teks Merek di Footer</span>
      <input
        type="text"
        value={t5Data.footerBrand}
        onChange={(event) => {
          const footerBrand = event.target.value;
          setT5Data((data) => ({ ...data, footerBrand }));
        }}
        className={INPUT_CLASS}
      />
    </label>
  </section>
);

// ============================================================================
// TEMPLATE THEME STYLE SWITCHERS (TAB 3: WARNA)
// ============================================================================
export const TemplateThemeStyleSelector = ({
  activeTemplate,
  t3Data,
  setT3Data,
  t4Data,
  setT4Data,
  t5Data,
  setT5Data,
  showToast
}) => {
  if (activeTemplate === 'template3') {
    return (
      <section className="pt-4 border-t border-white/[0.07] space-y-2.5">
        <h3 className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
          Gaya Tampilan Q &amp; A
        </h3>
        <div className="grid grid-cols-2 gap-1.5">
          <button
            type="button"
            onClick={() => {
              setT3Data({ ...t3Data, themeStyle: 'luxury' });
              showToast('Tema Jago Luxury diterapkan');
            }}
            className={`p-2.5 rounded-lg border text-left transition-colors ${
              t3Data.themeStyle === 'luxury'
                ? 'bg-[#e5b85b]/10 border-[#e5b85b]/45 text-zinc-100'
                : 'bg-[#161619] border-white/[0.07] text-zinc-400 hover:text-zinc-200'
            }`}
          >
            <div className="text-xs font-medium">Jago Luxury</div>
            <p className="text-[11px] text-zinc-500 mt-0.5 leading-snug">Emas dan latar gelap</p>
          </button>

          <button
            type="button"
            onClick={() => {
              setT3Data({ ...t3Data, themeStyle: 'darkPolygon' });
              showToast('Tema Polygon Mesh diterapkan');
            }}
            className={`p-2.5 rounded-lg border text-left transition-colors ${
              t3Data.themeStyle === 'darkPolygon'
                ? 'bg-[#e5b85b]/10 border-[#e5b85b]/45 text-zinc-100'
                : 'bg-[#161619] border-white/[0.07] text-zinc-400 hover:text-zinc-200'
            }`}
          >
            <div className="text-xs font-medium">Polygon Mesh</div>
            <p className="text-[11px] text-zinc-500 mt-0.5 leading-snug">Jaring kawat geometris</p>
          </button>
        </div>
      </section>
    );
  }

  if (activeTemplate === 'template4') {
    return (
      <div className="space-y-5">
        <section className="pt-4 border-t border-white/[0.07] space-y-2.5">
          <h3 className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
            Gaya Tampilan Spesifikasi
          </h3>
          <div className="grid grid-cols-2 gap-1.5">
            <button
              type="button"
              onClick={() => {
                setT4Data({ ...t4Data, themeStyle: 'luxury' });
                showToast('Tema Jago Luxury diterapkan');
              }}
              className={`p-2.5 rounded-lg border text-left transition-colors ${
                t4Data.themeStyle === 'luxury'
                  ? 'bg-[#e5b85b]/10 border-[#e5b85b]/45 text-zinc-100'
                  : 'bg-[#161619] border-white/[0.07] text-zinc-400 hover:text-zinc-200'
              }`}
            >
              <div className="text-xs font-medium">Jago Luxury</div>
              <p className="text-[11px] text-zinc-500 mt-0.5 leading-snug">Obsidian emas</p>
            </button>

            <button
              type="button"
              onClick={() => {
                setT4Data({ ...t4Data, themeStyle: 'retroStripes' });
                showToast('Tema Retro Stripes diterapkan');
              }}
              className={`p-2.5 rounded-lg border text-left transition-colors ${
                t4Data.themeStyle === 'retroStripes'
                  ? 'bg-[#e5b85b]/10 border-[#e5b85b]/45 text-zinc-100'
                  : 'bg-[#161619] border-white/[0.07] text-zinc-400 hover:text-zinc-200'
              }`}
            >
              <div className="text-xs font-medium">Retro Stripes</div>
              <p className="text-[11px] text-zinc-500 mt-0.5 leading-snug">Garis diagonal arcade</p>
            </button>
          </div>
        </section>

        {/* Hardware Badges Toggles */}
        <section className="pt-4 border-t border-white/[0.07] space-y-2.5">
          <h3 className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
            Logo Hardware
          </h3>
          <div className="grid grid-cols-2 gap-1.5 text-xs">
            {['nvidia', 'ryzen', 'intel', 'rog'].map((brand) => (
              <label
                key={brand}
                className="flex items-center gap-2 bg-[#161619] px-2.5 py-2 rounded-lg border border-white/[0.07] cursor-pointer hover:border-white/[0.14] transition-colors"
              >
                <input
                  type="checkbox"
                  checked={t4Data.hardwareLogos[brand]}
                  onChange={(e) =>
                    setT4Data({
                      ...t4Data,
                      hardwareLogos: {
                        ...t4Data.hardwareLogos,
                        [brand]: e.target.checked
                      }
                    })
                  }
                  className="accent-[#e5b85b]"
                />
                <span className="font-medium uppercase text-zinc-300">{brand}</span>
              </label>
            ))}
          </div>
        </section>
      </div>
    );
  }

  if (activeTemplate === 'template5') {
    return (
      <section className="pt-4 border-t border-white/[0.07] space-y-2.5">
        <h3 className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
          Gaya Tampilan Galeri
        </h3>
        <div className="grid grid-cols-2 gap-1.5">
          <button
            type="button"
            onClick={() => {
              setT5Data({ ...t5Data, themeStyle: 'luxury' });
              showToast('Tema Jago Luxury diterapkan');
            }}
            className={`p-2.5 rounded-lg border text-left transition-colors ${
              t5Data.themeStyle === 'luxury'
                ? 'bg-[#e5b85b]/10 border-[#e5b85b]/45 text-zinc-100'
                : 'bg-[#161619] border-white/[0.07] text-zinc-400 hover:text-zinc-200'
            }`}
          >
            <div className="text-xs font-medium">Jago Luxury</div>
            <p className="text-[11px] text-zinc-500 mt-0.5 leading-snug">Bingkai emas obsidian</p>
          </button>

          <button
            type="button"
            onClick={() => {
              setT5Data({ ...t5Data, themeStyle: 'retroStripes' });
              showToast('Tema Retro Stripes diterapkan');
            }}
            className={`p-2.5 rounded-lg border text-left transition-colors ${
              t5Data.themeStyle === 'retroStripes'
                ? 'bg-[#e5b85b]/10 border-[#e5b85b]/45 text-zinc-100'
                : 'bg-[#161619] border-white/[0.07] text-zinc-400 hover:text-zinc-200'
            }`}
          >
            <div className="text-xs font-medium">Retro Stripes</div>
            <p className="text-[11px] text-zinc-500 mt-0.5 leading-snug">Garis arcade &amp; kamera pixel</p>
          </button>
        </div>
      </section>
    );
  }

  return null;
};
