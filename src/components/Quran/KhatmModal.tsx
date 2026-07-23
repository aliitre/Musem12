import React, { useState, useEffect } from 'react';
import { Sparkles, X, Check, Copy, Heart, Award, Calendar, BookOpen } from 'lucide-react';

interface KhatmModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const KhatmModal: React.FC<KhatmModalProps> = ({ isOpen, onClose }) => {
  const [copied, setCopied] = useState(false);
  const [khatmaCount, setKhatmaCount] = useState<number>(() => {
    const saved = localStorage.getItem('muslem_khatma_count');
    return saved ? parseInt(saved, 10) : 0;
  });
  const [lastKhatmaDate, setLastKhatmaDate] = useState<string>(() => {
    return localStorage.getItem('muslem_last_khatma_date') || '';
  });
  const [showCelebration, setShowCelebration] = useState(false);

  useEffect(() => {
    if (copied) {
      const timer = setTimeout(() => setCopied(false), 2500);
      return () => clearTimeout(timer);
    }
  }, [copied]);

  if (!isOpen) return null;

  const khatmDuaText = `صَدَقَ اللهُ الْعَظِيمُ الَّذِي لَا إِلَهَ إِلَّا هُوَ الرَّحْمَنُ الرَّحِيمُ.

اللَّهُمَّ ارْحَمْنِي بِالْقُرْآنِ وَاجْعَلْهُ لِي إِمَامًا وَنُورًا وَهُدًى وَرَحْمَةً.
اللَّهُمَّ ذَكِّرْنِي مِنْهُ مَا نَسِيتُ وَعَلِّمْنِي مِنْهُ مَا جَهِلْتُ وَارْزُقْنِي تِلَاوَتَهُ آنَاءَ اللَّيْلِ وَأَطْرَافَ النَّهَارِ وَاجْعَلْهُ لِي حُجَّةً يَا رَبَّ الْعَالَمِينَ.

اللَّهُمَّ أَصْلِحْ لِي دِينِي الَّذِي هُوَ عِصْمَةُ أَمْرِي، وَأَصْلِحْ لِي دُنْيَايَ الَّتِي فِيهَا مَعَاشِي، وَأَصْلِحْ لِي آخِرَتِي الَّتِي فِيهَا مَعَادِي، وَاجْعَلِ الْحَيَاةَ زِيَادَةً لِي فِي كُلِّ خَيْرٍ وَاجْعَلِ الْمَوْتَ رَاحَةً لِي مِنْ كُلِّ شَرٍّ.

اللَّهُمَّ اجْعَلْ خَيْرَ عُمْرِي آخِرَهُ وَخَيْرَ عَمَلِي خَوَاتِمَهُ وَخَيْرَ أَيَّامِي يَوْمَ أَلْقَاكَ فِيهِ.
اللَّهُمَّ إِنِّي أَسْأَلُكَ عِيشَةً هَنِيَّةً وَمِيتَةً سَوِيَّةً وَمَرَدًّا غَيْرَ مُخْزٍ وَلَا فَاضِحٍ.

اللَّهُمَّ إِنِّي أَسْأَلُكَ خَيْرَ الْمَسْأَلَةِ وَخَيْرَ الدُّعَاءِ وَخَيْرَ النَّجَاحِ وَخَيْرَ الْعِلْمِ وَخَيْرَ الْعَمَلِ وَخَيْرَ الثَّوَابِ وَخَيْرَ الْحَيَاةِ وَخَيْرَ الْمَمَاتِ، وَثَبِّتْنِي وَثَقِّلْ مَوَازِينِي وَحَقِّقْ إِيمَانِي وَارْفَعْ دَرَجَتِي وَتَقَبَّلْ صَلَاتِي وَاغْفِرْ خَطِيئَاتِي وَأَسْأَلُكَ الدَّرَجَاتِ الْعُلَى مِنَ الْجَنَّةِ.

اللَّهُمَّ لاَ تَدَعْ لَنَا ذَنْبًا إِلاَّ غَفَرْتَهُ وَلاَ هَمًّا إِلاَّ فَرَّجْتَهُ وَلاَ دَيْنًا إِلاَّ قَضَيْتَهُ وَلاَ حَاجَةً مِنْ حَوَائِجِ الدُّنْيَا وَالآخِرَةِ إِلاَّ قَضَيْتَهَا يَا أَرْحَمَ الرَّاحِمِينَ.

رَبَّنَا آتِنَا فِي الدُّنْيَا حَسَنَةً وَفِي الآخِرَةِ حَسَنَةً وَقِنَا عَذَابَ النَّارِ.
وَصَلَّى اللهُ عَلَى نَبِيِّنَا مُحَمَّدٍ وَعَلَى آلِهِ وَأَصْحَابِهِ الأَخْيَارِ وَسَلَّمَ تَسْلِيمًا كَثِيرًا.`;

  const handleCopyDua = () => {
    navigator.clipboard.writeText(khatmDuaText);
    setCopied(true);
  };

  const handleRegisterKhatma = () => {
    const newCount = khatmaCount + 1;
    const nowStr = new Date().toLocaleDateString('ar-EG', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });

    setKhatmaCount(newCount);
    setLastKhatmaDate(nowStr);
    localStorage.setItem('muslem_khatma_count', newCount.toString());
    localStorage.setItem('muslem_last_khatma_date', nowStr);

    setShowCelebration(true);
    setTimeout(() => setShowCelebration(false), 4000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/85 backdrop-blur-md animate-fadeIn">
      <div className="relative w-full max-w-2xl bg-[#0a0a0a] border border-[#c5a059]/40 rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        
        {/* Header Banner */}
        <div className="relative p-6 bg-gradient-to-r from-[#050505] via-[#0a0a0a] to-[#c5a059]/15 border-b border-[#222222] text-center">
          <button
            onClick={onClose}
            className="absolute top-4 left-4 p-2 text-stone-400 hover:text-stone-100 bg-stone-900 border border-[#222222] rounded-xl transition-colors"
            aria-label="إغلاق"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="inline-flex items-center justify-center w-14 h-14 mb-3 rounded-2xl bg-[#c5a059]/10 border border-[#c5a059]/30 text-[#c5a059] shadow-lg">
            <Award className="w-7 h-7" />
          </div>

          <h3 className="text-2xl sm:text-3xl font-black font-tajawal gold-gradient-text">
            دعاء ختم القرآن الكريم
          </h3>
          <p className="text-xs sm:text-sm text-stone-400 mt-1 font-tajawal">
            تقبل الله منا ومنكم صالح الأعمال وجعل القرآن ربيع قلوبنا
          </p>

          {/* Khatma Stats Badge */}
          <div className="mt-4 flex items-center justify-center gap-4 text-xs font-tajawal">
            <div className="bg-[#050505] px-3 py-1.5 rounded-xl border border-[#c5a059]/30 text-[#c5a059] flex items-center gap-1.5 font-bold">
              <Sparkles className="w-4 h-4 text-[#c5a059]" />
              <span>إجمالي الختمات المسجلة: {khatmaCount}</span>
            </div>

            {lastKhatmaDate && (
              <div className="bg-[#050505] px-3 py-1.5 rounded-xl border border-[#222222] text-stone-400 flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-[#c5a059]" />
                <span>آخر ختمة: {lastKhatmaDate}</span>
              </div>
            )}
          </div>
        </div>

        {/* Celebration Overlay Toast */}
        {showCelebration && (
          <div className="bg-[#c5a059] text-black py-3 px-4 text-center font-bold text-sm font-tajawal animate-bounce flex items-center justify-center gap-2 shadow-lg">
            <Sparkles className="w-5 h-5 fill-black" />
            <span>مبارك! تم تسجيل ختمة جديدة بنجاح. هنيئاً لك هذا الأجر العظيم!</span>
          </div>
        )}

        {/* Text Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4 font-amiri text-lg sm:text-xl text-[#e0d8d0] leading-[2.2] text-justify dir-rtl">
          {khatmDuaText.split('\n\n').map((paragraph, idx) => (
            <p key={idx} className="p-3 rounded-xl bg-[#050505]/60 border border-[#222222]/60">
              {paragraph}
            </p>
          ))}
        </div>

        {/* Footer Actions */}
        <div className="p-4 bg-[#050505] border-t border-[#222222] flex flex-wrap items-center justify-between gap-3">
          <button
            onClick={handleRegisterKhatma}
            className="flex-1 sm:flex-initial flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#c5a059] hover:bg-[#d4af37] text-black font-bold font-tajawal text-sm shadow-lg transition-all"
          >
            <Check className="w-4 h-4" />
            <span>سجّل ختمة جديدة</span>
          </button>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            <button
              onClick={handleCopyDua}
              className="flex-1 sm:flex-initial flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-stone-900 hover:bg-stone-800 border border-[#222222] text-stone-300 font-bold font-tajawal text-xs transition-colors"
            >
              {copied ? (
                <>
                  <Check className="w-4 h-4 text-[#c5a059]" />
                  <span className="text-[#c5a059]">تم نسخ الدعاء</span>
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4" />
                  <span>نسخ الدعاء</span>
                </>
              )}
            </button>

            <button
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl bg-stone-900 hover:bg-stone-800 text-stone-400 font-bold font-tajawal text-xs border border-[#222222]"
            >
              إغلاق
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};
