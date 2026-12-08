import {
  ArrangePresetId,
  BackgroundPattern,
  BorderStyle,
  CutShape,
  SheetPresetId,
  ShortcutActionId,
} from '../types/sticker';
import { IconCategory } from '../data/editableIcons';

export type Language = 'pt' | 'en';

export interface Translations {
  // TopBar
  renameSheetTooltip: string;
  saving: string;
  savedLocally: string;
  undo: string;
  redo: string;
  zoomOut: string;
  zoomIn: string;
  fitToScreen: string;
  cutLines: string;
  cutLinesTooltip: string;
  arrange: string;
  arrangeTooltip: string;
  sheets: string;
  sheetsTooltip: string;
  shortcuts: string;
  shortcutsTooltip: string;
  exportHD: string;
  toggleLeftPanel: string;
  toggleRightPanel: string;

  // Left Sidebar Tabs & Headers
  tabArt: string;
  tabIcons: string;
  tabText: string;
  tabSheet: string;
  tabUpload: string;
  collapsePanel: string;
  expandPanel: string;

  // Art tab
  starterArtTitle: string;
  starterArtDesc: string;
  yourArtTitle: string;
  uploadOwnArtBtn: string;

  // Icons tab
  editableIconsTitle: string;
  editableIconsDesc: string;
  searchIconsPlaceholder: string;
  allCategories: string;
  noIconsFound: (q: string) => string;
  iconCategories: Record<IconCategory, string>;

  // Text tab
  textStickersTitle: string;
  textStickersDesc: string;
  addNewTextBtn: string;
  quickPhrasesTitle: string;
  fontLibraryTitle: string;
  fontCategories: Record<'Fofa' | 'Manuscrita' | 'Moderna' | 'Editorial', string>;

  // Sheet / Background tab
  paperSizeTitle: string;
  sheetPatternTitle: string;
  baseColor: string;
  patternColor: string;
  patternScale: string;
  patternOpacity: string;
  printGuidesTitle: string;
  showCutLines: string;
  showCropMarks: string;
  showMargins: string;
  presetLabels: Record<SheetPresetId, { name: string; label: string }>;
  patterns: Record<BackgroundPattern, string>;

  // Upload tab
  uploadTitle: string;
  uploadDesc: string;
  dropzoneTitle: string;
  dropzoneSubtitle: string;
  autoRemoveBgLabel: string;
  autoRemoveBgDesc: string;
  uploadsLibraryTitle: string;
  uploadsEmpty: string;
  removeFromLibrary: string;

  // Canvas & Floating Toolbar
  lockedBadge: string;
  duplicateSticker: string;
  flipHorizontal: string;
  downloadSinglePng: string;
  downloadSinglePngTooltip: string;
  deleteSticker: string;
  inlineTextHint: string;
  stickersCount: (count: number) => string;

  // Right Sidebar
  tabInspector: string;
  tabLayers: string;
  typeImage: string;
  typeIcon: string;
  typeText: string;
  lockLayer: string;
  unlockLayer: string;
  textTypographyTitle: string;
  fontLabel: string;
  sizeLabel: string;
  spacingLabel: string;
  colorLabel: string;
  iconColorsTitle: string;
  primaryColor: string;
  secondaryColor: string;
  strokeColor: string;
  strokeWidth: string;
  bgRemovalTitle: string;
  bgSensitivity: string;
  stickerBorderTitle: string;
  borderThickness: string;
  borderColor: string;
  borderStyles: Record<BorderStyle, string>;
  softShadow: string;
  autoCutTitle: string;
  cutOffset: string;
  cutGuideColor: string;
  cutShapes: Record<CutShape, string>;
  applyToAllBtn: string;
  transformTitle: string;
  widthLabel: string;
  heightLabel: string;
  rotationLabel: string;
  opacityLabel: string;
  flipH: string;
  flipV: string;
  selectStickerTitle: string;
  multiSelectedTitle: (count: number) => string;
  selectStickerDesc: string;
  multiSelectedDesc: string;
  viewAllLayersBtn: (count: number) => string;
  layersOrderTitle: string;
  topToBottom: string;
  layersEmpty: string;
  cutActive: string;
  noCut: string;
  borderShort: string;
  moveUp: string;
  moveDown: string;
  rename: string;
  hideLayer: string;
  showLayer: string;
  duplicate: string;
  delete: string;

  // Export Modal
  exportTitle: string;
  exportIncludeCutLines: string;
  exportIncludeCropMarks: string;
  exportTransparentPng: string;
  exportDigitalShadows: string;
  pdfTitle: string;
  pdfMeta: string;
  pdfDesc: string;
  pdfBtn: string;
  pdfDone: string;
  zipTitle: string;
  zipMeta: string;
  zipDesc: string;
  zipBtn: (count: number) => string;
  zipDone: (count: number) => string;
  pngTitle: string;
  pngDesc: string;
  pngBtn: string;
  pngDone: string;
  svgTitle: string;
  svgMeta: string;
  svgDesc: string;
  svgBtn: string;
  svgDone: string;
  exportError: string;

  // Shortcuts Modal
  shortcutsTitle: string;
  shortcutsSubtitle: string;
  pressKey: string;
  arrowNudgeTip: string;
  resetDefaults: string;
  done: string;
  shortcutCategories: Record<'Edição' | 'Camadas' | 'Visualização' | 'Arquivo', string>;
  shortcutLabels: Record<ShortcutActionId, string>;

  // Sheets Drawer
  mySheetsTitle: string;
  mySheetsSubtitle: string;
  savedSheetsTitle: (count: number) => string;
  importBackup: string;
  invalidBackupError: string;
  downloadBackupTooltip: string;
  duplicateSheetTooltip: string;
  deleteSheetTooltip: string;
  createNewSheetTitle: string;
  templateInfo: Record<string, { name: string; description: string }>;

  // Arrange Presets
  arrangeMenuTitle: string;
  arrangeMenuSubtitle: string;
  arrangeAutoFitLabel: string;
  arrangePresets: Record<ArrangePresetId, { name: string; desc: string }>;

  // Batch Resize & Standardize
  batchSizeTitle: string;
  batchSizeSubtitle: string;
  batchSizeUniformLabel: string;
  batchSizeIncludeText: string;
  batchSizePresets: { s: string; m: string; l: string; xl: string };
  batchScaleDown: string;
  batchScaleUp: string;
  matchAllToThisSizeBtn: string;
  toastStandardizedSize: (sizePx: number, cm: string) => string;
  toastScaledAll: (pct: string) => string;

  // Toasts
  toastAdded: (name: string) => string;
  toastStyleApplied: string;
  toastArranged: string;
  toastArrangedPreset: (presetName: string) => string;
  toastImported: (title: string) => string;
  defaultNewText: string;

  // Built-in Asset & Preset Names
  illustrationNames: Record<string, string>;
  iconNames: Record<string, string>;
  quickTextLabels: Record<string, string>;
  fontSamples: Record<string, string>;
  swatchNames: Record<string, string>;
  starterSheetTitle: string;
  starterBannerName: string;
  starterBannerText: string;
  spaceKeyLabel: string;

  // Access Gate, Single Password & Free Demo
  gateHeadline: string;
  gateSubtitle: string;
  gateFeaturePrint: string;
  gateFeatureDigital: string;
  gateFeatureCut: string;
  gateKeyTitle: string;
  gateKeySubtitle: string;
  gateKeyPlaceholder: string;
  gateUnlockBtn: string;
  gateUnlocking: string;
  gateSetupTitle: string;
  gateSetupSubtitle: string;
  gateSetupPasswordPlaceholder: string;
  gateSetupConfirmPlaceholder: string;
  gateSetupBtn: string;
  gateSetupHint: string;
  gateOrDivider: string;
  gateDemoBtn: string;
  gateDemoHint: string;
  gateBuyOnEtsy: string;
  gateErrorRequired: string;
  gateErrorInvalid: string;
  gateErrorWeak: string;
  gateErrorMismatch: string;
  gateErrorRateLimit: string;
  gateErrorGeneric: string;

  // In-Studio Demo & Unlock Modal
  demoBadgeLabel: string;
  demoUnlockBtn: string;
  lockScreenTooltip: string;
  demoExportLockedTitle: string;
  demoExportLockedDesc: string;
  demoExportUnlockCta: string;
  demoSinglePngToast: string;
  unlockModalTitle: string;
  unlockModalSubtitle: string;
  toastUnlockedFull: string;
  toastPasswordCreated: string;
}

export const TRANSLATIONS: Record<Language, Translations> = {
  pt: {
    renameSheetTooltip: 'Clique para renomear a cartela',
    saving: 'Salvando...',
    savedLocally: 'Salvo localmente',
    undo: 'Desfazer',
    redo: 'Refazer',
    zoomOut: 'Diminuir zoom',
    zoomIn: 'Aumentar zoom',
    fitToScreen: 'Ajustar à tela',
    cutLines: 'Corte',
    cutLinesTooltip: 'Alternar visualização das linhas de corte automático',
    arrange: 'Organizar',
    arrangeTooltip: 'Organizar adesivos em grade sem sobreposição',
    sheets: 'Cartelas',
    sheetsTooltip: 'Abrir Minhas Cartelas e backup local',
    shortcuts: 'Atalhos',
    shortcutsTooltip: 'Personalizar atalhos de teclado',
    exportHD: 'Exportar HD',
    toggleLeftPanel: 'Alternar painel de elementos',
    toggleRightPanel: 'Alternar painel de propriedades',

    tabArt: 'Artes',
    tabIcons: 'Ícones',
    tabText: 'Texto',
    tabSheet: 'Cartela',
    tabUpload: 'Upload',
    collapsePanel: 'Minimizar painel',
    expandPanel: 'Expandir painel',

    starterArtTitle: 'Ilustrações Prontas',
    starterArtDesc: 'Clique para inserir com borda recortada e guia automática.',
    yourArtTitle: 'Suas Ilustrações',
    uploadOwnArtBtn: 'Enviar ilustração própria',

    editableIconsTitle: 'Ícones Editáveis',
    editableIconsDesc: 'Personalize cores e espessura de traço no painel direito.',
    searchIconsPlaceholder: 'Buscar coração, flor, estrela...',
    allCategories: 'Todos',
    noIconsFound: (q) => `Nenhum ícone encontrado para “${q}”.`,
    iconCategories: {
      Fofuras: 'Fofuras',
      'Flores & Natureza': 'Flores & Natureza',
      'Céu & Brilhos': 'Céu & Brilhos',
      'Doces & Café': 'Doces & Café',
      'Planner & Etiquetas': 'Planner & Etiquetas',
    },

    textStickersTitle: 'Adesivos de Texto',
    textStickersDesc: 'Tipografia com borda de vinil automática para planners.',
    addNewTextBtn: 'Adicionar novo texto',
    quickPhrasesTitle: 'Frases prontas',
    fontLibraryTitle: 'Biblioteca de Fontes',
    fontCategories: {
      Fofa: 'Fofa',
      Manuscrita: 'Manuscrita',
      Moderna: 'Moderna',
      Editorial: 'Editorial',
    },

    paperSizeTitle: 'Formato da Folha',
    sheetPatternTitle: 'Estampa de Fundo',
    baseColor: 'Cor de fundo',
    patternColor: 'Cor da estampa',
    patternScale: 'Escala da estampa',
    patternOpacity: 'Intensidade',
    printGuidesTitle: 'Guias de Impressão e Corte',
    showCutLines: 'Mostrar linhas de corte',
    showCropMarks: 'Marcas de registro',
    showMargins: 'Margem de segurança',
    presetLabels: {
      a4: { name: 'Folha A4', label: '210 × 297 mm · Impressora padrão' },
      a5: { name: 'Cartela A5', label: '148 × 210 mm · Meia folha' },
      letter: { name: 'Carta (Letter)', label: '216 × 279 mm · Padrão US' },
      square15: { name: 'Quadrada 15×15', label: '150 × 150 mm · Digital & Planner' },
      kiss10x15: { name: 'Mini 10×15', label: '100 × 150 mm · Papel fotográfico' },
    },
    patterns: {
      solid: 'Cor Sólida',
      dots: 'Bolinhas',
      'stripes-v': 'Listras Vert.',
      'stripes-h': 'Listras Horiz.',
      'stripes-d': 'Diagonais',
      gingham: 'Xadrez Vichy',
      grid: 'Quadriculado',
      hearts: 'Corações',
      stars: 'Estrelinhas',
      waves: 'Ondinhas',
      transparent: 'Transparente',
    },

    uploadTitle: 'Enviar Ilustrações',
    uploadDesc: 'Suporta PNG transparente, JPG, SVG ou WebP em alta definição.',
    dropzoneTitle: 'Arraste suas artes ou clique aqui',
    dropzoneSubtitle: 'Borda e recorte automático aplicados na hora',
    autoRemoveBgLabel: 'Recorte automático de fundo:',
    autoRemoveBgDesc: 'remove fundo branco de imagens JPG ao importar.',
    uploadsLibraryTitle: 'Biblioteca de Envios',
    uploadsEmpty: 'Suas ilustrações enviadas ficam salvas aqui para reutilizar.',
    removeFromLibrary: 'Remover da biblioteca',

    lockedBadge: 'Bloqueado',
    duplicateSticker: 'Duplicar adesivo',
    flipHorizontal: 'Espelhar horizontalmente',
    downloadSinglePng: 'PNG Individual',
    downloadSinglePngTooltip: 'Baixar apenas este adesivo em PNG transparente',
    deleteSticker: 'Excluir adesivo',
    inlineTextHint: 'Clique fora ou pressione Esc para concluir',
    stickersCount: (count) => (count === 1 ? '1 adesivo' : `${count} adesivos`),

    tabInspector: 'Estilo & Corte',
    tabLayers: 'Camadas',
    typeImage: 'Ilustração',
    typeIcon: 'Ícone Editável',
    typeText: 'Texto',
    lockLayer: 'Bloquear camada',
    unlockLayer: 'Desbloquear camada',
    textTypographyTitle: 'Texto e Tipografia',
    fontLabel: 'Fonte',
    sizeLabel: 'Tamanho',
    spacingLabel: 'Espaçamento',
    colorLabel: 'Cor',
    iconColorsTitle: 'Cores do Ícone',
    primaryColor: 'Principal',
    secondaryColor: 'Detalhe',
    strokeColor: 'Traço',
    strokeWidth: 'Espessura do traço',
    bgRemovalTitle: 'Recorte de Fundo',
    bgSensitivity: 'Sensibilidade',
    stickerBorderTitle: 'Borda do Adesivo',
    borderThickness: 'Espessura',
    borderColor: 'Cor da borda',
    borderStyles: {
      solid: 'Sólida',
      dashed: 'Costura',
      double: 'Dupla',
      'pastel-rainbow': 'Arco-Íris',
    },
    softShadow: 'Sombra suave de destaque',
    autoCutTitle: 'Corte Automático',
    cutOffset: 'Margem de corte',
    cutGuideColor: 'Cor da guia',
    cutShapes: {
      'auto-contour': 'Contorno Automático',
      circle: 'Círculo',
      'rounded-rect': 'Quadrado Suave',
      heart: 'Coração',
      cloud: 'Nuvem',
      scallop: 'Selo Ondulado',
    },
    applyToAllBtn: 'Aplicar borda e corte em toda a cartela',
    transformTitle: 'Geometria e Transformação',
    widthLabel: 'L',
    heightLabel: 'A',
    rotationLabel: 'Rotação',
    opacityLabel: 'Opacidade',
    flipH: 'Espelhar H',
    flipV: 'Espelhar V',
    selectStickerTitle: 'Nenhum adesivo selecionado',
    multiSelectedTitle: (count) => `${count} adesivos selecionados`,
    selectStickerDesc:
      'Selecione um adesivo na cartela para ajustar borda, contorno de corte, cores e geometria.',
    multiSelectedDesc:
      'Use os atalhos para duplicar ou excluir o grupo, ou selecione um único item para editar propriedades.',
    viewAllLayersBtn: (count) => `Gerenciar camadas (${count})`,
    layersOrderTitle: 'Ordem das Camadas',
    topToBottom: 'Topo → Fundo',
    layersEmpty: 'Cartela vazia. Adicione ilustrações, ícones ou textos pela barra esquerda.',
    cutActive: 'Corte ativo',
    noCut: 'Sem corte',
    borderShort: 'Borda',
    moveUp: 'Subir camada',
    moveDown: 'Descer camada',
    rename: 'Renomear',
    hideLayer: 'Ocultar camada',
    showLayer: 'Mostrar camada',
    duplicate: 'Duplicar',
    delete: 'Excluir',

    exportTitle: 'Exportar Cartela em Alta Qualidade',
    exportIncludeCutLines: 'Linhas de corte',
    exportIncludeCropMarks: 'Marcas de registro',
    exportTransparentPng: 'PNG com fundo transparente',
    exportDigitalShadows: 'Sombra nos stickers digitais',
    pdfTitle: 'PDF para Impressão',
    pdfMeta: '300 DPI · Escala real em mm',
    pdfDesc: 'Pronto para imprimir em casa em papel adesivo fotográfico ou vinil sem distorcer as medidas.',
    pdfBtn: 'Baixar PDF para Impressão',
    pdfDone: 'PDF de impressão 300 DPI baixado com sucesso!',
    zipTitle: 'Pack Digital Individual (.ZIP)',
    zipMeta: 'GoodNotes · Procreate · Canva · WhatsApp',
    zipDesc: 'Cada adesivo separado em PNG transparente recortado para abrir e mover individualmente nos apps.',
    zipBtn: (count) => `Baixar Pack Digital (${count} PNGs)`,
    zipDone: (count) => `Pacote digital .ZIP com ${count} adesivos individuais baixado!`,
    pngTitle: 'PNG da Cartela Completa',
    pngDesc: 'Imagem em alta definição para compartilhar, divulgar ou importar em softwares de recorte.',
    pngBtn: 'Baixar Cartela PNG',
    pngDone: 'PNG em alta resolução (300 DPI) baixado!',
    svgTitle: 'Linhas de Corte (.SVG)',
    svgMeta: 'Silhouette · Cricut · ScanNCut',
    svgDesc: 'Contornos automáticos vetoriais precisos para plotters de recorte ou guia manual.',
    svgBtn: 'Baixar SVG de Corte',
    svgDone: 'Arquivo SVG com linhas de corte baixado!',
    exportError: 'Não foi possível concluir a exportação. Tente novamente.',

    shortcutsTitle: 'Atalhos de Teclado Personalizáveis',
    shortcutsSubtitle: 'Clique em qualquer combinação para gravar um novo atalho.',
    pressKey: 'Pressione a tecla...',
    arrowNudgeTip:
      'Dica: use as setas do teclado para mover 1px ou segure Shift + setas para mover 10px.',
    resetDefaults: 'Restaurar padrões',
    done: 'Concluir',
    shortcutCategories: {
      Edição: 'Edição',
      Camadas: 'Camadas',
      Visualização: 'Visualização',
      Arquivo: 'Arquivo',
    },
    shortcutLabels: {
      undo: 'Desfazer',
      redo: 'Refazer',
      duplicate: 'Duplicar adesivo',
      delete: 'Excluir selecionado',
      selectAll: 'Selecionar tudo',
      centerItem: 'Centralizar na folha',
      bringForward: 'Trazer camada para frente',
      sendBackward: 'Enviar camada para trás',
      toggleLock: 'Bloquear / desbloquear camada',
      toggleCutLines: 'Mostrar / ocultar linhas de corte',
      zoomIn: 'Aumentar zoom',
      zoomOut: 'Diminuir zoom',
      zoomReset: 'Ajustar zoom',
      openExport: 'Abrir exportação HD',
    },

    mySheetsTitle: 'Minhas Cartelas',
    mySheetsSubtitle: 'Salvamento automático local · Exporte backup para transferir',
    savedSheetsTitle: (count) => `Cartelas Salvas (${count})`,
    importBackup: 'Importar backup',
    invalidBackupError: 'Arquivo inválido. Selecione um backup .mimosheet.json.',
    downloadBackupTooltip: 'Baixar arquivo de backup (.mimosheet.json)',
    duplicateSheetTooltip: 'Duplicar cartela',
    deleteSheetTooltip: 'Excluir cartela',
    createNewSheetTitle: 'Criar Nova Cartela',
    templateInfo: {
      'pastel-dots': {
        name: 'Poá Rosa Algodão',
        description: 'Cartela A5 fofa com bolinhas delicadas',
      },
      'mint-gingham': {
        name: 'Xadrez Menta Piquenique',
        description: 'Cartela A4 com estampa vichy suave',
      },
      'lavender-stripes': {
        name: 'Listras Lavanda',
        description: 'Cartela A5 com listras verticais pastéis',
      },
      'digital-clear': {
        name: 'Pack Digital Transparente',
        description: 'Quadrada 15×15 pronta para GoodNotes e Procreate',
      },
    },

    arrangeMenuTitle: 'Organização Automática',
    arrangeMenuSubtitle: 'Escolha um layout pronto para distribuir seus adesivos.',
    arrangeAutoFitLabel: 'Ajustar tamanhos para caber sem sobrepor',
    arrangePresets: {
      'grid-uniform': {
        name: 'Grade Uniforme',
        desc: 'Alinhamento clássico em grade equilibrada',
      },
      'title-grid': {
        name: 'Título + Grade',
        desc: 'Destaca o texto no topo e organiza o resto abaixo',
      },
      'compact-pack': {
        name: 'Compacto Impressão',
        desc: 'Aproveita ao máximo o papel adesivo',
      },
      'scrapbook-playful': {
        name: 'Scrapbook Fofo',
        desc: 'Disposição intercalada com inclinações suaves',
      },
      'showcase-hero': {
        name: 'Destaque Central',
        desc: 'Arte principal no centro com adesivos ao redor',
      },
      'columns-planner': {
        name: 'Colunas Planner',
        desc: 'Faixas verticais organizadas em colunas',
      },
    },

    batchSizeTitle: 'Padronizar Tamanho de Todos',
    batchSizeSubtitle: 'Aumente ou iguale todos os adesivos juntos de uma vez.',
    batchSizeUniformLabel: 'Tamanho único',
    batchSizeIncludeText: 'Incluir adesivos de texto',
    batchSizePresets: { s: 'P', m: 'M', l: 'G', xl: 'GG' },
    batchScaleDown: 'Diminuir todos (-10%)',
    batchScaleUp: 'Aumentar todos (+10%)',
    matchAllToThisSizeBtn: 'Padronizar todos neste tamanho',
    toastStandardizedSize: (sizePx, cm) =>
      `Todos os adesivos padronizados em ${sizePx}px (~${cm} cm)!`,
    toastScaledAll: (pct) => `Tamanho de todos os adesivos ajustado (${pct})!`,

    toastAdded: (name) => `"${name}" adicionada à cartela!`,
    toastStyleApplied: 'Estilo de borda e corte aplicado em toda a cartela!',
    toastArranged: 'Adesivos organizados em grade sem sobreposição!',
    toastArrangedPreset: (presetName) => `Layout "${presetName}" aplicado à cartela!`,
    toastImported: (title) => `Cartela "${title}" importada!`,
    defaultNewText: 'Meu Adesivo',

    illustrationNames: {
      'cat-teacup': 'Gatinho na Xícara',
      'strawberry-cake': 'Bolo de Morango',
      'bunny-envelope': 'Coelhinho Cartinha',
      'bear-matcha': 'Ursinho Matcha',
      'cloud-rainbow': 'Nuvem Arco-Íris',
    },
    iconNames: {
      'kawaii-heart': 'Coração Fofo',
      'ribbon-bow': 'Laço de Fita',
      'cat-paw': 'Patinha Pastel',
      'love-letter': 'Cartinha Selada',
      'delicate-crown': 'Coroa Doce',
      'daisy-flower': 'Margarida Alegre',
      'pastel-tulip': 'Tulipa de Jardim',
      'butterfly-pastel': 'Borboleta Lavanda',
      'magic-mushroom': 'Cogumelo Encantado',
      'four-leaf-clover': 'Trevo da Sorte',
      'smiling-star': 'Estrela Sorridente',
      'sleepy-cloud': 'Nuvem Sonhadora',
      'crescent-moon': 'Lua Pastel',
      'pastel-rainbow': 'Arco-Íris Suave',
      'sparkle-trio': 'Brilhinhos Mágicos',
      'cute-sun': 'Solzinho Feliz',
      'sweet-cupcake': 'Cupcake Rosa',
      'cozy-mug': 'Caneca Quentinha',
      'cherries-duo': 'Cerejinhas',
      'sweet-strawberry': 'Moranginho',
      'pastel-label-rect': 'Etiqueta Fofa',
      'washi-tape': 'Fita Washi',
      'stamp-frame': 'Moldura Selo',
      'ribbon-banner': 'Faixa Título',
    },
    quickTextLabels: {
      'Feito com Amor': 'Feito com Amor',
      'BOM DIA!': 'BOM DIA!',
      Lembrete: 'Lembrete',
      Prioridade: 'Prioridade',
      'dia lindo': 'dia lindo',
      'Meta Concluída': 'Meta Concluída',
    },
    fontSamples: {
      Fredoka: 'Doce & Fofo',
      'Baloo 2': 'Bom Dia!',
      Comfortaa: 'Planner 2026',
      Quicksand: 'Notas de Hoje',
      Nunito: 'Lista Feliz',
      'Bricolage Grotesque': 'Estúdio Criativo',
      Pacifico: 'Feito com Amor',
      Caveat: 'Lembrete fofo',
      'Patrick Hand': 'Não esquecer!',
      'Playfair Display': 'Edição Especial',
    },
    swatchNames: {
      '#FFFFFF': 'Branco Vinil',
      '#FFF9F0': 'Creme Baunilha',
      '#FCE4EC': 'Rosa Algodão',
      '#FAD1DF': 'Blush Doce',
      '#EFE8FC': 'Lavanda Névoa',
      '#DDD1FA': 'Lilás Suave',
      '#E1F6EC': 'Menta Fresca',
      '#C6EDD9': 'Pistache Claro',
      '#E3F2FD': 'Azul Nuvem',
      '#FFE9DC': 'Pêssego Creme',
      '#FFF5CC': 'Manteiga Doce',
      '#D95B82': 'Framboesa',
      '#7C65B8': 'Ameixa Suave',
      '#6B4E57': 'Cacau Quente',
    },
    starterSheetTitle: 'Cartela Café & Fofuras',
    starterBannerName: 'Título da Cartela',
    starterBannerText: 'Café & Fofuras',
    spaceKeyLabel: 'Espaço',

    gateHeadline: 'Seu estúdio de cartelas de adesivos',
    gateSubtitle:
      'Crie adesivos imprimíveis em 300 DPI e packs digitais individuais com bordas, recorte automático e ilustrações personalizadas.',
    gateFeaturePrint: 'PDF 300 DPI em escala real para imprimir em casa',
    gateFeatureDigital: 'Pack .ZIP individual para GoodNotes, Procreate e Canva',
    gateFeatureCut: 'Bordas de vinil, corte automático e 6 layouts prontos',
    gateKeyTitle: 'Senha de Acesso',
    gateKeySubtitle: 'Digite a senha única incluída na sua compra na Etsy.',
    gateKeyPlaceholder: 'Digite a senha de acesso...',
    gateUnlockBtn: 'Desbloquear Acesso Completo',
    gateUnlocking: 'Validando senha...',
    gateSetupTitle: 'Definir Senha Única (1º acesso)',
    gateSetupSubtitle:
      'Escolha a senha única que você vai entregar às suas clientes na Etsy para liberar o acesso completo.',
    gateSetupPasswordPlaceholder: 'Crie a senha única (mín. 4 caracteres)',
    gateSetupConfirmPlaceholder: 'Confirme a senha única',
    gateSetupBtn: 'Salvar Senha e Entrar',
    gateSetupHint:
      'Para manter esta senha fixa após publicar, salve o mesmo valor em ACCESS_PASSWORD nos Secrets.',
    gateOrDivider: 'ou conheça primeiro',
    gateDemoBtn: 'Testar Demonstração Gratuita',
    gateDemoHint:
      'Explore todo o estúdio e monte sua cartela grátis. Exportações em alta resolução (PDF, ZIP, PNG e SVG) são liberadas com a senha de acesso.',
    gateBuyOnEtsy: 'Adquirir acesso na Etsy',
    gateErrorRequired: 'Digite a senha de acesso para continuar.',
    gateErrorInvalid: 'Senha incorreta. Confira a senha recebida no seu pedido da Etsy.',
    gateErrorWeak: 'A senha precisa ter pelo menos 4 caracteres.',
    gateErrorMismatch: 'As senhas digitadas não coincidem.',
    gateErrorRateLimit: 'Muitas tentativas seguidas. Aguarde um minuto e tente novamente.',
    gateErrorGeneric: 'Não foi possível validar a senha agora. Tente novamente.',

    demoBadgeLabel: 'Demo Gratuita',
    demoUnlockBtn: 'Inserir Senha',
    lockScreenTooltip: 'Voltar para a tela de acesso',
    demoExportLockedTitle: 'Exportação HD exclusiva com senha de acesso',
    demoExportLockedDesc:
      'Você está na demonstração gratuita! Tudo o que você criou na cartela continua salvo — digite a senha da Etsy para liberar PDF 300 DPI, Pack Digital .ZIP, PNG HD e SVG de corte.',
    demoExportUnlockCta: 'Desbloquear com Senha',
    demoSinglePngToast: 'Modo Demo: insira a senha de acesso para baixar PNGs em alta resolução.',
    unlockModalTitle: 'Desbloquear Acesso Completo',
    unlockModalSubtitle: 'Sua cartela atual será preservada com todos os adesivos.',
    toastUnlockedFull: 'Senha validada! Acesso completo liberado.',
    toastPasswordCreated: 'Senha única configurada! Acesso completo liberado.',
  },

  en: {
    renameSheetTooltip: 'Click to rename sticker sheet',
    saving: 'Saving...',
    savedLocally: 'Saved locally',
    undo: 'Undo',
    redo: 'Redo',
    zoomOut: 'Zoom out',
    zoomIn: 'Zoom in',
    fitToScreen: 'Fit to screen',
    cutLines: 'Cut Lines',
    cutLinesTooltip: 'Toggle automatic die-cut contour guides',
    arrange: 'Auto-Grid',
    arrangeTooltip: 'Arrange all stickers neatly without overlap',
    sheets: 'Sheets',
    sheetsTooltip: 'Open My Sheets & local backups',
    shortcuts: 'Shortcuts',
    shortcutsTooltip: 'Customize keyboard shortcuts',
    exportHD: 'Export HD',
    toggleLeftPanel: 'Toggle assets panel',
    toggleRightPanel: 'Toggle inspector panel',

    tabArt: 'Art',
    tabIcons: 'Icons',
    tabText: 'Text',
    tabSheet: 'Sheet',
    tabUpload: 'Upload',
    collapsePanel: 'Minimize panel',
    expandPanel: 'Expand panel',

    starterArtTitle: 'Curated Illustrations',
    starterArtDesc: 'Click to add with vinyl border and automatic cut contour.',
    yourArtTitle: 'Your Illustrations',
    uploadOwnArtBtn: 'Upload custom artwork',

    editableIconsTitle: 'Editable Icons',
    editableIconsDesc: 'Customize fill, detail, and stroke colors in the right panel.',
    searchIconsPlaceholder: 'Search heart, flower, star...',
    allCategories: 'All',
    noIconsFound: (q) => `No icons found for “${q}”.`,
    iconCategories: {
      Fofuras: 'Cute',
      'Flores & Natureza': 'Nature',
      'Céu & Brilhos': 'Sky & Stars',
      'Doces & Café': 'Sweets & Café',
      'Planner & Etiquetas': 'Planner',
    },

    textStickersTitle: 'Text Stickers',
    textStickersDesc: 'Typography with automatic die-cut borders for planners.',
    addNewTextBtn: 'Add new text sticker',
    quickPhrasesTitle: 'Ready-made phrases',
    fontLibraryTitle: 'Font Library',
    fontCategories: {
      Fofa: 'Cute',
      Manuscrita: 'Handwritten',
      Moderna: 'Modern',
      Editorial: 'Editorial',
    },

    paperSizeTitle: 'Sheet Format',
    sheetPatternTitle: 'Background Pattern',
    baseColor: 'Base color',
    patternColor: 'Pattern color',
    patternScale: 'Pattern scale',
    patternOpacity: 'Intensity',
    printGuidesTitle: 'Print & Cut Guides',
    showCutLines: 'Show cut lines',
    showCropMarks: 'Registration marks',
    showMargins: 'Safe print margin',
    presetLabels: {
      a4: { name: 'A4 Sheet', label: '210 × 297 mm · Standard printer' },
      a5: { name: 'A5 Sheet', label: '148 × 210 mm · Half sheet' },
      letter: { name: 'US Letter', label: '216 × 279 mm · US standard' },
      square15: { name: 'Square 15×15', label: '150 × 150 mm · Digital & Planner' },
      kiss10x15: { name: 'Mini 10×15', label: '100 × 150 mm · Photo sticker paper' },
    },
    patterns: {
      solid: 'Solid Color',
      dots: 'Polka Dots',
      'stripes-v': 'Vert. Stripes',
      'stripes-h': 'Horiz. Stripes',
      'stripes-d': 'Diagonal',
      gingham: 'Gingham',
      grid: 'Notebook Grid',
      hearts: 'Hearts',
      stars: 'Little Stars',
      waves: 'Soft Waves',
      transparent: 'Transparent',
    },

    uploadTitle: 'Upload Custom Art',
    uploadDesc: 'Supports transparent PNG, JPG, SVG, or high-res WebP.',
    dropzoneTitle: 'Drop your artwork or click here',
    dropzoneSubtitle: 'Die-cut border and contour applied automatically',
    autoRemoveBgLabel: 'Smart background removal:',
    autoRemoveBgDesc: 'strips white background from JPG illustrations on import.',
    uploadsLibraryTitle: 'Uploaded Library',
    uploadsEmpty: 'Your uploaded artwork stays saved here to reuse anytime.',
    removeFromLibrary: 'Remove from library',

    lockedBadge: 'Locked',
    duplicateSticker: 'Duplicate sticker',
    flipHorizontal: 'Flip horizontally',
    downloadSinglePng: 'Single PNG',
    downloadSinglePngTooltip: 'Download only this sticker as transparent PNG',
    deleteSticker: 'Delete sticker',
    inlineTextHint: 'Click outside or press Esc when done',
    stickersCount: (count) => (count === 1 ? '1 sticker' : `${count} stickers`),

    tabInspector: 'Style & Cut',
    tabLayers: 'Layers',
    typeImage: 'Illustration',
    typeIcon: 'Editable Icon',
    typeText: 'Text',
    lockLayer: 'Lock layer',
    unlockLayer: 'Unlock layer',
    textTypographyTitle: 'Text & Typography',
    fontLabel: 'Font family',
    sizeLabel: 'Size',
    spacingLabel: 'Tracking',
    colorLabel: 'Color',
    iconColorsTitle: 'Icon Colors',
    primaryColor: 'Primary',
    secondaryColor: 'Accent',
    strokeColor: 'Stroke',
    strokeWidth: 'Stroke width',
    bgRemovalTitle: 'Background Cutout',
    bgSensitivity: 'Sensitivity',
    stickerBorderTitle: 'Sticker Border',
    borderThickness: 'Thickness',
    borderColor: 'Border color',
    borderStyles: {
      solid: 'Solid',
      dashed: 'Stitched',
      double: 'Double',
      'pastel-rainbow': 'Rainbow',
    },
    softShadow: 'Soft adhesive lift shadow',
    autoCutTitle: 'Auto Cut-Line',
    cutOffset: 'Cut offset',
    cutGuideColor: 'Guide color',
    cutShapes: {
      'auto-contour': 'Auto Contour',
      circle: 'Circle',
      'rounded-rect': 'Rounded Box',
      heart: 'Heart',
      cloud: 'Cloud',
      scallop: 'Postage Stamp',
    },
    applyToAllBtn: 'Apply border & cut to entire sheet',
    transformTitle: 'Geometry & Transform',
    widthLabel: 'W',
    heightLabel: 'H',
    rotationLabel: 'Rotation',
    opacityLabel: 'Opacity',
    flipH: 'Flip H',
    flipV: 'Flip V',
    selectStickerTitle: 'No sticker selected',
    multiSelectedTitle: (count) => `${count} stickers selected`,
    selectStickerDesc:
      'Select any sticker on the canvas to customize borders, automatic cut contours, colors, and size.',
    multiSelectedDesc:
      'Use shortcuts to duplicate or delete the selection, or select a single item to edit properties.',
    viewAllLayersBtn: (count) => `Manage layers (${count})`,
    layersOrderTitle: 'Layer Stack',
    topToBottom: 'Front → Back',
    layersEmpty: 'Sheet is empty. Add illustrations, icons, or text from the left panel.',
    cutActive: 'Cut on',
    noCut: 'No cut',
    borderShort: 'Border',
    moveUp: 'Move up',
    moveDown: 'Move down',
    rename: 'Rename',
    hideLayer: 'Hide layer',
    showLayer: 'Show layer',
    duplicate: 'Duplicate',
    delete: 'Delete',

    exportTitle: 'Export High-Resolution Sheet',
    exportIncludeCutLines: 'Cut lines',
    exportIncludeCropMarks: 'Registration marks',
    exportTransparentPng: 'Transparent PNG',
    exportDigitalShadows: 'Shadow on digital stickers',
    pdfTitle: 'Print-Ready PDF',
    pdfMeta: '300 DPI · True millimeter scale',
    pdfDesc: 'Ready to print at home on sticker paper or matte vinyl with accurate physical sizing.',
    pdfBtn: 'Download Print PDF',
    pdfDone: '300 DPI print-ready PDF downloaded!',
    zipTitle: 'Individual Digital Pack (.ZIP)',
    zipMeta: 'GoodNotes · Procreate · Canva · WhatsApp',
    zipDesc: 'Exports every sticker as an individual transparent die-cut PNG so you can drag & move each separately.',
    zipBtn: (count) => `Download Digital Pack (${count} PNGs)`,
    zipDone: (count) => `Digital .ZIP pack with ${count} individual stickers downloaded!`,
    pngTitle: 'Full Sheet PNG',
    pngDesc: 'Ultra-crisp full sheet image for sharing, showcasing, or importing into cutting software.',
    pngBtn: 'Download Sheet PNG',
    pngDone: 'High-resolution 300 DPI PNG downloaded!',
    svgTitle: 'Vector Cut-Lines (.SVG)',
    svgMeta: 'Silhouette · Cricut · ScanNCut',
    svgDesc: 'Accurate millimeter-scaled vector contour paths for cutting plotters or precision guides.',
    svgBtn: 'Download Cut SVG',
    svgDone: 'Vector cut-lines SVG downloaded!',
    exportError: 'Export could not be completed. Please try again.',

    shortcutsTitle: 'Customizable Keyboard Shortcuts',
    shortcutsSubtitle: 'Click any shortcut binding to record a new key combination.',
    pressKey: 'Press a key...',
    arrowNudgeTip:
      'Tip: use arrow keys to nudge 1px, or hold Shift + arrows to move 10px at a time.',
    resetDefaults: 'Reset defaults',
    done: 'Done',
    shortcutCategories: {
      Edição: 'Editing',
      Camadas: 'Layers',
      Visualização: 'View',
      Arquivo: 'File',
    },
    shortcutLabels: {
      undo: 'Undo',
      redo: 'Redo',
      duplicate: 'Duplicate sticker',
      delete: 'Delete selected',
      selectAll: 'Select all',
      centerItem: 'Center on sheet',
      bringForward: 'Bring layer forward',
      sendBackward: 'Send layer backward',
      toggleLock: 'Lock / unlock layer',
      toggleCutLines: 'Toggle cut lines',
      zoomIn: 'Zoom in',
      zoomOut: 'Zoom out',
      zoomReset: 'Reset zoom',
      openExport: 'Open HD export',
    },

    mySheetsTitle: 'My Sticker Sheets',
    mySheetsSubtitle: 'Local auto-save · Export JSON backup to move devices',
    savedSheetsTitle: (count) => `Saved Sheets (${count})`,
    importBackup: 'Import backup',
    invalidBackupError: 'Invalid file. Please choose a .mimosheet.json backup.',
    downloadBackupTooltip: 'Download backup file (.mimosheet.json)',
    duplicateSheetTooltip: 'Duplicate sheet',
    deleteSheetTooltip: 'Delete sheet',
    createNewSheetTitle: 'Create New Sheet',
    templateInfo: {
      'pastel-dots': {
        name: 'Blush Polka Dots',
        description: 'Cute A5 sheet with soft pastel dots',
      },
      'mint-gingham': {
        name: 'Mint Picnic Gingham',
        description: 'A4 sheet with delicate gingham check',
      },
      'lavender-stripes': {
        name: 'Lavender Stripes',
        description: 'A5 sheet with soft vertical pastel stripes',
      },
      'digital-clear': {
        name: 'Transparent Digital Pack',
        description: '15×15 square ready for GoodNotes & Procreate',
      },
    },

    arrangeMenuTitle: 'Auto-Layout Presets',
    arrangeMenuSubtitle: 'Pick a ready-made layout to arrange your stickers.',
    arrangeAutoFitLabel: 'Auto-fit sizes to avoid overlap',
    arrangePresets: {
      'grid-uniform': {
        name: 'Uniform Grid',
        desc: 'Classic balanced rows and crisp alignment',
      },
      'title-grid': {
        name: 'Header + Grid',
        desc: 'Places title text on top with a clean grid below',
      },
      'compact-pack': {
        name: 'Print-Saver Pack',
        desc: 'Tight shelf-packing to save sticker paper',
      },
      'scrapbook-playful': {
        name: 'Playful Scrapbook',
        desc: 'Staggered layout with gentle tilted angles',
      },
      'showcase-hero': {
        name: 'Center Hero',
        desc: 'Main artwork centered with stickers around it',
      },
      'columns-planner': {
        name: 'Planner Columns',
        desc: 'Clean vertical columns ideal for planners',
      },
    },

    batchSizeTitle: 'Standardize All Sizes',
    batchSizeSubtitle: 'Resize or unify every sticker on the sheet at once.',
    batchSizeUniformLabel: 'Uniform size',
    batchSizeIncludeText: 'Include text stickers',
    batchSizePresets: { s: 'S', m: 'M', l: 'L', xl: 'XL' },
    batchScaleDown: 'Shrink all (-10%)',
    batchScaleUp: 'Enlarge all (+10%)',
    matchAllToThisSizeBtn: 'Match all stickers to this size',
    toastStandardizedSize: (sizePx, cm) =>
      `All stickers standardized to ${sizePx}px (~${cm} cm)!`,
    toastScaledAll: (pct) => `All stickers scaled (${pct})!`,

    toastAdded: (name) => `"${name}" added to sheet!`,
    toastStyleApplied: 'Border and cut style applied to all stickers!',
    toastArranged: 'Stickers arranged in a clean grid!',
    toastArrangedPreset: (presetName) => `"${presetName}" layout applied!`,
    toastImported: (title) => `Sheet "${title}" imported!`,
    defaultNewText: 'My Sticker',

    illustrationNames: {
      'cat-teacup': 'Teacup Kitten',
      'strawberry-cake': 'Strawberry Cake',
      'bunny-envelope': 'Bunny Letter',
      'bear-matcha': 'Matcha Bear',
      'cloud-rainbow': 'Rainbow Cloud',
    },
    iconNames: {
      'kawaii-heart': 'Cute Heart',
      'ribbon-bow': 'Ribbon Bow',
      'cat-paw': 'Pastel Paw',
      'love-letter': 'Sealed Letter',
      'delicate-crown': 'Sweet Crown',
      'daisy-flower': 'Happy Daisy',
      'pastel-tulip': 'Garden Tulip',
      'butterfly-pastel': 'Lavender Butterfly',
      'magic-mushroom': 'Magic Mushroom',
      'four-leaf-clover': 'Lucky Clover',
      'smiling-star': 'Smiling Star',
      'sleepy-cloud': 'Dreamy Cloud',
      'crescent-moon': 'Pastel Moon',
      'pastel-rainbow': 'Soft Rainbow',
      'sparkle-trio': 'Magic Sparkles',
      'cute-sun': 'Happy Sun',
      'sweet-cupcake': 'Pink Cupcake',
      'cozy-mug': 'Cozy Mug',
      'cherries-duo': 'Sweet Cherries',
      'sweet-strawberry': 'Little Strawberry',
      'pastel-label-rect': 'Cute Label',
      'washi-tape': 'Washi Tape',
      'stamp-frame': 'Stamp Frame',
      'ribbon-banner': 'Ribbon Banner',
    },
    quickTextLabels: {
      'Feito com Amor': 'Made with Love',
      'BOM DIA!': 'GOOD MORNING!',
      Lembrete: 'Reminder',
      Prioridade: 'Priority',
      'dia lindo': 'lovely day',
      'Meta Concluída': 'Goal Achieved',
    },
    fontSamples: {
      Fredoka: 'Sweet & Cute',
      'Baloo 2': 'Good Day!',
      Comfortaa: 'Planner 2026',
      Quicksand: "Today's Notes",
      Nunito: 'Happy List',
      'Bricolage Grotesque': 'Creative Studio',
      Pacifico: 'Made with Love',
      Caveat: 'Cute reminder',
      'Patrick Hand': "Don't forget!",
      'Playfair Display': 'Special Edition',
    },
    swatchNames: {
      '#FFFFFF': 'Vinyl White',
      '#FFF9F0': 'Vanilla Cream',
      '#FCE4EC': 'Cotton Pink',
      '#FAD1DF': 'Sweet Blush',
      '#EFE8FC': 'Lavender Mist',
      '#DDD1FA': 'Soft Lilac',
      '#E1F6EC': 'Fresh Mint',
      '#C6EDD9': 'Light Pistachio',
      '#E3F2FD': 'Cloud Blue',
      '#FFE9DC': 'Peach Cream',
      '#FFF5CC': 'Sweet Butter',
      '#D95B82': 'Raspberry',
      '#7C65B8': 'Soft Plum',
      '#6B4E57': 'Warm Cocoa',
    },
    starterSheetTitle: 'Coffee & Cuties Sheet',
    starterBannerName: 'Sheet Title',
    starterBannerText: 'Coffee & Cuties',
    spaceKeyLabel: 'Space',

    gateHeadline: 'Your custom sticker sheet studio',
    gateSubtitle:
      'Design 300 DPI printable sticker sheets and individual digital packs with die-cut vinyl borders, automatic cut contours, and custom art.',
    gateFeaturePrint: '300 DPI true-scale PDF ready for home printing',
    gateFeatureDigital: 'Individual .ZIP PNG pack for GoodNotes, Procreate & Canva',
    gateFeatureCut: 'Vinyl borders, auto cut-lines & 6 instant layouts',
    gateKeyTitle: 'Access Password',
    gateKeySubtitle: 'Enter the access password included with your Etsy order.',
    gateKeyPlaceholder: 'Enter access password...',
    gateUnlockBtn: 'Unlock Full Access',
    gateUnlocking: 'Verifying password...',
    gateSetupTitle: 'Set Single Access Password (1st run)',
    gateSetupSubtitle:
      'Choose the single password you will share with Etsy buyers to unlock full studio access.',
    gateSetupPasswordPlaceholder: 'Create access password (min. 4 chars)',
    gateSetupConfirmPlaceholder: 'Confirm access password',
    gateSetupBtn: 'Save Password & Enter',
    gateSetupHint:
      'To keep this password permanent after publishing, save the same value in ACCESS_PASSWORD under Secrets.',
    gateOrDivider: 'or preview first',
    gateDemoBtn: 'Try Free Demo',
    gateDemoHint:
      'Explore the full studio and design your sheet for free. High-resolution exports (300 DPI PDF, Digital .ZIP, PNG & SVG) unlock with the access password.',
    gateBuyOnEtsy: 'Get full access on Etsy',
    gateErrorRequired: 'Please enter the access password to continue.',
    gateErrorInvalid: 'Incorrect password. Please check the password from your Etsy order.',
    gateErrorWeak: 'Password must be at least 4 characters long.',
    gateErrorMismatch: 'Passwords do not match.',
    gateErrorRateLimit: 'Too many attempts. Please wait a minute and try again.',
    gateErrorGeneric: 'Could not verify the password right now. Please try again.',

    demoBadgeLabel: 'Free Demo',
    demoUnlockBtn: 'Enter Password',
    lockScreenTooltip: 'Return to entrance screen',
    demoExportLockedTitle: 'HD Exports require the access password',
    demoExportLockedDesc:
      'You are in Free Demo mode! Your current sticker sheet stays completely safe — enter your Etsy access password to unlock 300 DPI PDF, Individual .ZIP pack, HD PNG, and SVG cut-lines.',
    demoExportUnlockCta: 'Unlock with Password',
    demoSinglePngToast: 'Demo Mode: enter the access password to download high-res PNG stickers.',
    unlockModalTitle: 'Unlock Full Studio Access',
    unlockModalSubtitle: 'Your current sticker sheet and edits will stay intact.',
    toastUnlockedFull: 'Password verified! Full access unlocked.',
    toastPasswordCreated: 'Single password saved! Full access unlocked.',
  },
};

function buildBilingualPairs(): [string, string][] {
  const pt = TRANSLATIONS.pt;
  const en = TRANSLATIONS.en;
  const pairs: [string, string][] = [
    [pt.starterBannerName, en.starterBannerName],
    [pt.starterBannerText, en.starterBannerText],
    [pt.defaultNewText, en.defaultNewText],
  ];

  Object.keys(pt.illustrationNames).forEach((k) => {
    pairs.push([pt.illustrationNames[k], en.illustrationNames[k]]);
  });
  Object.keys(pt.iconNames).forEach((k) => {
    pairs.push([pt.iconNames[k], en.iconNames[k]]);
  });
  Object.keys(pt.quickTextLabels).forEach((k) => {
    pairs.push([pt.quickTextLabels[k], en.quickTextLabels[k]]);
  });
  Object.keys(pt.fontSamples).forEach((k) => {
    pairs.push([pt.fontSamples[k], en.fontSamples[k]]);
  });
  return pairs;
}

function buildSheetTitlePairs(): [string, string][] {
  const pt = TRANSLATIONS.pt;
  const en = TRANSLATIONS.en;
  const pairs: [string, string][] = [
    [pt.starterSheetTitle, en.starterSheetTitle],
  ];
  Object.keys(pt.templateInfo).forEach((k) => {
    pairs.push([pt.templateInfo[k].name, en.templateInfo[k].name]);
  });
  return pairs;
}

const ITEM_NAME_PAIRS = buildBilingualPairs();
const SHEET_TITLE_PAIRS = buildSheetTitlePairs();

function translateWithPairs(
  raw: string,
  lang: Language,
  pairs: [string, string][]
): string {
  const trimmed = raw.trim();
  const suffixMatch = trimmed.match(/^(.*?)(\s+\(\d+\))+$/);
  const base = suffixMatch ? suffixMatch[1] : trimmed;
  const suffix = suffixMatch ? trimmed.slice(base.length) : '';

  for (const [ptLabel, enLabel] of pairs) {
    if (base === ptLabel || base === enLabel) {
      return (lang === 'en' ? enLabel : ptLabel) + suffix;
    }
  }
  return raw;
}

export function localizeBuiltInName(rawName: string, lang: Language): string {
  return translateWithPairs(rawName, lang, ITEM_NAME_PAIRS);
}

export function localizeBuiltInSheetTitle(rawTitle: string, lang: Language): string {
  return translateWithPairs(rawTitle, lang, SHEET_TITLE_PAIRS);
}

