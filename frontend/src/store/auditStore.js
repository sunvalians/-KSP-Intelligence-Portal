import { create } from 'zustand';

export const useAuditStore = create((set, get) => ({
  logs: [],
  verified: false,
  verificationStatus: 'UNCHECKED', // 'UNCHECKED', 'VERIFIED_SECURE', 'TAMPERING_DETECTED'
  tamperedRecords: [],
  loading: false,
  error: null,

  fetchLogs: async () => {
    set({ loading: true, error: null });
    try {
      const response = await fetch('/api/audit/log');
      if (!response.ok) throw new Error('Failed to fetch audit log trail');
      const data = await response.json();
      set({ logs: data, loading: false });
    } catch (err) {
      set({ error: err.message, loading: false });
    }
  },

  verifyChain: async (officerName) => {
    set({ loading: true, error: null });
    try {
      const response = await fetch('/api/audit/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ officer: officerName || 'System Check' })
      });

      if (!response.ok) throw new Error('Blockchain verification failed');
      const data = await response.json();

      set({
        verified: data.verified,
        verificationStatus: data.status,
        tamperedRecords: data.tampered_records || [],
        loading: false
      });
      
      // Reload logs since verification adds a block to the chain!
      get().fetchLogs();
      return data.verified;
    } catch (err) {
      set({ error: err.message, loading: false });
      return false;
    }
  },

  logCustomAction: async (officerName, action, details) => {
    try {
      await fetch('/api/audit/log-action', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ officer: officerName, action, details })
      });
    } catch (err) {
      console.error('Failed to log action:', err);
    }
  }
}));
