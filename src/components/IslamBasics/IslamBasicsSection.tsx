import React, { useState } from 'react';
import { ShieldCheck, BookOpen, AlertTriangle, Sparkles, CheckCircle2 } from 'lucide-react';
import { ISLAM_BASICS_DATA } from '../../data/islamBasics';

export const IslamBasicsSection: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'pillars_islam' | 'pillars_faith' | 'major_sins'>('pillars_islam');

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 pb-24 space-y-6">
      
      {/* Banner */}
      <div className="bg-[#0a0a0a] border border-[#222222] rounded-3xl p-6 md:p-8 shadow-2xl relative overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-6 relative z-10">
          <div>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#c5a059]/10 text-[#c5a059] border border-[#c5a059]/20 text-xs font-bold mb-3">
              <Sparkles className="w-3.5 h-3.5" />
              أصل العقيدة والشريعة
            </span>
            <h2 className="text-3xl font-black font-tajawal text-[#e0d8d0] gold-gradient-text">
              أساسيات دين الإسلام والكبائر
            </h2>
            <p className="text-sm text-stone-400 mt-1 font-tajawal">
              دليل شامل لأركان الإسلام الخمسة، أركان الإيمان الستة، والكبائر المحرمة وطرق التوبة منها.
            </p>
          </div>
        </div>

        {/* Category Filter */}
        <div className="mt-6 pt-6 border-t border-[#222222] flex items-center gap-2 overflow-x-auto no-scrollbar">
          {[
            { id: 'pillars_islam', label: 'أركان الإسلام الخمسة' },
            { id: 'pillars_faith', label: 'أركان الإيمان الستة' },
            { id: 'major_sins', label: 'دليل الكبائر والتحذير منها' },
          ].map((t) => (
            <button
              key={t.id}
              onClick={() => setActiveTab(t.id as any)}
              className={`px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold font-tajawal whitespace-nowrap transition-all ${
                activeTab === t.id
                  ? 'bg-[#c5a059] text-black font-bold shadow-lg shadow-[#c5a059]/20'
                  : 'bg-[#050505] text-stone-400 hover:text-stone-200 border border-[#222222]'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* TAB 1: PILLARS OF ISLAM */}
      {activeTab === 'pillars_islam' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {ISLAM_BASICS_DATA.pillarsOfIslam.map((p, idx) => (
            <div key={idx} className="bg-[#0a0a0a] border border-[#222222] rounded-2xl p-6 shadow-xl space-y-3">
              <div className="flex items-center gap-3">
                <span className="flex items-center justify-center w-8 h-8 rounded-xl bg-[#c5a059]/10 text-[#c5a059] border border-[#c5a059]/20 font-bold text-sm">
                  {idx + 1}
                </span>
                <h3 className="font-bold text-lg text-[#e0d8d0] font-tajawal">{p.title}</h3>
              </div>

              <p className="text-sm text-stone-300 leading-relaxed font-tajawal">{p.description}</p>

              <div className="bg-[#050505] p-3.5 rounded-xl border border-[#222222] space-y-1.5">
                {p.details.map((d, dIdx) => (
                  <div key={dIdx} className="flex items-start gap-2 text-xs text-stone-400">
                    <CheckCircle2 className="w-4 h-4 text-[#c5a059] shrink-0 mt-0.5" />
                    <span>{d}</span>
                  </div>
                ))}
              </div>

              <p className="text-xs text-[#c5a059] italic font-amiri bg-[#c5a059]/10 p-3 rounded-xl border border-[#c5a059]/20">
                الدليل: "{p.quranProof}"
              </p>
            </div>
          ))}
        </div>
      )}

      {/* TAB 2: PILLARS OF FAITH */}
      {activeTab === 'pillars_faith' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {ISLAM_BASICS_DATA.pillarsOfFaith.map((f, idx) => (
            <div key={idx} className="bg-[#0a0a0a] border border-[#222222] rounded-2xl p-6 shadow-xl space-y-3">
              <span className="inline-block text-xs font-bold px-2.5 py-1 rounded-md bg-[#c5a059]/10 text-[#c5a059] border border-[#c5a059]/20">
                الركن #{idx + 1}
              </span>
              <h3 className="font-bold text-xl text-[#e0d8d0] font-tajawal">{f.title}</h3>
              <p className="text-sm text-stone-300 font-tajawal leading-relaxed">{f.description}</p>
              <div className="p-3 bg-[#050505] rounded-xl text-xs text-stone-400 border border-[#222222]">
                {f.details}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* TAB 3: MAJOR SINS (الكبائر) */}
      {activeTab === 'major_sins' && (
        <div className="space-y-6">
          <div className="p-4 bg-[#c5a059]/10 border border-[#c5a059]/30 rounded-2xl text-[#e0d8d0] text-xs sm:text-sm font-tajawal flex items-center gap-3">
            <AlertTriangle className="w-6 h-6 text-[#c5a059] shrink-0" />
            <span>
              الكبائر هي الذنوب العظيمة التي ورد فيها وعيد شديد أو حد في الدنيا أو لعنة أو عذاب في الآخرة، والتوبة منها واجبة فوراً بشروطها (الإقلاع، الندم، والعزم على عدم العودة).
            </span>
          </div>

          <div className="grid grid-cols-1 gap-4">
            {ISLAM_BASICS_DATA.majorSins.map((sin) => (
              <div key={sin.id} className="bg-[#0a0a0a] border border-[#222222] hover:border-[#c5a059]/40 rounded-2xl p-6 shadow-xl space-y-3 transition-all">
                <div className="flex items-center gap-3">
                  <span className="flex items-center justify-center w-8 h-8 rounded-xl bg-[#c5a059]/10 text-[#c5a059] border border-[#c5a059]/20 font-bold text-xs">
                    كبيرة #{sin.id}
                  </span>
                  <h3 className="font-bold text-xl text-[#e0d8d0] font-tajawal">{sin.title}</h3>
                </div>

                <p className="text-sm text-stone-300 font-tajawal">{sin.description}</p>

                {sin.quranicProof && (
                  <div className="p-3 bg-[#050505] rounded-xl border border-[#222222] text-xs text-[#c5a059] font-amiri">
                    <strong>الدليل من القرآن:</strong> "{sin.quranicProof}"
                  </div>
                )}

                {sin.hadithProof && (
                  <div className="p-3 bg-[#050505] rounded-xl border border-[#222222] text-xs text-amber-300 font-amiri">
                    <strong>الدليل من السنة:</strong> "{sin.hadithProof}"
                  </div>
                )}

                <div className="p-3.5 bg-[#c5a059]/10 border border-[#c5a059]/20 rounded-xl text-xs text-[#e0d8d0]">
                  <strong className="text-[#c5a059] block mb-0.5">كيفية التوبة والخلاص:</strong>
                  {sin.repentanceAdvice}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

    </div>
  );
};
