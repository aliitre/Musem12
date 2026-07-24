import React, { useState, useEffect } from 'react';
import { SpeedInsights } from '@vercel/speed-insights/react';
import { Header } from './components/Header';
import { Navbar } from './components/Navbar';
import { QuranReader } from './components/Quran/QuranReader';
import { AzkarSection } from './components/Azkar/AzkarSection';
import { PrayerTimesSection } from './components/Prayer/PrayerTimesSection';
import { QiblaSection } from './components/Qibla/QiblaSection';
import { MemorizationSection } from './components/Memorization/MemorizationSection';
import { HadithSection } from './components/Hadith/HadithSection';
import { IslamBasicsSection } from './components/IslamBasics/IslamBasicsSection';
import { DuasSection } from './components/Duas/DuasSection';
import { SupportModal } from './components/SupportModal';
import { GlobalSearchModal } from './components/GlobalSearchModal';
import { ActiveTab } from './types';

export default function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('quran');
  const [initialSurahNum, setInitialSurahNum] = useState<number>(1);
  const [isSupportOpen, setIsSupportOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [darkMode, setDarkMode] = useState(true); // Default Dark Mode as requested

  // Ensure 'dark' class on <html> element for Tailwind dark mode
  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [darkMode]);

  const handleNavigateToTab = (tab: ActiveTab, surahNum?: number) => {
    setActiveTab(tab);
    if (surahNum) {
      setInitialSurahNum(surahNum);
    }
  };

  return (
    <div className="min-w-full min-h-screen bg-[#050505] text-[#e0d8d0] font-tajawal flex flex-col islamic-bg-pattern selection:bg-[#c5a059]/30 selection:text-[#c5a059]">
      
      {/* Top Header */}
      <Header
        onOpenSupport={() => setIsSupportOpen(true)}
        onOpenSearch={() => setIsSearchOpen(true)}
        onNavigateToTab={handleNavigateToTab}
        darkMode={darkMode}
        setDarkMode={setDarkMode}
      />

      {/* Main Tab Navigation */}
      <Navbar activeTab={activeTab} setActiveTab={setActiveTab} />

      {/* Main Dynamic View Content */}
      <main className="flex-1">
        {activeTab === 'quran' && <QuranReader initialSurahNum={initialSurahNum} />}
        {activeTab === 'azkar' && <AzkarSection />}
        {activeTab === 'prayer' && <PrayerTimesSection />}
        {activeTab === 'qibla' && <QiblaSection />}
        {activeTab === 'memorization' && <MemorizationSection />}
        {activeTab === 'hadith' && <HadithSection />}
        {activeTab === 'islam_basics' && <IslamBasicsSection />}
        {activeTab === 'duas' && <DuasSection />}
      </main>

      {/* Desktop Footer with Branding and Good Deeds Contact */}
      <footer className="hidden md:block w-full py-8 border-t border-[#222222] bg-[#0a0a0a] text-center text-xs text-stone-400 space-y-2">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="font-tajawal text-stone-400">
            جميع الحقوق محفوظة © {new Date().getFullYear()} - <span className="text-[#c5a059] font-bold">الإسلام (Muslem)</span>
          </p>
          <button
            onClick={() => setIsSupportOpen(true)}
            className="text-[#c5a059] hover:text-[#d4af37] hover:underline font-semibold font-tajawal transition-colors"
          >
            لدعم المشروع والمشاركة في العمل الصالح تواصل مع 01273999793
          </button>
        </div>
      </footer>

      {/* Support / Good Deeds Modal */}
      <SupportModal isOpen={isSupportOpen} onClose={() => setIsSupportOpen(false)} />

      {/* Global Instant Search Modal */}
      <GlobalSearchModal
        isOpen={isSearchOpen}
        onClose={() => setIsSearchOpen(false)}
        onSelectResult={handleNavigateToTab}
      />

      {/* Vercel Speed Insights */}
      <SpeedInsights />

    </div>
  );
}
