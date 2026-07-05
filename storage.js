import AsyncStorage from '@react-native-async-storage/async-storage';
import * as FileSystem from 'expo-file-system';

const HISTORY_KEY = 'farm_machinery_scan_history';
const SCANS_DIR = `${FileSystem.documentDirectory}scans/`;

async function ensureDir() {
  const dirInfo = await FileSystem.getInfoAsync(SCANS_DIR);
  if (!dirInfo.exists) {
    await FileSystem.makeDirectoryAsync(SCANS_DIR, { intermediates: true });
  }
}

// Copies the (often temporary) picker image into permanent app storage
// and appends a history entry. Returns the saved entry.
export async function saveScan(data, tempImageUri) {
  await ensureDir();
  const id = `${Date.now()}`;
  const extension = (tempImageUri.split('.').pop() || 'jpg').split('?')[0];
  const permanentUri = `${SCANS_DIR}${id}.${extension}`;

  let finalUri = tempImageUri;
  try {
    await FileSystem.copyAsync({ from: tempImageUri, to: permanentUri });
    finalUri = permanentUri;
  } catch (e) {
    console.warn('Could not copy image into permanent storage, falling back to original URI', e);
  }

  const entry = {
    id,
    machineName: data.machine_name || 'Unidentified',
    data,
    imageUri: finalUri,
    timestamp: Date.now(),
  };

  const existing = await getScans();
  const updated = [entry, ...existing];
  await AsyncStorage.setItem(HISTORY_KEY, JSON.stringify(updated));
  return entry;
}

export async function getScans() {
  try {
    const raw = await AsyncStorage.getItem(HISTORY_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch (e) {
    console.warn('Failed to load scan history', e);
    return [];
  }
}

export async function deleteScan(id) {
  const existing = await getScans();
  const target = existing.find((s) => s.id === id);
  const updated = existing.filter((s) => s.id !== id);
  await AsyncStorage.setItem(HISTORY_KEY, JSON.stringify(updated));

  if (target?.imageUri) {
    try {
      await FileSystem.deleteAsync(target.imageUri, { idempotent: true });
    } catch (e) {
      // ignore cleanup failures
    }
  }
  return updated;
}

export async function clearHistory() {
  const existing = await getScans();
  await AsyncStorage.removeItem(HISTORY_KEY);
  await Promise.all(
    existing.map((s) =>
      FileSystem.deleteAsync(s.imageUri, { idempotent: true }).catch(() => {})
    )
  );
}
