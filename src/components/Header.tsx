import React, { useState, useEffect } from 'react';
import { Search, Heart, Moon, Sun, BookMarked, Sparkles } from 'lucide-react';
import { LastOpenedSurah, ActiveTab } from '../types';

interface HeaderProps {
  onOpenSupport: () => void;
  onOpenSearch: () => void;
  onNavigateToTab: (tab: ActiveTab, surahNum?: number) => void;
  darkMode: boolean;
  setDarkMode: (val: boolean) => void;
}

export const Header: React.FC<HeaderProps> = ({
  onOpenSupport,
  onOpenSearch,
  onNavigateToTab,
  darkMode,
  setDarkMode,
}) => {
  const [lastSurah, setLastSurah] = useState<LastOpenedSurah | null>(null);

  // Load last read surah from localStorage
  useEffect(() => {
    const updateLastSurah = () => {
      try {
        const saved = localStorage.getItem('muslem_last_surah');
        if (saved) {
          setLastSurah(JSON.parse(saved));
        }
      } catch (e) {
        console.error(e);
      }
    };

    updateLastSurah();
    window.addEventListener('storage', updateLastSurah);
    const interval = setInterval(updateLastSurah, 3000);
    return () => {
      window.removeEventListener('storage', updateLastSurah);
      clearInterval(interval);
    };
  }, []);

  return (
    <header className="sticky top-0 z-40 w-full bg-[#0a0a0a]/90 backdrop-blur-xl border-b border-[#222222]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2 min-h-[68px] flex items-center justify-between gap-2 sm:gap-4">
        
        {/* Branding & Support Button directly under "الإسلام" */}
        <div className="flex flex-col items-start gap-1 py-1">
          <button 
            onClick={() => onNavigateToTab('quran')}
            className="flex items-center gap-2 text-right group"
          >
            <div className="relative flex items-center justify-center w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-[#c5a059]/10 text-[#c5a059] shadow-lg border border-[#c5a059]/30 group-hover:border-[#c5a059] transition-all">
              <Sparkles className="w-4 h-4 text-[#c5a059] fill-[#c5a059]/20" />
            </div>
            <div className="flex items-center gap-1.5">
              <span className="font-serif font-extrabold text-xl sm:text-2xl tracking-wide gold-gradient-text">الإسلام</span>
              <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-[#c5a059]/10 text-[#c5a059] border border-[#c5a059]/20 font-bold">
                Muslem
              </span>
            </div>
          </button>
          
          {/* Prominent Support Project Button directly under "الإسلام" */}
          <button
            onClick={onOpenSupport}
            className="flex items-center gap-1.5 px-3 py-1 rounded-lg bg-gradient-to-r from-[#c5a059] to-[#d4af37] text-black font-extrabold text-[11px] sm:text-xs shadow-md shadow-[#c5a059]/20 transition-all hover:scale-105 active:scale-95 border border-[#c5a059] font-tajawal cursor-pointer"
            title="انقر لدعم المشروع والمشاركة في الخير والصدقة الجارية"
          >
            <Heart className="w-3.5 h-3.5 fill-black stroke-black" />
            <span>دعم المشروع (01273999793)</span>
          </button>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-2 sm:gap-3">
          
          {/* Last Opened Surah button ("آخر سورة") */}
          {lastSurah ? (
            <button
              onClick={() => onNavigateToTab('quran', lastSurah.surahNumber)}
              className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[#0a0a0a] hover:bg-[#c5a059]/10 border border-[#c5a059]/40 text-[#c5a059] text-xs sm:text-sm font-semibold transition-all shadow-sm"
              title="متابعة القراءة من آخر سورة تم فتحها"
            >
              <BookMarked className="w-4 h-4 text-[#c5a059] animate-pulse" />
              <span className="hidden md:inline text-stone-400">آخر سورة:</span>
              <span className="font-quran font-bold text-[#e0d8d0]">سورة {lastSurah.surahName}</span>
            </button>
          ) : (
            <button
              onClick={() => onNavigateToTab('quran', 1)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#0a0a0a] border border-[#222222] hover:border-[#c5a059]/50 text-stone-300 text-xs sm:text-sm font-medium transition-all"
            >
              <BookMarked className="w-4 h-4 text-stone-400" />
              <span>آخر سورة</span>
            </button>
          )}

          {/* Global Search Trigger Button */}
          <button
            onClick={onOpenSearch}
            className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[#0a0a0a] hover:bg-stone-900 border border-[#222222] hover:border-[#c5a059]/50 text-stone-300 text-xs sm:text-sm transition-all"
            title="البحث الشامل في التطبيق"
          >
            <Search className="w-4 h-4 text-[#c5a059]" />
            <span className="hidden sm:inline text-stone-300">بحث...</span>
          </button>

          {/* Dark / Light Toggle */}
          <button
            onClick={() => setDarkMode(!darkMode)}
            className="p-2 rounded-xl bg-[#0a0a0a] border border-[#222222] hover:border-[#c5a059]/50 text-stone-300 transition-colors"
            title={darkMode ? 'الوضع النهاري' : 'الوضع الليلي'}
          >
            {darkMode ? <Sun className="w-4 h-4 text-[#c5a059]" /> : <Moon className="w-4 h-4 text-stone-400" />}
          </button>

        </div>
      </div>
    </header>
  );
};
