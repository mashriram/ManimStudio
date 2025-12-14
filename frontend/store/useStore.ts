import { create } from 'zustand';
import { v4 as uuidv4 } from 'uuid';

export interface ManimObject {
  id: string;
  type: string;
  left: number;
  top: number;
  width: number;
  height: number;
  scaleX: number;
  scaleY: number;
  angle: number;
  fill: string;
  stroke: string;
  strokeWidth: number;
  text?: string;
  fontSize?: number;
  fontFamily?: string;
  textAlign?: string;
  isBullet?: boolean;
  src?: string;
  animationType: string;
    duration: number;
    tableData?: string[][];
}

export interface Slide {
  id: string;
  objects: ManimObject[];
  videoUrl?: string;
  jsonUrl?: string;
}

interface StoreState {
  slides: Slide[];
  currentSlideIndex: number;
  activeObjectId: string | null;
  isGlobalRendering: boolean;
  
  // History
  past: Slide[][];
  future: Slide[][];
  version: number; // Used to force canvas redraw on Undo/Redo

  // Actions
  addSlide: () => void;
  deleteSlide: (index: number) => void;
  selectSlide: (index: number) => void;
  updateSlideObjects: (objects: ManimObject[], saveToHistory?: boolean) => void;
  setActiveObject: (id: string | null) => void;
  updateObjectProp: (id: string, prop: keyof ManimObject, value: any) => void;
  setSlideVideo: (slideId: string, videoUrl: string, jsonUrl: string) => void;
  setGlobalRendering: (val: boolean) => void;
  undo: () => void;
  redo: () => void;
  reorderObject: (fromIdx: number, toIdx: number) => void;
}

export const useStore = create<StoreState>((set) => ({
  slides: [{ id: uuidv4(), objects: [] }],
  currentSlideIndex: 0,
  activeObjectId: null,
  isGlobalRendering: false,
  past: [],
  future: [],
  version: 0,

  addSlide: () => set((state) => ({
    slides: [...state.slides, { id: uuidv4(), objects: [] }],
    currentSlideIndex: state.slides.length
  })),

  deleteSlide: (index) => set((state) => {
    if (state.slides.length <= 1) return state;
    const newSlides = state.slides.filter((_, i) => i !== index);
    return {
      slides: newSlides,
      currentSlideIndex: Math.min(state.currentSlideIndex, newSlides.length - 1)
    };
  }),

  selectSlide: (index) => set({ currentSlideIndex: index, activeObjectId: null }),

  updateSlideObjects: (objects, saveToHistory = true) => set((state) => {
    const newSlides = [...state.slides];
    newSlides[state.currentSlideIndex] = { ...newSlides[state.currentSlideIndex], objects };
    
    if (saveToHistory) {
        return {
            slides: newSlides,
            past: [...state.past, state.slides],
            future: [],
            version: state.version + 1
        };
    }
    return { slides: newSlides };
  }),

  setActiveObject: (id) => set({ activeObjectId: id }),

  updateObjectProp: (id, prop, value) => set((state) => {
    const newSlides = [...state.slides];
    const slide = newSlides[state.currentSlideIndex];
    slide.objects = slide.objects.map(obj => obj.id === id ? { ...obj, [prop]: value } : obj);
    return { slides: newSlides };
  }),

  setSlideVideo: (slideId, videoUrl, jsonUrl) => set((state) => ({
    slides: state.slides.map(s => s.id === slideId ? { ...s, videoUrl, jsonUrl } : s)
  })),

  setGlobalRendering: (val) => set({ isGlobalRendering: val }),

  undo: () => set((state) => {
      if (state.past.length === 0) return state;
      const previous = state.past[state.past.length - 1];
      const newPast = state.past.slice(0, -1);
      return {
          slides: previous,
          past: newPast,
          future: [state.slides, ...state.future],
          version: state.version + 1 // Forces canvas redraw
      };
  }),

  redo: () => set((state) => {
      if (state.future.length === 0) return state;
      const next = state.future[0];
      const newFuture = state.future.slice(1);
      return {
          slides: next,
          past: [...state.past, state.slides],
          future: newFuture,
          version: state.version + 1 // Forces canvas redraw
      };
  }),

  reorderObject: (fromIdx, toIdx) => set((state) => {
      const newSlides = [...state.slides];
      const objects = [...newSlides[state.currentSlideIndex].objects];
      const [moved] = objects.splice(fromIdx, 1);
      objects.splice(toIdx, 0, moved);
      newSlides[state.currentSlideIndex].objects = objects;
      return { 
          slides: newSlides,
          version: state.version + 1 // Force redraw to update stacking order
      };
  })
}));