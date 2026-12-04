import Storage from 'expo-sqlite/kv-store';

/** Small synchronous JSON storage on top of expo-sqlite's key-value store. */
export function readJSON<T>(key: string, fallback: T): T {
  try {
    const raw = Storage.getItemSync(key);
    return raw ? { ...fallback, ...JSON.parse(raw) } : fallback;
  } catch {
    return fallback;
  }
}

export function writeJSON(key: string, value: unknown) {
  try {
    Storage.setItemSync(key, JSON.stringify(value));
  } catch {
    // Persistence is best effort: the game keeps working in memory.
  }
}
