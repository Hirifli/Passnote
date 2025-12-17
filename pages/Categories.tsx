
import React, { useState, useRef, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { Icon } from '../components/Icon';
import { AccountModal } from '../components/AccountModal';
import { AccountEditor } from '../components/AccountEditor';
import { Account } from '../types';
import { ChevronRight, Plus, X, Trash2, Edit2, Grid2X2, Star } from 'lucide-react';

export const CategoriesPage: React.FC = () => {
  const { state, addCategory, deleteCategory, updateCategory } = useApp();
  const [activeCategory, setActiveCategory] = useState<string | null>(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState('');
  
  // Selection & Modal States
  const [selectedAccount, setSelectedAccount] = useState<Account | null>(null);
  const [isEditorOpen, setIsEditorOpen] = useState(false);
  const [accountToEdit, setAccountToEdit] = useState<Account | undefined>(undefined);

  // Edit Category state
  const [isEditing, setIsEditing] = useState(false);
  const [editName, setEditName] = useState('');
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  
  // Reset states whenever the active category changes
  useEffect(() => {
      setIsEditing(false);
      setEditName('');
      setShowDeleteConfirm(false);
  }, [activeCategory]);

  const handleAddCategory = () => {
    if (newCategoryName.trim()) {
      addCategory(newCategoryName.trim());
      setNewCategoryName('');
      setShowAddModal(false);
    }
  };

  const handleDeleteCategory = (id: string, e: React.MouseEvent) => {
      e.stopPropagation(); 
      e.preventDefault();
      deleteCategory(id);
      setActiveCategory(null);
      setShowDeleteConfirm(false);
  };

  const handleUpdateCategory = (id: string) => {
      if (editName.trim()) {
          updateCategory(id, editName.trim());
          setIsEditing(false);
      }
  };

  const handleOpenEditor = (acc?: Account) => {
    setAccountToEdit(acc);
    setIsEditorOpen(true);
    if (acc) setSelectedAccount(null);
  };

  // If a category is selected, show its accounts (Detail View)
  if (activeCategory) {
     const isFavoriteCategory = activeCategory === 'favorites';
     const category = isFavoriteCategory 
        ? { id: 'favorites', name: 'My Favorites', icon: 'Star' }
        : state.categories.find(c => c.id === activeCategory);
     
     if (!category) {
         return null; 
     }
     
     const accounts = isFavoriteCategory
        ? state.accounts.filter(a => a.favorite && !a.deletedAt)
        : state.accounts.filter(a => a.categoryId === activeCategory && !a.deletedAt);

     return (
        <div className="flex flex-col h-full animate-fade-in relative z-20 bg-gray-50/50 dark:bg-black/50">
            {/* Header */}
            <header className="px-6 py-4 glass border-b-0 sticky top-0 z-50 flex items-center justify-between">
                <div className="flex items-center gap-3">
                    <button onClick={() => setActiveCategory(null)} className="p-2 -ml-2 bg-white/50 dark:bg-black/20 hover:bg-white/80 rounded-full transition-colors">
                        <ChevronRight size={20} className="rotate-180 text-slate-700 dark:text-slate-200" />
                    </button>
                    {isEditing && !isFavoriteCategory ? (
                        <div className="flex items-center gap-2">
                             <input 
                                autoFocus
                                className="bg-white/50 dark:bg-black/20 rounded px-2 py-1 text-sm outline-none w-32 border border-primary-300"
                                value={editName}
                                onChange={(e) => setEditName(e.target.value)}
                             />
                             <button onClick={() => handleUpdateCategory(category.id)} className="p-1 text-green-600 bg-green-100 rounded-full"><Plus size={18}/></button>
                             <button onClick={() => setIsEditing(false)} className="p-1 text-red-500 bg-red-100 rounded-full"><X size={18}/></button>
                        </div>
                    ) : (
                        <div className="flex items-center gap-3">
                             <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${isFavoriteCategory ? 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-500' : 'bg-primary-100 dark:bg-primary-900/40 text-primary-600 dark:text-primary-300'}`}>
                                <Icon name={category?.icon || ''} size={18} />
                             </div>
                             <h2 className="font-bold text-lg text-slate-900 dark:text-white truncate max-w-[150px]">{category?.name}</h2>
                        </div>
                    )}
                </div>
                
                {!isEditing && !isFavoriteCategory && (
                    <div className="flex gap-3 relative z-50 items-center">
                         {showDeleteConfirm ? (
                             <div className="flex items-center gap-2 animate-fade-in">
                                 <button 
                                     onClick={() => setShowDeleteConfirm(false)}
                                     className="px-3 py-1 bg-gray-200 text-gray-700 text-xs rounded-full font-bold"
                                 >
                                     Cancel
                                 </button>
                                 <button 
                                     onClick={(e) => handleDeleteCategory(category.id, e)}
                                     className="px-3 py-1 bg-red-500 text-white text-xs rounded-full font-bold shadow-md"
                                 >
                                     Confirm
                                 </button>
                             </div>
                         ) : (
                            <>
                                <button 
                                    onClick={() => { setEditName(category.name); setIsEditing(true); }} 
                                    className="p-2 bg-white/50 dark:bg-white/10 hover:bg-white dark:hover:bg-gray-700 rounded-full text-gray-600 dark:text-gray-300 shadow-sm transition-colors"
                                >
                                    <Edit2 size={16} />
                                </button>
                                <button 
                                    onClick={() => setShowDeleteConfirm(true)} 
                                    className="p-2 bg-red-50 hover:bg-red-100 dark:bg-red-900/20 dark:hover:bg-red-900/40 rounded-full text-red-500 shadow-sm transition-colors cursor-pointer"
                                >
                                    <Trash2 size={16} />
                                </button>
                            </>
                         )}
                    </div>
                )}
            </header>
            
            {/* Detail List */}
            <div className="flex-1 overflow-y-auto p-6 space-y-3 pb-24 custom-scrollbar">
                {accounts.length === 0 ? (
                    <div className="mt-20 text-center opacity-50">
                        <p className="text-gray-500">No accounts in this category.</p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
                        {accounts.map((acc) => (
                            <button
                                key={acc.id}
                                onClick={() => setSelectedAccount(acc)}
                                className="w-full text-left cursor-pointer active:scale-[0.98] transition-transform"
                            >
                                <div className="glass-card p-4 rounded-2xl flex items-center justify-between hover:bg-white/80 dark:hover:bg-white/10 transition-colors">
                                    <div className="min-w-0 pr-2">
                                        <span className="font-bold text-gray-800 dark:text-white block truncate">{acc.name}</span>
                                        <span className="text-xs text-gray-400 truncate block">{acc.username}</span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        {acc.favorite && <Star size={12} fill="#fbbf24" className="text-yellow-400 shrink-0" />}
                                        <span className="text-[10px] bg-gray-100 dark:bg-gray-700/50 px-2 py-1 rounded-md text-gray-400 font-mono shrink-0">{new Date(acc.createdAt).toLocaleDateString()}</span>
                                    </div>
                                </div>
                            </button>
                        ))}
                    </div>
                )}
            </div>

            {/* Modals for Category Detail View */}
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
        </div>
     )
  }

  const favoriteCount = state.accounts.filter(a => a.favorite && !a.deletedAt).length;

  return (
    <div className="flex flex-col h-full relative">
      {/* Sticky Header (Mobile) */}
      <header 
        className="md:hidden absolute top-0 left-0 right-0 z-30 px-6 pt-6 pb-4 flex justify-between items-center"
      >
        <div className="absolute inset-0 bg-white/95 dark:bg-black/90 border-b border-white/40 dark:border-white/5 mask-image-gradient shadow-sm"></div>
        <div className="relative z-10 flex items-center gap-3">
             <div className="p-2.5 rounded-xl bg-primary-50 dark:bg-primary-900/20 text-primary-600 dark:text-primary-300">
                 <Grid2X2 size={20} />
             </div>
             <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-slate-900 to-slate-600 dark:from-white dark:to-slate-400">
                Categories
             </h1>
        </div>
        <button 
            onClick={() => setShowAddModal(true)}
            className="relative z-10 p-2.5 bg-white/80 dark:bg-gray-800/80 text-slate-600 dark:text-slate-300 rounded-xl active:scale-95 transition-all shadow-sm border border-white/40"
            title="Add Category"
          >
            <Plus size={20} />
        </button>
      </header>
      
      {/* Desktop Add Button */}
      <div className="hidden md:flex absolute top-6 right-6 z-40">
           <button 
            onClick={() => setShowAddModal(true)}
            className="flex items-center gap-2 px-4 py-2.5 bg-white/80 dark:bg-gray-800/80 text-slate-600 dark:text-slate-300 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-700 transition-all shadow-sm border border-white/40"
          >
            <Plus size={18} />
            <span className="font-bold text-sm">Add Category</span>
          </button>
      </div>

      <div 
        className="flex-1 overflow-y-auto px-6 pb-28 pt-24 md:pt-10 custom-scrollbar"
      >
           <div className="hidden md:block mb-8">
                <h2 className="text-3xl font-bold text-slate-800 dark:text-white">Categories</h2>
                <p className="text-slate-500 dark:text-slate-400">Organize your accounts</p>
           </div>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
              <button
                  onClick={() => setActiveCategory('favorites')}
                  // Fixed: Replaced border-yellow-200 with border-yellow-400/20 and removed border-white/50 from regular cards
                  className="glass-card p-5 rounded-[1.5rem] text-left hover:bg-yellow-50 dark:hover:bg-yellow-900/10 transition-colors active:scale-95 relative overflow-hidden group border border-yellow-400/20 dark:border-yellow-900/30"
              >
                  <div className="w-10 h-10 bg-gradient-to-br from-yellow-300 to-yellow-500 rounded-2xl flex items-center justify-center text-white mb-4 shadow-lg shadow-yellow-500/20">
                      <Star size={20} fill="currentColor" />
                  </div>
                  <h3 className="font-bold text-gray-900 dark:text-gray-100 relative z-10 truncate">My Favorites</h3>
                  <p className="text-xs text-gray-400 mt-1 font-medium relative z-10">{favoriteCount} items</p>
              </button>

              {state.categories.map((cat) => {
                  const count = state.accounts.filter(a => a.categoryId === cat.id && !a.deletedAt).length;
                  return (
                      <button
                          key={cat.id}
                          onClick={() => setActiveCategory(cat.id)}
                          // Fixed: Replaced border-white/50 with border-black/5 for light mode
                          className="glass-card p-5 rounded-[1.5rem] text-left hover:bg-white/80 dark:hover:bg-gray-800 transition-colors active:scale-95 relative overflow-hidden group border border-black/5 dark:border-white/5"
                      >
                          <div className="w-10 h-10 bg-gradient-to-br from-primary-100 to-white dark:from-gray-800 dark:to-gray-900 rounded-2xl flex items-center justify-center text-primary-500 dark:text-primary-300 mb-4 shadow-sm border border-black/5 dark:border-white/5">
                              <Icon name={cat.icon} size={20} />
                          </div>
                          <h3 className="font-bold text-gray-900 dark:text-gray-100 relative z-10 truncate">{cat.name}</h3>
                          <p className="text-xs text-gray-400 mt-1 font-medium relative z-10">{count} items</p>
                      </button>
                  )
              })}
          </div>
      </div>

      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 animate-fade-in" onClick={(e) => {
             if (e.target === e.currentTarget) setShowAddModal(false);
        }}>
          <div className="w-full max-w-sm rounded-3xl shadow-2xl p-6 bg-white/95 dark:bg-gray-900/95 border border-white/20 dark:border-white/10">
             <div className="flex justify-between items-center mb-6">
                <h3 className="text-xl font-bold text-gray-900 dark:text-white">New Category</h3>
                <button onClick={() => setShowAddModal(false)} className="p-1 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800">
                    <X size={20} className="text-gray-500" />
                </button>
             </div>
             <input
               autoFocus
               type="text"
               value={newCategoryName}
               onChange={(e) => setNewCategoryName(e.target.value)}
               onKeyDown={(e) => e.key === 'Enter' && handleAddCategory()}
               placeholder="e.g., Finance"
               className="w-full bg-gray-50 dark:bg-gray-800 border-2 border-transparent focus:border-primary-500 rounded-xl px-4 py-3 outline-none text-lg transition-colors mb-6 dark:text-white shadow-inner"
             />
             <div className="flex gap-3">
                 <button 
                    onClick={() => setShowAddModal(false)}
                    className="flex-1 py-3 rounded-xl font-medium text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                 >
                     Cancel
                 </button>
                 <button 
                    onClick={handleAddCategory}
                    disabled={!newCategoryName.trim()}
                    className="flex-1 py-3 rounded-xl font-medium bg-gradient-to-r from-primary-600 to-cyan-600 text-white shadow-lg shadow-primary-500/30 transition-all disabled:opacity-50 disabled:shadow-none"
                 >
                     Add
                 </button>
             </div>
          </div>
        </div>
      )}
    </div>
  );
};
