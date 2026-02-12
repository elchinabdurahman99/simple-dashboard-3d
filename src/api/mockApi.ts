import type { Designer, DesignObject } from '../types';

const STORAGE_KEY = 'simple-dashboard-3d-data';
const NETWORK_DELAY_MS = 400;

interface PersistedState {
  designers: Designer[];
  objects: DesignObject[];
}

function loadInitialState(): PersistedState {
  if (typeof window === 'undefined') {
    return { designers: [], objects: [] };
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return { designers: [], objects: [] };
    }
    const parsed = JSON.parse(raw) as PersistedState;
    return {
      designers: parsed.designers ?? [],
      objects: parsed.objects ?? []
    };
  } catch {
    return { designers: [], objects: [] };
  }
}

let state: PersistedState = loadInitialState();

function persist() {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // ignore storage errors
  }
}

function delay<T>(result: T, fail = false): Promise<T> {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      if (fail) {
        reject(result);
      } else {
        resolve(result);
      }
    }, NETWORK_DELAY_MS);
  });
}

function createId() {
  return crypto.randomUUID ? crypto.randomUUID() : Math.random().toString(36).slice(2);
}

export async function getDesigners(): Promise<Designer[]> {
  return delay(structuredClone(state.designers));
}

export async function createDesigner(input: Pick<Designer, 'fullName' | 'workingHours'>): Promise<Designer> {
  const newDesigner: Designer = {
    id: createId(),
    fullName: input.fullName,
    workingHours: input.workingHours
  };
  state = {
    ...state,
    designers: [...state.designers, newDesigner]
  };
  persist();
  return delay(structuredClone(newDesigner));
}

export async function updateDesigner(id: string, updates: Partial<Omit<Designer, 'id'>>): Promise<Designer> {
  const idx = state.designers.findIndex((d) => d.id === id);
  if (idx === -1) {
    return delay<never>(new Error('Designer not found') as never, true);
  }
  const updated: Designer = { ...state.designers[idx], ...updates };
  state = {
    ...state,
    designers: state.designers.map((d) => (d.id === id ? updated : d))
  };
  persist();
  return delay(structuredClone(updated));
}

export async function getObjects(): Promise<DesignObject[]> {
  return delay(structuredClone(state.objects));
}

export async function createObject(input: Omit<DesignObject, 'id'>): Promise<DesignObject> {
  const newObject: DesignObject = {
    ...input,
    id: createId()
  };
  state = {
    ...state,
    objects: [...state.objects, newObject]
  };
  persist();
  return delay(structuredClone(newObject));
}

export async function updateObject(id: string, updates: Partial<Omit<DesignObject, 'id'>>): Promise<DesignObject> {
  const idx = state.objects.findIndex((o) => o.id === id);
  if (idx === -1) {
    return delay<never>(new Error('Object not found') as never, true);
  }
  const updated: DesignObject = { ...state.objects[idx], ...updates };
  state = {
    ...state,
    objects: state.objects.map((o) => (o.id === id ? updated : o))
  };
  persist();
  return delay(structuredClone(updated));
}

export async function deleteObject(id: string): Promise<void> {
  state = {
    ...state,
    objects: state.objects.filter((o) => o.id !== id)
  };
  persist();
  return delay(undefined as void);
}

