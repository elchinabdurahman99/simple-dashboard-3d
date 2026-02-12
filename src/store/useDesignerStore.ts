import { create } from 'zustand';
import type { Designer, DesignObject } from '../types';
import { getDesigners, getObjects, createDesigner, createObject, updateObject } from '../api/mockApi';

interface DesignerStoreState {
  designers: Designer[];
  objects: DesignObject[];
  loading: boolean;
  error?: string;
  selectedObjectId?: string;
  initialized: boolean;
  loadAll: () => Promise<void>;
  addDesigner: (input: Pick<Designer, 'fullName' | 'workingHours'>) => Promise<void>;
  addObject: (input: Omit<DesignObject, 'id'>) => Promise<DesignObject | undefined>;
  updateObjectById: (id: string, updates: Partial<Omit<DesignObject, 'id' | 'position'>> & { position?: DesignObject['position'] }) => Promise<void>;
  setSelectedObject: (id?: string) => void;
}

export const useDesignerStore = create<DesignerStoreState>((set, get) => ({
  designers: [],
  objects: [],
  loading: false,
  error: undefined,
  selectedObjectId: undefined,
  initialized: false,
  async loadAll() {
    if (get().loading) return;
    set({ loading: true, error: undefined });
    try {
      const [designers, objects] = await Promise.all([getDesigners(), getObjects()]);
      set({ designers, objects, loading: false, initialized: true });
    } catch (e) {
      const message = e instanceof Error ? e.message : 'Failed to load data';
      set({ error: message, loading: false });
    }
  },
  async addDesigner(input) {
    set({ error: undefined });
    try {
      const newDesigner = await createDesigner(input);
      set((state) => ({
        designers: [...state.designers, newDesigner]
      }));
    } catch (e) {
      const message = e instanceof Error ? e.message : 'Failed to create designer';
      set({ error: message });
    }
  },
  async addObject(input) {
    set({ error: undefined });
    try {
      const newObject = await createObject(input);
      set((state) => ({
        objects: [...state.objects, newObject]
      }));
      return newObject;
    } catch (e) {
      const message = e instanceof Error ? e.message : 'Failed to create object';
      set({ error: message });
      return undefined;
    }
  },
  async updateObjectById(id, updates) {
    set({ error: undefined });
    try {
      const updated = await updateObject(id, updates);
      set((state) => ({
        objects: state.objects.map((o) => (o.id === id ? updated : o))
      }));
    } catch (e) {
      const message = e instanceof Error ? e.message : 'Failed to update object';
      set({ error: message });
    }
  },
  setSelectedObject(id) {
    set({ selectedObjectId: id });
  }
}));

