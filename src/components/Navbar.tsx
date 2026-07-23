import React from 'react';
import { BookOpen, Heart, Clock, Compass, BookMarked, Scroll, ShieldCheck, Sparkles, HandHeart } from 'lucide-react';
import { ActiveTab } from '../types';

interface NavbarProps {
  activeTab: ActiveTab;
  setActiveTab: (tab: ActiveTab) => void;
}

export const Navbar: React.FC<NavbarProps> = ({ activeTab, setActiveTab }) => {
  const tabs = [
    { id: 'quran' as ActiveTab, label: 'القرآن الكريم', icon: BookOpen },
    { id: 'azkar' as ActiveTab, label: 'الأذكار والسبحة', icon: Heart },
    { id: 'prayer' as ActiveTab, label: 'مواقيت الصلاة', icon: Clock },
    { id: 'qibla' as ActiveTab, label: 'اتجاه القبلة', icon: Compass },
    { id: 'memorization' as ActiveTab, label: 'تحفيظ القرآن', icon: BookMarked },
    { id: 'hadith' as ActiveTab, label: 'الأحاديث النبوية', icon: Scroll },
    { id: 'duas' as ActiveTab, label: 'الأدعية المأثورة', icon: HandHeart },
    { id: 'islam_basics' as ActiveTab, label: 'أساسيات الدين', icon: ShieldCheck },
  ];

  return (
    <>
      {/* Desktop Navigation Top Bar */}
      <nav className="hidden md:block w-full bg-[#0a0a0a] border-b border-[#222222] sticky top-16 z-30 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex items-center space-x-1 space-x-reverse overflow-x-auto py-2.5 no-scrollbar">
            {tabs.map((t) => {
              const Icon = t.icon;
              const isActive = activeTab === t.id;
              return (
                <button
                  key={t.id}
                  onClick={() => setActiveTab(t.id)}
                  className={`flex items-center gap-2.5 px-4 py-2.5 rounded-xl font-tajawal text-sm transition-all whitespace-nowrap ${
                    isActive
                      ? 'bg-[#c5a059]/15 text-[#c5a059] border border-[#c5a059]/40 font-bold shadow-[0_0_15px_rgba(197,160,89,0.15)]'
                      : 'text-stone-400 hover:text-[#e0d8d0] hover:bg-white/5 border border-transparent'
                  }`}
                >
                  <Icon className={`w-4 h-4 ${isActive ? 'text-[#c5a059]' : 'text-stone-400'}`} />
                  <span>{t.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </nav>

      {/* Mobile Bottom Fixed Navigation Bar (All Tabs Independent & Directly Accessible) */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-[#0a0a0a]/95 backdrop-blur-xl border-t border-[#222222] py-1.5 px-2">
        <div className="flex items-center gap-1 overflow-x-auto no-scrollbar py-0.5 px-1">
          {tabs.map((t) => {
            const Icon = t.icon;
            const isActive = activeTab === t.id;
            return (
              <button
                key={t.id}
                onClick={() => setActiveTab(t.id)}
                className={`flex flex-col items-center justify-center min-w-[64px] py-1 px-2 rounded-xl transition-all shrink-0 ${
                  isActive ? 'text-[#c5a059] font-bold' : 'text-stone-400 hover:text-stone-200'
                }`}
              >
                <div className={`p-1.5 rounded-xl ${isActive ? 'bg-[#c5a059]/15 border border-[#c5a059]/30' : 'bg-stone-900/50'}`}>
                  <Icon className="w-4 h-4" />
                </div>
                <span className="text-[10px] mt-1 font-tajawal tracking-tight whitespace-nowrap">{t.label}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </>
  );
};
