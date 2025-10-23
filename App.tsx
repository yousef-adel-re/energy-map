
import React, { useState, useEffect } from 'react';
import Header from './components/Header';
import ProjectMap from './components/ProjectMap';
import Dashboard from './components/Dashboard';
import Simulator from './components/Simulator';
import { translations } from './constants';
import type { Language, Page } from './types';

const App: React.FC = () => {
  const [page, setPage] = useState<Page>('map');
  const [language, setLanguage] = useState<Language>('ar');

  useEffect(() => {
    document.documentElement.lang = language;
    document.documentElement.dir = language === 'ar' ? 'rtl' : 'ltr';
  }, [language]);

  const t = (key: keyof typeof translations.en) => {
    return translations[language][key] || key;
  };

  const renderPage = () => {
    switch (page) {
      case 'map':
        return <ProjectMap t={t} language={language} />;
      case 'dashboard':
        return <Dashboard t={t} language={language} />;
      case 'simulator':
        return <Simulator t={t} language={language} />;
      default:
        return <ProjectMap t={t} language={language} />;
    }
  };

  return (
    <div className="min-h-screen bg-dark-primary text-light-gray font-sans">
      <Header 
        currentPage={page} 
        setCurrentPage={setPage} 
        currentLanguage={language} 
        setCurrentLanguage={setLanguage} 
        t={t} 
      />
      <main className="p-4 md:p-8 pt-20 md:pt-24 transition-opacity duration-500">
        {renderPage()}
      </main>
    </div>
  );
};

export default App;
