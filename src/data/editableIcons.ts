export type IconCategory =
  | 'Fofuras'
  | 'Flores & Natureza'
  | 'Céu & Brilhos'
  | 'Doces & Café'
  | 'Planner & Etiquetas';

export interface EditableIconDef {
  id: string;
  name: string;
  category: IconCategory;
  defaultPrimary: string;
  defaultSecondary: string;
  defaultStroke: string;
  defaultStrokeWidth: number;
  renderInnerSvg: (colors: {
    primary: string;
    secondary: string;
    stroke: string;
    strokeWidth: number;
  }) => string;
}

export const EDITABLE_ICONS: EditableIconDef[] = [
  {
    id: 'kawaii-heart',
    name: 'Coração Fofo',
    category: 'Fofuras',
    defaultPrimary: '#F7A8C4',
    defaultSecondary: '#FFD6E5',
    defaultStroke: '#6B4954',
    defaultStrokeWidth: 2.8,
    renderInnerSvg: ({ primary, secondary, stroke, strokeWidth }) => `
      <path d="M50 84 C26 67 13 51 13 35 C13 21 24 12 36 12 C43 12 47 16 50 21 C53 16 57 12 64 12 C76 12 87 21 87 35 C87 51 74 67 50 84 Z" fill="${primary}" stroke="${stroke}" stroke-width="${strokeWidth}" stroke-linejoin="round"/>
      <ellipse cx="30" cy="28" rx="6" ry="3.5" transform="rotate(-25 30 28)" fill="${secondary}" opacity="0.9"/>
      <circle cx="38" cy="46" r="3" fill="${stroke}"/>
      <circle cx="62" cy="46" r="3" fill="${stroke}"/>
      <ellipse cx="32" cy="51" rx="4.5" ry="2.5" fill="${secondary}"/>
      <ellipse cx="68" cy="51" rx="4.5" ry="2.5" fill="${secondary}"/>
      <path d="M46 50 Q50 55 54 50" fill="none" stroke="${stroke}" stroke-width="2.4" stroke-linecap="round"/>
    `,
  },
  {
    id: 'ribbon-bow',
    name: 'Laço de Fita',
    category: 'Fofuras',
    defaultPrimary: '#F4B6C2',
    defaultSecondary: '#FCE1E7',
    defaultStroke: '#6B4954',
    defaultStrokeWidth: 2.8,
    renderInnerSvg: ({ primary, secondary, stroke, strokeWidth }) => `
      <path d="M44 52 L28 84 L39 78 L46 86 L50 55 Z" fill="${primary}" stroke="${stroke}" stroke-width="${strokeWidth}" stroke-linejoin="round"/>
      <path d="M56 52 L72 84 L61 78 L54 86 L50 55 Z" fill="${primary}" stroke="${stroke}" stroke-width="${strokeWidth}" stroke-linejoin="round"/>
      <path d="M48 47 C32 23 11 26 12 45 C13 62 32 63 48 51 Z" fill="${primary}" stroke="${stroke}" stroke-width="${strokeWidth}" stroke-linejoin="round"/>
      <path d="M52 47 C68 23 89 26 88 45 C87 62 68 63 52 51 Z" fill="${primary}" stroke="${stroke}" stroke-width="${strokeWidth}" stroke-linejoin="round"/>
      <path d="M22 44 C26 40 34 42 41 47" fill="none" stroke="${secondary}" stroke-width="3" stroke-linecap="round"/>
      <path d="M78 44 C74 40 66 42 59 47" fill="none" stroke="${secondary}" stroke-width="3" stroke-linecap="round"/>
      <rect x="42" y="39" width="16" height="19" rx="7" fill="${secondary}" stroke="${stroke}" stroke-width="${strokeWidth}"/>
    `,
  },
  {
    id: 'cat-paw',
    name: 'Patinha Pastel',
    category: 'Fofuras',
    defaultPrimary: '#FCE6D4',
    defaultSecondary: '#F6A5BE',
    defaultStroke: '#6B4F4B',
    defaultStrokeWidth: 2.8,
    renderInnerSvg: ({ primary, secondary, stroke, strokeWidth }) => `
      <path d="M50 86 C26 86 16 71 19 52 C21 38 34 32 50 32 C66 32 79 38 81 52 C84 71 74 86 50 86 Z" fill="${primary}" stroke="${stroke}" stroke-width="${strokeWidth}"/>
      <ellipse cx="22" cy="36" rx="10" ry="12" transform="rotate(-18 22 36)" fill="${primary}" stroke="${stroke}" stroke-width="${strokeWidth}"/>
      <ellipse cx="40" cy="24" rx="10" ry="13" transform="rotate(-6 40 24)" fill="${primary}" stroke="${stroke}" stroke-width="${strokeWidth}"/>
      <ellipse cx="60" cy="24" rx="10" ry="13" transform="rotate(6 60 24)" fill="${primary}" stroke="${stroke}" stroke-width="${strokeWidth}"/>
      <ellipse cx="78" cy="36" rx="10" ry="12" transform="rotate(18 78 36)" fill="${primary}" stroke="${stroke}" stroke-width="${strokeWidth}"/>
      <ellipse cx="22" cy="37" rx="5" ry="6.5" transform="rotate(-18 22 37)" fill="${secondary}"/>
      <ellipse cx="40" cy="25" rx="5" ry="7" transform="rotate(-6 40 25)" fill="${secondary}"/>
      <ellipse cx="60" cy="25" rx="5" ry="7" transform="rotate(6 60 25)" fill="${secondary}"/>
      <ellipse cx="78" cy="37" rx="5" ry="6.5" transform="rotate(18 78 37)" fill="${secondary}"/>
      <path d="M50 75 C36 75 31 67 34 57 C36 50 43 46 50 46 C57 46 64 50 66 57 C69 67 64 75 50 75 Z" fill="${secondary}"/>
    `,
  },
  {
    id: 'love-letter',
    name: 'Cartinha Selada',
    category: 'Fofuras',
    defaultPrimary: '#FFF2F6',
    defaultSecondary: '#F28AA8',
    defaultStroke: '#6B4954',
    defaultStrokeWidth: 2.8,
    renderInnerSvg: ({ primary, secondary, stroke, strokeWidth }) => `
      <rect x="12" y="23" width="76" height="54" rx="10" fill="${primary}" stroke="${stroke}" stroke-width="${strokeWidth}"/>
      <path d="M15 28 L50 56 L85 28" fill="none" stroke="${stroke}" stroke-width="${strokeWidth}" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M15 73 L39 50 M85 73 L61 50" fill="none" stroke="${stroke}" stroke-width="2" opacity="0.45" stroke-linecap="round"/>
      <path d="M50 64 C42 58 38 53 38 48 C38 44 41 41 45 41 C47.5 41 49 42.5 50 44.5 C51 42.5 52.5 41 55 41 C59 41 62 44 62 48 C62 53 58 58 50 64 Z" fill="${secondary}" stroke="${stroke}" stroke-width="2.2" stroke-linejoin="round"/>
    `,
  },
  {
    id: 'delicate-crown',
    name: 'Coroa Doce',
    category: 'Fofuras',
    defaultPrimary: '#FCE09B',
    defaultSecondary: '#F7A8C4',
    defaultStroke: '#6E5544',
    defaultStrokeWidth: 2.8,
    renderInnerSvg: ({ primary, secondary, stroke, strokeWidth }) => `
      <path d="M18 72 L14 34 L34 50 L50 26 L66 50 L86 34 L82 72 Z" fill="${primary}" stroke="${stroke}" stroke-width="${strokeWidth}" stroke-linejoin="round"/>
      <rect x="17" y="68" width="66" height="10" rx="5" fill="${primary}" stroke="${stroke}" stroke-width="${strokeWidth}"/>
      <circle cx="14" cy="30" r="4.5" fill="${secondary}" stroke="${stroke}" stroke-width="2.2"/>
      <circle cx="50" cy="21" r="5.5" fill="${secondary}" stroke="${stroke}" stroke-width="2.2"/>
      <circle cx="86" cy="30" r="4.5" fill="${secondary}" stroke="${stroke}" stroke-width="2.2"/>
      <circle cx="50" cy="56" r="5" fill="${secondary}" stroke="${stroke}" stroke-width="2"/>
    `,
  },
  {
    id: 'daisy-flower',
    name: 'Margarida Alegre',
    category: 'Flores & Natureza',
    defaultPrimary: '#FFF7FA',
    defaultSecondary: '#FDE08D',
    defaultStroke: '#6B4F55',
    defaultStrokeWidth: 2.6,
    renderInnerSvg: ({ primary, secondary, stroke, strokeWidth }) => `
      <g fill="${primary}" stroke="${stroke}" stroke-width="${strokeWidth}">
        <ellipse cx="50" cy="21" rx="11" ry="16"/>
        <ellipse cx="50" cy="79" rx="11" ry="16"/>
        <ellipse cx="21" cy="50" rx="16" ry="11"/>
        <ellipse cx="79" cy="50" rx="16" ry="11"/>
        <ellipse cx="29" cy="29" rx="11" ry="15" transform="rotate(-45 29 29)"/>
        <ellipse cx="71" cy="71" rx="11" ry="15" transform="rotate(-45 71 71)"/>
        <ellipse cx="71" cy="29" rx="11" ry="15" transform="rotate(45 71 29)"/>
        <ellipse cx="29" cy="71" rx="11" ry="15" transform="rotate(45 29 71)"/>
      </g>
      <circle cx="50" cy="50" r="18" fill="${secondary}" stroke="${stroke}" stroke-width="${strokeWidth}"/>
      <circle cx="43.5" cy="48.5" r="2.4" fill="${stroke}"/>
      <circle cx="56.5" cy="48.5" r="2.4" fill="${stroke}"/>
      <path d="M46.5 53.5 Q50 57.5 53.5 53.5" fill="none" stroke="${stroke}" stroke-width="2.2" stroke-linecap="round"/>
    `,
  },
  {
    id: 'pastel-tulip',
    name: 'Tulipa de Jardim',
    category: 'Flores & Natureza',
    defaultPrimary: '#F7A8B8',
    defaultSecondary: '#A8DFC0',
    defaultStroke: '#5B4B52',
    defaultStrokeWidth: 2.8,
    renderInnerSvg: ({ primary, secondary, stroke, strokeWidth }) => `
      <path d="M50 56 L50 86" stroke="${stroke}" stroke-width="${strokeWidth + 1}" stroke-linecap="round"/>
      <path d="M50 76 C33 75 23 64 24 53 C35 55 45 62 50 76 Z" fill="${secondary}" stroke="${stroke}" stroke-width="${strokeWidth}" stroke-linejoin="round"/>
      <path d="M50 80 C67 79 77 68 76 57 C65 59 55 66 50 80 Z" fill="${secondary}" stroke="${stroke}" stroke-width="${strokeWidth}" stroke-linejoin="round"/>
      <path d="M27 36 C27 52 37 59 50 59 C63 59 73 52 73 36 C73 26 67 19 61 17 L56 28 L50 15 L44 28 L39 17 C33 19 27 26 27 36 Z" fill="${primary}" stroke="${stroke}" stroke-width="${strokeWidth}" stroke-linejoin="round"/>
    `,
  },
  {
    id: 'butterfly-pastel',
    name: 'Borboleta Lavanda',
    category: 'Flores & Natureza',
    defaultPrimary: '#D5C2F7',
    defaultSecondary: '#FCE2AE',
    defaultStroke: '#5C4A66',
    defaultStrokeWidth: 2.6,
    renderInnerSvg: ({ primary, secondary, stroke, strokeWidth }) => `
      <path d="M48 48 C35 20 11 19 12 40 C13 54 29 57 47 52 Z" fill="${primary}" stroke="${stroke}" stroke-width="${strokeWidth}" stroke-linejoin="round"/>
      <path d="M52 48 C65 20 89 19 88 40 C87 54 71 57 53 52 Z" fill="${primary}" stroke="${stroke}" stroke-width="${strokeWidth}" stroke-linejoin="round"/>
      <path d="M48 54 C30 56 18 67 25 78 C32 88 45 77 49 60 Z" fill="${secondary}" stroke="${stroke}" stroke-width="${strokeWidth}" stroke-linejoin="round"/>
      <path d="M52 54 C70 56 82 67 75 78 C68 88 55 77 51 60 Z" fill="${secondary}" stroke="${stroke}" stroke-width="${strokeWidth}" stroke-linejoin="round"/>
      <circle cx="29" cy="39" r="5" fill="${secondary}"/>
      <circle cx="71" cy="39" r="5" fill="${secondary}"/>
      <rect x="46" y="34" width="8" height="36" rx="4" fill="${stroke}"/>
      <path d="M48 34 Q42 22 36 22 M52 34 Q58 22 64 22" fill="none" stroke="${stroke}" stroke-width="2.4" stroke-linecap="round"/>
    `,
  },
  {
    id: 'magic-mushroom',
    name: 'Cogumelo Encantado',
    category: 'Flores & Natureza',
    defaultPrimary: '#F4979C',
    defaultSecondary: '#FFF6E8',
    defaultStroke: '#6B4947',
    defaultStrokeWidth: 2.8,
    renderInnerSvg: ({ primary, secondary, stroke, strokeWidth }) => `
      <path d="M36 53 L34 78 C34 84 41 87 50 87 C59 87 66 84 66 78 L64 53 Z" fill="${secondary}" stroke="${stroke}" stroke-width="${strokeWidth}" stroke-linejoin="round"/>
      <path d="M15 52 C15 27 31 15 50 15 C69 15 85 27 85 52 C85 58 76 59 50 59 C24 59 15 58 15 52 Z" fill="${primary}" stroke="${stroke}" stroke-width="${strokeWidth}" stroke-linejoin="round"/>
      <circle cx="34" cy="34" r="6.5" fill="${secondary}"/>
      <circle cx="56" cy="27" r="5.5" fill="${secondary}"/>
      <circle cx="69" cy="43" r="6" fill="${secondary}"/>
      <circle cx="44" cy="47" r="4" fill="${secondary}"/>
      <circle cx="44" cy="69" r="2.4" fill="${stroke}"/>
      <circle cx="56" cy="69" r="2.4" fill="${stroke}"/>
      <path d="M47 73 Q50 76 53 73" fill="none" stroke="${stroke}" stroke-width="2.2" stroke-linecap="round"/>
    `,
  },
  {
    id: 'four-leaf-clover',
    name: 'Trevo da Sorte',
    category: 'Flores & Natureza',
    defaultPrimary: '#AEE5C4',
    defaultSecondary: '#D8F5E3',
    defaultStroke: '#446353',
    defaultStrokeWidth: 2.8,
    renderInnerSvg: ({ primary, secondary, stroke, strokeWidth }) => `
      <path d="M50 53 C51 69 57 79 65 86" fill="none" stroke="${stroke}" stroke-width="${strokeWidth + 1}" stroke-linecap="round"/>
      <path d="M50 48 C42 36 37 16 50 16 C63 16 58 36 50 48 Z" fill="${primary}" stroke="${stroke}" stroke-width="${strokeWidth}"/>
      <path d="M50 52 C42 64 37 82 50 82 C63 82 58 64 50 52 Z" fill="${primary}" stroke="${stroke}" stroke-width="${strokeWidth}"/>
      <path d="M48 50 C36 42 16 37 16 50 C16 63 36 58 48 50 Z" fill="${primary}" stroke="${stroke}" stroke-width="${strokeWidth}"/>
      <path d="M52 50 C64 42 84 37 84 50 C84 63 64 58 52 50 Z" fill="${primary}" stroke="${stroke}" stroke-width="${strokeWidth}"/>
      <circle cx="50" cy="50" r="6" fill="${secondary}" stroke="${stroke}" stroke-width="2.2"/>
    `,
  },
  {
    id: 'smiling-star',
    name: 'Estrela Sorridente',
    category: 'Céu & Brilhos',
    defaultPrimary: '#FFE599',
    defaultSecondary: '#F8B6C8',
    defaultStroke: '#735B3A',
    defaultStrokeWidth: 2.8,
    renderInnerSvg: ({ primary, secondary, stroke, strokeWidth }) => `
      <path d="M50 12 L61 34 L86 38 L68 55 L72 80 L50 68 L28 80 L32 55 L14 38 L39 34 Z" fill="${primary}" stroke="${stroke}" stroke-width="${strokeWidth}" stroke-linejoin="round"/>
      <circle cx="41" cy="49" r="2.8" fill="${stroke}"/>
      <circle cx="59" cy="49" r="2.8" fill="${stroke}"/>
      <ellipse cx="35" cy="54" rx="4" ry="2.2" fill="${secondary}"/>
      <ellipse cx="65" cy="54" rx="4" ry="2.2" fill="${secondary}"/>
      <path d="M46 53.5 Q50 58 54 53.5" fill="none" stroke="${stroke}" stroke-width="2.2" stroke-linecap="round"/>
    `,
  },
  {
    id: 'sleepy-cloud',
    name: 'Nuvem Sonhadora',
    category: 'Céu & Brilhos',
    defaultPrimary: '#DFF0FF',
    defaultSecondary: '#F8B6C8',
    defaultStroke: '#4D6178',
    defaultStrokeWidth: 2.8,
    renderInnerSvg: ({ primary, secondary, stroke, strokeWidth }) => `
      <path d="M26 72 H74 C83 72 89 65 89 56 C89 48 83 42 75 41 C73 29 63 21 51 21 C40 21 31 28 28 38 C18 39 11 46 11 56 C11 65 17 72 26 72 Z" fill="${primary}" stroke="${stroke}" stroke-width="${strokeWidth}" stroke-linejoin="round"/>
      <path d="M35 51 Q39 55 43 51" fill="none" stroke="${stroke}" stroke-width="2.4" stroke-linecap="round"/>
      <path d="M57 51 Q61 55 65 51" fill="none" stroke="${stroke}" stroke-width="2.4" stroke-linecap="round"/>
      <ellipse cx="34" cy="57" rx="4.5" ry="2.4" fill="${secondary}"/>
      <ellipse cx="66" cy="57" rx="4.5" ry="2.4" fill="${secondary}"/>
      <path d="M47 57 Q50 60 53 57" fill="none" stroke="${stroke}" stroke-width="2.2" stroke-linecap="round"/>
    `,
  },
  {
    id: 'crescent-moon',
    name: 'Lua Pastel',
    category: 'Céu & Brilhos',
    defaultPrimary: '#FDE7A9',
    defaultSecondary: '#D8C7FA',
    defaultStroke: '#66574C',
    defaultStrokeWidth: 2.8,
    renderInnerSvg: ({ primary, secondary, stroke, strokeWidth }) => `
      <path d="M65 16 C40 16 20 34 20 56 C20 75 37 86 58 86 C71 86 81 80 86 72 C70 74 56 64 54 48 C52 34 57 23 65 16 Z" fill="${primary}" stroke="${stroke}" stroke-width="${strokeWidth}" stroke-linejoin="round"/>
      <path d="M72 24 L74.5 31 L81.5 33.5 L74.5 36 L72 43 L69.5 36 L62.5 33.5 L69.5 31 Z" fill="${secondary}" stroke="${stroke}" stroke-width="2" stroke-linejoin="round"/>
      <circle cx="80" cy="52" r="3" fill="${secondary}" stroke="${stroke}" stroke-width="1.8"/>
    `,
  },
  {
    id: 'pastel-rainbow',
    name: 'Arco-Íris Suave',
    category: 'Céu & Brilhos',
    defaultPrimary: '#F7A8C4',
    defaultSecondary: '#B3E3D2',
    defaultStroke: '#68545D',
    defaultStrokeWidth: 2.6,
    renderInnerSvg: ({ primary, secondary, stroke, strokeWidth }) => `
      <path d="M18 68 A32 32 0 0 1 82 68" fill="none" stroke="${primary}" stroke-width="11" stroke-linecap="round"/>
      <path d="M27 68 A23 23 0 0 1 73 68" fill="none" stroke="#FDE29B" stroke-width="10" stroke-linecap="round"/>
      <path d="M36 68 A14 14 0 0 1 64 68" fill="none" stroke="${secondary}" stroke-width="9" stroke-linecap="round"/>
      <path d="M14 76 H34 C38 76 41 73 41 69 C41 65 38 62 34 62 C33 58 29 55 24 55 C19 55 15 58 14 63 C11 64 9 67 9 70 C9 73 11 76 14 76 Z" fill="#FFFFFF" stroke="${stroke}" stroke-width="${strokeWidth}"/>
      <path d="M66 76 H86 C89 76 91 73 91 70 C91 67 89 64 86 63 C85 58 81 55 76 55 C71 55 67 58 66 62 C62 62 59 65 59 69 C59 73 62 76 66 76 Z" fill="#FFFFFF" stroke="${stroke}" stroke-width="${strokeWidth}"/>
    `,
  },
  {
    id: 'sparkle-trio',
    name: 'Brilhinhos Mágicos',
    category: 'Céu & Brilhos',
    defaultPrimary: '#FDE29B',
    defaultSecondary: '#D8C2FA',
    defaultStroke: '#6E5A68',
    defaultStrokeWidth: 2.5,
    renderInnerSvg: ({ primary, secondary, stroke, strokeWidth }) => `
      <path d="M44 14 Q46 42 74 44 Q46 46 44 74 Q42 46 14 44 Q42 42 44 14 Z" fill="${primary}" stroke="${stroke}" stroke-width="${strokeWidth}" stroke-linejoin="round"/>
      <path d="M76 58 Q77 70 89 71 Q77 72 76 84 Q75 72 63 71 Q75 70 76 58 Z" fill="${secondary}" stroke="${stroke}" stroke-width="${strokeWidth - 0.3}" stroke-linejoin="round"/>
      <circle cx="77" cy="24" r="5" fill="${secondary}" stroke="${stroke}" stroke-width="2.2"/>
    `,
  },
  {
    id: 'cute-sun',
    name: 'Solzinho Feliz',
    category: 'Céu & Brilhos',
    defaultPrimary: '#FFE194',
    defaultSecondary: '#F8A9BC',
    defaultStroke: '#7A5B3E',
    defaultStrokeWidth: 2.8,
    renderInnerSvg: ({ primary, secondary, stroke, strokeWidth }) => `
      <g stroke="${stroke}" stroke-width="3.2" stroke-linecap="round">
        <line x1="50" y1="10" x2="50" y2="19"/>
        <line x1="50" y1="81" x2="50" y2="90"/>
        <line x1="10" y1="50" x2="19" y2="50"/>
        <line x1="81" y1="50" x2="90" y2="50"/>
        <line x1="21" y1="21" x2="28" y2="28"/>
        <line x1="72" y1="72" x2="79" y2="79"/>
        <line x1="79" y1="21" x2="72" y2="28"/>
        <line x1="28" y1="72" x2="21" y2="79"/>
      </g>
      <circle cx="50" cy="50" r="24" fill="${primary}" stroke="${stroke}" stroke-width="${strokeWidth}"/>
      <circle cx="42" cy="48" r="2.7" fill="${stroke}"/>
      <circle cx="58" cy="48" r="2.7" fill="${stroke}"/>
      <ellipse cx="36" cy="53" rx="3.8" ry="2.2" fill="${secondary}"/>
      <ellipse cx="64" cy="53" rx="3.8" ry="2.2" fill="${secondary}"/>
      <path d="M46 53.5 Q50 58 54 53.5" fill="none" stroke="${stroke}" stroke-width="2.2" stroke-linecap="round"/>
    `,
  },
  {
    id: 'sweet-cupcake',
    name: 'Cupcake Rosa',
    category: 'Doces & Café',
    defaultPrimary: '#FAD0DF',
    defaultSecondary: '#F8E3B5',
    defaultStroke: '#6B4952',
    defaultStrokeWidth: 2.8,
    renderInnerSvg: ({ primary, secondary, stroke, strokeWidth }) => `
      <path d="M25 56 L32 84 H68 L75 56 Z" fill="${secondary}" stroke="${stroke}" stroke-width="${strokeWidth}" stroke-linejoin="round"/>
      <line x1="38" y1="56" x2="41" y2="84" stroke="${stroke}" stroke-width="2" opacity="0.45"/>
      <line x1="50" y1="56" x2="50" y2="84" stroke="${stroke}" stroke-width="2" opacity="0.45"/>
      <line x1="62" y1="56" x2="59" y2="84" stroke="${stroke}" stroke-width="2" opacity="0.45"/>
      <path d="M20 54 C20 43 28 38 35 37 C37 27 44 22 50 22 C56 22 63 27 65 37 C72 38 80 43 80 54 C80 59 73 61 50 61 C27 61 20 59 20 54 Z" fill="${primary}" stroke="${stroke}" stroke-width="${strokeWidth}" stroke-linejoin="round"/>
      <circle cx="50" cy="18" r="7.5" fill="#F2798F" stroke="${stroke}" stroke-width="2.4"/>
      <circle cx="38" cy="46" r="2.2" fill="#FFFDF5"/>
      <circle cx="61" cy="44" r="2.2" fill="#B5E5D1"/>
      <circle cx="51" cy="50" r="2.2" fill="#FCE09B"/>
    `,
  },
  {
    id: 'cozy-mug',
    name: 'Caneca Quentinha',
    category: 'Doces & Café',
    defaultPrimary: '#C5E8DA',
    defaultSecondary: '#F7A8C4',
    defaultStroke: '#574B47',
    defaultStrokeWidth: 2.8,
    renderInnerSvg: ({ primary, secondary, stroke, strokeWidth }) => `
      <path d="M36 22 Q32 16 37 11 M50 20 Q46 14 51 9 M64 22 Q60 16 65 11" fill="none" stroke="${stroke}" stroke-width="2.5" stroke-linecap="round" opacity="0.6"/>
      <path d="M72 41 H80 C86 41 90 46 90 53 C90 60 86 65 80 65 H72" fill="none" stroke="${stroke}" stroke-width="${strokeWidth + 1.4}" stroke-linecap="round"/>
      <path d="M22 33 H72 V69 C72 78 65 84 56 84 H38 C29 84 22 78 22 69 Z" fill="${primary}" stroke="${stroke}" stroke-width="${strokeWidth}" stroke-linejoin="round"/>
      <path d="M47 68 C40 63 36 58 36 53 C36 49 39 46 42.5 46 C45 46 46.5 47.5 47 49.5 C47.5 47.5 49 46 51.5 46 C55 46 58 49 58 53 C58 58 54 63 47 68 Z" fill="${secondary}" stroke="${stroke}" stroke-width="2"/>
    `,
  },
  {
    id: 'cherries-duo',
    name: 'Cerejinhas',
    category: 'Doces & Café',
    defaultPrimary: '#F48A9E',
    defaultSecondary: '#B3E3C1',
    defaultStroke: '#66434B',
    defaultStrokeWidth: 2.8,
    renderInnerSvg: ({ primary, secondary, stroke, strokeWidth }) => `
      <path d="M33 55 C35 34 45 24 56 17 C55 31 59 42 66 56" fill="none" stroke="${stroke}" stroke-width="${strokeWidth}" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M56 19 C67 16 78 21 81 30 C70 33 60 28 56 19 Z" fill="${secondary}" stroke="${stroke}" stroke-width="${strokeWidth}" stroke-linejoin="round"/>
      <circle cx="32" cy="67" r="16" fill="${primary}" stroke="${stroke}" stroke-width="${strokeWidth}"/>
      <circle cx="66" cy="69" r="16" fill="${primary}" stroke="${stroke}" stroke-width="${strokeWidth}"/>
      <ellipse cx="26" cy="61" rx="4" ry="2.2" transform="rotate(-35 26 61)" fill="#FFFFFF" opacity="0.8"/>
      <ellipse cx="60" cy="63" rx="4" ry="2.2" transform="rotate(-35 60 63)" fill="#FFFFFF" opacity="0.8"/>
    `,
  },
  {
    id: 'sweet-strawberry',
    name: 'Moranginho',
    category: 'Doces & Café',
    defaultPrimary: '#F68FA5',
    defaultSecondary: '#AEE3BD',
    defaultStroke: '#6B424B',
    defaultStrokeWidth: 2.8,
    renderInnerSvg: ({ primary, secondary, stroke, strokeWidth }) => `
      <path d="M50 86 C33 84 21 63 23 44 C25 32 36 27 50 27 C64 27 75 32 77 44 C79 63 67 84 50 86 Z" fill="${primary}" stroke="${stroke}" stroke-width="${strokeWidth}" stroke-linejoin="round"/>
      <path d="M28 31 C34 21 44 21 50 26 C56 21 66 21 72 31 C64 36 56 35 50 31 C44 35 36 36 28 31 Z" fill="${secondary}" stroke="${stroke}" stroke-width="${strokeWidth}" stroke-linejoin="round"/>
      <path d="M50 24 L50 15" stroke="${stroke}" stroke-width="3" stroke-linecap="round"/>
      <circle cx="38" cy="48" r="2" fill="#FFF7E6"/>
      <circle cx="50" cy="45" r="2" fill="#FFF7E6"/>
      <circle cx="62" cy="48" r="2" fill="#FFF7E6"/>
      <circle cx="43" cy="61" r="2" fill="#FFF7E6"/>
      <circle cx="57" cy="61" r="2" fill="#FFF7E6"/>
      <circle cx="50" cy="73" r="2" fill="#FFF7E6"/>
    `,
  },
  {
    id: 'pastel-label-rect',
    name: 'Etiqueta Fofa',
    category: 'Planner & Etiquetas',
    defaultPrimary: '#FCE4EC',
    defaultSecondary: '#FFFFFF',
    defaultStroke: '#8F6274',
    defaultStrokeWidth: 2.6,
    renderInnerSvg: ({ primary, secondary, stroke, strokeWidth }) => `
      <rect x="8" y="24" width="84" height="52" rx="16" fill="${primary}" stroke="${stroke}" stroke-width="${strokeWidth}"/>
      <rect x="15" y="31" width="70" height="38" rx="11" fill="${secondary}" stroke="${stroke}" stroke-width="1.8" stroke-dasharray="4 4"/>
    `,
  },
  {
    id: 'washi-tape',
    name: 'Fita Washi',
    category: 'Planner & Etiquetas',
    defaultPrimary: '#D9CEF9',
    defaultSecondary: '#FFFFFF',
    defaultStroke: '#6B5C8C',
    defaultStrokeWidth: 2.2,
    renderInnerSvg: ({ primary, secondary, stroke, strokeWidth }) => `
      <path d="M10 34 L14 40 L10 46 L14 52 L10 58 L14 64 L86 64 L90 58 L86 52 L90 46 L86 40 L90 34 Z" fill="${primary}" stroke="${stroke}" stroke-width="${strokeWidth}" stroke-linejoin="round"/>
      <circle cx="26" cy="49" r="3.5" fill="${secondary}" opacity="0.85"/>
      <circle cx="42" cy="49" r="3.5" fill="${secondary}" opacity="0.85"/>
      <circle cx="58" cy="49" r="3.5" fill="${secondary}" opacity="0.85"/>
      <circle cx="74" cy="49" r="3.5" fill="${secondary}" opacity="0.85"/>
    `,
  },
  {
    id: 'stamp-frame',
    name: 'Moldura Selo',
    category: 'Planner & Etiquetas',
    defaultPrimary: '#DFF3EA',
    defaultSecondary: '#FFFFFF',
    defaultStroke: '#507063',
    defaultStrokeWidth: 2.4,
    renderInnerSvg: ({ primary, secondary, stroke, strokeWidth }) => `
      <rect x="12" y="12" width="76" height="76" rx="10" fill="${primary}" stroke="${stroke}" stroke-width="${strokeWidth}" stroke-dasharray="6 4"/>
      <rect x="21" y="21" width="58" height="58" rx="7" fill="${secondary}" stroke="${stroke}" stroke-width="2"/>
    `,
  },
  {
    id: 'ribbon-banner',
    name: 'Faixa Título',
    category: 'Planner & Etiquetas',
    defaultPrimary: '#FCE2BA',
    defaultSecondary: '#F2C58A',
    defaultStroke: '#735843',
    defaultStrokeWidth: 2.6,
    renderInnerSvg: ({ primary, secondary, stroke, strokeWidth }) => `
      <path d="M6 44 L22 44 L22 68 L6 68 L13 56 Z" fill="${secondary}" stroke="${stroke}" stroke-width="${strokeWidth}" stroke-linejoin="round"/>
      <path d="M94 44 L78 44 L78 68 L94 68 L87 56 Z" fill="${secondary}" stroke="${stroke}" stroke-width="${strokeWidth}" stroke-linejoin="round"/>
      <rect x="18" y="34" width="64" height="28" rx="9" fill="${primary}" stroke="${stroke}" stroke-width="${strokeWidth}"/>
    `,
  },
];

export const ICON_CATEGORIES: IconCategory[] = [
  'Fofuras',
  'Flores & Natureza',
  'Céu & Brilhos',
  'Doces & Café',
  'Planner & Etiquetas',
];

export function getEditableIconById(id: string): EditableIconDef {
  return EDITABLE_ICONS.find((icon) => icon.id === id) || EDITABLE_ICONS[0];
}

export function buildIconSvgString(
  iconId: string,
  colors: {
    primaryColor: string;
    secondaryColor: string;
    strokeColor: string;
    strokeWidth: number;
  }
): string {
  const def = getEditableIconById(iconId);
  const inner = def.renderInnerSvg({
    primary: colors.primaryColor,
    secondary: colors.secondaryColor,
    stroke: colors.strokeColor,
    strokeWidth: colors.strokeWidth,
  });
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="256" height="256">${inner}</svg>`;
}
