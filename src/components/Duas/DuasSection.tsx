import React, { useState } from 'react';
import { HandHeart, Copy, Check, Sparkles } from 'lucide-react';
import { DUAS_DATA } from '../../data/duas';

export const DuasSection: React.FC = () => {
  const [selectedCat, setSelectedCat] = useState<string>('all');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const categories = [
    { id: 'all', label: 'جميع الأدعية' },
    { id: 'quranic', label: 'أدعية قرأنية' },
    { id: 'anxiety', label: 'أدعية تفريج الهم والتيسير' },
    { id: 'parents', label: 'أدعية الوالدين' },
    { id: 'prophetic', label: 'أدعية نبوية مشهورة' },
    { id: 'istikhara', label: 'دعاء الاستخارة' },
  ];

  const filteredDuas = selectedCat === 'all' ? DUAS_DATA : DUAS_DATA.filter(d => d.category === selectedCat);

  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 pb-24 space-y-6">
      
      {/* Banner */}
      <div className="bg-[#0a0a0a] border border-[#222222] rounded-3xl p-6 md:p-8 shadow-2xl relative overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-6 relative z-10">
          <div>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#c5a059]/10 text-[#c5a059] border border-[#c5a059]/20 text-xs font-bold mb-3">
              <Sparkles className="w-3.5 h-3.5" />
              مخ العبادة
            </span>
            <h2 className="text-3xl font-black font-tajawal text-[#e0d8d0] gold-gradient-text">
              الأدعية المأثورة الشاملة
            </h2>
            <p className="text-sm text-stone-400 mt-1 font-tajawal">
              مجموعة الأدعية من القرآن الكريم والسنة النبوية لتفريج الكرب والبركة في الحياة.
            </p>
          </div>
        </div>

        {/* Categories Navbar */}
        <div className="mt-6 pt-6 border-t border-[#222222] flex items-center gap-2 overflow-x-auto no-scrollbar">
          {categories.map((c) => (
            <button
              key={c.id}
              onClick={() => setSelectedCat(c.id)}
              className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold font-tajawal whitespace-nowrap transition-all ${
                selectedCat === c.id
                  ? 'bg-[#c5a059] text-black font-bold shadow-lg shadow-[#c5a059]/20'
                  : 'bg-[#050505] text-stone-400 hover:text-stone-200 border border-[#222222]'
              }`}
            >
              {c.label}
            </button>
          ))}
        </div>
      </div>

      {/* Duas Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {filteredDuas.map((dua) => (
          <div
            key={dua.id}
            className="bg-[#0a0a0a] border border-[#222222] rounded-2xl p-6 shadow-xl flex flex-col justify-between hover:border-[#c5a059]/30 transition-all"
          >
            <div>
              <div className="flex items-center justify-between gap-2 mb-3">
                <span className="text-xs font-bold px-3 py-1 rounded-lg bg-[#c5a059]/10 text-[#c5a059] border border-[#c5a059]/20">
                  {dua.title}
                </span>
                <span className="text-xs text-stone-500">{dua.reference || 'دعاء مبارك'}</span>
              </div>

              <p className="font-amiri text-2xl text-[#e0d8d0] leading-relaxed my-4 text-justify">
                "{dua.arabic}"
              </p>
            </div>

            <div className="mt-4 pt-3 border-t border-[#222222] flex items-center justify-end">
              <button
                onClick={() => handleCopy(dua.arabic, dua.id)}
                className="flex items-center gap-1.5 px-3 py-1.5 text-xs text-stone-400 hover:text-stone-200 bg-[#050505] rounded-lg border border-[#222222] transition-colors"
              >
                {copiedId === dua.id ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-[#c5a059]" />
                    <span className="text-[#c5a059]">تم نسخ الدعاء</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>نسخ الدعاء</span>
                  </>
                )}
              </button>
            </div>
          </div>
        ))}
      </div>

    </div>
  );
};
