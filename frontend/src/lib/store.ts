import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface User {
  id: number;
  email: string;
  organizationId: number;
  role: string;
}

interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  hasHydrated: boolean;
  login: (token: string, user: User) => void;
  logout: () => void;
  hydrate: () => void;
}

interface CampaignRecord {
  id: number;
  name: string;
  status: string;
}

interface ContactRecord {
  id: number;
  name?: string | null;
  phone: string;
}

interface MessageRecord {
  id?: number;
  content: string;
  direction: string;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      token: null,
      isAuthenticated: false,
      hasHydrated: false,
      login: (token, user) => {
        set({ token, user, isAuthenticated: true });
      },
      logout: () => {
        set({ token: null, user: null, isAuthenticated: false });
      },
      hydrate: () => {
        set((state) => ({
          hasHydrated: true,
          isAuthenticated: Boolean(state.token && state.user),
        }));
      },
    }),
    {
      name: 'auth-storage',
      partialize: (state) => ({ token: state.token, user: state.user }),
      onRehydrateStorage: () => (state) => {
        state?.hydrate();
      },
    },
  ),
);

interface CampaignState {
  currentCampaign: CampaignRecord | null;
  campaigns: CampaignRecord[];
  setCampaign: (campaign: CampaignRecord) => void;
  addCampaign: (campaign: CampaignRecord) => void;
  clearCampaign: () => void;
  setCampaigns: (campaigns: CampaignRecord[]) => void;
}

export const useCampaignStore = create<CampaignState>((set) => ({
  currentCampaign: null,
  campaigns: [],
  setCampaign: (campaign) => set({ currentCampaign: campaign }),
  addCampaign: (campaign) => set((state) => ({ campaigns: [...state.campaigns, campaign] })),
  clearCampaign: () => set({ currentCampaign: null }),
  setCampaigns: (campaigns) => set({ campaigns }),
}));

interface ContactState {
  contacts: ContactRecord[];
  setContacts: (contacts: ContactRecord[]) => void;
  addContact: (contact: ContactRecord) => void;
  uploadProgress: number;
  setUploadProgress: (progress: number) => void;
}

export const useContactStore = create<ContactState>((set) => ({
  contacts: [],
  setContacts: (contacts) => set({ contacts }),
  addContact: (contact) => set((state) => ({ contacts: [...state.contacts, contact] })),
  uploadProgress: 0,
  setUploadProgress: (progress) => set({ uploadProgress: progress }),
}));

interface MessageState {
  messages: MessageRecord[];
  addMessage: (message: MessageRecord) => void;
  setMessages: (messages: MessageRecord[]) => void;
}

export const useMessageStore = create<MessageState>((set) => ({
  messages: [],
  addMessage: (message) => set((state) => ({ messages: [...state.messages, message] })),
  setMessages: (messages) => set({ messages }),
}));

interface Toast {
  id: string;
  type: 'success' | 'error' | 'info' | 'warning';
  message: string;
}

interface UIState {
  isLoading: boolean;
  error: string | null;
  success: string | null;
  toasts: Toast[];
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  setSuccess: (message: string | null) => void;
  addToast: (type: Toast['type'], message: string) => void;
  removeToast: (id: string) => void;
}

function createToastId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }

  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

export const useUIStore = create<UIState>((set) => ({
  isLoading: false,
  error: null,
  success: null,
  toasts: [],
  setLoading: (loading) => set({ isLoading: loading }),
  setError: (error) => set({ error }),
  setSuccess: (success) => set({ success }),
  addToast: (type, message) => {
    const id = createToastId();
    set((state) => ({ toasts: [...state.toasts.slice(-3), { id, type, message }] }));
    setTimeout(() => {
      set((state) => ({ toasts: state.toasts.filter((t) => t.id !== id) }));
    }, 4000);
  },
  removeToast: (id) => set((state) => ({ toasts: state.toasts.filter((t) => t.id !== id) })),
}));