export type SheetPresetId = 'a4' | 'a5' | 'letter' | 'square15' | 'kiss10x15';

export type ArrangePresetId =
  | 'grid-uniform'
  | 'title-grid'
  | 'compact-pack'
  | 'scrapbook-playful'
  | 'showcase-hero'
  | 'columns-planner';

export interface SheetPreset {
  id: SheetPresetId;
  name: string;
  label: string;
  widthMm: number;
  heightMm: number;
  /** Logical canvas coordinates (96 DPI equivalent) */
  widthPx: number;
  heightPx: number;
  /** 300 DPI pixel dimensions for print export */
  exportWidthPx: number;
  exportHeightPx: number;
}

export type BackgroundPattern =
  | 'solid'
  | 'stripes-v'
  | 'stripes-h'
  | 'stripes-d'
  | 'dots'
  | 'gingham'
  | 'grid'
  | 'hearts'
  | 'stars'
  | 'waves'
  | 'transparent';

export interface SheetBackground {
  pattern: BackgroundPattern;
  baseColor: string;
  patternColor: string;
  patternScale: number; // 0.5 to 2.5
  patternOpacity: number; // 0.05 to 1
}

export type BorderStyle = 'solid' | 'dashed' | 'double' | 'pastel-rainbow';

export type CutShape =
  | 'auto-contour'
  | 'circle'
  | 'rounded-rect'
  | 'heart'
  | 'cloud'
  | 'scallop';

export type StickerType = 'image' | 'icon' | 'text';

export interface BaseStickerItem {
  id: string;
  name: string;
  type: StickerType;
  x: number; // center X in logical sheet px
  y: number; // center Y in logical sheet px
  width: number;
  height: number;
  rotation: number; // degrees
  opacity: number; // 0.1 to 1
  visible: boolean;
  locked: boolean;
  flipX: boolean;
  flipY: boolean;
  // Sticker die-cut border
  borderEnabled: boolean;
  borderWidth: number; // logical px (4 to 28)
  borderColor: string;
  borderStyle: BorderStyle;
  shadowEnabled: boolean;
  // Auto cut-line
  cutEnabled: boolean;
  cutShape: CutShape;
  cutOffset: number; // extra margin outside border (0 to 20 logical px)
  cutLineColor: string;
}

export interface ImageStickerItem extends BaseStickerItem {
  type: 'image';
  src: string;
  naturalWidth: number;
  naturalHeight: number;
  removeBgEnabled: boolean;
  removeBgTolerance: number; // 5 to 85
}

export interface IconStickerItem extends BaseStickerItem {
  type: 'icon';
  iconId: string;
  primaryColor: string;
  secondaryColor: string;
  strokeColor: string;
  strokeWidth: number; // 1.5 to 5
}

export interface TextStickerItem extends BaseStickerItem {
  type: 'text';
  text: string;
  fontFamily: string;
  fontSize: number;
  fontWeight: number;
  textColor: string;
  letterSpacing: number;
  textAlign: 'left' | 'center' | 'right';
}

export type StickerItem = ImageStickerItem | IconStickerItem | TextStickerItem;

export interface StickerSheet {
  id: string;
  title: string;
  createdAt: number;
  updatedAt: number;
  presetId: SheetPresetId;
  background: SheetBackground;
  showCutLines: boolean;
  showCropMarks: boolean;
  showMargins: boolean;
  items: StickerItem[];
}

export interface UploadedAsset {
  id: string;
  name: string;
  src: string;
  naturalWidth: number;
  naturalHeight: number;
  createdAt: number;
}

export type ShortcutActionId =
  | 'undo'
  | 'redo'
  | 'duplicate'
  | 'delete'
  | 'selectAll'
  | 'toggleCutLines'
  | 'bringForward'
  | 'sendBackward'
  | 'centerItem'
  | 'zoomIn'
  | 'zoomOut'
  | 'zoomReset'
  | 'openExport'
  | 'toggleLock';

export interface ShortcutBinding {
  id: ShortcutActionId;
  label: string;
  category: 'Edição' | 'Camadas' | 'Visualização' | 'Arquivo';
  key: string; // e.g. 'z', 'd', 'Delete', ']', 'k'
  ctrl?: boolean;
  shift?: boolean;
  alt?: boolean;
}

export type ShortcutMap = Record<ShortcutActionId, ShortcutBinding>;

export interface ProcessedStickerVisual {
  dataUrl: string;
  contourPath: string; // SVG path in normalized 0..canvasW / 0..canvasH coordinates
  canvasWidth: number;
  canvasHeight: number;
  padPx: number;
}
