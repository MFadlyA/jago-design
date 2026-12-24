import React from 'react';
import { Upload } from 'lucide-react';
import { INITIAL_PS_INFO, PS_INFO_TEXT_FIELDS } from '../../constants/psInfo';
import { PLAYSTATION_LABELS } from '../../constants/showcasePlatforms';
import AspectRatioSelector from '../common/AspectRatioSelector';

const INPUT_CLASS = 'w-full rounded-lg border border-white/[0.09] bg-[#0b0b0d] px-2.5 py-2 text-xs text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:border-[#e5b85b]/60';

export function PsInfoImagesControls({ data, setData, triggerSlotUpload }) {
  return (
    <div className="space-y-5">
      <AspectRatioSelector
        currentRatio={data.aspectRatio}
        onSelectRatio={(aspectRatio) => setData((current) => ({ ...current, aspectRatio }))}
      />
      <section className="space-y-2.5 border-t border-white/[0.07] pt-4">
        <h3 className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">Cover Game</h3>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => triggerSlotUpload({ template: 'psInfo', type: 'cover' })}
            className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-zinc-100 px-3 py-2 text-xs font-semibold text-zinc-950 hover:bg-white"
          >
            <Upload size={14} /> Upload Cover
          </button>
          {data.cover.image && (
            <button
              type="button"
              onClick={() => setData((current) => ({ ...current, cover: INITIAL_PS_INFO.cover }))}
              className="rounded-lg border border-white/[0.08] bg-[#18181b] px-3 text-xs hover:bg-[#222226]"
            >
              Hapus
            </button>
          )}
        </div>
      </section>
    </div>
  );
}

export function PsInfoTextsControls({ data, setData }) {
  return (
    <div className="space-y-4">
      <fieldset className="space-y-2">
        <legend className="text-xs font-medium text-zinc-300">Konsol yang Didukung</legend>
        <div className="grid grid-cols-3 gap-1.5">
          {Object.entries(PLAYSTATION_LABELS).map(([key, label]) => (
            <label key={key} className="flex cursor-pointer items-center gap-2 rounded-lg border border-white/[0.08] bg-[#18181b] px-2.5 py-2 text-xs">
              <input
                type="checkbox"
                checked={data.platforms[key]}
                className="accent-[#e5b85b]"
                onChange={(event) => {
                  const checked = event.target.checked;
                  setData((current) => ({ ...current, platforms: { ...current.platforms, [key]: checked } }));
                }}
              />
              {label}
            </label>
          ))}
        </div>
      </fieldset>
      {PS_INFO_TEXT_FIELDS.map(({ key, label, placeholder, maxLength = 46 }) => {
        const Input = key === 'footerNote' ? 'textarea' : 'input';
        return (
          <label key={key} className="block space-y-1.5">
            <span className="block text-xs font-medium text-zinc-300">{label}</span>
            <Input
              className={INPUT_CLASS}
              value={data[key]}
              placeholder={placeholder}
              maxLength={maxLength}
              onChange={(event) => {
                const value = event.target.value;
                setData((current) => ({ ...current, [key]: value }));
              }}
            />
          </label>
        );
      })}
    </div>
  );
}
