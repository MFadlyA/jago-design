import React, { useState, useEffect, useRef } from 'react';
import {
  Move,
  ArrowLeft,
  ArrowUp,
  ArrowDown,
  ArrowRight,
  Upload,
  ChevronDown,
  ChevronUp,
  RotateCcw
} from 'lucide-react';
import { getTemplateSlotOptions } from '../../utils/slotAdjustments';

export default function PhotoAdjustmentBox({
  activeTemplate,
  selectedSlot,
  setSelectedSlot,
  activeAdjustments,
  triggerSlotUpload,
  bundleCount
}) {
  const [isOpen, setIsOpen] = useState(false);
  const lastSlotKeyRef = useRef(null);

  // Auto-open whenever the user explicitly selects a different slot
  useEffect(() => {
    const slotKey = selectedSlot
      ? `${selectedSlot.template}-${selectedSlot.type}-${selectedSlot.index ?? ''}`
      : null;

    if (lastSlotKeyRef.current !== null && slotKey && slotKey !== lastSlotKeyRef.current) {
      setIsOpen(true);
    }
    lastSlotKeyRef.current = slotKey;
  }, [selectedSlot]);

  return (
    <section className="pt-4 border-t border-white/[0.07]">
      <div className="bg-[#161619] border border-white/[0.08] rounded-xl overflow-hidden">
        {/* Collapsible Header */}
        <button
          type="button"
          onClick={() => setIsOpen((prev) => !prev)}
          className="w-full px-3 py-2.5 flex items-center justify-between gap-2 hover:bg-white/[0.03] transition-colors text-left"
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <Move className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
            <div className="min-w-0">
              <span className="text-xs font-medium text-zinc-100 block leading-tight">
                Posisi &amp; Zoom Foto
              </span>
              <span className="text-[11px] text-zinc-500 block truncate mt-0.5">
                {activeAdjustments
                  ? `${activeAdjustments.label} • ${Math.round(activeAdjustments.zoom * 100)}%`
                  : 'Geser dan atur skala foto'}
              </span>
            </div>
          </div>

          {isOpen ? (
            <ChevronUp className="w-4 h-4 text-zinc-400 shrink-0" />
          ) : (
            <ChevronDown className="w-4 h-4 text-zinc-500 shrink-0" />
          )}
        </button>

        {/* Expandable Body */}
        {isOpen && (
          <div className="px-3 pb-3 pt-2.5 space-y-3 border-t border-white/[0.07] animate-fade-in">
            {/* Slot Selector */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="text-[11px] text-zinc-400 font-medium">
                  Slot Aktif
                </span>
                {activeAdjustments && (
                  <button
                    type="button"
                    onClick={() =>
                      activeAdjustments.onChange({ zoom: 1, x: 0, y: 0, fit: 'contain' })
                    }
                    className="text-[11px] text-zinc-400 hover:text-zinc-100 flex items-center gap-1 transition-colors"
                  >
                    <RotateCcw className="w-3 h-3" />
                    Reset
                  </button>
                )}
              </div>
              <div className="flex items-center gap-1 overflow-x-auto pb-1 max-w-full">
                {getTemplateSlotOptions(activeTemplate, bundleCount).map((opt) => {
                  const isSelected =
                    selectedSlot?.type === opt.type &&
                    (opt.index === undefined || selectedSlot?.index === opt.index);
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => {
                        const newSlot = { template: opt.template, type: opt.type };
                        if (opt.index !== undefined) newSlot.index = opt.index;
                        setSelectedSlot(newSlot);
                      }}
                      className={`px-2 py-1 rounded-md text-[11px] font-medium whitespace-nowrap transition-colors shrink-0 border ${
                        isSelected
                          ? 'bg-[#e5b85b]/12 text-[#f2d089] border-[#e5b85b]/45'
                          : 'bg-[#0c0c0e] hover:bg-[#1e1e22] text-zinc-400 hover:text-zinc-200 border-white/[0.07]'
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {activeAdjustments ? (
              <div className="space-y-3 pt-2 border-t border-white/[0.07]">
                {/* Mode Fit */}
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <span className="text-[11px] text-zinc-300 font-medium block">Mode Bingkai</span>
                    <span className="text-[10px] text-zinc-500">
                      {(activeAdjustments.fit ?? 'contain') === 'cover'
                        ? 'Isi penuh (terpotong)'
                        : 'Utuh tanpa potong'}
                    </span>
                  </div>
                  <div className="flex items-center bg-[#0b0b0d] p-0.5 rounded-lg border border-white/[0.08] shrink-0">
                    <button
                      type="button"
                      onClick={() => activeAdjustments.onChange({ fit: 'contain' })}
                      className={`px-2.5 py-1 rounded-md text-[11px] font-medium transition-colors ${
                        (activeAdjustments.fit ?? 'contain') === 'contain'
                          ? 'bg-[#222226] text-zinc-100'
                          : 'text-zinc-500 hover:text-zinc-300'
                      }`}
                    >
                      Utuh
                    </button>
                    <button
                      type="button"
                      onClick={() => activeAdjustments.onChange({ fit: 'cover' })}
                      className={`px-2.5 py-1 rounded-md text-[11px] font-medium transition-colors ${
                        activeAdjustments.fit === 'cover'
                          ? 'bg-[#222226] text-zinc-100'
                          : 'text-zinc-500 hover:text-zinc-300'
                      }`}
                    >
                      Penuh
                    </button>
                  </div>
                </div>

                {/* Zoom Control */}
                <div className="space-y-1.5">
                  <div className="flex justify-between items-center">
                    <span className="text-[11px] text-zinc-300 font-medium">Zoom</span>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() =>
                          activeAdjustments.onChange({
                            zoom: Math.max(0.3, parseFloat((activeAdjustments.zoom - 0.1).toFixed(2)))
                          })
                        }
                        className="w-6 h-6 rounded-md bg-[#202024] hover:bg-[#2a2a30] text-zinc-200 flex items-center justify-center font-medium text-xs transition-colors"
                        title="Perkecil (-10%)"
                      >
                        -
                      </button>
                      <span className="font-mono text-zinc-200 px-1.5 text-[11px] min-w-[42px] text-center">
                        {Math.round(activeAdjustments.zoom * 100)}%
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          activeAdjustments.onChange({
                            zoom: Math.min(3.5, parseFloat((activeAdjustments.zoom + 0.1).toFixed(2)))
                          })
                        }
                        className="w-6 h-6 rounded-md bg-[#202024] hover:bg-[#2a2a30] text-zinc-200 flex items-center justify-center font-medium text-xs transition-colors"
                        title="Perbesar (+10%)"
                      >
                        +
                      </button>
                    </div>
                  </div>
                  <input
                    type="range"
                    min="0.3"
                    max="3.5"
                    step="0.02"
                    value={activeAdjustments.zoom}
                    onChange={(e) =>
                      activeAdjustments.onChange({ zoom: parseFloat(e.target.value) })
                    }
                    className="w-full cursor-pointer"
                  />
                </div>

                {/* X & Y Sliders */}
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <div className="flex justify-between text-[11px] mb-1">
                      <span className="text-zinc-400">Posisi X</span>
                      <span className="font-mono text-zinc-300">{activeAdjustments.x}px</span>
                    </div>
                    <input
                      type="range"
                      min="-250"
                      max="250"
                      step="1"
                      value={activeAdjustments.x}
                      onChange={(e) =>
                        activeAdjustments.onChange({ x: parseInt(e.target.value, 10) })
                      }
                      className="w-full cursor-pointer"
                    />
                  </div>
                  <div>
                    <div className="flex justify-between text-[11px] mb-1">
                      <span className="text-zinc-400">Posisi Y</span>
                      <span className="font-mono text-zinc-300">{activeAdjustments.y}px</span>
                    </div>
                    <input
                      type="range"
                      min="-250"
                      max="250"
                      step="1"
                      value={activeAdjustments.y}
                      onChange={(e) =>
                        activeAdjustments.onChange({ y: parseInt(e.target.value, 10) })
                      }
                      className="w-full cursor-pointer"
                    />
                  </div>
                </div>

                {/* Precision Nudge Controls */}
                <div className="flex items-center justify-between pt-1">
                  <span className="text-[11px] text-zinc-400">Geser 10px</span>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() =>
                        activeAdjustments.onChange({ x: (activeAdjustments.x || 0) - 10 })
                      }
                      className="p-1.5 rounded-md bg-[#202024] hover:bg-[#2a2a30] text-zinc-200 transition-colors"
                      title="Geser kiri"
                    >
                      <ArrowLeft className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        activeAdjustments.onChange({ y: (activeAdjustments.y || 0) - 10 })
                      }
                      className="p-1.5 rounded-md bg-[#202024] hover:bg-[#2a2a30] text-zinc-200 transition-colors"
                      title="Geser atas"
                    >
                      <ArrowUp className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        activeAdjustments.onChange({ y: (activeAdjustments.y || 0) + 10 })
                      }
                      className="p-1.5 rounded-md bg-[#202024] hover:bg-[#2a2a30] text-zinc-200 transition-colors"
                      title="Geser bawah"
                    >
                      <ArrowDown className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        activeAdjustments.onChange({ x: (activeAdjustments.x || 0) + 10 })
                      }
                      className="p-1.5 rounded-md bg-[#202024] hover:bg-[#2a2a30] text-zinc-200 transition-colors"
                      title="Geser kanan"
                    >
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => activeAdjustments.onChange({ x: 0, y: 0 })}
                      className="px-2 py-1 rounded-md bg-[#202024] hover:bg-[#2a2a30] text-[11px] text-zinc-200 font-medium transition-colors"
                      title="Pusatkan foto"
                    >
                      Tengah
                    </button>
                  </div>
                </div>

                {/* Upload Button */}
                <button
                  type="button"
                  onClick={() => triggerSlotUpload(selectedSlot)}
                  className="w-full py-2 px-3 bg-zinc-100 hover:bg-white text-zinc-950 font-semibold text-xs rounded-lg flex items-center justify-center gap-1.5 transition-colors"
                >
                  <Upload className="w-3.5 h-3.5" />
                  <span>Ganti Foto Slot Ini</span>
                </button>
              </div>
            ) : (
              <p className="text-[11px] text-zinc-500">
                Pilih salah satu slot di atas untuk menyesuaikan posisi foto.
              </p>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
