import { RoomHistoryEntry } from "./roomService";

const SOLO_HISTORY_KEY = "valoreta_solo_history";
const SOLO_WEAPON_HISTORY_KEY = "valoreta_solo_weapon_history";
const SOLO_HISTORY_LIMIT = 5;

const listeners = new Set<() => void>();
const weaponListeners = new Set<() => void>();

function read(key: string): RoomHistoryEntry[] {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as RoomHistoryEntry[];
    return Array.isArray(parsed) ? parsed : [];
  } catch (err) {
    console.error("Falha ao ler histórico solo", err);
    return [];
  }
}

function write(key: string, entries: RoomHistoryEntry[]) {
  try {
    localStorage.setItem(
      key,
      JSON.stringify(entries.slice(0, SOLO_HISTORY_LIMIT))
    );
  } catch (err) {
    console.error("Falha ao salvar histórico solo", err);
  }
}

function notify(targetListeners: Set<() => void>) {
  targetListeners.forEach((listener) => listener());
}

export function loadSoloHistory(): RoomHistoryEntry[] {
  return read(SOLO_HISTORY_KEY);
}

export function recordSoloHistory(entry: RoomHistoryEntry): void {
  const existing = read(SOLO_HISTORY_KEY).filter((e) => e.historyId !== entry.historyId);
  write(SOLO_HISTORY_KEY, [entry, ...existing]);
  notify(listeners);
}

export function subscribeSoloHistory(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function loadSoloWeaponHistory(): RoomHistoryEntry[] {
  return read(SOLO_WEAPON_HISTORY_KEY);
}

export function recordSoloWeaponHistory(entry: RoomHistoryEntry): void {
  const existing = read(SOLO_WEAPON_HISTORY_KEY).filter((e) => e.historyId !== entry.historyId);
  write(SOLO_WEAPON_HISTORY_KEY, [entry, ...existing]);
  notify(weaponListeners);
}

export function subscribeSoloWeaponHistory(listener: () => void): () => void {
  weaponListeners.add(listener);
  return () => {
    weaponListeners.delete(listener);
  };
}
