import React, { useState, useEffect } from 'react';
import { Scroll, Copy, Check, Info, Sparkles, Search, Globe, Loader2, RefreshCw } from 'lucide-react';
import { HADITHS_DATA } from '../../data/hadiths';

interface ExternalHadith {
  id: string;
  collection: string;
  title: string;
  arabicText: string;
  narrator: string;
  explanation?: string;
  grade?: string;
}

export const HadithSection: React.FC = () => {
  const [activeCollection, setActiveCollection] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [expandedHadithId, setExpandedHadithId] = useState<string | null>('h1');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // External search state via Gemini API
  const [externalHadiths, setExternalHadiths] = useState<ExternalHadith[]>([]);
  const [isSearchingExternal, setIsSearchingExternal] = useState<boolean>(false);
  const [hasSearchedExternal, setHasSearchedExternal] = useState<boolean>(false);
  const [externalError, setExternalError] = useState<string | null>(null);

  const collections = [
    { id: 'all', label: 'جميع الأحاديث' },
    { id: 'nawawi', label: 'الأربعين النووية' },
    { id: 'bukhari_muslim', label: 'صحيح البخاري ومسلم' },
    { id: 'riyadh', label: 'رياض الصالحين' },
  ];

  const filteredLocalHadiths = HADITHS_DATA.filter(h => {
    const matchesCollection = activeCollection === 'all' || h.collection === activeCollection;
    const matchesSearch = !searchQuery.trim() || 
      h.title.includes(searchQuery.trim()) || 
      h.arabicText.includes(searchQuery.trim()) || 
      (h.explanation && h.explanation.includes(searchQuery.trim()));
    return matchesCollection && matchesSearch;
  });

  // Debounced trigger for external search when local results are empty
  useEffect(() => {
    const q = searchQuery.trim();
    if (q.length < 2) {
      setExternalHadiths([]);
      setHasSearchedExternal(false);
      setExternalError(null);
      return;
    }

    if (filteredLocalHadiths.length === 0) {
      const timer = setTimeout(() => {
        handleExternalSearch(q);
      }, 1200); // 1.2s debounce to avoid flooding API on every keystroke

      return () => clearTimeout(timer);
    }
  }, [searchQuery, filteredLocalHadiths.length]);

  const handleExternalSearch = async (queryToSearch?: string) => {
    const targetQuery = (queryToSearch || searchQuery).trim();
    if (!targetQuery) return;

    setIsSearchingExternal(true);
    setExternalError(null);
    setHasSearchedExternal(true);

    try {
      const response = await fetch('/api/search-hadith', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: targetQuery })
      });

      const data = await response.json();
      if (data.success && Array.isArray(data.hadiths)) {
        setExternalHadiths(data.hadiths);
      } else {
        setExternalError(data.error || 'لم نتمكن من جلب نتائج البحث الخارجي');
      }
    } catch (err: any) {
      console.error('External search fetch error:', err);
      setExternalError('حدث خطأ في الاتصال بالخادم أثناء البحث الخارجي');
    } finally {
      setIsSearchingExternal(false);
    }
  };

  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 pb-24 space-y-6">
      
      {/* Header Banner */}
      <div className="bg-[#0a0a0a] border border-[#222222] rounded-3xl p-6 md:p-8 shadow-2xl relative overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-6 relative z-10">
          <div>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#c5a059]/10 text-[#c5a059] border border-[#c5a059]/20 text-xs font-bold mb-3">
              <Sparkles className="w-3.5 h-3.5" />
              المشكاة النبوية الشريفة
            </span>
            <h2 className="text-3xl font-black font-tajawal text-[#e0d8d0] gold-gradient-text">
              الأحاديث النبوية الشريفة والبحث الشامل
            </h2>
            <p className="text-sm text-stone-400 mt-1 font-tajawal">
              موسوعة الأحاديث الصحيحة مع إمكانية البحث الفوري المباشر في أمهات كتب الحديث والسنة النبوية.
            </p>
          </div>
        </div>

        {/* Search & Collection Filter Tabs */}
        <div className="mt-6 pt-6 border-t border-[#222222] flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1 md:pb-0">
            {collections.map((c) => (
              <button
                key={c.id}
                onClick={() => {
                  setActiveCollection(c.id);
                  setExternalHadiths([]);
                }}
                className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold font-tajawal whitespace-nowrap transition-all ${
                  activeCollection === c.id
                    ? 'bg-[#c5a059] text-black font-bold shadow-lg shadow-[#c5a059]/20'
                    : 'bg-[#050505] text-stone-400 hover:text-stone-200 border border-[#222222]'
                }`}
              >
                {c.label}
              </button>
            ))}
          </div>

          <form 
            onSubmit={(e) => {
              e.preventDefault();
              handleExternalSearch();
            }}
            className="flex items-center gap-2"
          >
            <div className="relative flex-1 min-w-[240px]">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="ابحث عن أي حديث نبوي شريف..."
                className="w-full bg-[#050505] border border-[#222222] focus:border-[#c5a059] text-[#e0d8d0] placeholder-stone-500 rounded-xl py-2 pr-9 pl-4 text-xs sm:text-sm focus:outline-none transition-colors"
              />
              <Search className="w-4 h-4 text-stone-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>

            {searchQuery.trim().length >= 2 && (
              <button
                type="submit"
                disabled={isSearchingExternal}
                className="flex items-center gap-1.5 px-3 py-2 bg-[#c5a059]/10 hover:bg-[#c5a059]/20 text-[#c5a059] border border-[#c5a059]/30 rounded-xl text-xs font-bold font-tajawal transition-all whitespace-nowrap"
                title="بحث خارجي في جميع كتب وجوامع الحديث النبوي"
              >
                {isSearchingExternal ? (
                  <Loader2 className="w-4 h-4 animate-spin text-[#c5a059]" />
                ) : (
                  <Globe className="w-4 h-4" />
                )}
                <span>بحث خارجي</span>
              </button>
            )}
          </form>
        </div>
      </div>

      {/* Loading state for external search */}
      {isSearchingExternal && (
        <div className="bg-[#0a0a0a] border border-[#c5a059]/30 rounded-2xl p-8 text-center space-y-3 shadow-xl">
          <Loader2 className="w-8 h-8 text-[#c5a059] animate-spin mx-auto" />
          <p className="text-base font-bold text-[#e0d8d0] font-tajawal">
            جاري البحث الفوري في أمهات كتب وجوامع الحديث النبوي الشريف لـ "{searchQuery}"...
          </p>
          <p className="text-xs text-stone-400">
            يتصّفح النظام الآن دواوين الحديث (البخاري، مسلم، أبو داود، الترمذي، النسائي، ابن ماجه، وأحمد)...
          </p>
        </div>
      )}

      {/* External Error Banner */}
      {externalError && !isSearchingExternal && (
        <div className="bg-red-950/40 border border-red-800/40 rounded-2xl p-4 text-center text-xs text-red-300 space-y-2">
          <p>{externalError}</p>
          <button
            onClick={() => handleExternalSearch()}
            className="inline-flex items-center gap-1 px-3 py-1 bg-red-900/40 border border-red-700/50 rounded-lg text-red-200 hover:bg-red-800/50 transition-colors"
          >
            <RefreshCw className="w-3.5 h-3.5" /> إعادة المحاولة
          </button>
        </div>
      )}

      {/* Local Hadith Results */}
      {filteredLocalHadiths.length > 0 && (
        <div className="space-y-4">
          {filteredLocalHadiths.map((hadith) => {
            const isExpanded = expandedHadithId === hadith.id;

            return (
              <div
                key={hadith.id}
                className="bg-[#0a0a0a] border border-[#222222] hover:border-[#c5a059]/30 rounded-2xl p-6 shadow-xl transition-all"
              >
                <div className="flex items-center justify-between gap-4 mb-3">
                  <span className="text-xs font-bold px-3 py-1 rounded-lg bg-[#c5a059]/10 text-[#c5a059] border border-[#c5a059]/20">
                    {hadith.title}
                  </span>
                  <span className="text-xs text-stone-400 font-semibold">{hadith.narrator}</span>
                </div>

                {/* Hadith Arabic Text */}
                <p className="font-amiri text-2xl text-[#e0d8d0] leading-relaxed my-4 text-justify">
                  {hadith.arabicText}
                </p>

                {/* Hadith Explanation Drawer Toggle */}
                {hadith.explanation && (
                  <div className="mt-4 pt-4 border-t border-[#222222]">
                    <button
                      onClick={() => setExpandedHadithId(isExpanded ? null : hadith.id)}
                      className="flex items-center gap-1.5 text-xs text-[#c5a059] hover:text-[#d4af37] font-bold"
                    >
                      <Info className="w-4 h-4" />
                      <span>{isExpanded ? 'إخفاء الشرح' : 'عرض شرح الفوائد والحديث'}</span>
                    </button>

                    {isExpanded && (
                      <div className="mt-3 p-4 rounded-xl bg-[#050505] border border-[#222222] text-xs text-[#e0d8d0] leading-relaxed font-tajawal animate-fadeIn">
                        <strong className="text-[#c5a059] block mb-1">الشرح والبيان:</strong>
                        {hadith.explanation}
                      </div>
                    )}
                  </div>
                )}

                {/* Action bar */}
                <div className="mt-4 pt-3 border-t border-[#222222] flex items-center justify-end gap-2">
                  <button
                    onClick={() => handleCopy(hadith.arabicText, hadith.id)}
                    className="flex items-center gap-1 px-3 py-1.5 text-xs text-stone-400 hover:text-stone-200 bg-[#050505] rounded-lg border border-[#222222] transition-colors"
                  >
                    {copiedId === hadith.id ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-[#c5a059]" />
                        <span className="text-[#c5a059]">تم النسخ</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>نسخ الحديث</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Manual Trigger for External Search when Local Results exist */}
      {filteredLocalHadiths.length > 0 && searchQuery.trim().length >= 2 && (
        <div className="text-center pt-4">
          <button
            onClick={() => handleExternalSearch()}
            disabled={isSearchingExternal}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-[#050505] border border-[#c5a059]/40 hover:border-[#c5a059] text-[#c5a059] font-bold text-xs shadow-lg transition-all"
          >
            <Globe className="w-4 h-4" />
            <span>البحث الفوري في كافة كتب السنّة الشريفة الخارجية لـ "{searchQuery}"</span>
          </button>
        </div>
      )}

      {/* External Hadith Results (from Gemini Search) */}
      {externalHadiths.length > 0 && (
        <div className="space-y-4 pt-4 border-t border-[#c5a059]/30">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-[#c5a059] font-tajawal flex items-center gap-2">
              <Globe className="w-4 h-4 text-[#c5a059]" />
              نتائج البحث الفوري في كتب وجوامع الحديث الشريف ({externalHadiths.length})
            </h3>
            <span className="text-[10px] text-stone-400 bg-[#050505] px-2.5 py-1 rounded-full border border-[#222222]">
              بحث معتمد بأمهات كتب الحديث
            </span>
          </div>

          {externalHadiths.map((ext, idx) => {
            const extId = `ext_${idx}_${ext.id || idx}`;
            const isExpanded = expandedHadithId === extId;

            return (
              <div
                key={extId}
                className="bg-[#0a0a0a] border border-[#c5a059]/40 hover:border-[#c5a059] rounded-2xl p-6 shadow-2xl transition-all"
              >
                <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold px-3 py-1 rounded-lg bg-[#c5a059] text-black shadow-md">
                      {ext.title}
                    </span>
                    {ext.grade && (
                      <span className="text-[10px] font-bold px-2.5 py-1 rounded-md bg-[#c5a059]/15 text-[#c5a059] border border-[#c5a059]/30">
                        {ext.grade}
                      </span>
                    )}
                  </div>
                  <span className="text-xs text-stone-400 font-semibold">{ext.narrator}</span>
                </div>

                {/* Arabic Text with Diacritics */}
                <p className="font-amiri text-2xl text-[#e0d8d0] leading-relaxed my-4 text-justify">
                  {ext.arabicText}
                </p>

                {/* Explanation */}
                {ext.explanation && (
                  <div className="mt-4 pt-4 border-t border-[#222222]">
                    <button
                      onClick={() => setExpandedHadithId(isExpanded ? null : extId)}
                      className="flex items-center gap-1.5 text-xs text-[#c5a059] hover:text-[#d4af37] font-bold"
                    >
                      <Info className="w-4 h-4" />
                      <span>{isExpanded ? 'إخفاء الشرح' : 'عرض الشرح والتخريج الكامل'}</span>
                    </button>

                    {isExpanded && (
                      <div className="mt-3 p-4 rounded-xl bg-[#050505] border border-[#222222] text-xs text-[#e0d8d0] leading-relaxed font-tajawal animate-fadeIn">
                        <strong className="text-[#c5a059] block mb-1">الشرح والبيان والفوائد:</strong>
                        {ext.explanation}
                      </div>
                    )}
                  </div>
                )}

                {/* Action Bar */}
                <div className="mt-4 pt-3 border-t border-[#222222] flex items-center justify-between text-xs text-stone-400">
                  <span className="text-[11px] text-[#c5a059]">{ext.collection}</span>
                  <button
                    onClick={() => handleCopy(ext.arabicText, extId)}
                    className="flex items-center gap-1 px-3 py-1.5 text-xs text-stone-400 hover:text-stone-200 bg-[#050505] rounded-lg border border-[#222222] transition-colors"
                  >
                    {copiedId === extId ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-[#c5a059]" />
                        <span className="text-[#c5a059]">تم النسخ</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>نسخ الحديث</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Empty State when no local or external results */}
      {filteredLocalHadiths.length === 0 && !isSearchingExternal && hasSearchedExternal && externalHadiths.length === 0 && (
        <div className="bg-[#0a0a0a] border border-[#222222] rounded-2xl p-12 text-center space-y-4 shadow-xl">
          <Scroll className="w-12 h-12 text-stone-600 mx-auto" />
          <h3 className="text-lg font-bold text-[#e0d8d0] font-tajawal">
            لم نجد نتائج مطابقة لـ "{searchQuery}"
          </h3>
          <p className="text-xs text-stone-400 max-w-md mx-auto font-tajawal">
            تأكد من كتابة جملة أو كلمات رئيسية من الحديث الشريف، أو اضغط زر المحاولة للبحث مرة أخرى.
          </p>
          <button
            onClick={() => handleExternalSearch()}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-[#c5a059] hover:bg-[#d4af37] text-black font-bold text-xs shadow-lg transition-all"
          >
            <RefreshCw className="w-4 h-4" />
            <span>إعادة البحث الخارجي</span>
          </button>
        </div>
      )}

    </div>
  );
};
