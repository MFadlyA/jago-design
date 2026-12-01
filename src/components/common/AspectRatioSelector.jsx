import React from 'react';
import { POSTER_ASPECT_RATIOS } from '../../constants/aspectRatios';

const RATIO_ICON_CLASSES = {
  '3:4': 'w-2.5 h-3.5',
  '16:9': 'w-4 h-2.5',
  '1:1': 'w-3 h-3',
  '2:1': 'w-4.5 h-2'
};

/**
 * Shared Inspector Aspect Ratio Selector for all templates (3:4, 16:9, 1:1, 2:1)
 */
export default function AspectRatioSelector({ currentRatio = '1:1', onSelectRatio }) {
  return (
    <section className="space-y-2.5">
      <div className="flex items-center justify-between">
        <h3 className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
          Ukuran Kanvas
        </h3>
        <span className="text-[11px] font-mono text-zinc-500">
          {currentRatio}
        </span>
      </div>
      <div className="grid grid-cols-4 gap-1.5">
        {POSTER_ASPECT_RATIOS.map((item) => {
          const active = currentRatio === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectRatio(item.id)}
              title={`${item.name} — ${item.sub} (${item.width}×${item.height}px)`}
              className={`flex flex-col items-center justify-center py-2 px-1 rounded-lg text-center transition-colors border ${
                active
                  ? 'bg-[#e5b85b]/12 text-[#f2d089] border-[#e5b85b]/50'
                  : 'bg-[#161619] hover:bg-[#1c1c20] border-white/[0.07] text-zinc-300'
              }`}
            >
              <div className="h-4 flex items-center justify-center mb-1">
                <span
                  className={`block rounded-[2px] border ${
                    RATIO_ICON_CLASSES[item.id] || 'w-3 h-3'
                  } ${
                    active
                      ? 'border-[#e5b85b] bg-[#e5b85b]/20'
                      : 'border-zinc-500 bg-transparent'
                  }`}
                />
              </div>
              <span className="text-xs font-medium leading-none">{item.name}</span>
              <span
                className={`text-[10px] mt-1 leading-none ${
                  active ? 'text-[#e5b85b]/80' : 'text-zinc-500'
                }`}
              >
                {item.sub}
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
