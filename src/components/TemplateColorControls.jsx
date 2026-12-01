import React, { useState } from 'react';
import {
  RotateCcw,
  Check,
  Pipette,
  ChevronDown,
  ChevronUp
} from 'lucide-react';
import {
  clampRgb,
  rgbToHex,
  hexToRgb,
  DEFAULT_TEMPLATE_COLORS,
  QUICK_COLOR_PRESETS,
  QUICK_BG_PRESETS
} from '../utils/colorUtils';

export default function TemplateColorControls({
  activeTemplate,
  colors,
  onChangeColors,
  onResetColors,
  showToast
}) {
  const currentDefaults = DEFAULT_TEMPLATE_COLORS[activeTemplate] || DEFAULT_TEMPLATE_COLORS.template1;
  const currentColors = { ...currentDefaults, ...(colors || {}) };

  const getTargetOptions = () => {
    switch (activeTemplate) {
      case 'template1':
        return [
          { key: 'primary', label: 'Warna Utama', desc: 'Judul 3D, bingkai, pita, dan podium' },
          { key: 'background', label: 'Latar Kanvas', desc: 'Warna dasar latar belakang poster' }
        ];
      case 'template2':
        return [
          { key: 'primary', label: 'Warna Utama', desc: 'Judul 3D, plakat, pita, dan badge' },
          { key: 'cardGlow', label: 'Aksen Kartu', desc: 'Border dan cahaya kartu game' },
          { key: 'background', label: 'Latar Kanvas', desc: 'Warna dasar latar belakang poster' }
        ];
      case 'template3':
        return [
          { key: 'primary', label: 'Warna Utama', desc: 'Judul 3D, border kartu, dan penanda' },
          { key: 'mesh', label: 'Jaring Poligon', desc: 'Garis wireframe latar belakang' },
          { key: 'background', label: 'Latar Kanvas', desc: 'Warna dasar latar belakang poster' }
        ];
      case 'template4':
        return [
          { key: 'primary', label: 'Warna Header', desc: 'Plakat judul dan aksen bingkai' },
          { key: 'minSpec', label: 'Spek Minimum', desc: 'Aksen panel Minimum Requirements' },
          { key: 'recSpec', label: 'Spek Rekomendasi', desc: 'Aksen panel Recommended' },
          { key: 'background', label: 'Latar Kanvas', desc: 'Warna dasar latar belakang poster' }
        ];
      case 'template5':
        return [
          { key: 'primary', label: 'Warna Utama', desc: 'Judul 3D, plakat, dan bingkai logo' },
          { key: 'frameGlow', label: 'Bingkai Foto', desc: 'Aksen tepi slot screenshot' },
          { key: 'background', label: 'Latar Kanvas', desc: 'Warna dasar latar belakang poster' }
        ];
      default:
        return [
          { key: 'primary', label: 'Warna Utama', desc: 'Aksen warna template' },
          { key: 'background', label: 'Latar Kanvas', desc: 'Warna dasar' }
        ];
    }
  };

  const targets = getTargetOptions();
  const [selectedTargetKey, setSelectedTargetKey] = useState(targets[0]?.key || 'primary');
  const [showManualRgb, setShowManualRgb] = useState(false);

  const activeTargetKey = targets.some((t) => t.key === selectedTargetKey)
    ? selectedTargetKey
    : targets[0]?.key || 'primary';

  const activeColorRgb = currentColors[activeTargetKey] || currentDefaults[activeTargetKey] || { r: 223, g: 189, b: 112 };
  const defaultColorRgb = currentDefaults[activeTargetKey] || { r: 223, g: 189, b: 112 };

  const currentHex = rgbToHex(activeColorRgb.r, activeColorRgb.g, activeColorRgb.b);
  const defaultHex = rgbToHex(defaultColorRgb.r, defaultColorRgb.g, defaultColorRgb.b);

  const isColorDefault =
    activeColorRgb.r === defaultColorRgb.r &&
    activeColorRgb.g === defaultColorRgb.g &&
    activeColorRgb.b === defaultColorRgb.b;

  const handleRgbChange = (channel, value) => {
    const clamped = clampRgb(value);
    const updatedRgb = { ...activeColorRgb, [channel]: clamped };
    onChangeColors({ ...currentColors, [activeTargetKey]: updatedRgb });
  };

  const handleHexChange = (hexValue) => {
    const rgb = hexToRgb(hexValue);
    onChangeColors({ ...currentColors, [activeTargetKey]: rgb });
  };

  const handleResetCurrentTarget = () => {
    onChangeColors({ ...currentColors, [activeTargetKey]: { ...defaultColorRgb } });
    if (showToast) {
      showToast(`Warna ${targets.find((t) => t.key === activeTargetKey)?.label} dikembalikan ke default`);
    }
  };

  const handleResetAllTemplateColors = () => {
    onResetColors();
    if (showToast) {
      showToast('Semua warna template dikembalikan ke default');
    }
  };

  return (
    <section className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
            Kustomisasi Warna
          </h3>
          <p className="text-[11px] text-zinc-500 mt-0.5">
            Pilih bagian lalu terapkan warna
          </p>
        </div>
        <button
          type="button"
          onClick={handleResetAllTemplateColors}
          title="Kembalikan semua warna template ke default"
          className="flex items-center gap-1 px-2 py-1 rounded-md bg-[#18181b] hover:bg-[#222226] text-zinc-300 border border-white/[0.08] text-[11px] font-medium transition-colors shrink-0"
        >
          <RotateCcw className="w-3 h-3 text-zinc-400" />
          <span>Reset</span>
        </button>
      </div>

      {/* Target Color Selector */}
      <div className="grid grid-cols-2 gap-1.5">
        {targets.map((target) => {
          const isSelected = target.key === activeTargetKey;
          const targetRgb = currentColors[target.key] || currentDefaults[target.key] || { r: 223, g: 189, b: 112 };
          const targetHex = rgbToHex(targetRgb.r, targetRgb.g, targetRgb.b);

          return (
            <button
              key={target.key}
              type="button"
              onClick={() => setSelectedTargetKey(target.key)}
              className={`flex items-center gap-2 p-2 rounded-lg text-left border transition-colors ${
                isSelected
                  ? 'bg-[#e5b85b]/10 border-[#e5b85b]/45 text-zinc-100'
                  : 'bg-[#161619] border-white/[0.07] text-zinc-300 hover:bg-[#1c1c20]'
              }`}
            >
              <span
                className="w-3.5 h-3.5 rounded-full border border-white/25 shrink-0"
                style={{ backgroundColor: targetHex }}
              />
              <div className="min-w-0 flex-1">
                <div className="font-medium text-[11px] truncate leading-tight">
                  {target.label}
                </div>
                <div className="text-[10px] text-zinc-500 font-mono truncate mt-0.5">
                  {targetHex.toUpperCase()}
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Active Color Picker Row */}
      <div className="bg-[#161619] border border-white/[0.08] rounded-xl p-3 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="relative group cursor-pointer shrink-0">
            <input
              type="color"
              value={currentHex}
              onChange={(e) => handleHexChange(e.target.value)}
              className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
              title="Pilih warna kustom"
            />
            <div
              className="w-9 h-9 rounded-lg border border-white/20 flex items-center justify-center transition-transform group-hover:scale-105"
              style={{ backgroundColor: currentHex }}
            >
              <Pipette className="w-3.5 h-3.5 text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.9)] opacity-85" />
            </div>
          </div>

          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="font-mono font-semibold text-xs text-zinc-100 uppercase">
                {currentHex}
              </span>
              <span className="text-[10px] text-zinc-500 font-mono truncate">
                {activeColorRgb.r}, {activeColorRgb.g}, {activeColorRgb.b}
              </span>
            </div>
            <div className="text-[11px] text-zinc-400 truncate mt-0.5">
              {targets.find((t) => t.key === activeTargetKey)?.desc}
            </div>
          </div>
        </div>

        {!isColorDefault ? (
          <button
            type="button"
            onClick={handleResetCurrentTarget}
            className="text-[11px] font-medium text-zinc-400 hover:text-zinc-100 shrink-0 transition-colors"
            title={`Kembalikan ke ${defaultHex}`}
          >
            Reset
          </button>
        ) : (
          <span className="text-[11px] text-zinc-500 flex items-center gap-1 shrink-0">
            <Check className="w-3 h-3" /> Bawaan
          </span>
        )}
      </div>

      {/* Quick Presets */}
      <div className="space-y-2">
        <span className="text-[11px] font-medium text-zinc-400 block">
          Preset Cepat
        </span>

        {activeTargetKey === 'background' ? (
          <div className="grid grid-cols-5 gap-1.5">
            {QUICK_BG_PRESETS.map((preset) => {
              const isMatch =
                activeColorRgb.r === preset.rgb.r &&
                activeColorRgb.g === preset.rgb.g &&
                activeColorRgb.b === preset.rgb.b;
              return (
                <button
                  key={preset.name}
                  type="button"
                  onClick={() => {
                    onChangeColors({ ...currentColors, background: { ...preset.rgb } });
                    if (showToast) showToast(`Latar diubah ke ${preset.name}`);
                  }}
                  title={`${preset.name} (${preset.hex})`}
                  className={`p-1.5 rounded-lg border text-center transition-colors flex flex-col items-center gap-1 ${
                    isMatch
                      ? 'border-[#e5b85b]/60 bg-[#e5b85b]/10'
                      : 'border-white/[0.07] bg-[#161619] hover:border-white/[0.15]'
                  }`}
                >
                  <span
                    className="w-5 h-5 rounded-md border border-white/20 block"
                    style={{ backgroundColor: preset.hex }}
                  />
                  <span className="text-[10px] text-zinc-400 truncate w-full">
                    {preset.name.split(' ')[0]}
                  </span>
                </button>
              );
            })}
          </div>
        ) : (
          <div className="grid grid-cols-7 gap-1">
            {QUICK_COLOR_PRESETS.map((preset) => {
              const isMatch =
                activeColorRgb.r === preset.rgb.r &&
                activeColorRgb.g === preset.rgb.g &&
                activeColorRgb.b === preset.rgb.b;
              return (
                <button
                  key={preset.name}
                  type="button"
                  onClick={() => {
                    onChangeColors({ ...currentColors, [activeTargetKey]: { ...preset.rgb } });
                    if (showToast) showToast(`Warna ${preset.name} diterapkan`);
                  }}
                  title={`${preset.name} (${preset.hex})`}
                  className={`p-1.5 rounded-lg border text-center transition-colors flex flex-col items-center gap-1 ${
                    isMatch
                      ? 'border-[#e5b85b]/60 bg-[#e5b85b]/10'
                      : 'border-white/[0.07] bg-[#161619] hover:border-white/[0.15]'
                  }`}
                >
                  <span
                    className="w-5 h-5 rounded-full border border-white/20 block"
                    style={{ backgroundColor: preset.hex }}
                  />
                  <span className="text-[10px] text-zinc-400 truncate w-full">
                    {preset.label}
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Collapsible Manual RGB */}
      <div>
        <button
          type="button"
          onClick={() => setShowManualRgb((prev) => !prev)}
          className="w-full flex items-center justify-between py-2 px-3 rounded-lg bg-[#161619] hover:bg-[#1c1c20] border border-white/[0.07] text-[11px] font-medium text-zinc-300 transition-colors"
        >
          <span>Slider RGB Manual</span>
          {showManualRgb ? (
            <ChevronUp className="w-3.5 h-3.5 text-zinc-400" />
          ) : (
            <ChevronDown className="w-3.5 h-3.5 text-zinc-500" />
          )}
        </button>

        {showManualRgb && (
          <div className="space-y-3 pt-3 px-1 animate-fade-in">
            {[
              {
                key: 'r',
                label: 'Red (R)',
                dot: 'bg-red-500',
                grad: `linear-gradient(to right, rgb(0, ${activeColorRgb.g}, ${activeColorRgb.b}), rgb(255, ${activeColorRgb.g}, ${activeColorRgb.b}))`
              },
              {
                key: 'g',
                label: 'Green (G)',
                dot: 'bg-emerald-500',
                grad: `linear-gradient(to right, rgb(${activeColorRgb.r}, 0, ${activeColorRgb.b}), rgb(${activeColorRgb.r}, 255, ${activeColorRgb.b}))`
              },
              {
                key: 'b',
                label: 'Blue (B)',
                dot: 'bg-sky-500',
                grad: `linear-gradient(to right, rgb(${activeColorRgb.r}, ${activeColorRgb.g}, 0), rgb(${activeColorRgb.r}, ${activeColorRgb.g}, 255))`
              }
            ].map((ch) => (
              <div key={ch.key} className="space-y-1">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="font-medium text-zinc-300 flex items-center gap-1.5">
                    <span className={`w-2 h-2 rounded-full ${ch.dot}`} />
                    {ch.label}
                  </span>
                  <input
                    type="number"
                    min="0"
                    max="255"
                    value={activeColorRgb[ch.key]}
                    onChange={(e) => handleRgbChange(ch.key, e.target.value)}
                    className="w-14 bg-[#0b0b0d] border border-white/[0.1] rounded-md px-2 py-0.5 text-center text-xs font-mono text-zinc-100 focus:outline-none focus:border-[#e5b85b]/60"
                  />
                </div>
                <input
                  type="range"
                  min="0"
                  max="255"
                  value={activeColorRgb[ch.key]}
                  onChange={(e) => handleRgbChange(ch.key, e.target.value)}
                  style={{ background: ch.grad }}
                  className="w-full h-2 rounded-full appearance-none cursor-pointer outline-none border border-white/[0.08]"
                />
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
