
import React, { useRef } from 'react';
import { Account, ViewMode } from '../types';
import { useApp } from '../context/AppContext';
import { Icon } from './Icon';
import { Copy, CheckCircle2, Circle, Star } from 'lucide-react';

interface AccountCardProps {
  account: Account;
  onClick: () => void;
  isSelectionMode: boolean;
  isSelected: boolean;
  onLongPress: () => void;
  onToggleSelect: () => void;
}

export const AccountCard: React.FC<AccountCardProps> = ({ 
    account, 
    onClick, 
    isSelectionMode, 
    isSelected, 
    onLongPress,
    onToggleSelect 
}) => {
  const { state, viewMode } = useApp();
  const category = state.categories.find((c) => c.id === account.categoryId);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const handleQuickCopy = (e: React.MouseEvent) => {
      e.stopPropagation();
      navigator.clipboard.writeText(account.password);
  };

  // Long Press Logic
  const handleTouchStart = () => {
      timerRef.current = setTimeout(() => {
          onLongPress();
      }, 500);
  };

  const handleTouchEnd = () => {
      if (timerRef.current) {
          clearTimeout(timerRef.current);
          timerRef.current = null;
      }
  };

  const handleClick = (e: React.MouseEvent) => {
      if (isSelectionMode) {
          e.stopPropagation();
          onToggleSelect();
      } else {
          onClick();
      }
  };

  const SelectionOverlay = () => (
      isSelectionMode ? (
          <div className={`absolute top-2 right-2 z-20 transition-all ${isSelected ? 'scale-110' : 'scale-100 opacity-50'}`}>
              {isSelected ? (
                  <div className="bg-primary-500 rounded-full p-0.5 text-white shadow-md">
                      <CheckCircle2 size={20} fill="currentColor" className="text-white" />
                  </div>
              ) : (
                  <Circle size={22} className="text-gray-400 fill-white/50" />
              )}
          </div>
      ) : null
  );

  if (viewMode === ViewMode.LIST) {
    return (
      <div
        onClick={handleClick}
        onMouseDown={handleTouchStart}
        onMouseUp={handleTouchEnd}
        onMouseLeave={handleTouchEnd}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        className={`group glass-card rounded-2xl p-3 flex items-center gap-3 transition-colors cursor-pointer relative ${isSelected ? 'bg-primary-50 dark:bg-primary-900/30 border-primary-500 ring-1 ring-primary-500' : 'hover:bg-white/80 dark:hover:bg-white/10 border-transparent'}`}
      >
        <SelectionOverlay />
        
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-800 dark:to-gray-900 flex items-center justify-center shrink-0 text-slate-700 dark:text-slate-200 shadow-inner border border-black/5 dark:border-white/5 relative">
          <Icon name={category?.icon || 'HelpCircle'} size={20} strokeWidth={1.5} />
        </div>
        
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
             <h4 className="font-bold text-slate-900 dark:text-white truncate text-sm leading-tight">{account.name}</h4>
             {account.tags.length > 0 && (
                 <span className="px-1.5 py-0.5 rounded-md bg-gray-100 dark:bg-gray-700 text-[9px] font-bold text-gray-500 uppercase">
                     {account.tags[0].slice(0,4)}
                 </span>
             )}
             {/* v2.1.0: Star next to tags in List View - Increased size to 14 */}
             {account.favorite && (
                <Star size={14} fill="#fbbf24" className="text-yellow-400 ml-1 shrink-0" />
             )}
          </div>
          <p className="text-[10px] font-medium text-slate-400 dark:text-slate-500 truncate mt-0.5">{account.username}</p>
        </div>
        
        {!isSelectionMode && (
            <button 
                onClick={handleQuickCopy}
                className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-300 hover:text-primary-600 transition-colors opacity-0 group-hover:opacity-100 hidden sm:block"
            >
                <Copy size={16} />
            </button>
        )}
      </div>
    );
  }

  // Grid Mode - v2.1.0 Redesign
  return (
    <div
      onClick={handleClick}
      onMouseDown={handleTouchStart}
      onMouseUp={handleTouchEnd}
      onMouseLeave={handleTouchEnd}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      // Fixed: Replaced border-white/60 with border-black/5 for light mode
      className={`glass-card rounded-2xl p-3 transition-colors duration-200 cursor-pointer relative overflow-hidden group border flex flex-col gap-2 h-28 justify-between active:bg-gray-50 dark:active:bg-gray-800 ${isSelected ? 'bg-primary-50 dark:bg-primary-900/30 border-primary-500 ring-1 ring-primary-500' : 'border-black/5 dark:border-white/10 hover:border-primary-300 dark:hover:border-gray-600'}`}
    >
      <SelectionOverlay />

      {/* Row 1: Split Layout (Icon vs Tags column) */}
      <div className="flex justify-between items-start">
         <div className="relative">
            <div className="w-9 h-9 rounded-xl bg-white dark:bg-white/10 flex items-center justify-center text-slate-700 dark:text-white shadow-[0_2px_8px_rgba(0,0,0,0.05)] border border-black/5 dark:border-white/10 shrink-0">
                <Icon name={category?.icon || 'HelpCircle'} size={18} strokeWidth={2} />
            </div>
         </div>
         
         {/* v2.1.0: Tags and Star Column */}
         <div className="flex flex-col items-end gap-1">
            {account.tags.length > 0 && (
                 /* Removed backdrop-blur-md for performance */
                 <span className="max-w-[80px] truncate px-2 py-0.5 bg-white/60 dark:bg-black/40 rounded-md text-[9px] font-bold text-slate-500 dark:text-slate-400 uppercase border border-black/5 dark:border-white/10">
                     #{account.tags[0]}
                 </span>
            )}
            
            {/* Star is now BELOW the tags - Increased size to 16 */}
            {account.favorite && (
                <div className="p-0.5 animate-fade-in">
                    <Star size={16} fill="#fbbf24" className="text-yellow-400 drop-shadow-sm" />
                </div>
            )}
         </div>
      </div>
      
      {/* Row 2: Content */}
      <div className="relative z-10 space-y-0.5">
        <h4 className="font-extrabold text-sm text-slate-900 dark:text-white truncate tracking-tight leading-tight">{account.name}</h4>
        <p className="text-[10px] font-semibold text-slate-400 dark:text-slate-500 truncate font-mono tracking-wide opacity-80">{account.username}</p>
      </div>
    </div>
  );
};
