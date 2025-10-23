
import React from 'react';
import type { Language, Page, TranslationFunction } from '../types';

interface HeaderProps {
  currentPage: Page;
  setCurrentPage: (page: Page) => void;
  currentLanguage: Language;
  setCurrentLanguage: (lang: Language) => void;
  t: TranslationFunction;
}

const NavLink: React.FC<{ page: Page; currentPage: Page; setCurrentPage: (page: Page) => void; children: React.ReactNode; }> = ({ page, currentPage, setCurrentPage, children }) => {
  const isActive = currentPage === page;
  return (
    <button
      onClick={() => setCurrentPage(page)}
      className={`px-4 py-2 rounded-md text-sm md:text-base font-medium transition-all duration-300 ${
        isActive
          ? 'bg-emerald-glow/20 text-emerald-glow shadow-emerald'
          : 'text-light-gray hover:bg-dark-secondary/70 hover:text-white'
      }`}
    >
      {children}
    </button>
  );
};

const Header: React.FC<HeaderProps> = ({ currentPage, setCurrentPage, currentLanguage, setCurrentLanguage, t }) => {
  const toggleLanguage = () => {
    setCurrentLanguage(currentLanguage === 'en' ? 'ar' : 'en');
  };

  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-dark-secondary/80 backdrop-blur-md border-b border-gray-700/50 shadow-lg">
      <div className="container mx-auto px-4 md:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center space-x-2">
            <svg className="w-8 h-8 text-emerald-glow" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z"></path></svg>
            <h1 className="text-xl md:text-2xl font-bold text-white tracking-wider">{t('appTitle')}</h1>
          </div>
          
          <nav className="hidden md:flex items-center space-x-2 bg-dark-primary/50 p-1 rounded-lg">
            <NavLink page="map" currentPage={currentPage} setCurrentPage={setCurrentPage}>{t('projectsMap')}</NavLink>
            <NavLink page="dashboard" currentPage={currentPage} setCurrentPage={setCurrentPage}>{t('dashboard')}</NavLink>
            <NavLink page="simulator" currentPage={currentPage} setCurrentPage={setCurrentPage}>{t('simulator')}</NavLink>
          </nav>

          <div className="flex items-center">
            <button
              onClick={toggleLanguage}
              className="px-4 py-2 rounded-md text-sm md:text-base font-semibold transition-colors duration-300 bg-dark-primary hover:bg-gray-800 border border-gray-700 text-emerald-text"
            >
              {currentLanguage === 'en' ? 'العربية' : 'English'}
            </button>
          </div>
        </div>
        
        {/* Mobile Navigation */}
        <nav className="md:hidden flex items-center justify-around py-2 bg-dark-primary/50 rounded-b-lg -mx-4 px-4">
          <NavLink page="map" currentPage={currentPage} setCurrentPage={setCurrentPage}>{t('projectsMap')}</NavLink>
          <NavLink page="dashboard" currentPage={currentPage} setCurrentPage={setCurrentPage}>{t('dashboard')}</NavLink>
          <NavLink page="simulator" currentPage={currentPage} setCurrentPage={setCurrentPage}>{t('simulator')}</NavLink>
        </nav>
      </div>
    </header>
  );
};

export default Header;
