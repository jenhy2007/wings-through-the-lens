import { openDB, DBSchema, IDBPDatabase } from 'idb';
import { BirdSpecies } from '../types/bird';
import { SAMPLE_SPECIES } from '../data/sampleSpecies';

interface WingsDB extends DBSchema {
  species: {
    key: string;
    value: BirdSpecies;
    indexes: { 'by-category': string; 'by-name': string };
  };
  meta: {
    key: string;
    value: { key: string; value: string | boolean | number };
  };
}

const DB_NAME = 'wings-through-the-lens-db';
const DB_VERSION = 1;

let dbPromise: Promise<IDBPDatabase<WingsDB>> | null = null;

function getDb(): Promise<IDBPDatabase<WingsDB>> {
  if (!dbPromise) {
    dbPromise = openDB<WingsDB>(DB_NAME, DB_VERSION, {
      upgrade(db) {
        if (!db.objectStoreNames.contains('species')) {
          const store = db.createObjectStore('species', { keyPath: 'id' });
          store.createIndex('by-category', 'category');
          store.createIndex('by-name', 'commonName');
        }
        if (!db.objectStoreNames.contains('meta')) {
          db.createObjectStore('meta', { keyPath: 'key' });
        }
      },
    });
  }
  return dbPromise;
}

export async function initDbAndLoadSpecies(): Promise<BirdSpecies[]> {
  const db = await getDb();
  const seededFlag = await db.get('meta', 'samplesSeeded');
  const existing = await db.getAll('species');

  if (!seededFlag && existing.length === 0) {
    const tx = db.transaction(['species', 'meta'], 'readwrite');
    for (const bird of SAMPLE_SPECIES) {
      await tx.objectStore('species').put(bird);
    }
    await tx.objectStore('meta').put({ key: 'samplesSeeded', value: true });
    await tx.done;
    return SAMPLE_SPECIES.slice().sort((a, b) => a.commonName.localeCompare(b.commonName));
  }

  return existing.sort((a, b) => a.commonName.localeCompare(b.commonName));
}

export async function saveSpecies(species: BirdSpecies): Promise<void> {
  const db = await getDb();
  await db.put('species', species);
}

export async function saveMultipleSpecies(list: BirdSpecies[]): Promise<void> {
  const db = await getDb();
  const tx = db.transaction('species', 'readwrite');
  for (const bird of list) {
    await tx.store.put(bird);
  }
  await tx.done;
}

export async function deleteSpeciesById(id: string): Promise<void> {
  const db = await getDb();
  await db.delete('species', id);
}

export async function replaceAllSpecies(list: BirdSpecies[]): Promise<void> {
  const db = await getDb();
  const tx = db.transaction(['species', 'meta'], 'readwrite');
  await tx.objectStore('species').clear();
  for (const bird of list) {
    await tx.objectStore('species').put(bird);
  }
  await tx.objectStore('meta').put({ key: 'samplesSeeded', value: true });
  await tx.done;
}

export async function restoreSampleSpecies(): Promise<BirdSpecies[]> {
  const db = await getDb();
  const tx = db.transaction(['species', 'meta'], 'readwrite');
  for (const bird of SAMPLE_SPECIES) {
    await tx.objectStore('species').put(bird);
  }
  await tx.objectStore('meta').put({ key: 'samplesSeeded', value: true });
  await tx.done;
  const all = await db.getAll('species');
  return all.sort((a, b) => a.commonName.localeCompare(b.commonName));
}
