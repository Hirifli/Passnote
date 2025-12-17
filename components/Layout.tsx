
import React from 'react';
import { Home, Grid, Settings } from 'lucide-react';
import { AppLogo } from './AppLogo';

interface LayoutProps {
  children: React.ReactNode;
  activeTab: 'home' | 'categories' | 'settings';
  onTabChange: (tab: 'home' | 'categories' | 'settings') => void;
}

export const Layout: React.FC<LayoutProps> = ({ children, activeTab, onTabChange }) => {
  return (
    <div className="flex h-screen w-full overflow-hidden bg-transparent">
      
      {/* --- Desktop/Tablet Sidebar --- */}
      <aside className="hidden md:flex flex-col w-64 h-full glass border-r border-white/20 dark:border-white/5 relative z-40 bg-white/50 dark:bg-black/40">
        <div className="p-8 flex items-center gap-3">
             <div className="shadow-lg rounded-[1.2rem] overflow-hidden">
                <AppLogo size={42} />
             </div>
             <div>
                 <h1 className="font-bold text-xl text-slate-800 dark:text-white tracking-tight">PassNote</h1>
                 <p className="text-[10px] text-slate-500 uppercase tracking-widest font-bold">v2.0.0</p>
             </div>
        </div>

        <nav className="flex-1 px-4 space-y-2 mt-4">
            <SidebarItem 
                icon={Grid} 
                label="Categories" 
                isActive={activeTab === 'categories'} 
                onClick={() => onTabChange('categories')}
            />
            <SidebarItem 
                icon={Home} 
                label="All Accounts" 
                isActive={activeTab === 'home'} 
                onClick={() => onTabChange('home')}
            />
            <SidebarItem 
                icon={Settings} 
                label="Settings" 
                isActive={activeTab === 'settings'} 
                onClick={() => onTabChange('settings')}
            />
        </nav>

        <div className="p-6 text-center">
             <p className="text-[10px] text-slate-400 dark:text-slate-600">Secure Local Storage</p>
        </div>
      </aside>

      {/* --- Main Content Area --- */}
      <main className="flex-1 h-full relative overflow-hidden flex flex-col">
        {children}
      </main>

      {/* --- Mobile Bottom Navigation --- */}
      <div className="md:hidden absolute bottom-8 left-6 right-6 z-30 pointer-events-none">
        <nav className="glass bg-white/85 dark:bg-black/50 rounded-3xl h-20 flex items-center justify-around shadow-[0_8px_32px_rgba(0,0,0,0.12)] dark:shadow-[0_8px_32px_rgba(0,0,0,0.6)] border border-white/60 dark:border-white/10 relative overflow-hidden backdrop-blur-2xl px-2 pointer-events-auto">
            <NavButton
            icon={Grid}
            label="Categories"
            isActive={activeTab === 'categories'}
            onClick={() => onTabChange('categories')}
            />
            <NavButton
            icon={Home}
            label="Home"
            isActive={activeTab === 'home'}
            onClick={() => onTabChange('home')}
            />
            <NavButton
            icon={Settings}
            label="Settings"
            isActive={activeTab === 'settings'}
            onClick={() => onTabChange('settings')}
            />
        </nav>
      </div>
    </div>
  );
};

// --- Sub Components ---

const SidebarItem = ({ icon: Icon, label, isActive, onClick }: any) => (
    <button
        onClick={onClick}
        className={`w-full flex items-center gap-4 px-4 py-3.5 rounded-2xl transition-all duration-300 group ${
            isActive 
            ? 'bg-primary-50 dark:bg-primary-900/20 text-primary-700 dark:text-primary-300 shadow-sm' 
            : 'text-slate-500 dark:text-slate-400 hover:bg-white/50 dark:hover:bg-white/5 hover:text-slate-900 dark:hover:text-white'
        }`}
    >
        <Icon size={20} strokeWidth={isActive ? 2.5 : 2} className={`${isActive ? 'text-primary-600 dark:text-primary-400' : 'opacity-70 group-hover:opacity-100'}`} />
        <span className={`font-medium text-sm ${isActive ? 'font-bold' : ''}`}>{label}</span>
        {isActive && <div className="ml-auto w-1.5 h-1.5 rounded-full bg-primary-500" />}
    </button>
);

const NavButton = ({ icon: Icon, isActive, onClick }: any) => (
  <button
    onClick={onClick}
    className="relative flex flex-col items-center justify-center w-20 h-full group z-10"
  >
    <div className={`relative transition-all duration-500 ease-out transform ${
        isActive 
            ? 'text-primary-700 dark:text-white -translate-y-1' 
            : 'text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:hover:text-gray-300'
    }`}>
      <Icon size={isActive ? 28 : 24} strokeWidth={isActive ? 2.5 : 2} />
    </div>

    <span 
        className={`absolute bottom-3 w-10 h-1.5 rounded-full bg-gradient-to-r from-primary-600 to-cyan-500 shadow-[0_2px_8px_rgba(6,182,212,0.4)] transition-all duration-500 cubic-bezier(0.34, 1.56, 0.64, 1) ${
            isActive ? 'opacity-100 scale-100 translate-y-0' : 'opacity-0 scale-50 translate-y-2'
        }`}
    />
  </button>
);
