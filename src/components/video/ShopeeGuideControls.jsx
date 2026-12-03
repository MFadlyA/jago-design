import React from 'react';

const INPUT_CLASS = 'w-full rounded-lg border border-white/[0.09] bg-[#0b0b0d] px-2.5 py-2 text-xs text-zinc-100 focus:outline-none focus:border-[#e5b85b]/60';

export default function ShopeeGuideControls({ videoProps, updateProp, updateStep }) {
  return (
    <div className="space-y-3">
      {[
        { label: 'Nama Toko', field: 'shopName', limit: 48 },
        { label: 'Judul Panduan', field: 'purchaseHeadline', limit: 60 },
        { label: 'Ajakan Beli', field: 'purchaseCta', limit: 64 },
      ].map(({ label, field, limit }) => (
        <label key={field} className="block text-[11px] text-zinc-400">
          <span className="mb-1 block">{label}</span>
          <input
            type="text"
            maxLength={limit}
            value={videoProps[field]}
            onChange={(event) => updateProp(field, event.target.value)}
            className={INPUT_CLASS}
          />
        </label>
      ))}
      {videoProps.purchaseSteps.map(({ title, detail }, index) => (
        <fieldset key={index} className="space-y-1.5 rounded-lg border border-white/[0.08] px-2.5 pb-2.5">
          <legend className="px-1 text-[11px] font-semibold text-zinc-400">Langkah {index + 1}</legend>
          <input
            aria-label={`Judul langkah ${index + 1}`}
            type="text"
            maxLength={50}
            value={title}
            onChange={(event) => updateStep(index, 'title', event.target.value)}
            className={INPUT_CLASS}
          />
          <textarea
            aria-label={`Rincian langkah ${index + 1}`}
            rows={2}
            maxLength={180}
            value={detail}
            onChange={(event) => updateStep(index, 'detail', event.target.value)}
            className={INPUT_CLASS}
          />
        </fieldset>
      ))}
    </div>
  );
}
