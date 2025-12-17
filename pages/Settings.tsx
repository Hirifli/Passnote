
import React, { useRef, useState } from 'react';
import { useApp } from '../context/AppContext';
import { ThemeMode } from '../types';
import { Moon, Sun, Monitor, Cloud, Download, Upload, X, Trash2, Undo2, Settings as SettingsIcon, ChevronRight, RefreshCw, Save } from 'lucide-react';
import { exportData } from '../services/storage';

export const SettingsPage: React.FC = () => {
  const { state, updateSettings, importData, removeTag, restoreAccount, setSearchTag, setActiveTab, backupToWebDAV, restoreFromWebDAV } = useApp();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [showTrash, setShowTrash] = useState(false);
  const [tagToDelete, setTagToDelete] = useState<string | null>(null);
  const [isSyncing, setIsSyncing] = useState(false);
  
  const deletedAccounts = state.accounts.filter(acc => acc.deletedAt);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const content = ev.target?.result as string;
      importData(content);
    };
    reader.readAsText(file);
    e.target.value = ''; 
  };

  const handleTagClick = (tag: string) => {
      setSearchTag(tag);
      setActiveTab('home');
  };

  const confirmDeleteTag = () => {
      if (tagToDelete) {
          removeTag(tagToDelete);
          setTagToDelete(null);
      }
  };

  const handleWebDAVAction = async (action: 'backup' | 'restore') => {
      setIsSyncing(true);
      try {
          if (action === 'backup') {
              await backupToWebDAV();
          } else {
              if (window.confirm("Restoring from WebDAV will overwrite local changes if they are older. Continue?")) {
                  await restoreFromWebDAV();
              }
          }
      } finally {
          setIsSyncing(false);
      }
  };

  return (
    <div className="flex flex-col h-full relative bg-gray-50/50 dark:bg-black/50">
      
      {/* Mobile Header */}
      <header 
        className="md:hidden absolute top-0 left-0 right-0 z-30 px-6 pt-6 pb-4 flex justify-between items-center"
      >
        <div className="absolute inset-0 bg-white/95 dark:bg-black/90 border-b border-white/40 dark:border-white/5 mask-image-gradient shadow-sm"></div>
        <div className="relative z-10 flex items-center gap-3">
             <div className="p-2.5 rounded-xl bg-primary-50 dark:bg-primary-900/20 text-primary-600 dark:text-primary-300">
                 <SettingsIcon size={20} />
             </div>
             <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-slate-900 to-slate-600 dark:from-white dark:to-slate-400">
                Settings
             </h1>
        </div>
      </header>

      {/* Content */}
      <div 
        className="flex-1 overflow-y-auto px-6 pb-28 pt-20 md:pt-10 custom-scrollbar"
      >
        <div className="max-w-4xl mx-auto space-y-8">
            
            <div className="hidden md:block mb-8">
                <h2 className="text-3xl font-bold text-slate-800 dark:text-white">Settings</h2>
                <p className="text-slate-500 dark:text-slate-400">Manage your preferences and data</p>
            </div>
        
            {/* Appearance */}
            <section className="space-y-3">
            <h2 className="text-xs font-bold text-gray-400 uppercase tracking-wider ml-1">Appearance</h2>
            <div className="glass-card rounded-2xl overflow-hidden p-1 bg-white dark:bg-gray-800/40">
                <div className="flex bg-gray-100/50 dark:bg-gray-800/50 rounded-xl p-1">
                {[
                    { mode: ThemeMode.LIGHT, icon: Sun, label: 'Light' },
                    { mode: ThemeMode.DARK, icon: Moon, label: 'Dark' },
                    { mode: ThemeMode.SYSTEM, icon: Monitor, label: 'Auto' },
                ].map((opt) => (
                    <button
                        key={opt.mode}
                        onClick={() => updateSettings({ theme: opt.mode })}
                        className={`flex-1 py-3 flex flex-col items-center gap-1.5 rounded-lg transition-all duration-300 ${state.settings.theme === opt.mode ? 'bg-white dark:bg-gray-700 shadow-sm text-primary-600 dark:text-primary-300' : 'text-gray-400 hover:text-gray-600 dark:hover:text-gray-200'}`}
                    >
                        <opt.icon size={18} />
                        <span className="text-[10px] font-bold uppercase">{opt.label}</span>
                    </button>
                ))}
                </div>
            </div>
            </section>

            {/* Account Management */}
            <section className="space-y-3">
                <h2 className="text-xs font-bold text-gray-400 uppercase tracking-wider ml-1">Account Management</h2>
                <button 
                    onClick={() => setShowTrash(true)}
                    className="w-full glass-card rounded-2xl p-4 flex items-center justify-between group active:scale-[0.98] transition-all hover:bg-white/80 dark:hover:bg-white/5 bg-white dark:bg-gray-800/40 border-l-4 border-l-red-500 border-t border-t-white/60 dark:border-t-white/10"
                >
                    <div className="flex items-center gap-4">
                         <div className="w-10 h-10 rounded-xl bg-red-50 dark:bg-red-900/20 flex items-center justify-center text-red-500">
                             <Trash2 size={20} />
                         </div>
                        <div className="text-left">
                            <p className="text-sm font-bold text-gray-900 dark:text-gray-200">Recently Deleted</p>
                            <p className="text-[10px] text-gray-400 font-medium mt-0.5">{deletedAccounts.length} accounts in trash</p>
                        </div>
                    </div>
                     <div className="p-2 bg-gray-50 dark:bg-gray-800 rounded-full text-gray-400 group-hover:text-red-500 transition-colors">
                        <ChevronRight size={16} />
                    </div>
                </button>
            </section>

            {/* Sync */}
            <section className="space-y-3">
            <h2 className="text-xs font-bold text-gray-400 uppercase tracking-wider ml-1">Data & Sync</h2>
            <div className="glass-card rounded-2xl p-4 space-y-5 bg-white dark:bg-gray-800/40">
                {/* WebDAV Toggle */}
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className="p-2 bg-blue-100 dark:bg-blue-900/30 text-blue-600 rounded-lg">
                            <Cloud size={18} />
                        </div>
                        <div>
                            <p className="text-sm font-medium text-gray-900 dark:text-gray-200">WebDAV</p>
                            <p className="text-[10px] text-gray-400">Cloud backup</p>
                        </div>
                    </div>
                    <div className="relative inline-block w-11 h-6 transition duration-200 ease-in-out">
                        <input 
                            type="checkbox" 
                            id="webdav-toggle" 
                            checked={state.settings.webdav.enabled}
                            onChange={(e) => updateSettings({ webdav: { ...state.settings.webdav, enabled: e.target.checked } })}
                            className="peer absolute opacity-0 w-0 h-0"
                        />
                        <label htmlFor="webdav-toggle" className="block w-full h-full bg-gray-200 dark:bg-gray-700 rounded-full cursor-pointer peer-checked:bg-primary-500 transition-colors duration-300"></label>
                        <div className="absolute left-1 top-1 bg-white w-4 h-4 rounded-full transition-transform duration-300 peer-checked:translate-x-5 shadow-sm"></div>
                    </div>
                </div>
                
                {state.settings.webdav.enabled && (
                    <div className="space-y-3 pt-2 animate-fade-in pl-1">
                        {['URL', 'Username', 'Password'].map((field) => (
                            <div key={field} className="relative group">
                                <input 
                                    type={field === 'Password' ? 'password' : 'text'}
                                    className="w-full bg-gray-50/50 dark:bg-gray-900/50 border border-gray-200 dark:border-gray-700 rounded-xl px-4 py-2.5 text-xs outline-none focus:border-primary-500 transition-all"
                                    placeholder={`Enter ${field}`}
                                    value={(state.settings.webdav as any)[field.toLowerCase()] || ''}
                                    onChange={(e) => updateSettings({ webdav: { ...state.settings.webdav, [field.toLowerCase()]: e.target.value }})}
                                />
                            </div>
                        ))}
                        
                        {/* Manual WebDAV Controls */}
                        <div className="grid grid-cols-2 gap-3 pt-2">
                             <button
                                onClick={() => handleWebDAVAction('backup')}
                                disabled={isSyncing}
                                className="flex items-center justify-center gap-2 py-3 bg-primary-50 dark:bg-primary-900/20 text-primary-700 dark:text-primary-300 rounded-xl text-xs font-bold hover:bg-primary-100 transition-colors disabled:opacity-50"
                             >
                                 {isSyncing ? <RefreshCw size={14} className="animate-spin" /> : <Save size={14} />}
                                 Backup to Cloud
                             </button>
                             <button
                                onClick={() => handleWebDAVAction('restore')}
                                disabled={isSyncing}
                                className="flex items-center justify-center gap-2 py-3 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-xl text-xs font-bold hover:bg-gray-200 transition-colors disabled:opacity-50"
                             >
                                 {isSyncing ? <RefreshCw size={14} className="animate-spin" /> : <Cloud size={14} />}
                                 Restore from Cloud
                             </button>
                        </div>
                    </div>
                )}

                {/* Import/Export Actions */}
                <div className="grid grid-cols-2 gap-3 pt-2 border-t border-gray-100 dark:border-white/5">
                    <button 
                        onClick={() => exportData(state)}
                        className="flex flex-col items-center justify-center gap-2 py-4 bg-gray-50/80 dark:bg-gray-800/50 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors group"
                    >
                        <div className="p-2 bg-white dark:bg-gray-700 rounded-full shadow-sm text-gray-600 dark:text-gray-300 transition-transform">
                            <Upload size={16} />
                        </div>
                        <span className="text-xs font-medium text-gray-600 dark:text-gray-400">Local Backup</span>
                    </button>
                    <button 
                        onClick={() => fileInputRef.current?.click()}
                        className="flex flex-col items-center justify-center gap-2 py-4 bg-gray-50/80 dark:bg-gray-800/50 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors group"
                    >
                        <div className="p-2 bg-white dark:bg-gray-700 rounded-full shadow-sm text-gray-600 dark:text-gray-300 transition-transform">
                            <Download size={16} />
                        </div>
                        <span className="text-xs font-medium text-gray-600 dark:text-gray-400">Local Restore</span>
                    </button>
                    <input type="file" ref={fileInputRef} className="hidden" accept=".json,.txt" onChange={handleFileUpload} />
                </div>
            </div>
            </section>

            {/* Tags */}
            <section className="space-y-3">
                <h2 className="text-xs font-bold text-gray-400 uppercase tracking-wider ml-1">Tags</h2>
                <div className="glass-card rounded-2xl p-4 min-h-[80px] bg-white dark:bg-gray-800/40">
                    {state.tags.length === 0 ? (
                        <p className="text-xs text-gray-400 text-center py-2">No tags yet.</p>
                    ) : (
                        <div className="flex flex-wrap gap-2">
                            {state.tags.map(tag => (
                                <div key={tag} className="group flex items-center gap-1 pl-3 pr-2 py-1.5 bg-gradient-to-r from-indigo-50 to-purple-50 dark:from-indigo-900/30 dark:to-purple-900/30 text-indigo-700 dark:text-indigo-300 rounded-lg text-xs font-medium border border-indigo-100 dark:border-indigo-800 cursor-pointer hover:bg-indigo-100 dark:hover:bg-indigo-900/50 transition-colors">
                                    <span onClick={() => handleTagClick(tag)}>{tag}</span>
                                    <button 
                                        onClick={(e) => { e.stopPropagation(); setTagToDelete(tag); }} 
                                        className="p-0.5 hover:bg-indigo-200 dark:hover:bg-indigo-800 rounded text-indigo-400 hover:text-red-500 transition-colors"
                                    >
                                        <X size={12} />
                                    </button>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </section>
        </div>
      </div>

      {/* Trash Overlay */}
      {showTrash && (
          <div className="absolute inset-0 z-50 bg-gray-50 dark:bg-gray-900 animate-fade-in flex flex-col">
              <header className="px-6 py-4 glass border-b-0 flex items-center gap-4">
                  <button 
                    onClick={() => setShowTrash(false)}
                    className="p-2 -ml-2 hover:bg-gray-200 dark:hover:bg-gray-700 rounded-full transition-colors"
                  >
                      <X size={20} className="text-gray-600 dark:text-gray-300" />
                  </button>
                  <h2 className="text-xl font-bold text-gray-900 dark:text-white">Recently Deleted</h2>
              </header>
              <div className="flex-1 overflow-y-auto px-6 py-6 space-y-3 no-scrollbar">
                  {deletedAccounts.length === 0 ? (
                      <div className="flex flex-col items-center justify-center h-64 text-gray-400">
                          <Trash2 size={40} strokeWidth={1.5} className="mb-4 opacity-50" />
                          <p className="text-sm">Trash is empty</p>
                      </div>
                  ) : (
                      deletedAccounts.map(acc => (
                          <div key={acc.id} className="glass-card p-4 rounded-2xl flex items-center justify-between">
                              <div className="flex-1 min-w-0 pr-4">
                                  <h4 className="font-bold text-gray-800 dark:text-white truncate">{acc.name}</h4>
                                  <p className="text-xs text-gray-400 truncate">{acc.username}</p>
                                  <p className="text-[10px] text-red-400 mt-1">Deleted {acc.deletedAt ? new Date(acc.deletedAt).toLocaleDateString() : ''}</p>
                              </div>
                              <button 
                                onClick={() => restoreAccount(acc.id)}
                                className="px-3 py-1.5 bg-green-50 text-green-600 dark:bg-green-900/30 dark:text-green-300 rounded-lg text-xs font-bold uppercase tracking-wider flex items-center gap-1 hover:bg-green-100 transition-colors"
                              >
                                  <Undo2 size={12} /> Restore
                              </button>
                          </div>
                      ))
                  )}
              </div>
          </div>
      )}

      {/* Delete Tag Confirmation */}
      {tagToDelete && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 animate-fade-in" onClick={(e) => {
               if (e.target === e.currentTarget) setTagToDelete(null);
          }}>
              <div className="bg-white dark:bg-gray-900 w-full max-w-xs rounded-3xl p-6 text-center shadow-2xl border border-white/20">
                  <div className="w-14 h-14 bg-red-50 dark:bg-red-900/20 text-red-500 rounded-full flex items-center justify-center mx-auto mb-4">
                      <Trash2 size={24} />
                  </div>
                  <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-2">Delete Tag?</h3>
                  <p className="text-sm text-gray-500 dark:text-gray-400 mb-6">
                      Are you sure you want to delete <b>#{tagToDelete}</b>? This will remove it from all accounts.
                  </p>
                  <div className="flex gap-3">
                      <button 
                          onClick={() => setTagToDelete(null)}
                          className="flex-1 py-2.5 rounded-xl bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 font-bold text-sm"
                      >
                          Cancel
                      </button>
                      <button 
                          onClick={confirmDeleteTag}
                          className="flex-1 py-2.5 rounded-xl bg-red-500 text-white font-bold text-sm shadow-lg shadow-red-500/30"
                      >
                          Delete
                      </button>
                  </div>
              </div>
          </div>
      )}
    </div>
  );
};
