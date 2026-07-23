import React, { useState, useMemo } from 'react';
import { Search, X, BookOpen, Heart, Scroll, ShieldCheck, Sparkles } from 'lucide-react';
import { ALL_SURAHS } from '../data/quranSurahs';
import { AZKAR_DATA } from '../data/azkar';
import { HADITHS_DATA } from '../data/hadiths';
import { DUAS_DATA } from '../data/duas';
import { ISLAM_BASICS_DATA } from '../data/islamBasics';
import { ActiveTab } from '../types';

interface GlobalSearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectResult: (tab: ActiveTab, surahNum?: number, ayahNum?: number) => void;
}

export const GlobalSearchModal: React.FC<GlobalSearchModalProps> = ({ isOpen, onClose, onSelectResult }) => {
  const [query, setQuery] = useState('');

  const searchResults = useMemo(() => {
    if (!query.trim() || query.length < 2) return null;
    const q = query.trim().toLowerCase();

    // 1. Search Surahs
    const matchedSurahs = ALL_SURAHS.filter(s => 
      s.name.toLowerCase().includes(q) || 
      s.englishName.toLowerCase().includes(q) || 
      s.number.toString() === q
    ).slice(0, 5);

    // 2. Search Azkar
    const matchedAzkar = AZKAR_DATA.filter(a => 
      a.text.toLowerCase().includes(q) || 
      a.categoryTitle.toLowerCase().includes(q)
    ).slice(0, 5);

    // 3. Search Hadiths
    const matchedHadiths = HADITHS_DATA.filter(h => 
      h.title.toLowerCase().includes(q) || 
      h.arabicText.toLowerCase().includes(q)
    ).slice(0, 5);

    // 4. Search Duas
    const matchedDuas = DUAS_DATA.filter(d => 
      d.title.toLowerCase().includes(q) || 
      d.arabic.toLowerCase().includes(q)
    ).slice(0, 5);

    // 5. Search Major Sins
    const matchedSins = ISLAM_BASICS_DATA.majorSins.filter(s => 
      s.title.toLowerCase().includes(q) || 
      s.description.toLowerCase().includes(q)
    ).slice(0, 5);

    return {
      surahs: matchedSurahs,
      azkar: matchedAzkar,
      hadiths: matchedHadiths,
      duas: matchedDuas,
      sins: matchedSins
    };
  }, [query]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-16 px-4 bg-black/80 backdrop-blur-md animate-fadeIn">
      <div className="relative w-full max-w-2xl bg-[#0a0a0a] border border-[#222222] rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[80vh]">
        {/* Search Input Bar */}
        <div className="flex items-center gap-3 p-4 border-b border-[#222222] bg-[#050505]">
          <Search className="w-5 h-5 text-[#c5a059] shrink-0" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="ابحث عن سور القرآن، الآيات، الأذكار، الأحاديث، أو الكبائر..."
            className="w-full bg-transparent text-[#e0d8d0] placeholder-stone-500 focus:outline-none text-base font-tajawal"
            autoFocus
          />
          {query && (
            <button onClick={() => setQuery('')} className="p-1 text-stone-400 hover:text-stone-200">
              <X className="w-4 h-4" />
            </button>
          )}
          <button
            onClick={onClose}
            className="px-2.5 py-1 text-xs text-stone-400 bg-stone-900 hover:bg-stone-800 border border-[#222222] rounded-lg transition-colors"
          >
            إغلاق
          </button>
        </div>

        {/* Results Container */}
        <div className="flex-1 overflow-y-auto p-4 space-y-6">
          {!query.trim() ? (
            <div className="py-12 text-center text-stone-500">
              <Sparkles className="w-10 h-10 mx-auto mb-3 text-[#c5a059]/30" />
              <p className="text-sm font-tajawal">اكتب كلمتين على الأقل للبحث في جميع أقسام التطبيق</p>
            </div>
          ) : searchResults ? (
            <>
              {/* Surahs Results */}
              {searchResults.surahs.length > 0 && (
                <div>
                  <h4 className="flex items-center gap-2 text-xs font-bold text-[#c5a059] mb-2 uppercase tracking-wider">
                    <BookOpen className="w-4 h-4" /> سور القرآن الكريم ({searchResults.surahs.length})
                  </h4>
                  <div className="space-y-1.5">
                    {searchResults.surahs.map((s) => (
                      <button
                        key={s.number}
                        onClick={() => {
                          onSelectResult('quran', s.number);
                          onClose();
                        }}
                        className="w-full flex items-center justify-between p-3 rounded-xl bg-[#050505] hover:bg-[#c5a059]/10 border border-[#222222] hover:border-[#c5a059]/30 transition-all text-right"
                      >
                        <div className="flex items-center gap-3">
                          <span className="flex items-center justify-center w-8 h-8 rounded-lg bg-[#c5a059]/10 text-[#c5a059] border border-[#c5a059]/20 font-bold text-xs">
                            {s.number}
                          </span>
                          <div>
                            <span className="font-bold text-[#e0d8d0] font-quran text-lg">سورة {s.name}</span>
                            <span className="block text-xs text-stone-400">{s.revelationType === 'Meccan' ? 'مكية' : 'مدنية'} • {s.numberOfAyahs} آية</span>
                          </div>
                        </div>
                        <span className="text-xs text-stone-500">الجزء {s.juz}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Azkar Results */}
              {searchResults.azkar.length > 0 && (
                <div>
                  <h4 className="flex items-center gap-2 text-xs font-bold text-[#c5a059] mb-2 uppercase tracking-wider">
                    <Heart className="w-4 h-4" /> الأذكار ({searchResults.azkar.length})
                  </h4>
                  <div className="space-y-1.5">
                    {searchResults.azkar.map((a) => (
                      <button
                        key={a.id}
                        onClick={() => {
                          onSelectResult('azkar');
                          onClose();
                        }}
                        className="w-full p-3 rounded-xl bg-[#050505] hover:bg-[#c5a059]/10 border border-[#222222] hover:border-[#c5a059]/30 transition-all text-right"
                      >
                        <span className="inline-block px-2 py-0.5 text-[10px] bg-[#c5a059]/20 text-[#c5a059] rounded mb-1">
                          {a.categoryTitle}
                        </span>
                        <p className="text-sm text-stone-300 font-amiri line-clamp-2">{a.text}</p>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Hadiths Results */}
              {searchResults.hadiths.length > 0 && (
                <div>
                  <h4 className="flex items-center gap-2 text-xs font-bold text-[#c5a059] mb-2 uppercase tracking-wider">
                    <Scroll className="w-4 h-4" /> الأحاديث النبوية ({searchResults.hadiths.length})
                  </h4>
                  <div className="space-y-1.5">
                    {searchResults.hadiths.map((h) => (
                      <button
                        key={h.id}
                        onClick={() => {
                          onSelectResult('hadith');
                          onClose();
                        }}
                        className="w-full p-3 rounded-xl bg-[#050505] hover:bg-[#c5a059]/10 border border-[#222222] hover:border-[#c5a059]/30 transition-all text-right"
                      >
                        <span className="font-bold text-[#e0d8d0] text-sm block mb-1">{h.title}</span>
                        <p className="text-xs text-stone-400 font-amiri line-clamp-2">{h.arabicText}</p>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Major Sins Results */}
              {searchResults.sins.length > 0 && (
                <div>
                  <h4 className="flex items-center gap-2 text-xs font-bold text-[#c5a059] mb-2 uppercase tracking-wider">
                    <ShieldCheck className="w-4 h-4" /> الكبائر والأساسيات ({searchResults.sins.length})
                  </h4>
                  <div className="space-y-1.5">
                    {searchResults.sins.map((s) => (
                      <button
                        key={s.id}
                        onClick={() => {
                          onSelectResult('islam_basics');
                          onClose();
                        }}
                        className="w-full p-3 rounded-xl bg-[#050505] hover:bg-[#c5a059]/10 border border-[#222222] hover:border-[#c5a059]/30 transition-all text-right"
                      >
                        <span className="font-bold text-[#c5a059] text-sm block mb-1">{s.title}</span>
                        <p className="text-xs text-stone-400 line-clamp-2">{s.description}</p>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Empty state */}
              {searchResults.surahs.length === 0 && 
               searchResults.azkar.length === 0 && 
               searchResults.hadiths.length === 0 && 
               searchResults.duas.length === 0 && 
               searchResults.sins.length === 0 && (
                <div className="py-12 text-center text-stone-500">
                  <p className="text-sm font-tajawal">لم نجد نتائج مطابقة لـ "{query}"</p>
                </div>
              )}
            </>
          ) : null}
        </div>
      </div>
    </div>
  );
};
