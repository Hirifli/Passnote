
import { AppState, ThemeMode, Account } from '../types';

const STORAGE_KEY = 'passnote_data';

const DEFAULT_CATEGORIES = [
  { id: '2', name: 'Social', icon: 'MessageCircle' },
  { id: '3', name: 'Work', icon: 'Briefcase' },
  { id: '4', name: 'Game', icon: 'Gamepad2' },
  { id: '6', name: 'Study', icon: 'BookOpen' },
  { id: '7', name: 'Entertainment', icon: 'Film' },
];

const DEFAULT_STATE: AppState = {
  accounts: [],
  categories: DEFAULT_CATEGORIES,
  tags: [],
  searchHistory: [],
  settings: {
    theme: ThemeMode.SYSTEM,
    webdav: {
      enabled: false,
      url: '',
      username: '',
      password: '',
    },
  },
};

export const loadState = (): AppState => {
  try {
    const serializedState = localStorage.getItem(STORAGE_KEY);
    if (serializedState === null) {
      return DEFAULT_STATE;
    }
    const parsed = JSON.parse(serializedState);
    
    // Migration 1: Account fields
    if (parsed.accounts) {
      parsed.accounts = parsed.accounts.map((acc: any) => ({
        ...acc,
        username: acc.username || '', 
        note: acc.note || '',         
        favorite: acc.favorite || false, 
      }));
    }

    // Migration 2: Revert 'sync' back to 'webdav' if present
    // If the user had set up the previous 'sync' config, try to map it back
    if (parsed.settings && parsed.settings.sync && !parsed.settings.webdav) {
        parsed.settings.webdav = {
            enabled: parsed.settings.sync.enabled || false,
            url: parsed.settings.sync.url || parsed.settings.sync.customUrl || '',
            username: parsed.settings.sync.username || '',
            password: parsed.settings.sync.password || '',
        };
        delete parsed.settings.sync;
    }

    // Merge with default to ensure new fields are present
    const finalState = { ...DEFAULT_STATE, ...parsed };
    // Ensure nested settings merge correctly
    finalState.settings = { ...DEFAULT_STATE.settings, ...parsed.settings };
    finalState.settings.webdav = { ...DEFAULT_STATE.settings.webdav, ...parsed.settings?.webdav };

    return finalState;
  } catch (err) {
    console.error('Could not load state', err);
    return DEFAULT_STATE;
  }
};

export const saveState = (state: AppState) => {
  try {
    const serializedState = JSON.stringify(state);
    localStorage.setItem(STORAGE_KEY, serializedState);
  } catch (err) {
    console.error('Could not save state', err);
  }
};

export const exportData = (state: AppState) => {
  const dataStr = JSON.stringify(state, null, 2);
  const blob = new Blob([dataStr], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `passnote_backup_${new Date().toISOString().split('T')[0]}.json`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};
