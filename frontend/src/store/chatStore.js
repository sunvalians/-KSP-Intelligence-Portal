import { create } from 'zustand';

export const useChatStore = create((set) => ({
  language: 'en', // 'en' or 'hi'

  setLanguage: (lang) => set({ language: lang }),
  
  toggleLanguage: () => set((state) => ({ language: state.language === 'en' ? 'hi' : 'en' }))
}));
