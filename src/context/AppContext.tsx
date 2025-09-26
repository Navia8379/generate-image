import React, { createContext, useContext, useReducer, ReactNode } from 'react';
import { AppState, AppMode, UploadedImage, GeneratedImage } from '../types';

// 初始状态
const initialState: AppState = {
  mode: 'outfit',
  isGenerating: false,
  personImage: null,
  referenceImages: [],
  originalImage: null,
  prompt: '',
  stylePrompt: '',
  selectedStyles: [],
  generatedImages: [],
  currentImageIndex: 0,
};

// Action 类型
type AppAction =
  | { type: 'SET_MODE'; payload: AppMode }
  | { type: 'SET_GENERATING'; payload: boolean }
  | { type: 'SET_PERSON_IMAGE'; payload: UploadedImage | null }
  | { type: 'ADD_REFERENCE_IMAGE'; payload: UploadedImage }
  | { type: 'REMOVE_REFERENCE_IMAGE'; payload: string }
  | { type: 'SET_ORIGINAL_IMAGE'; payload: UploadedImage | null }
  | { type: 'SET_PROMPT'; payload: string }
  | { type: 'SET_STYLE_PROMPT'; payload: string }
  | { type: 'TOGGLE_STYLE'; payload: string }
  | { type: 'ADD_GENERATED_IMAGES'; payload: GeneratedImage[] }
  | { type: 'SET_CURRENT_IMAGE_INDEX'; payload: number }
  | { type: 'CLEAR_ALL' };

// Reducer
function appReducer(state: AppState, action: AppAction): AppState {
  switch (action.type) {
    case 'SET_MODE':
      return { ...state, mode: action.payload };
    
    case 'SET_GENERATING':
      return { ...state, isGenerating: action.payload };
    
    case 'SET_PERSON_IMAGE':
      return { ...state, personImage: action.payload };
    
    case 'ADD_REFERENCE_IMAGE':
      if (state.referenceImages.length >= 5) return state;
      return { 
        ...state, 
        referenceImages: [...state.referenceImages, action.payload] 
      };
    
    case 'REMOVE_REFERENCE_IMAGE':
      return {
        ...state,
        referenceImages: state.referenceImages.filter(img => img.id !== action.payload)
      };
    
    case 'SET_ORIGINAL_IMAGE':
      return { ...state, originalImage: action.payload };
    
    case 'SET_PROMPT':
      return { ...state, prompt: action.payload };
    
    case 'SET_STYLE_PROMPT':
      return { ...state, stylePrompt: action.payload };
    
    case 'TOGGLE_STYLE':
      const styles = state.selectedStyles;
      const isSelected = styles.includes(action.payload);
      return {
        ...state,
        selectedStyles: isSelected
          ? styles.filter(style => style !== action.payload)
          : [...styles, action.payload]
      };
    
    case 'ADD_GENERATED_IMAGES':
      return {
        ...state,
        generatedImages: [...action.payload, ...state.generatedImages],
        currentImageIndex: 0
      };
    
    case 'SET_CURRENT_IMAGE_INDEX':
      return { ...state, currentImageIndex: action.payload };
    
    case 'CLEAR_ALL':
      return {
        ...initialState,
        mode: state.mode
      };
    
    default:
      return state;
  }
}

// Context
interface AppContextType {
  state: AppState;
  dispatch: React.Dispatch<AppAction>;
  // 便捷方法
  setMode: (mode: AppMode) => void;
  setGenerating: (generating: boolean) => void;
  setPersonImage: (image: UploadedImage | null) => void;
  addReferenceImage: (image: UploadedImage) => void;
  removeReferenceImage: (id: string) => void;
  setOriginalImage: (image: UploadedImage | null) => void;
  setPrompt: (prompt: string) => void;
  setStylePrompt: (prompt: string) => void;
  toggleStyle: (style: string) => void;
  addGeneratedImages: (images: GeneratedImage[]) => void;
  setCurrentImageIndex: (index: number) => void;
  clearAll: () => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

// Provider 组件
interface AppProviderProps {
  children: ReactNode;
}

export function AppProvider({ children }: AppProviderProps) {
  const [state, dispatch] = useReducer(appReducer, initialState);

  // 便捷方法
  const setMode = (mode: AppMode) => dispatch({ type: 'SET_MODE', payload: mode });
  const setGenerating = (generating: boolean) => dispatch({ type: 'SET_GENERATING', payload: generating });
  const setPersonImage = (image: UploadedImage | null) => dispatch({ type: 'SET_PERSON_IMAGE', payload: image });
  const addReferenceImage = (image: UploadedImage) => dispatch({ type: 'ADD_REFERENCE_IMAGE', payload: image });
  const removeReferenceImage = (id: string) => dispatch({ type: 'REMOVE_REFERENCE_IMAGE', payload: id });
  const setOriginalImage = (image: UploadedImage | null) => dispatch({ type: 'SET_ORIGINAL_IMAGE', payload: image });
  const setPrompt = (prompt: string) => dispatch({ type: 'SET_PROMPT', payload: prompt });
  const setStylePrompt = (prompt: string) => dispatch({ type: 'SET_STYLE_PROMPT', payload: prompt });
  const toggleStyle = (style: string) => dispatch({ type: 'TOGGLE_STYLE', payload: style });
  const addGeneratedImages = (images: GeneratedImage[]) => dispatch({ type: 'ADD_GENERATED_IMAGES', payload: images });
  const setCurrentImageIndex = (index: number) => dispatch({ type: 'SET_CURRENT_IMAGE_INDEX', payload: index });
  const clearAll = () => dispatch({ type: 'CLEAR_ALL' });

  const value: AppContextType = {
    state,
    dispatch,
    setMode,
    setGenerating,
    setPersonImage,
    addReferenceImage,
    removeReferenceImage,
    setOriginalImage,
    setPrompt,
    setStylePrompt,
    toggleStyle,
    addGeneratedImages,
    setCurrentImageIndex,
    clearAll,
  };

  return (
    <AppContext.Provider value={value}>
      {children}
    </AppContext.Provider>
  );
}

// Hook
export function useApp() {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
}

