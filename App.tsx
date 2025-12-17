
import React from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { Layout } from './components/Layout';
import { HomePage } from './pages/Home';
import { CategoriesPage } from './pages/Categories';
import { SettingsPage } from './pages/Settings';

const AppContent: React.FC = () => {
  const { activeTab, setActiveTab } = useApp();

  return (
    <Layout activeTab={activeTab} onTabChange={setActiveTab}>
      {/* Page Container */}
      <div className="relative w-full h-full">
          
          {/* Home Page */}
          <div 
              className="w-full h-full"
              style={{ display: activeTab === 'home' ? 'block' : 'none' }}
          >
               <HomePage />
          </div>

          {/* Categories Page */}
          <div 
              className="w-full h-full"
              style={{ display: activeTab === 'categories' ? 'block' : 'none' }}
          >
               <CategoriesPage />
          </div>

          {/* Settings Page */}
          <div 
              className="w-full h-full"
              style={{ display: activeTab === 'settings' ? 'block' : 'none' }}
          >
               <SettingsPage />
          </div>

      </div>
    </Layout>
  );
};

function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}

export default App;
