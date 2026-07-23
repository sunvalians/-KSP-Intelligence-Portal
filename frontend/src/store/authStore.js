import { create } from 'zustand';
import { encryptData, decryptData } from '../utils/encryption';

const LOCAL_STORAGE_KEY = 'ksp_secure_session_token';
const OFFICER_INFO_KEY = 'ksp_secure_officer_info';

export const useAuthStore = create((set, get) => ({
  token: null,
  officer: null,
  isAuthenticated: false,
  loading: true,
  error: null,

  login: async (badgeId, password, role) => {
    set({ loading: true, error: null });
    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ badge_id: badgeId, password, role })
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.detail || 'Authentication failed');
      }

      const data = await response.json();
      
      // Encrypt and store token safely
      const encryptedToken = await encryptData(data.access_token);
      localStorage.setItem(LOCAL_STORAGE_KEY, encryptedToken);
      localStorage.setItem(OFFICER_INFO_KEY, JSON.stringify(data.officer));

      set({
        token: data.access_token,
        officer: data.officer,
        isAuthenticated: true,
        loading: false
      });
      return true;
    } catch (err) {
      set({ error: err.message, loading: false });
      return false;
    }
  },

  logout: async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
    } catch (e) {
      // Ignore network errors on logout
    }
    localStorage.removeItem(LOCAL_STORAGE_KEY);
    localStorage.removeItem(OFFICER_INFO_KEY);
    set({
      token: null,
      officer: null,
      isAuthenticated: false,
      error: null
    });
  },

  initialize: async () => {
    set({ loading: true });
    const encryptedToken = localStorage.getItem(LOCAL_STORAGE_KEY);
    const officerInfo = localStorage.getItem(OFFICER_INFO_KEY);

    if (encryptedToken && officerInfo) {
      try {
        const decryptedToken = await decryptData(encryptedToken);
        if (decryptedToken) {
          // Verify with backend
          const res = await fetch('/api/auth/me', {
            headers: { 'Authorization': `Bearer ${decryptedToken}` }
          });
          if (res.ok) {
            const officer = await res.json();
            set({
              token: decryptedToken,
              officer,
              isAuthenticated: true,
              loading: false
            });
            return;
          }
        }
      } catch (err) {
        console.error('Session initialization failed:', err);
      }
    }
    
    // Clear invalid session
    localStorage.removeItem(LOCAL_STORAGE_KEY);
    localStorage.removeItem(OFFICER_INFO_KEY);
    set({ token: null, officer: null, isAuthenticated: false, loading: false });
  }
}));
