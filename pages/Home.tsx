
import React, { useState, useMemo, useRef, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { AccountCard } from '../components/AccountCard';
import { AccountModal } from '../components/AccountModal';
import { AccountEditor } from '../components/AccountEditor';
import { sortAccounts } from '../services/utils';
import { Search, Plus, List, LayoutGrid, Check, Filter, History, X, Trash2, CheckSquare, Star, ChevronRight, Tag } from 'lucide-react';
import { SortOption, ViewMode, Account } from '../types';

export const HomePage: React.FC = () => {
  const { state, deleteAccount, batchToggleFavorite, viewMode, setViewMode, sortOption, setSortOption, searchQuery, setSearchQuery, searchTag, setSearchTag, addSearchHistory, clearSearchHistory, removeSearchHistoryItem } = useApp();
  const [selectedAccount, setSelectedAccount] = useState<Account | null>(null);
  const [isEditorOpen, setIsEditorOpen] = useState(false);
  const [accountToEdit, setAccountToEdit] = useState<Account | undefined>(undefined);
  const [showSortMenu, setShowSortMenu] = useState(false);
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  
  // Selection Mode State
  const [isSelectionMode, setIsSelectionMode] = useState(false);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [showBatchDeleteConfirm, setShowBatchDeleteConfirm] = useState(false);

  // Scroll & Immersive Header Logic
  const [isHeaderVisible, setIsHeaderVisible] = useState(true);
  const lastScrollY = useRef(0);

  // Reset delete confirmation when selection mode changes
  useEffect(() => {
    if (!isSelectionMode) {
        setShowBatchDeleteConfirm(false);
        setSelectedIds(new Set());
    }
  }, [isSelectionMode]);

  const handleScroll = (e: React.UIEvent<HTMLDivElement>) => {
      const currentScrollY = e.currentTarget.scrollTop;
      const threshold = 10;
      
      if (currentScrollY > lastScrollY.current + threshold && currentScrollY > 20) {
          setIsHeaderVisible(false);
      } else if (currentScrollY < lastScrollY.current - threshold) {
          setIsHeaderVisible(true);
      }
      lastScrollY.current = currentScrollY;
  };

  const filteredAccounts = useMemo(() => {
    // CRITICAL: Filter out soft-deleted accounts
    let result = state.accounts.filter(acc => !acc.deletedAt);

    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      result = result.filter(
        (acc) =>
          acc.name.toLowerCase().includes(q) || 
          acc.username.toLowerCase().includes(q) ||
          acc.password.toLowerCase().includes(q) ||
          acc.tags.some((t) => t.toLowerCase().includes(q))
      );
    }

    if (searchTag) {
        // Robust filtering: trim both sides to ensure matches work even if slight inconsistencies exist
        result = result.filter(acc => acc.tags.some(t => t.trim() === searchTag.trim()));
    }

    return sortAccounts(result, sortOption);
  }, [state.accounts, searchQuery, searchTag, sortOption]);

  const handleOpenEditor = (acc?: Account) => {
    setAccountToEdit(acc);
    setIsEditorOpen(true);
    if (acc) setSelectedAccount(null);
  };

  const handleSearchSubmit = () => {
      addSearchHistory(searchQuery);
      setIsSearchFocused(false);
  };

  const handleHistorySelect = (q: string) => {
      setSearchQuery(q);
      setIsSearchFocused(false);
      addSearchHistory(q);
  };

  // --- Batch Selection Logic ---

  const handleLongPress = (id: string) => {
      if (!isSelectionMode) {
          setIsSelectionMode(true);
          setSelectedIds(new Set([id]));
          // Vibration feedback if available
          if (navigator.vibrate) navigator.vibrate(50);
      }
  };

  const toggleSelection = (id: string) => {
      const newSelected = new Set(selectedIds);
      if (newSelected.has(id)) {
          newSelected.delete(id);
      } else {
          newSelected.add(id);
      }
      setSelectedIds(newSelected);
  };

  const exitSelectionMode = () => {
      setIsSelectionMode(false);
  };

  const initiateBatchDelete = () => {
      if (selectedIds.size > 0) {
          setShowBatchDeleteConfirm(true);
      }
  };

  const confirmBatchDelete = () => {
      selectedIds.forEach(id => deleteAccount(id));
      exitSelectionMode();
  };

  const batchFavorite = (status: boolean) => {
      batchToggleFavorite(selectedIds, status);
      exitSelectionMode();
  };

  const selectAll = () => {
      if (selectedIds.size === filteredAccounts.length) {
          setSelectedIds(new Set());
      } else {
          const allIds = new Set(filteredAccounts.map(a => a.id));
          setSelectedIds(allIds);
      }
  };

  // Check if all currently selected items are favorites
  const isAllSelectedFavorite = useMemo(() => {
      if (selectedIds.size === 0) return false;
      const selected = state.accounts.filter(acc => selectedIds.has(acc.id));
      return selected.length > 0 && selected.every(acc => acc.favorite);
  }, [selectedIds, state.accounts]);

  const sortOptions = [
      { label: 'Date Created (Newest)', val: SortOption.CREATED_DESC },
      { label: 'Date Created (Oldest)', val: SortOption.CREATED_ASC },
      { label: 'Date Modified (Newest)', val: SortOption.UPDATED_DESC },
      { label: 'Date Modified (Oldest)', val: SortOption.UPDATED_ASC },
      { label: 'Name (A-Z)', val: SortOption.NAME_AZ },
      { label: 'Name (Z-A)', val: SortOption.NAME_ZA },
  ];

  return (
    <div className="flex flex-col h-full relative">
      {/* Absolute Header (Conditional Render for Selection Mode) */}
      <header 
        className={`absolute top-0 left-0 right-0 z-30 px-6 pt-6 pb-4 transition-transform duration-300 ease-in-out ${isHeaderVisible ? 'translate-y-0' : '-translate-y-full'}`}
      >
        {/* Optimized: High opacity background instead of expensive blur */}
        <div className="absolute inset-0 bg-white/95 dark:bg-black/90 border-b border-white/40 dark:border-white/5 mask-image-gradient shadow-sm"></div>

        <div className="relative z-10 flex gap-2 items-center h-[52px]"> {/* Fixed height for consistency */}
            
            {isSelectionMode ? (
                // --- Batch Action Header ---
                <div className="flex-1 flex items-center justify-between animate-fade-in">
                    <div className="flex items-center gap-3">
                        <button onClick={exitSelectionMode} className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800">
                            <X size={20} className="text-gray-600 dark:text-gray-300" />
                        </button>
                        <span className="font-bold text-lg text-slate-800 dark:text-white">
                            {selectedIds.size} Selected
                        </span>
                    </div>
                    
                    {showBatchDeleteConfirm ? (
                         <div className="flex items-center gap-2 animate-fade-in">
                            <button 
                                onClick={() => setShowBatchDeleteConfirm(false)}
                                className="px-3 py-1.5 bg-gray-200 text-gray-700 text-xs rounded-full font-bold transition-colors hover:bg-gray-300"
                            >
                                Cancel
                            </button>
                            <button 
                                onClick={confirmBatchDelete}
                                className="px-3 py-1.5 bg-red-500 text-white text-xs rounded-full font-bold shadow-md hover:bg-red-600 transition-colors"
                            >
                                Confirm
                            </button>
                        </div>
                    ) : (
                        <div className="flex items-center gap-2">
                             <button 
                                onClick={selectAll} 
                                className="p-2.5 rounded-xl bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300 font-medium"
                                title="Select All"
                             >
                                <CheckSquare size={18} />
                             </button>
                             {/* Favorite Button (Toggle) */}
                             <button 
                                onClick={() => batchFavorite(!isAllSelectedFavorite)}
                                disabled={selectedIds.size === 0}
                                className={`p-2.5 rounded-xl font-medium transition-colors ${
                                    isAllSelectedFavorite 
                                    ? 'bg-yellow-100 dark:bg-yellow-900/40 text-yellow-600 dark:text-yellow-400' 
                                    : 'bg-gray-100 dark:bg-gray-800 text-gray-500 dark:text-gray-400 hover:bg-yellow-50 dark:hover:bg-yellow-900/20 hover:text-yellow-600 dark:hover:text-yellow-400'
                                }`}
                                title={isAllSelectedFavorite ? "Unfavorite Selected" : "Favorite Selected"}
                             >
                                 <Star 
                                    size={18} 
                                    fill={isAllSelectedFavorite ? "currentColor" : "none"} 
                                    className="transition-transform active:scale-90"
                                 />
                             </button>
                             
                             <button 
                                onClick={initiateBatchDelete} 
                                disabled={selectedIds.size === 0}
                                className={`p-2.5 rounded-xl flex items-center gap-2 font-medium transition-colors ${selectedIds.size > 0 ? 'bg-red-500 text-white shadow-lg shadow-red-500/30' : 'bg-gray-200 text-gray-400'}`}
                             >
                                <Trash2 size={18} />
                             </button>
                        </div>
                    )}
                </div>
            ) : searchTag ? (
                // --- Tag Detail Header (Replaces Search) ---
                 <div className="flex-1 flex items-center gap-3 animate-fade-in">
                    <button onClick={() => setSearchTag(null)} className="p-2 -ml-2 bg-white/50 dark:bg-black/20 hover:bg-white/80 rounded-full transition-colors">
                        <ChevronRight size={20} className="rotate-180 text-slate-700 dark:text-slate-200" />
                    </button>
                    <div className="flex items-center gap-2">
                         <div className="w-8 h-8 rounded-lg flex items-center justify-center bg-indigo-100 dark:bg-indigo-900/40 text-indigo-600 dark:text-indigo-300">
                            <Tag size={16} />
                         </div>
                         <h2 className="font-bold text-lg text-slate-900 dark:text-white truncate max-w-[200px]">#{searchTag}</h2>
                    </div>
                    {/* View Toggle Button for Tag Page */}
                    <div className="ml-auto">
                        <button 
                            onClick={() => setViewMode(viewMode === ViewMode.GRID ? ViewMode.LIST : ViewMode.GRID)}
                            className="p-3 rounded-2xl bg-white/60 dark:bg-white/10 hover:bg-white/80 text-slate-600 dark:text-slate-300 transition-all border border-black/5 dark:border-white/10 active:scale-95 shadow-lg shadow-gray-200/50 dark:shadow-none"
                        >
                            {viewMode === ViewMode.GRID ? <List size={20} /> : <LayoutGrid size={20} />}
                        </button>
                    </div>
                </div>
            ) : (
                // --- Normal Search Header ---
                <>
                <div className="relative flex-1 group shadow-lg shadow-gray-200/50 dark:shadow-none rounded-2xl z-20">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none z-10">
                        <Search className="text-gray-400 dark:text-gray-500 group-focus-within:text-primary-600 dark:group-focus-within:text-primary-400 transition-colors" size={16} strokeWidth={2.5} />
                    </div>
                    <input 
                        type="text" 
                        placeholder="Search..." 
                        className="glass-input w-full rounded-2xl py-3 pl-10 pr-10 text-sm font-medium outline-none transition-all text-slate-800 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:ring-2 focus:ring-primary-500/20"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        onFocus={() => setIsSearchFocused(true)}
                        onBlur={() => setTimeout(() => setIsSearchFocused(false), 200)}
                        onKeyDown={(e) => e.key === 'Enter' && handleSearchSubmit()}
                    />
                    
                    {/* Filter Button */}
                    <div className="absolute inset-y-0 right-0 pr-1 flex items-center">
                        <button 
                            onClick={() => setShowSortMenu(!showSortMenu)}
                            className={`p-2 rounded-xl transition-all ${showSortMenu ? 'bg-primary-50 text-primary-600' : 'hover:bg-gray-100 dark:hover:bg-white/10 text-gray-500'}`}
                        >
                            <Filter size={16} strokeWidth={2.5} />
                        </button>
                    </div>

                    {/* Dropdowns (History & Sort) - With Higher Z-Index */}
                    {isSearchFocused && state.searchHistory.length > 0 && !searchQuery && (
                        <div className="absolute top-full left-0 right-0 mt-2 rounded-2xl shadow-xl border border-white/50 dark:border-white/10 overflow-hidden animate-fade-in p-2 bg-white/95 dark:bg-gray-900/95 z-50">
                             <div className="flex justify-between items-center px-3 py-2 text-[10px] font-bold text-gray-400 uppercase tracking-wider">
                                <span>Recent</span>
                                <button onMouseDown={() => clearSearchHistory()} className="hover:text-red-500">Clear</button>
                            </div>
                            {state.searchHistory.map((hist, idx) => (
                                <div key={idx} className="flex items-center justify-between group rounded-lg hover:bg-gray-100 dark:hover:bg-white/5 px-3 py-2 cursor-pointer transition-colors" onMouseDown={() => handleHistorySelect(hist)}>
                                    <div className="flex items-center gap-3 text-sm text-gray-700 dark:text-gray-200">
                                        <History size={14} className="text-gray-400" />
                                        <span>{hist}</span>
                                    </div>
                                    <button onMouseDown={(e) => { e.stopPropagation(); removeSearchHistoryItem(hist); }} className="p-1 opacity-0 group-hover:opacity-100 text-gray-400 hover:text-red-500"><X size={14} /></button>
                                </div>
                            ))}
                        </div>
                    )}
                    {showSortMenu && (
                         <>
                         <div className="fixed inset-0 z-10" onClick={() => setShowSortMenu(false)}></div>
                         <div className="absolute top-full right-0 mt-3 w-64 rounded-3xl shadow-2xl border border-white/60 dark:border-white/10 z-30 p-2 animate-fade-in origin-top-right overflow-hidden bg-white/95 dark:bg-gray-900/95">
                            <div className="px-4 py-2 text-[11px] font-bold text-gray-400 uppercase tracking-widest border-b border-gray-100 dark:border-gray-800">Sort By</div>
                            {sortOptions.map(opt => (
                                <button
                                    key={opt.val}
                                    onClick={() => { setSortOption(opt.val as SortOption); setShowSortMenu(false); }}
                                    className={`w-full text-left px-4 py-3 text-sm font-semibold rounded-xl transition-all flex items-center justify-between my-1 ${sortOption === opt.val ? 'bg-primary-50 dark:bg-primary-500/20 text-primary-700 dark:text-primary-300' : 'text-slate-600 dark:text-slate-300 hover:bg-gray-100 dark:hover:bg-white/5'}`}
                                >
                                    {opt.label}
                                    {sortOption === opt.val && <Check size={16} className="text-primary-600" />}
                                </button>
                            ))}
                         </div>
                         </>
                    )}
                </div>

                {/* --- RESTORED VIEW TOGGLE BUTTON --- */}
                <button 
                    onClick={() => setViewMode(viewMode === ViewMode.GRID ? ViewMode.LIST : ViewMode.GRID)}
                    className="p-3 rounded-2xl bg-white/60 dark:bg-white/10 hover:bg-white/80 text-slate-600 dark:text-slate-300 transition-all border border-black/5 dark:border-white/10 active:scale-95 shadow-lg shadow-gray-200/50 dark:shadow-none"
                >
                    {viewMode === ViewMode.GRID ? <List size={20} /> : <LayoutGrid size={20} />}
                </button>
                </>
            )}
        </div>
      </header>

      {/* Content - Replaced 'no-scrollbar' with 'custom-scrollbar' */}
      <div 
        className="flex-1 overflow-y-auto px-6 pb-32 pt-28 custom-scrollbar"
        onScroll={handleScroll}
      >
        {filteredAccounts.length === 0 ? (
            <div className="h-[50vh] flex flex-col items-center justify-center text-slate-400 space-y-6 opacity-80">
                <div className="w-20 h-20 bg-white dark:bg-white/5 rounded-full flex items-center justify-center border border-dashed border-slate-300 dark:border-slate-700">
                    <Search size={28} className="text-slate-300 dark:text-slate-600" />
                </div>
                <p className="font-medium text-slate-500 text-sm">
                    {searchTag ? `No accounts tagged #${searchTag}` : 'No accounts found'}
                </p>
                {/* Helper for user if they just imported and are confused */}
                {state.accounts.length > 0 && !searchTag && !searchQuery && (
                     <p className="text-xs text-red-400">
                         {state.accounts.length} total accounts exist but none match filters.
                     </p>
                )}
            </div>
        ) : (
            // Responsive Grid: 1/2 Col on Mobile, 3 on MD, 4 on LG, 5 on XL
            <div className={`grid gap-3 pb-6 ${viewMode === ViewMode.GRID ? 'grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5' : 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3'}`}>
            {filteredAccounts.map((acc) => (
                <AccountCard 
                    key={acc.id} 
                    account={acc} 
                    // Restoration: Click opens Modal (selectedAccount), not direct Editor
                    onClick={() => setSelectedAccount(acc)}
                    isSelectionMode={isSelectionMode}
                    isSelected={selectedIds.has(acc.id)}
                    onLongPress={() => handleLongPress(acc.id)}
                    onToggleSelect={() => toggleSelection(acc.id)}
                />
            ))}
            </div>
        )}
      </div>

      {/* Modern FAB - Hides in selection mode or scroll */}
      {/* Removed hover:scale-105 */}
      <button
        onClick={() => handleOpenEditor()}
        className={`absolute bottom-32 right-6 w-14 h-14 bg-slate-900 dark:bg-white text-white dark:text-slate-900 rounded-[1.5rem] shadow-[0_20px_40px_-12px_rgba(0,0,0,0.3)] dark:shadow-[0_0_40px_-10px_rgba(255,255,255,0.4)] flex items-center justify-center hover:rotate-90 active:scale-90 transition-all duration-500 z-20 border border-white/10 ${isHeaderVisible && !isSelectionMode ? 'translate-y-0 scale-100' : 'translate-y-20 scale-50 opacity-0 pointer-events-none'}`}
      >
        <Plus size={28} />
      </button>

      {/* Modals - Not shown in selection mode (usually) */}
      {!isSelectionMode && (
        <>
            <AccountModal
                account={selectedAccount}
                onClose={() => setSelectedAccount(null)}
                onEdit={handleOpenEditor}
            />
            <AccountEditor
                isOpen={isEditorOpen}
                onClose={() => { setIsEditorOpen(false); setAccountToEdit(undefined); }}
                initialData={accountToEdit}
            />
        </>
      )}
    </div>
  );
};
