import React from 'react';
import { Headphones, Shield, ShieldCheck, Upload, Users } from 'lucide-react';
import { POSTER_ASPECT_RATIOS } from '../../constants/aspectRatios';
import { JagoGamesCrestLogo, PlatformLogosStrip } from '../badges';
import './psShowcase.css';

const FEATURE_ICONS = [ShieldCheck, Users, Headphones, Shield];
const SQUARE_RATIO = POSTER_ASPECT_RATIOS.find(({ id }) => id === '1:1');

function EditableText({ as: Tag = 'span', className, value, onCommit }) {
  return (
    <Tag
      className={className}
      contentEditable="plaintext-only"
      suppressContentEditableWarning
      onBlur={(event) => onCommit(event.currentTarget.textContent)}
    >
      {value}
    </Tag>
  );
}

export default function TemplatePsShowcase({
  t2Data,
  setT2Data,
  posterRef,
  artboardCssVars,
  activePrimaryDerived,
  showParticles,
  triggerSlotUpload
}) {
  const ratio = POSTER_ASPECT_RATIOS.find(({ id }) => id === t2Data.aspectRatio) ?? SQUARE_RATIO;
  const coverFit = t2Data.coverFit ?? 'contain';
  const edit = (field) => (value) => setT2Data((current) => ({ ...current, [field]: value }));
  const editFeature = (id, field, value) => setT2Data((current) => ({
    ...current,
    features: current.features.map((feature) => feature.id === id ? { ...feature, [field]: value } : feature)
  }));

  return (
    <article
      ref={posterRef}
      className="ps-showcase"
      data-ratio={ratio.id}
      style={{ ...artboardCssVars, width: ratio.width, height: ratio.height, '--ps-accent': t2Data.cardGlowColor }}
    >
      {t2Data.customBgOverlay && (
        <img
          src={t2Data.customBgOverlay}
          alt=""
          className="ps-showcase__background"
          style={{
            objectFit: t2Data.bgFit ?? 'cover',
            transform: `scale(${t2Data.bgZoom ?? 1}) translate(${t2Data.bgX ?? 0}px, ${t2Data.bgY ?? 0}px)`
          }}
        />
      )}
      <div className="ps-showcase__lighting" aria-hidden="true" />
      {showParticles && <div className="ps-showcase__particles" aria-hidden="true" />}

      <header className="ps-showcase__header">
        <div className="ps-showcase__identity">
          <div className="ps-showcase__crest">
            <JagoGamesCrestLogo
              brandName={t2Data.brandName}
              customLogo={t2Data.logoCustom}
              logoZoom={t2Data.logoZoom}
              logoX={t2Data.logoX}
              logoY={t2Data.logoY}
              logoFit={t2Data.logoFit}
              primaryDerived={activePrimaryDerived}
              onClick={() => triggerSlotUpload({ template: 't2', type: 'logo' })}
            />
          </div>
          <EditableText className="ps-showcase__edition" value={t2Data.topPlaque} onCommit={edit('topPlaque')} />
        </div>
        <div className="ps-showcase__status">
          <span className="ps-showcase__status-dot" aria-hidden="true" />
          <EditableText value={t2Data.ribbonLine1} onCommit={edit('ribbonLine1')} />
          <EditableText value={t2Data.ribbonLine2} onCommit={edit('ribbonLine2')} />
        </div>
      </header>

      <div className="ps-showcase__hero">
        <div className="ps-showcase__copy">
          <EditableText as="p" className="ps-showcase__eyebrow" value={t2Data.mainTitle} onCommit={edit('mainTitle')} />
          <EditableText as="h1" className="ps-showcase__title" value={t2Data.gameTitle} onCommit={edit('gameTitle')} />
          <EditableText as="p" className="ps-showcase__genre" value={t2Data.gameSubtitle} onCommit={edit('gameSubtitle')} />
        </div>

        <button
          type="button"
          className="ps-showcase__cover"
          aria-label="Ganti Cover Game"
          onClick={() => triggerSlotUpload({ template: 't2', type: 'cover' })}
        >
          {coverFit === 'contain' && (
            <img src={t2Data.gameCover} alt="" className="ps-showcase__cover-blur" />
          )}
          <img
            src={t2Data.gameCover}
            alt={t2Data.gameTitle}
            className="ps-showcase__cover-image"
            style={{
              objectFit: coverFit,
              transform: `scale(${t2Data.coverZoom ?? 1}) translate(${t2Data.coverX ?? 0}px, ${t2Data.coverY ?? 0}px)`
            }}
          />
          <span className="ps-showcase__cover-action" aria-hidden="true">
            <Upload size={21} /> Ganti Cover Game
          </span>
        </button>
      </div>

      <ul className="ps-showcase__features">
        {t2Data.features.map((feature, index) => {
          const Icon = FEATURE_ICONS[index] ?? ShieldCheck;
          return (
            <li key={feature.id}>
              <Icon size={24} strokeWidth={1.65} aria-hidden="true" />
              <div>
                {index === 0 && (
                  <EditableText
                    className="ps-showcase__highlight"
                    value={feature.highlight}
                    onCommit={(value) => editFeature(feature.id, 'highlight', value)}
                  />
                )}
                <EditableText value={feature.text} onCommit={(value) => editFeature(feature.id, 'text', value)} />
              </div>
            </li>
          );
        })}
      </ul>

      <footer className="ps-showcase__footer">
        <EditableText as="p" className="ps-showcase__banner" value={t2Data.bannerText} onCommit={edit('bannerText')} />
        <div className="ps-showcase__platforms">
          <PlatformLogosStrip platforms={t2Data.platforms} />
        </div>
      </footer>
    </article>
  );
}
