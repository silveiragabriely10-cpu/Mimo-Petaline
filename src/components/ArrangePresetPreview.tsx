import React from 'react';
import { ArrangePresetId } from '../types/sticker';

interface ArrangePresetPreviewProps {
  presetId: ArrangePresetId;
  active?: boolean;
}

export const ArrangePresetPreview: React.FC<ArrangePresetPreviewProps> = ({
  presetId,
  active,
}) => {
  const fillPrimary = active ? '#A985DF' : '#CBB5ED';
  const fillAccent = active ? '#C9A6EA' : '#E0D1F6';
  const stroke = active ? '#6D4C96' : '#C9BCE0';

  return (
    <svg
      width="36"
      height="44"
      viewBox="0 0 36 44"
      fill="none"
      className="shrink-0"
      aria-hidden="true"
    >
      <rect
        x="1"
        y="1"
        width="34"
        height="42"
        rx="6"
        fill="#FBF9FD"
        stroke={stroke}
        strokeWidth="1.25"
      />

      {presetId === 'grid-uniform' && (
        <>
          <rect x="6" y="6" width="10" height="9" rx="2.5" fill={fillPrimary} />
          <rect x="20" y="6" width="10" height="9" rx="2.5" fill={fillAccent} />
          <rect x="6" y="18" width="10" height="9" rx="2.5" fill={fillAccent} />
          <rect x="20" y="18" width="10" height="9" rx="2.5" fill={fillPrimary} />
          <rect x="6" y="30" width="10" height="8" rx="2.5" fill={fillPrimary} />
          <rect x="20" y="30" width="10" height="8" rx="2.5" fill={fillAccent} />
        </>
      )}

      {presetId === 'title-grid' && (
        <>
          <rect x="6" y="5.5" width="24" height="5" rx="2.5" fill="#6D4C96" opacity="0.72" />
          <rect x="6" y="14" width="10" height="10" rx="3" fill={fillPrimary} />
          <rect x="20" y="14" width="10" height="10" rx="3" fill={fillAccent} />
          <rect x="6" y="27.5" width="10" height="10" rx="3" fill={fillAccent} />
          <rect x="20" y="27.5" width="10" height="10" rx="3" fill={fillPrimary} />
        </>
      )}

      {presetId === 'compact-pack' && (
        <>
          <rect x="4.5" y="5" width="8" height="8" rx="2" fill={fillPrimary} />
          <rect x="14" y="5" width="8" height="8" rx="2" fill={fillAccent} />
          <rect x="23.5" y="5" width="8" height="8" rx="2" fill={fillPrimary} />
          <rect x="4.5" y="14.5" width="12.5" height="9" rx="2" fill={fillAccent} />
          <rect x="18.5" y="14.5" width="13" height="9" rx="2" fill={fillPrimary} />
          <rect x="4.5" y="25" width="8" height="8" rx="2" fill={fillPrimary} />
          <rect x="14" y="25" width="8" height="8" rx="2" fill={fillAccent} />
          <rect x="23.5" y="25" width="8" height="8" rx="2" fill={fillPrimary} />
        </>
      )}

      {presetId === 'scrapbook-playful' && (
        <>
          <rect
            x="6"
            y="7"
            width="10"
            height="9"
            rx="3"
            fill={fillPrimary}
            transform="rotate(-7 11 11.5)"
          />
          <rect
            x="20"
            y="8"
            width="10"
            height="9"
            rx="3"
            fill={fillAccent}
            transform="rotate(6 25 12.5)"
          />
          <rect
            x="13"
            y="18"
            width="10"
            height="9"
            rx="3"
            fill={fillAccent}
            transform="rotate(-4 18 22.5)"
          />
          <rect
            x="5.5"
            y="29"
            width="10"
            height="9"
            rx="3"
            fill={fillPrimary}
            transform="rotate(5 10.5 33.5)"
          />
          <rect
            x="20.5"
            y="28.5"
            width="10"
            height="9"
            rx="3"
            fill={fillPrimary}
            transform="rotate(-6 25.5 33)"
          />
        </>
      )}

      {presetId === 'showcase-hero' && (
        <>
          <circle cx="18" cy="21" r="7" fill="#6D4C96" opacity="0.68" />
          <circle cx="8" cy="9" r="3.2" fill={fillAccent} />
          <circle cx="28" cy="9" r="3.2" fill={fillPrimary} />
          <circle cx="8" cy="34" r="3.2" fill={fillPrimary} />
          <circle cx="28" cy="34" r="3.2" fill={fillAccent} />
          <circle cx="18" cy="8" r="2.6" fill={fillPrimary} />
          <circle cx="18" cy="35" r="2.6" fill={fillAccent} />
        </>
      )}

      {presetId === 'columns-planner' && (
        <>
          <rect x="5.5" y="6" width="11" height="6" rx="2" fill={fillPrimary} />
          <rect x="5.5" y="14" width="11" height="6" rx="2" fill={fillPrimary} />
          <rect x="5.5" y="22" width="11" height="6" rx="2" fill={fillPrimary} />
          <rect x="5.5" y="30" width="11" height="6" rx="2" fill={fillPrimary} />
          <rect x="19.5" y="6" width="11" height="6" rx="2" fill={fillAccent} />
          <rect x="19.5" y="14" width="11" height="6" rx="2" fill={fillAccent} />
          <rect x="19.5" y="22" width="11" height="6" rx="2" fill={fillAccent} />
          <rect x="19.5" y="30" width="11" height="6" rx="2" fill={fillAccent} />
        </>
      )}
    </svg>
  );
};
