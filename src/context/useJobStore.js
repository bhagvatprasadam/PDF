import { create } from 'zustand';

export const useJobStore = create((set, get) => ({
  files: [], // array of objects { id, file, originalName, filepath, size, mimeType, progress }
  activeTool: null, // current active tool path name, e.g. 'resize', 'merge'
  settings: {}, // dynamic settings for the active tool
  currentJob: null, // currently processing job object
  isUploading: false,
  uploadProgress: 0,
  
  // Setters
  setFiles: (files) => set({ files }),
  addFiles: (newFiles) => set((state) => ({ files: [...state.files, ...newFiles] })),
  removeFile: (id) => set((state) => ({ files: state.files.filter(f => f.id !== id) })),
  clearFiles: () => set({ files: [], currentJob: null, uploadProgress: 0, isUploading: false }),
  
  setActiveTool: (activeTool) => set({ activeTool, settings: get().getDefaultSettings(activeTool) }),
  updateSettings: (newSettings) => set((state) => ({ settings: { ...state.settings, ...newSettings } })),
  
  setCurrentJob: (currentJob) => set({ currentJob }),
  setIsUploading: (isUploading) => set({ isUploading }),
  setUploadProgress: (uploadProgress) => set({ uploadProgress }),

  // Default settings helper for each tool
  getDefaultSettings: (tool) => {
    switch (tool) {
      case 'resize':
        return { width: 800, height: 600, maintainAspectRatio: true };
      case 'crop':
        return { left: 0, top: 0, width: 400, height: 400 };
      case 'compress':
        return { quality: 75 };
      case 'convert':
        return { targetFormat: 'png' };
      case 'watermark':
        return { watermarkType: 'text', text: 'CONFIDENTIAL', color: '#ffffff', fontSize: 48, opacity: 0.5, angle: -30, position: 'center' };
      case 'rotate':
        return { angle: 90 };
      case 'flip':
        return { direction: 'horizontal' };
      case 'split':
        return { pageRange: '1' };
      case 'protect':
        return { password: '' };
      default:
        return {};
    }
  }
}));
