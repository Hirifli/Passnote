
import React, { useState, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { Account } from '../types';
import { useApp } from '../context/AppContext';
import { formatDate } from '../services/utils';
import { X, Edit2, Copy, Calendar, Tag, User, StickyNote, Check, Trash2, Star } from 'lucide-react';
import { Icon } from './Icon';

interface AccountModalProps {
  account: Account | null;
  onClose: () => void;
  onEdit: (account: Account) => void;
}

export const AccountModal: React.FC<AccountModalProps> = ({ account, onClose, onEdit }) => {
  const { state, deleteAccount, toggleFavorite } = useApp();
  const [copiedField, setCopiedField] = useState<string | null>(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [isFavorite, setIsFavorite] = useState(false);
  
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
      if (account) {
          setShowDeleteConfirm(false);
          setCopiedField(null);
          setIsFavorite(!!account.favorite);
      }
  }, [account]);

  if (!account) return null;

  const category = state.categories.find((c) => c.id === account.categoryId);

  const performCopy = (text: string, label: string) => {
      navigator.clipboard.writeText(text);
      setCopiedField(label);
      setTimeout(() => setCopiedField(null), 2000);
  };

  const handleTouchStart = (text: string, label: string) => {
    timerRef.current = setTimeout(() => {
        performCopy(text, label);
    }, 600);
  };

  const handleTouchEnd = () => {
    if (timerRef.current) {
        clearTimeout(timerRef.current);
        timerRef.current = null;
    }
  };

  const handleDeleteClick = (e: React.MouseEvent) => {
      e.preventDefault();
      e.stopPropagation();
      setShowDeleteConfirm(true);
  };

  const confirmDelete = () => {
      deleteAccount(account.id);
      onClose();
  };

  const handleToggleFavorite = () => {
      // Optimistic update for animation
      setIsFavorite(!isFavorite);
      toggleFavorite(account.id);
  };

  return createPortal(
    /* Removed backdrop-blur-sm, increased opacity to bg-black/80 */
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 animate-fade-in" onClick={(e) => {
        if (e.target === e.currentTarget && !showDeleteConfirm) onClose();
    }}>
      {/* 
         Redesigned Container: 
         - Fixed jagged edges: Added 'transform-gpu isolate ring-1 ring-black/5' 
         - This creates a super subtle smooth edge in light mode without a visible "white border"
         - Dark mode uses standard border
      */}
      <div className="bg-white dark:bg-gray-900 w-full max-w-sm md:max-w-2xl rounded-[2rem] shadow-2xl overflow-hidden relative flex flex-col md:flex-row h-auto md:min-h-[320px] transition-all duration-300 transform-gpu isolate ring-1 ring-black/5 dark:ring-0 border-0 dark:border dark:border-white/20">
        
        {/* Custom Delete Confirmation Overlay */}
        {showDeleteConfirm && (
            <div className="absolute inset-0 z-50 bg-white/95 dark:bg-gray-900/95 flex flex-col items-center justify-center p-6 text-center animate-fade-in space-y-4 rounded-[2rem]">
                <div className="w-16 h-16 bg-red-50 dark:bg-red-900/20 text-red-500 rounded-full flex items-center justify-center mb-2 animate-bounce">
                    <Trash2 size={32} />
                </div>
                <div>
                    <h4 className="text-xl font-bold text-gray-900 dark:text-white">Move to Trash?</h4>
                    <p className="text-sm text-gray-500 dark:text-gray-400 mt-2 px-4 leading-relaxed">
                        Account <b>{account.name}</b> will be moved to Recently Deleted.
                    </p>
                </div>
                <div className="flex gap-3 w-full mt-4 max-w-xs mx-auto">
                    <button 
                        onClick={() => setShowDeleteConfirm(false)} 
                        className="flex-1 py-3 rounded-xl bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 font-bold text-sm hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
                    >
                        Cancel
                    </button>
                    <button 
                        onClick={confirmDelete} 
                        className="flex-1 py-3 rounded-xl bg-red-500 text-white font-bold text-sm shadow-lg shadow-red-500/30 hover:bg-red-600 transition-colors"
                    >
                        Confirm
                    </button>
                </div>
            </div>
        )}

        {/* 
            LEFT COLUMN (Mobile: Header) 
            Contains: Icon, Name, Category, Action Buttons
        */}
        <div className="md:w-5/12 bg-gradient-to-br from-primary-500 to-cyan-600 relative p-6 flex flex-col items-center justify-center text-center">
             {/* Close & Actions - Adjusted absolute positioning */}
             <button
                onClick={onClose}
                className="absolute top-4 left-4 p-2 bg-black/20 rounded-full text-white active:scale-90 transition-transform hover:bg-black/30 z-10"
             >
                <X size={20} />
             </button>
           
             <div className="absolute top-4 right-4 flex gap-2 z-10">
                 <button
                    onClick={handleToggleFavorite}
                    className={`p-2 backdrop-blur-md rounded-full active:scale-90 transition-all duration-300 hover:bg-white/30 ${isFavorite ? 'bg-yellow-400/20 text-yellow-300' : 'bg-white/20 text-white'}`}
                    title={isFavorite ? "Unfavorite" : "Favorite"}
                 >
                    {/* v2.1.0 Animation: Fill transition and scale burst */}
                    <Star 
                        size={18} 
                        fill={isFavorite ? "currentColor" : "none"} 
                        className={`transition-all duration-300 ease-out ${isFavorite ? 'scale-110 animate-star-burst' : 'scale-100'}`} 
                    />
                 </button>
                 <button
                    onClick={() => {
                        onClose();
                        onEdit(account);
                    }}
                    className="p-2 bg-white text-primary-600 rounded-full shadow-md active:scale-90 transition-transform hover:bg-gray-100"
                    title="Edit"
                 >
                    <Edit2 size={18} />
                 </button>
                 <button
                    onClick={handleDeleteClick}
                    className="p-2 bg-red-500 text-white rounded-full shadow-md active:scale-90 transition-transform hover:bg-red-600"
                    title="Trash"
                 >
                    <Trash2 size={18} />
                 </button>
             </div>

             {/* Icon & Name */}
             <div className="mt-8 md:mt-0 mb-4 transform md:scale-110 transition-transform">
                 <div className="w-20 h-20 bg-white dark:bg-gray-800 rounded-3xl flex items-center justify-center border-4 border-white/30 shadow-xl mx-auto mb-4">
                     <Icon name={category?.icon || 'HelpCircle'} size={40} className="text-primary-600 dark:text-primary-400" />
                 </div>
                 <h3 className="text-2xl font-bold text-white break-words max-w-[200px] leading-tight drop-shadow-md">{account.name}</h3>
                 <span className="inline-block px-3 py-1 rounded-full bg-white/20 text-white text-[10px] font-bold uppercase tracking-wider mt-2 border border-white/20">
                    {category?.name || 'Uncategorized'}
                 </span>
             </div>
        </div>

        {/* 
            RIGHT COLUMN (Mobile: Body)
            Contains: Details List
        */}
        <div className="md:w-7/12 bg-white dark:bg-gray-900 p-6 flex flex-col md:overflow-y-auto no-scrollbar">
            
            <div className="space-y-4 flex-1">
                 {/* Account (Username) */}
                 <div 
                    className="group cursor-pointer active:opacity-70 transition-opacity p-3 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-800 border border-transparent hover:border-gray-100 dark:hover:border-gray-700"
                    onMouseDown={() => handleTouchStart(account.username, 'Account')}
                    onMouseUp={handleTouchEnd}
                    onMouseLeave={handleTouchEnd}
                    onTouchStart={() => handleTouchStart(account.username, 'Account')}
                    onTouchEnd={handleTouchEnd}
                    onClick={() => performCopy(account.username, 'Account')}
                >
                    <div className="flex items-center gap-2 mb-1">
                        <User size={14} className="text-gray-400" />
                        <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Account</label>
                    </div>
                    <div className="flex justify-between items-center">
                        <p className="font-semibold text-lg text-gray-800 dark:text-gray-100 truncate pr-4 select-text">{account.username}</p>
                        <Copy size={16} className="text-gray-300 group-hover:text-primary-500 transition-colors" />
                    </div>
                </div>

                 {/* Password */}
                <div 
                    className="group cursor-pointer active:opacity-70 transition-opacity p-3 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-800 border border-transparent hover:border-gray-100 dark:hover:border-gray-700"
                    onMouseDown={() => handleTouchStart(account.password, 'Password')}
                    onMouseUp={handleTouchEnd}
                    onMouseLeave={handleTouchEnd}
                    onTouchStart={() => handleTouchStart(account.password, 'Password')}
                    onTouchEnd={handleTouchEnd}
                >
                     <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1 block">Password</label>
                     <div className="flex justify-between items-center">
                        <p className="font-mono text-xl text-gray-900 dark:text-white break-all leading-tight select-text mr-2">
                            {account.password}
                        </p>
                        <Copy size={16} className="text-gray-300 group-hover:text-primary-500 transition-colors shrink-0" />
                     </div>
                </div>

                {/* Note */}
                {account.note && (
                    <div className="p-3">
                        <div className="flex items-center gap-2 mb-1">
                            <StickyNote size={14} className="text-gray-400" />
                            <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Note</label>
                        </div>
                        <p className="text-sm text-gray-600 dark:text-gray-300 whitespace-pre-wrap select-text leading-relaxed bg-gray-50 dark:bg-gray-800/50 p-3 rounded-xl border border-gray-100 dark:border-gray-800">
                            {account.note}
                        </p>
                    </div>
                )}
            </div>
            
            {/* Footer Area: Tags & Dates */}
            <div className="mt-6 pt-6 border-t border-gray-100 dark:border-gray-800">
                 {account.tags.length > 0 && (
                    <div className="flex flex-wrap gap-2 mb-4">
                        {account.tags.map(tag => (
                            <span key={tag} className="inline-flex items-center px-2.5 py-1 rounded-lg text-[10px] font-bold uppercase tracking-wide bg-indigo-50 text-indigo-600 dark:bg-indigo-900/30 dark:text-indigo-300 border border-indigo-100 dark:border-indigo-800">
                                <Tag size={10} className="mr-1" /> {tag}
                            </span>
                        ))}
                    </div>
                )}
                
                <div className="flex justify-between text-[10px] text-gray-400">
                     <span className="flex items-center gap-1"><Calendar size={10}/> Created: {formatDate(account.createdAt)}</span>
                     <span>Updated: {formatDate(account.updatedAt)}</span>
                </div>
            </div>

            {copiedField && (
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-gray-900/95 text-white px-4 py-2.5 rounded-xl text-sm font-medium animate-fade-in shadow-2xl z-50 flex items-center gap-2 border border-white/10 pointer-events-none">
                    <Check size={16} className="text-green-400" /> {copiedField} Copied
                </div>
            )}
        </div>
      </div>
    </div>,
    document.body
  );
};
