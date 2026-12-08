import { ShortcutActionId, ShortcutBinding, ShortcutMap } from '../types/sticker';

export const DEFAULT_SHORTCUTS: ShortcutMap = {
  undo: {
    id: 'undo',
    label: 'Desfazer',
    category: 'Edição',
    key: 'z',
    ctrl: true,
  },
  redo: {
    id: 'redo',
    label: 'Refazer',
    category: 'Edição',
    key: 'z',
    ctrl: true,
    shift: true,
  },
  duplicate: {
    id: 'duplicate',
    label: 'Duplicar adesivo',
    category: 'Edição',
    key: 'd',
    ctrl: true,
  },
  delete: {
    id: 'delete',
    label: 'Excluir selecionado',
    category: 'Edição',
    key: 'Delete',
  },
  selectAll: {
    id: 'selectAll',
    label: 'Selecionar tudo',
    category: 'Edição',
    key: 'a',
    ctrl: true,
  },
  centerItem: {
    id: 'centerItem',
    label: 'Centralizar na folha',
    category: 'Edição',
    key: 'c',
    alt: true,
  },
  bringForward: {
    id: 'bringForward',
    label: 'Trazer camada para frente',
    category: 'Camadas',
    key: ']',
  },
  sendBackward: {
    id: 'sendBackward',
    label: 'Enviar camada para trás',
    category: 'Camadas',
    key: '[',
  },
  toggleLock: {
    id: 'toggleLock',
    label: 'Bloquear / desbloquear camada',
    category: 'Camadas',
    key: 'l',
    ctrl: true,
  },
  toggleCutLines: {
    id: 'toggleCutLines',
    label: 'Mostrar / ocultar linhas de corte',
    category: 'Visualização',
    key: 'k',
  },
  zoomIn: {
    id: 'zoomIn',
    label: 'Aumentar zoom',
    category: 'Visualização',
    key: '=',
  },
  zoomOut: {
    id: 'zoomOut',
    label: 'Diminuir zoom',
    category: 'Visualização',
    key: '-',
  },
  zoomReset: {
    id: 'zoomReset',
    label: 'Ajustar zoom (100%)',
    category: 'Visualização',
    key: '0',
  },
  openExport: {
    id: 'openExport',
    label: 'Abrir exportação HD',
    category: 'Arquivo',
    key: 'e',
    ctrl: true,
  },
};

export function formatShortcut(
  binding: ShortcutBinding,
  spaceLabel = 'Espaço'
): string {
  const parts: string[] = [];
  if (binding.ctrl) parts.push('Ctrl');
  if (binding.alt) parts.push('Alt');
  if (binding.shift) parts.push('Shift');

  const keyDisplayMap: Record<string, string> = {
    Delete: 'Del',
    Backspace: 'Backspace',
    Escape: 'Esc',
    ' ': spaceLabel,
    ArrowUp: '↑',
    ArrowDown: '↓',
    ArrowLeft: '←',
    ArrowRight: '→',
  };

  const displayKey =
    keyDisplayMap[binding.key] ||
    (binding.key.length === 1 ? binding.key.toUpperCase() : binding.key);
  parts.push(displayKey);
  return parts.join(' + ');
}

export function matchesShortcut(
  event: KeyboardEvent,
  binding: ShortcutBinding
): boolean {
  const ctrlPressed = event.ctrlKey || event.metaKey;
  const wantCtrl = Boolean(binding.ctrl);
  const wantShift = Boolean(binding.shift);
  const wantAlt = Boolean(binding.alt);

  if (ctrlPressed !== wantCtrl) return false;
  if (event.shiftKey !== wantShift) return false;
  if (event.altKey !== wantAlt) return false;

  // Support Backspace as an ergonomic alias when Delete is bound without modifiers
  if (
    binding.key === 'Delete' &&
    !wantCtrl &&
    !wantAlt &&
    !wantShift &&
    (event.key === 'Delete' || event.key === 'Backspace')
  ) {
    return true;
  }

  return event.key.toLowerCase() === binding.key.toLowerCase();
}

export function mergeWithDefaultShortcuts(
  saved?: Partial<ShortcutMap> | null
): ShortcutMap {
  if (!saved) return { ...DEFAULT_SHORTCUTS };
  const merged = { ...DEFAULT_SHORTCUTS };
  (Object.keys(DEFAULT_SHORTCUTS) as ShortcutActionId[]).forEach((id) => {
    if (saved[id]) {
      merged[id] = {
        ...DEFAULT_SHORTCUTS[id],
        ...saved[id],
        id,
      };
    }
  });
  return merged;
}
