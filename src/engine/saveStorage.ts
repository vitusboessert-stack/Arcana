import { STORE_KEY, OLD_STORE_KEY, type HeroSave } from '../types/arcana';
import { serializeSave, storedDay } from './saveDraft';

export const BACKUP_KEY = STORE_KEY + '-backup';
const deltaKey = (key: string) => key + '-changes';
type Fields = Record<string, string>;
type Snapshot = { id: string; text: string; fields: Fields };
type Write = { base: Snapshot; changes: string | null };
let checkpoint: Snapshot | undefined;
let pending: Write | undefined;
let mirror: Write | undefined;
let scheduled = false;

// Compare JSON values, not object identity: game transactions clone mutable fields.
// A changed day replaces only that record, including edits to older journal entries.
function split(save: HeroSave): Fields {
  const fields: Fields = Object.create(null);
  for (const [name, value] of Object.entries(save)) {
    if (name === 'dailyHistory' || value === undefined) continue;
    if (name === 'habits' || name === 'todos') {
      fields[name + ':length'] = String(save[name].length);
      save[name].forEach((task, index) => {
        fields[name + ':' + index] = JSON.stringify(task);
      });
    } else fields[name] = JSON.stringify(value);
  }
  for (const [date, record] of Object.entries(save.dailyHistory)) {
    if (record !== undefined) fields['day:' + date] = storedDay(save, record);
  }
  return fields;
}

function plan(save: HeroSave): Write {
  const large = Object.keys(save.dailyHistory).length >= 365;
  if (large && checkpoint?.id) {
    const fields = split(save);
    const entries: [string, string | null][] = [];
    for (const key of Object.keys(fields)) {
      if (fields[key] !== checkpoint.fields[key]) entries.push([key, fields[key]]);
    }
    for (const key of Object.keys(checkpoint.fields)) {
      if (!(key in fields)) entries.push([key, null]);
    }
    const changes = JSON.stringify({id: checkpoint.id, entries});
    if (changes.length < checkpoint.text.length / 2) return {base: checkpoint, changes};
  }
  const json = serializeSave(save);
  const id = large ? Array.from(crypto.getRandomValues(new Uint32Array(4))).join('-') : '';
  const text = id ? json.slice(0,-1) + ',"_checkpoint":"' + id + '"}' : json;
  return {base: {id, text, fields: large ? split(save) : {}}, changes: null};
}

export function readStored(key: string) {
  const text = localStorage.getItem(key);
  if (!text) return null;
  const raw = JSON.parse(text);
  if (!raw?._checkpoint) return raw;
  const id = raw._checkpoint;
  delete raw._checkpoint;
  const patch = localStorage.getItem(deltaKey(key));
  if (!patch) return raw;
  const {id: parent, entries} = JSON.parse(patch);
  if (id !== parent) return raw;
  for (const [path, value] of entries) {
    const [group, suffix] = path.split(':');
    const tasks = group === 'todos' || group === 'habits';
    if (tasks && !/^(length|[0-9]+)$/.test(suffix)) throw new Error('Invalid task field');
    const target = tasks ? raw[group] : group === 'day' ? raw.dailyHistory : raw;
    const name = tasks || group === 'day' ? suffix : path;
    if (name === '__proto__' || name === '_checkpoint') throw new Error('Invalid save field');
    if (value === null) delete target[name];
    else target[name] = JSON.parse(value);
  }
  return raw;
}

function put(key: string, value: string | null) {
  if (localStorage.getItem(key) === value) return;
  if (value === null) localStorage.removeItem(key);
  else localStorage.setItem(key, value);
}

function write(key: string, {base, changes}: Write) {
  // A new checkpoint is self-contained. A stale delta cannot attach to it.
  put(key, base.text);
  if (changes !== null || localStorage.getItem(deltaKey(key))) put(deltaKey(key), changes);
}

export function flushBackup() {
  if (!mirror) return;
  try {
    // A different tab may already have committed a newer checkpoint.
    if (localStorage.getItem(STORE_KEY) === mirror.base.text &&
        (localStorage.getItem(deltaKey(STORE_KEY)) ?? null) === mirror.changes) {
      write(BACKUP_KEY, mirror);
    }
    mirror = undefined;
  } catch { /* Keep the primary under storage pressure. */ }
}

function scheduleBackup(write: Write) {
  mirror = write;
  if (!write.changes || typeof window === 'undefined' || document.hidden) return flushBackup();
  if (scheduled) return;
  scheduled = true;
  const run = () => { scheduled = false; flushBackup(); };
  if (window.requestIdleCallback) window.requestIdleCallback(run, {timeout: 1000});
  else setTimeout(run, 100);
}

export function flushSave() {
  if (!pending) return;
  try {
    try {
      write(STORE_KEY, pending);
    } catch (error) {
      if (!(error instanceof DOMException) || error.name !== 'QuotaExceededError') throw error;
      localStorage.removeItem(BACKUP_KEY);
      localStorage.removeItem(deltaKey(BACKUP_KEY));
      write(STORE_KEY, pending);
    }
    checkpoint = pending.base.id ? pending.base : undefined;
    const committed = pending;
    pending = undefined;
    scheduleBackup(committed);
  } catch (error) {
    console.warn('Save pending', error);
  }
}

export function storeSave(save: HeroSave) {
  pending = plan(save);
  flushSave();
}

export function hasPendingSave() { return !!pending; }

export function clearSave() {
  pending = mirror = checkpoint = undefined;
  for (const key of [BACKUP_KEY, OLD_STORE_KEY, STORE_KEY, deltaKey(STORE_KEY), deltaKey(BACKUP_KEY)]) {
    localStorage.removeItem(key);
  }
}
