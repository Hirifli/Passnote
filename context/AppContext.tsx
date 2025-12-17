
import React, { createContext, useContext, useState, useEffect } from 'react';
import { Account, AppState, SortOption, ViewMode, Category, ThemeMode, AppSettings } from '../types';
import { loadState, saveState } from '../services/storage';

export type AppTab = 'home' | 'categories' | 'settings';

interface AppContextType {
  state: AppState;
  addAccount: (account: Omit<Account, 'id' | 'createdAt' | 'updatedAt'>) => void;
  updateAccount: (id: string, updates: Partial<Account>) => void;
  deleteAccount: (id: string) => void;
  restoreAccount: (id: string) => void;
  toggleFavorite: (id: string) => void; 
  batchToggleFavorite: (ids: Set<string>, status: boolean) => void; 
  addCategory: (name: string) => void;
  deleteCategory: (id: string) => void;
  updateCategory: (id: string, name: string) => void;
  importData: (jsonData: string) => void;
  updateSettings: (settings: Partial<AppSettings>) => void;
  addTag: (tag: string) => void;
  removeTag: (tag: string) => void;
  addSearchHistory: (query: string) => void;
  clearSearchHistory: () => void;
  removeSearchHistoryItem: (query: string) => void;
  backupToWebDAV: () => Promise<void>;
  restoreFromWebDAV: () => Promise<void>;
  viewMode: ViewMode;
  setViewMode: (mode: ViewMode) => void;
  sortOption: SortOption;
  setSortOption: (option: SortOption) => void;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  searchTag: string | null;
  setSearchTag: (tag: string | null) => void;
  activeTab: AppTab;
  setActiveTab: (tab: AppTab) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

// Helper for safe ID generation
const safeUUID = () => {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    try {
      return crypto.randomUUID();
    } catch (e) {
      // Fallback if crypto.randomUUID fails
    }
  }
  return Date.now().toString(36) + Math.random().toString(36).substring(2);
};

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<AppState>(loadState());
  const [viewMode, setViewMode] = useState<ViewMode>(ViewMode.GRID);
  const [sortOption, setSortOption] = useState<SortOption>(SortOption.CREATED_DESC);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchTag, setSearchTag] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<AppTab>('home');

  // Persistence effect
  useEffect(() => {
    saveState(state);
  }, [state]);

  // Theme effect
  useEffect(() => {
    const root = document.documentElement;
    const applyTheme = (theme: ThemeMode) => {
      if (theme === ThemeMode.DARK) {
        root.classList.add('dark');
      } else if (theme === ThemeMode.LIGHT) {
        root.classList.remove('dark');
      } else {
        if (window.matchMedia('(prefers-color-scheme: dark)').matches) {
          root.classList.add('dark');
        } else {
          root.classList.remove('dark');
        }
      }
    };
    applyTheme(state.settings.theme);
  }, [state.settings.theme]);

  const addAccount = (accountData: Omit<Account, 'id' | 'createdAt' | 'updatedAt'>) => {
    const newAccount: Account = {
      ...accountData,
      id: safeUUID(),
      favorite: false,
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };
    setState((prev) => ({ ...prev, accounts: [...prev.accounts, newAccount] }));
  };

  const updateAccount = (id: string, updates: Partial<Account>) => {
    setState((prev) => ({
      ...prev,
      accounts: prev.accounts.map((acc) =>
        acc.id === id ? { ...acc, ...updates, updatedAt: Date.now() } : acc
      ),
    }));
  };

  const deleteAccount = (id: string) => {
    setState((prev) => ({
      ...prev,
      accounts: prev.accounts.map((acc) => 
        acc.id === id ? { ...acc, deletedAt: Date.now() } : acc
      ),
    }));
  };

  const restoreAccount = (id: string) => {
    setState((prev) => ({
      ...prev,
      accounts: prev.accounts.map((acc) => 
        acc.id === id ? { ...acc, deletedAt: undefined } : acc
      ),
    }));
  };

  const toggleFavorite = (id: string) => {
      setState((prev) => ({
          ...prev,
          accounts: prev.accounts.map((acc) => 
            acc.id === id ? { ...acc, favorite: !acc.favorite, updatedAt: Date.now() } : acc
          )
      }));
  };

  const batchToggleFavorite = (ids: Set<string>, status: boolean) => {
      setState((prev) => ({
          ...prev,
          accounts: prev.accounts.map((acc) => 
            ids.has(acc.id) ? { ...acc, favorite: status, updatedAt: Date.now() } : acc
          )
      }));
  };

  const addCategory = (name: string) => {
    const newCategory: Category = {
      id: safeUUID(),
      name,
      icon: 'Folder', // Default icon for custom categories
    };
    setState((prev) => ({ ...prev, categories: [...prev.categories, newCategory] }));
  };

  const deleteCategory = (id: string) => {
    setState((prev) => ({
      ...prev,
      categories: prev.categories.filter((c) => c.id !== id),
    }));
  };

  const updateCategory = (id: string, name: string) => {
    setState((prev) => ({
      ...prev,
      categories: prev.categories.map((c) => (c.id === id ? { ...c, name } : c)),
    }));
  };

  const importData = (content: string) => {
    try {
      // Reset search state to ensure new data is visible immediately
      setSearchQuery('');
      setSearchTag(null);

      // 1. Try JSON Parse first
      try {
        const parsed = JSON.parse(content);
        if (parsed.accounts && Array.isArray(parsed.accounts)) {
             const migratedAccounts = parsed.accounts.map((acc: any) => ({
                 ...acc,
                 username: acc.username || '',
                 note: acc.note || '',
                 favorite: acc.favorite || false,
             }));
             
             setState((prev) => ({
                ...prev,
                ...parsed,
                accounts: migratedAccounts,
                settings: { ...prev.settings, ...parsed.settings },
             }));
             setActiveTab('home'); // Go to home to see data
             alert('Import successful (JSON)!');
             return;
        }
      } catch (e) {
        // Not JSON, ignore and try text
      }

      // 2. Text Parser (Enhanced for Chinese full-width characters)
      const normalizedContent = content.replace(/：/g, ':');
      if (normalizedContent.includes('名称:') || normalizedContent.includes('Name:')) {
          const lines = normalizedContent.split('\n');
          const newAccounts: Account[] = [];
          const newTags = new Set<string>();
          let currentAccount: Partial<Account> = {};
          
          const saveCurrent = () => {
             if (currentAccount.name && currentAccount.name.trim()) {
                 const finalTags = currentAccount.tags || [];
                 let finalCategoryId = currentAccount.categoryId || state.categories[0].id;
                 if (!currentAccount.categoryId && finalTags.length > 0) {
                     const matchedCat = state.categories.find(c => finalTags.includes(c.name));
                     if (matchedCat) finalCategoryId = matchedCat.id;
                 }
                 newAccounts.push({
                    id: safeUUID(),
                    name: currentAccount.name.trim(),
                    username: currentAccount.username?.trim() || '',
                    password: currentAccount.password?.trim() || '',
                    categoryId: finalCategoryId,
                    tags: finalTags,
                    note: currentAccount.note?.trim() || '',
                    favorite: false,
                    createdAt: Date.now(),
                    updatedAt: Date.now(),
                    deletedAt: undefined,
                 } as Account);
                 finalTags.forEach(t => newTags.add(t));
             }
          };

          for (let line of lines) {
            line = line.trim();
            if (!line) continue;
            if (line.includes('---') || line.includes('模板说明')) continue;

            if (line.startsWith('名称:') || line.startsWith('Name:')) {
                if (currentAccount.name) { saveCurrent(); currentAccount = {}; }
                currentAccount.name = line.substring(line.indexOf(':') + 1).trim();
            } else if (line.startsWith('账号:') || line.startsWith('Account:') || line.startsWith('Username:')) {
                currentAccount.username = line.substring(line.indexOf(':') + 1).trim();
            } else if (line.startsWith('密码:') || line.startsWith('Password:')) {
                currentAccount.password = line.substring(line.indexOf(':') + 1).trim();
            } else if (line.startsWith('备注:') || line.startsWith('Note:')) {
                currentAccount.note = line.substring(line.indexOf(':') + 1).trim();
            } else if (line.startsWith('标签:') || line.startsWith('Tags:')) {
                 const tagStr = line.substring(line.indexOf(':') + 1).trim();
                 if (tagStr) {
                     const tags = tagStr.split(/[,，\s]+/).map(t => t.trim()).filter(t => t.length > 0);
                     currentAccount.tags = tags;
                 }
            } else if (line.startsWith('分类:') || line.startsWith('Category:')) {
                 const catName = line.substring(line.indexOf(':') + 1).trim();
                 const foundCat = state.categories.find(c => c.name === catName);
                 if (foundCat) currentAccount.categoryId = foundCat.id;
            }
          }
          saveCurrent();

          if (newAccounts.length > 0) {
              setState((prev) => ({
                  ...prev,
                  accounts: [...prev.accounts, ...newAccounts],
                  tags: Array.from(new Set([...prev.tags, ...Array.from(newTags)])),
              }));
              setActiveTab('home'); 
              alert(`Successfully imported ${newAccounts.length} accounts.`);
              return;
          }
      }
      alert('Failed to import: No valid accounts found.');
    } catch (e) {
      console.error(e);
      alert('Failed to import data: ' + (e instanceof Error ? e.message : 'Unknown error'));
    }
  };

  const getWebDAVHeaders = () => {
    const { username, password } = state.settings.webdav;
    const headers: HeadersInit = {
      'Content-Type': 'application/json',
    };
    if (username && password) {
      headers['Authorization'] = 'Basic ' + btoa(`${username}:${password}`);
    }
    return headers;
  };

  const getWebDAVUrl = () => {
     let url = state.settings.webdav.url;
     if (!url) throw new Error("WebDAV URL is not configured");
     if (!url.endsWith('/')) url += '/';
     return url + 'passnote_backup.json';
  };

  const backupToWebDAV = async () => {
    if (!state.settings.webdav.enabled) {
       alert("WebDAV is not enabled in settings.");
       return;
    }

    try {
       const url = getWebDAVUrl();
       const dataToSave = JSON.stringify(state, null, 2);
       
       const response = await fetch(url, {
         method: 'PUT',
         headers: getWebDAVHeaders(),
         body: dataToSave,
       });

       if (response.ok || response.status === 201 || response.status === 204) {
         alert("Backup to WebDAV successful!");
       } else {
         throw new Error(`Server returned ${response.status}: ${response.statusText}`);
       }
    } catch (e) {
       console.error(e);
       alert("WebDAV Backup Failed: " + (e instanceof Error ? e.message : 'Unknown error') + "\n\nNote: Ensure your WebDAV server supports CORS.");
    }
  };

  const restoreFromWebDAV = async () => {
     if (!state.settings.webdav.enabled) {
       alert("WebDAV is not enabled in settings.");
       return;
    }

    try {
       const url = getWebDAVUrl();
       const response = await fetch(url, {
         method: 'GET',
         headers: getWebDAVHeaders(),
       });

       if (!response.ok) {
           throw new Error(`Server returned ${response.status}: ${response.statusText}`);
       }

       const text = await response.text();
       importData(text); // Re-use import logic which handles parsing and validation
    } catch (e) {
       console.error(e);
       alert("WebDAV Restore Failed: " + (e instanceof Error ? e.message : 'Unknown error'));
    }
  };

  const updateSettings = (newSettings: Partial<AppSettings>) => {
    setState((prev) => ({
      ...prev,
      settings: { ...prev.settings, ...newSettings },
    }));
  };

  const addTag = (tag: string) => {
    if (!state.tags.includes(tag)) {
      setState((prev) => ({ ...prev, tags: [...prev.tags, tag] }));
    }
  };

  const removeTag = (tag: string) => {
    setState((prev) => ({
      ...prev,
      tags: prev.tags.filter((t) => t !== tag),
    }));
  };

  const addSearchHistory = (query: string) => {
      if (!query || !query.trim()) return;
      const q = query.trim();
      setState(prev => {
          const newHistory = [q, ...(prev.searchHistory || []).filter(h => h !== q)].slice(0, 5);
          return { ...prev, searchHistory: newHistory };
      });
  };

  const clearSearchHistory = () => {
      setState(prev => ({ ...prev, searchHistory: [] }));
  };

  const removeSearchHistoryItem = (query: string) => {
       setState(prev => ({
           ...prev,
           searchHistory: prev.searchHistory.filter(h => h !== query)
       }));
  };

  return (
    <AppContext.Provider
      value={{
        state,
        addAccount,
        updateAccount,
        deleteAccount,
        restoreAccount,
        toggleFavorite,
        batchToggleFavorite,
        addCategory,
        deleteCategory,
        updateCategory,
        importData,
        updateSettings,
        addTag,
        removeTag,
        addSearchHistory,
        clearSearchHistory,
        removeSearchHistoryItem,
        backupToWebDAV,
        restoreFromWebDAV,
        viewMode,
        setViewMode,
        sortOption,
        setSortOption,
        searchQuery,
        setSearchQuery,
        searchTag,
        setSearchTag,
        activeTab,
        setActiveTab,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
