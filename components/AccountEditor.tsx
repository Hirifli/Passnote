
import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { Account, Category } from '../types';
import { useApp } from '../context/AppContext';
import { X, Check, RefreshCw } from 'lucide-react';
import { PasswordGenerator } from './PasswordGenerator';
import { Icon } from './Icon';
import { formatDate } from '../services/utils';

interface AccountEditorProps {
  isOpen: boolean;
  onClose: () => void;
  initialData?: Account;
}

export const AccountEditor: React.FC<AccountEditorProps> = ({ isOpen, onClose, initialData }) => {
  const { state, addAccount, updateAccount, addTag } = useApp();
  const [name, setName] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [note, setNote] = useState('');
  const [categoryId, setCategoryId] = useState(state.categories[0].id);
  const [tags, setTags] = useState<string[]>([]);
  const [newTagInput, setNewTagInput] = useState('');
  const [showGenerator, setShowGenerator] = useState(false);

  useEffect(() => {
    if (initialData) {
      setName(initialData.name);
      setUsername(initialData.username);
      setPassword(initialData.password);
      setNote(initialData.note || '');
      setCategoryId(initialData.categoryId);
      setTags(initialData.tags);
    } else {
      resetForm();
    }
  }, [initialData, isOpen]);

  const resetForm = () => {
    setName('');
    setUsername('');
    setPassword('');
    setNote('');
    setCategoryId(state.categories[0].id);
    setTags([]);
    setShowGenerator(false);
  };

  const handleSave = () => {
    if (!name.trim() || !username.trim() || !password.trim()) {
        alert("Name, Account, and Password are required.");
        return;
    }

    const accountData = {
      name,
      username,
      password,
      note,
      categoryId,
      tags,
    };

    if (initialData) {
      updateAccount(initialData.id, accountData);
    } else {
      addAccount(accountData);
    }
    onClose();
  };

  const handleAddTag = () => {
    const trimmed = newTagInput.trim();
    if (trimmed && !tags.includes(trimmed)) {
      setTags([...tags, trimmed]);
      addTag(trimmed);
      setNewTagInput('');
    }
  };

  const handleSelectExistingTag = (tag: string) => {
    if (!tags.includes(tag)) {
        setTags([...tags, tag]);
    }
  };

  if (!isOpen) return null;

  const suggestedTags = state.tags.filter(t => !tags.includes(t));

  return createPortal(
    /* Removed backdrop-blur-sm, increased opacity for overlay */
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 animate-fade-in">
      {/* 
         Responsive Container:
         - Mobile: max-w-md
         - Desktop: max-w-3xl (Wide Mode)
      */}
      <div className="bg-white dark:bg-gray-900 w-full max-w-md md:max-w-3xl rounded-[2rem] shadow-2xl overflow-hidden flex flex-col max-h-[90vh] border border-white/20 relative transition-all duration-300">
        {/* Header */}
        <div className="p-5 border-b border-gray-100 dark:border-gray-800 flex justify-between items-center bg-gray-50/95 dark:bg-gray-800/95">
          <h2 className="text-xl font-bold text-gray-900 dark:text-white pl-2">
            {initialData ? 'Edit Account' : 'New Account'}
          </h2>
          <button onClick={onClose} className="p-2 hover:bg-black/5 rounded-full dark:hover:bg-white/10 transition-colors">
            <X size={20} className="text-gray-500 dark:text-gray-300" />
          </button>
        </div>

        {/* Body - Grid Layout for Desktop */}
        <div className="p-6 overflow-y-auto no-scrollbar bg-white dark:bg-gray-900 flex-1">
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6">
              
              {/* Left Column (Desktop) */}
              <div className="space-y-6">
                  {/* Name */}
                  <div className="space-y-1 group">
                    <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider group-focus-within:text-primary-500 transition-colors">Name *</label>
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full bg-transparent border-b-2 border-gray-200 dark:border-gray-700 focus:border-primary-500 px-1 py-2 outline-none transition-colors text-lg font-medium dark:text-white"
                      placeholder="e.g., Google"
                      autoFocus={!initialData}
                    />
                  </div>

                  {/* Account */}
                  <div className="space-y-1 group">
                    <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider group-focus-within:text-primary-500 transition-colors">Account *</label>
                    <input
                      type="text"
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      className="w-full bg-transparent border-b-2 border-gray-200 dark:border-gray-700 focus:border-primary-500 px-1 py-2 outline-none transition-colors dark:text-gray-200"
                      placeholder="e.g., user@example.com"
                    />
                  </div>
                  
                   {/* Category */}
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Category</label>
                    <div className="grid grid-cols-3 gap-2">
                      {state.categories.map((cat) => (
                        <button
                          key={cat.id}
                          type="button"
                          onClick={() => setCategoryId(cat.id)}
                          className={`flex flex-col items-center p-2 rounded-xl border transition-all ${
                            categoryId === cat.id
                              ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/30 text-primary-700 dark:text-primary-300'
                              : 'border-transparent bg-gray-100 dark:bg-gray-800 text-gray-500 hover:bg-gray-200 dark:hover:bg-gray-700'
                          }`}
                        >
                          <Icon name={cat.icon} size={20} className="mb-1" />
                          <span className="text-xs">{cat.name}</span>
                        </button>
                      ))}
                    </div>
                  </div>
              </div>

              {/* Right Column (Desktop) */}
              <div className="space-y-6">
                   {/* Password */}
                  <div className="space-y-2 group">
                    <div className="flex justify-between items-center">
                      <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider group-focus-within:text-primary-500 transition-colors">Password *</label>
                      <button
                        type="button"
                        onClick={() => setShowGenerator(!showGenerator)}
                        className="text-xs text-primary-600 font-medium hover:underline flex items-center gap-1"
                      >
                        <RefreshCw size={12}/> {showGenerator ? 'Close' : 'Generate'}
                      </button>
                    </div>
                    <input
                      type="text"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full bg-transparent border-b-2 border-gray-200 dark:border-gray-700 focus:border-primary-500 px-1 py-2 outline-none transition-colors font-mono dark:text-gray-200"
                      placeholder="Required"
                    />
                    {showGenerator && <PasswordGenerator onGenerate={setPassword} />}
                  </div>

                   {/* Tags */}
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Tags</label>
                    <div className="flex flex-wrap gap-2 mb-2">
                      {tags.map((tag) => (
                        <span key={tag} className="inline-flex items-center px-3 py-1 rounded-full text-sm bg-indigo-50 text-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-300 border border-indigo-100 dark:border-indigo-800">
                          {tag}
                          <button
                            onClick={() => setTags(tags.filter((t) => t !== tag))}
                            className="ml-2 hover:text-red-500 transition-colors"
                          >
                            <X size={12} />
                          </button>
                        </span>
                      ))}
                    </div>
                    
                    {/* Fixed Input Row for Mobile */}
                    <div className="flex gap-2 items-center">
                      <input
                        type="text"
                        value={newTagInput}
                        onChange={(e) => setNewTagInput(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && handleAddTag()}
                        className="flex-1 min-w-0 bg-gray-50 dark:bg-gray-800 border rounded-xl px-3 py-2 text-sm outline-none focus:border-primary-500 dark:border-gray-700 dark:text-white"
                        placeholder="Add a tag..."
                      />
                      <button
                        type="button"
                        onClick={handleAddTag}
                        className="shrink-0 px-4 py-2 bg-gray-200 dark:bg-gray-700 rounded-xl hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors dark:text-white"
                      >
                        <Check size={16} />
                      </button>
                    </div>
                    
                     {/* Suggested Tags Area */}
                    {suggestedTags.length > 0 && (
                        <div className="pt-2">
                             <p className="text-[9px] font-bold text-gray-400 uppercase tracking-wider mb-2">Suggested</p>
                             <div className="flex flex-wrap gap-2">
                                {suggestedTags.map(tag => (
                                    <button 
                                        key={tag} 
                                        onClick={() => handleSelectExistingTag(tag)}
                                        className="px-2 py-1 rounded-md text-xs bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 hover:bg-indigo-50 hover:text-indigo-600 dark:hover:bg-indigo-900/30 dark:hover:text-indigo-300 transition-colors border border-transparent hover:border-indigo-100"
                                    >
                                        #{tag}
                                    </button>
                                ))}
                             </div>
                        </div>
                    )}
                  </div>
              </div>
          </div>
          
           {/* Notes (Full Width) */}
          <div className="space-y-1 group mt-6">
            <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider group-focus-within:text-primary-500 transition-colors">Note</label>
            <textarea
              value={note}
              onChange={(e) => setNote(e.target.value)}
              className="w-full bg-gray-50 dark:bg-gray-800/50 border rounded-xl border-gray-200 dark:border-gray-700 focus:border-primary-500 px-3 py-2 outline-none transition-colors text-sm dark:text-gray-300 resize-none h-24"
              placeholder="Optional notes..."
            />
          </div>

        </div>

        {/* Footer */}
        <div className="p-4 border-t border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-900 flex justify-end gap-3 z-10">
              <button
                onClick={onClose}
                className="px-6 py-2.5 rounded-xl text-gray-600 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-800 font-medium transition-colors text-sm"
              >
                Cancel
              </button>
              {/* Removed hover:scale-[1.02] */}
              <button
                onClick={handleSave}
                className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-primary-600 to-cyan-600 text-white shadow-lg shadow-primary-500/30 active:scale-95 transition-all font-medium text-sm"
              >
                Save
              </button>
        </div>
      </div>
    </div>,
    document.body
  );
};
