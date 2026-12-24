import React from 'react';
import { Disc3, Gamepad2, Globe2, Languages, Layers, Users } from 'lucide-react';
import { POSTER_ASPECT_RATIOS } from '../../constants/aspectRatios';
import { PS_INFO_DETAILS } from '../../constants/psInfo';
import { PLAYSTATION_LABELS } from '../../constants/showcasePlatforms';
import { JagoGamesCrestArt } from '../badges/JagoGamesCrestLogo';
import './psInfo.css';

const DETAIL_ICONS = { edition: Layers, format: Disc3, playMode: Gamepad2, players: Users, language: Languages, region: Globe2 };
const SQUARE_RATIO = POSTER_ASPECT_RATIOS.find(({ id }) => id === '1:1');

function PosterImage({ slot, className, alt = '' }) {
  return (
    <img
      src={slot.image}
      alt={alt}
      className={className}
      style={{ objectFit: slot.fit, transform: `scale(${slot.zoom}) translate(${slot.x}px, ${slot.y}px)` }}
    />
  );
}

export default function TemplatePsInfo({ data, posterRef, primaryDerived, showParticles, triggerSlotUpload }) {
  const ratio = POSTER_ASPECT_RATIOS.find(({ id }) => id === data.aspectRatio) ?? SQUARE_RATIO;
  const platforms = Object.entries(PLAYSTATION_LABELS).filter(([key]) => data.platforms[key]);
  const title = data.gameTitle.trim() || 'Judul Game';

  return (
    <article ref={posterRef} className="ps-info" data-ratio={ratio.id} style={{ width: ratio.width, height: ratio.height }}>
      {data.backdrop.image && <PosterImage slot={data.backdrop} className="ps-info__backdrop" />}
      {showParticles && <div className="ps-info__atmosphere" aria-hidden="true" />}

      <header className="ps-info__header">
        <JagoGamesCrestArt brandName="JAGO GAMES" primaryDerived={primaryDerived} className="ps-info__crest" />
        <span>Info Game</span>
        <span className="ps-info__system">PlayStation</span>
      </header>

      <div className="ps-info__body">
        <button
          type="button"
          className="ps-info__cover"
          aria-label="Ganti Cover Game"
          onClick={() => triggerSlotUpload({ template: 'psInfo', type: 'cover' })}
        >
          {data.cover.image
            ? <PosterImage slot={data.cover} className="ps-info__cover-image" alt={data.gameTitle} />
            : <Gamepad2 className="ps-info__cover-icon" aria-hidden="true" strokeWidth={1.15} />}
        </button>

        <section className="ps-info__content" aria-label="Detail Game">
          <h1
            className="ps-info__title"
            data-long={title.length > 30}
            style={{ '--ps-info-title-length': title.length }}
          >
            {title}
          </h1>
          {platforms.length > 0 && (
            <ul className="ps-info__platforms" aria-label="Konsol yang Didukung">
              {platforms.map(([key, label]) => <li key={key}>{label}</li>)}
            </ul>
          )}
          <dl className="ps-info__details">
            {PS_INFO_DETAILS.map(({ key, label }) => {
              const Icon = DETAIL_ICONS[key];
              const value = data[key].trim() || '—';
              return (
                <div key={key} className="ps-info__detail">
                  <dt><Icon aria-hidden="true" /> {label}</dt>
                  <dd data-long={value.length > 26}>{value}</dd>
                </div>
              );
            })}
          </dl>
        </section>
      </div>

      {data.footerNote.trim() && <footer className="ps-info__footer">{data.footerNote}</footer>}
    </article>
  );
}
