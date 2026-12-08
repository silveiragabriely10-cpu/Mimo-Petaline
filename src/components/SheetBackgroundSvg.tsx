import React, { useId } from 'react';
import { SheetBackground } from '../types/sticker';

interface SheetBackgroundSvgProps {
  background: SheetBackground;
  width: number;
  height: number;
}

export const SheetBackgroundSvg: React.FC<SheetBackgroundSvgProps> = ({
  background,
  width,
  height,
}) => {
  const uid = useId().replace(/:/g, '');
  const patternId = `sheet-pat-${uid}`;
  const size = Math.max(14, Math.round(34 * background.patternScale));

  if (background.pattern === 'transparent') {
    return null;
  }

  return (
    <svg
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      className="absolute inset-0 w-full h-full pointer-events-none"
      aria-hidden="true"
    >
      <rect x="0" y="0" width={width} height={height} fill={background.baseColor} />

      {background.pattern !== 'solid' && (
        <>
          <defs>
            <pattern
              id={patternId}
              width={size}
              height={size}
              patternUnits="userSpaceOnUse"
            >
              {background.pattern === 'dots' && (
                <g fill={background.patternColor} opacity={background.patternOpacity}>
                  <circle cx={size * 0.25} cy={size * 0.25} r={Math.max(2, size * 0.14)} />
                  <circle cx={size * 0.75} cy={size * 0.75} r={Math.max(2, size * 0.14)} />
                </g>
              )}

              {background.pattern === 'stripes-v' && (
                <rect
                  x="0"
                  y="0"
                  width={size * 0.44}
                  height={size}
                  fill={background.patternColor}
                  opacity={background.patternOpacity}
                />
              )}

              {background.pattern === 'stripes-h' && (
                <rect
                  x="0"
                  y="0"
                  width={size}
                  height={size * 0.44}
                  fill={background.patternColor}
                  opacity={background.patternOpacity}
                />
              )}

              {background.pattern === 'stripes-d' && (
                <g
                  stroke={background.patternColor}
                  strokeWidth={size * 0.26}
                  opacity={background.patternOpacity}
                >
                  <line x1={-size * 0.5} y1={size * 0.5} x2={size * 0.5} y2={-size * 0.5} />
                  <line x1={0} y1={size} x2={size} y2={0} />
                  <line x1={size * 0.5} y1={size * 1.5} x2={size * 1.5} y2={size * 0.5} />
                </g>
              )}

              {background.pattern === 'gingham' && (
                <g fill={background.patternColor} opacity={background.patternOpacity * 0.55}>
                  <rect x="0" y="0" width={size * 0.5} height={size} />
                  <rect x="0" y="0" width={size} height={size * 0.5} />
                </g>
              )}

              {background.pattern === 'grid' && (
                <path
                  d={`M ${size} 0 L 0 0 0 ${size}`}
                  fill="none"
                  stroke={background.patternColor}
                  strokeWidth="1.2"
                  opacity={background.patternOpacity}
                />
              )}

              {background.pattern === 'hearts' && (
                <g fill={background.patternColor} opacity={background.patternOpacity}>
                  <path
                    d={`M ${size * 0.28} ${size * 0.42} C ${size * 0.1} ${size * 0.31}, ${size * 0.12} ${size * 0.17}, ${size * 0.28} ${size * 0.26} C ${size * 0.44} ${size * 0.17}, ${size * 0.46} ${size * 0.31}, ${size * 0.28} ${size * 0.42} Z`}
                  />
                  <path
                    d={`M ${size * 0.78} ${size * 0.88} C ${size * 0.63} ${size * 0.79}, ${size * 0.65} ${size * 0.67}, ${size * 0.78} ${size * 0.75} C ${size * 0.91} ${size * 0.67}, ${size * 0.93} ${size * 0.79}, ${size * 0.78} ${size * 0.88} Z`}
                  />
                </g>
              )}

              {background.pattern === 'stars' && (
                <g fill={background.patternColor} opacity={background.patternOpacity}>
                  <polygon
                    points={buildStarPoints(size * 0.28, size * 0.28, size * 0.16)}
                  />
                  <polygon
                    points={buildStarPoints(size * 0.78, size * 0.76, size * 0.12)}
                  />
                </g>
              )}

              {background.pattern === 'waves' && (
                <path
                  d={`M 0 ${size * 0.5} Q ${size * 0.25} ${size * 0.2}, ${size * 0.5} ${size * 0.5} T ${size} ${size * 0.5}`}
                  fill="none"
                  stroke={background.patternColor}
                  strokeWidth={Math.max(1.4, size * 0.08)}
                  opacity={background.patternOpacity}
                />
              )}
            </pattern>
          </defs>
          <rect x="0" y="0" width={width} height={height} fill={`url(#${patternId})`} />
        </>
      )}
    </svg>
  );
};

function buildStarPoints(cx: number, cy: number, r: number): string {
  const pts: string[] = [];
  for (let i = 0; i < 10; i++) {
    const rad = i % 2 === 0 ? r : r * 0.45;
    const angle = (i * Math.PI) / 5 - Math.PI / 2;
    pts.push(`${(cx + Math.cos(angle) * rad).toFixed(1)},${(cy + Math.sin(angle) * rad).toFixed(1)}`);
  }
  return pts.join(' ');
}
