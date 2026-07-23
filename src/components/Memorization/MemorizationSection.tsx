import React, { useState, useEffect, useRef } from 'react';
import { BookMarked, Play, Pause, Repeat, CheckCircle, Plus, Trash2, Sparkles, Award } from 'lucide-react';
import { ALL_SURAHS } from '../../data/quranSurahs';
import { getAyahAudioUrl } from '../../services/quranApi';
import { MemorizationPlan } from '../../types';

export const MemorizationSection: React.FC = () => {
  // Saved plans state from localStorage
  const [plans, setPlans] = useState<MemorizationPlan[]>(() => {
    try {
      const saved = localStorage.getItem('muslem_memorization_plans');
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.error(e);
    }
    return [
      { surahNumber: 67, surahName: 'الملك', startAyah: 1, endAyah: 30, status: 'in_progress', targetDate: '2026-08-01', notes: 'حفظ سورة الملك كاملة للمواظبة عليها قبل النوم' },
      { surahNumber: 36, surahName: 'يس', startAyah: 1, endAyah: 83, status: 'not_started', targetDate: '2026-09-01', notes: 'حفظ سورة يس' },
      { surahNumber: 112, surahName: 'الإخلاص', startAyah: 1, endAyah: 4, status: 'completed', targetDate: '2026-01-01', notes: 'تم حفظها ومراجعتها بفضل الله' },
    ];
  });

  // New plan modal inputs
  const [selectedSurahNum, setSelectedSurahNum] = useState<number>(18); // Default Kahf
  const [startAyah, setStartAyah] = useState<number>(1);
  const [endAyah, setEndAyah] = useState<number>(10);
  const [targetNotes, setTargetNotes] = useState<string>('');

  // Audio repetition tool state
  const [repSurahNum, setRepSurahNum] = useState<number>(112); // Ikhlas
  const [currentAyahNum, setCurrentAyahNum] = useState<number>(1);
  const [repeatLimit, setRepeatLimit] = useState<number>(5);
  const [currentRepeatCount, setCurrentRepeatCount] = useState<number>(0);
  const [isAudioPlaying, setIsAudioPlaying] = useState<boolean>(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  // Save plans
  useEffect(() => {
    localStorage.setItem('muslem_memorization_plans', JSON.stringify(plans));
  }, [plans]);

  // Selected surah info for repetition tool
  const currentSurahObj = ALL_SURAHS.find(s => s.number === repSurahNum) || ALL_SURAHS[0];

  // Handle Add New Plan
  const handleAddPlan = (e: React.FormEvent) => {
    e.preventDefault();
    const surahObj = ALL_SURAHS.find(s => s.number === Number(selectedSurahNum));
    if (!surahObj) return;

    const newPlan: MemorizationPlan = {
      surahNumber: surahObj.number,
      surahName: surahObj.name,
      startAyah,
      endAyah,
      status: 'in_progress',
      notes: targetNotes || `خطة حفظ سورة ${surahObj.name}`
    };

    setPlans(prev => [newPlan, ...prev]);
    setTargetNotes('');
  };

  const handleToggleStatus = (surahNumber: number) => {
    setPlans(prev =>
      prev.map(p => {
        if (p.surahNumber === surahNumber) {
          const nextStatus = p.status === 'completed' ? 'in_progress' : 'completed';
          return { ...p, status: nextStatus };
        }
        return p;
      })
    );
  };

  const handleDeletePlan = (surahNumber: number) => {
    setPlans(prev => prev.filter(p => p.surahNumber !== surahNumber));
  };

  // Audio Repetition Handler
  const handleAudioEnded = () => {
    if (currentRepeatCount + 1 < repeatLimit) {
      setCurrentRepeatCount(prev => prev + 1);
      if (audioRef.current) {
        audioRef.current.currentTime = 0;
        audioRef.current.play();
      }
    } else {
      // Move to next ayah or stop
      if (currentAyahNum < currentSurahObj.numberOfAyahs) {
        setCurrentAyahNum(prev => prev + 1);
        setCurrentRepeatCount(0);
      } else {
        setIsAudioPlaying(false);
        setCurrentRepeatCount(0);
      }
    }
  };

  const completedCount = plans.filter(p => p.status === 'completed').length;
  const progressPercent = plans.length > 0 ? Math.round((completedCount / plans.length) * 100) : 0;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 pb-24 space-y-8">
      
      {/* Banner & Stats */}
      <div className="bg-[#0a0a0a] border border-[#222222] rounded-3xl p-6 md:p-8 shadow-2xl relative overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-6 relative z-10">
          <div>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#c5a059]/10 text-[#c5a059] border border-[#c5a059]/20 text-xs font-bold mb-3">
              <Sparkles className="w-3.5 h-3.5" />
              مساعد تحفيظ القرآن الكريم
            </span>
            <h2 className="text-3xl font-black font-tajawal text-[#e0d8d0] gold-gradient-text">
              جدول التحفيظ والمراجعة
            </h2>
            <p className="text-sm text-stone-400 mt-1 font-tajawal">
              تابع خطط الحفظ، قسم السور إلى مقاطع، واستخدم تكرار الصوت للمساعدة في ترسيخ الآيات.
            </p>
          </div>

          <div className="flex items-center gap-4 bg-[#050505] p-4 rounded-2xl border border-[#222222]">
            <div className="text-center">
              <span className="text-[10px] text-stone-400 block">السور المنجزة</span>
              <span className="font-mono text-2xl font-black text-[#c5a059]">{completedCount} / {plans.length}</span>
            </div>
            <div className="w-16 h-16 rounded-full border-4 border-[#c5a059]/30 border-t-[#c5a059] flex items-center justify-center font-bold text-xs font-mono text-[#c5a059]">
              {progressPercent}%
            </div>
          </div>
        </div>
      </div>

      {/* AUDIO REPETITION TOOL FOR MEMORIZATION */}
      <div className="bg-[#0a0a0a] border border-[#c5a059]/30 rounded-3xl p-6 shadow-xl space-y-4">
        <div className="flex items-center justify-between border-b border-[#222222] pb-3">
          <h3 className="text-xl font-bold font-tajawal text-[#c5a059] flex items-center gap-2">
            <Repeat className="w-5 h-5" />
            أداة التكرار الصوتي للتحفيظ
          </h3>
          <span className="text-xs text-stone-400">تكرار الآية تلقائياً للحفظ بسهولة</span>
        </div>

        <audio
          ref={audioRef}
          src={getAyahAudioUrl(repSurahNum, currentAyahNum)}
          onEnded={handleAudioEnded}
        />

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="text-xs text-stone-400 block mb-1">اختر السورة:</label>
            <select
              value={repSurahNum}
              onChange={(e) => {
                setRepSurahNum(Number(e.target.value));
                setCurrentAyahNum(1);
                setCurrentRepeatCount(0);
                setIsAudioPlaying(false);
              }}
              className="w-full bg-[#050505] border border-[#222222] text-[#e0d8d0] text-sm rounded-xl px-3 py-2 font-tajawal focus:outline-none focus:border-[#c5a059]"
            >
              {ALL_SURAHS.map((s) => (
                <option key={s.number} value={s.number}>
                  سورة {s.name} ({s.numberOfAyahs} آية)
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-xs text-stone-400 block mb-1">الآية الحالية:</label>
            <select
              value={currentAyahNum}
              onChange={(e) => {
                setCurrentAyahNum(Number(e.target.value));
                setCurrentRepeatCount(0);
              }}
              className="w-full bg-[#050505] border border-[#222222] text-[#e0d8d0] text-sm rounded-xl px-3 py-2 font-tajawal focus:outline-none focus:border-[#c5a059]"
            >
              {Array.from({ length: currentSurahObj.numberOfAyahs }, (_, i) => i + 1).map((aNum) => (
                <option key={aNum} value={aNum}>
                  آية رقم {aNum}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-xs text-stone-400 block mb-1">عدد مرات التكرار:</label>
            <select
              value={repeatLimit}
              onChange={(e) => setRepeatLimit(Number(e.target.value))}
              className="w-full bg-[#050505] border border-[#222222] text-[#e0d8d0] text-sm rounded-xl px-3 py-2 font-tajawal focus:outline-none focus:border-[#c5a059]"
            >
              <option value={3}>تكرار 3 مرات</option>
              <option value={5}>تكرار 5 مرات</option>
              <option value={10}>تكرار 10 مرات</option>
              <option value={20}>تكرار 20 مرة</option>
            </select>
          </div>
        </div>

        <div className="flex items-center justify-between bg-[#050505] p-4 rounded-2xl border border-[#222222]">
          <div>
            <span className="text-xs text-stone-400 block">سورة {currentSurahObj.name} - الآية {currentAyahNum}</span>
            <span className="text-xs font-mono text-[#c5a059] font-bold">
              التكرار: {currentRepeatCount + 1} / {repeatLimit}
            </span>
          </div>

          <button
            onClick={() => {
              if (isAudioPlaying) {
                audioRef.current?.pause();
                setIsAudioPlaying(false);
              } else {
                audioRef.current?.play();
                setIsAudioPlaying(true);
              }
            }}
            className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-[#c5a059] hover:bg-[#d4af37] text-black font-bold font-tajawal transition-all"
          >
            {isAudioPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
            <span>{isAudioPlaying ? 'إيقاف التكرار' : 'ابدأ التكرار الصوتي'}</span>
          </button>
        </div>
      </div>

      {/* ADD PLAN FORM & PLAN LIST */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Form to Add New Plan */}
        <div className="lg:col-span-5 bg-[#0a0a0a] border border-[#222222] rounded-3xl p-6 shadow-xl space-y-4">
          <h3 className="text-xl font-bold font-tajawal text-[#e0d8d0] flex items-center gap-2">
            <Plus className="w-5 h-5 text-[#c5a059]" />
            إضافة سورة أو مقطع للتحفيظ
          </h3>

          <form onSubmit={handleAddPlan} className="space-y-4">
            <div>
              <label className="text-xs text-stone-400 block mb-1">اختر السورة:</label>
              <select
                value={selectedSurahNum}
                onChange={(e) => setSelectedSurahNum(Number(e.target.value))}
                className="w-full bg-[#050505] border border-[#222222] text-[#e0d8d0] text-sm rounded-xl px-3 py-2.5 font-tajawal focus:outline-none focus:border-[#c5a059]"
              >
                {ALL_SURAHS.map((s) => (
                  <option key={s.number} value={s.number}>
                    سورة {s.name} ({s.numberOfAyahs} آية)
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs text-stone-400 block mb-1">من الآية:</label>
                <input
                  type="number"
                  min={1}
                  value={startAyah}
                  onChange={(e) => setStartAyah(Number(e.target.value))}
                  className="w-full bg-[#050505] border border-[#222222] text-[#e0d8d0] text-sm rounded-xl px-3 py-2 focus:outline-none focus:border-[#c5a059]"
                />
              </div>
              <div>
                <label className="text-xs text-stone-400 block mb-1">إلى الآية:</label>
                <input
                  type="number"
                  min={1}
                  value={endAyah}
                  onChange={(e) => setEndAyah(Number(e.target.value))}
                  className="w-full bg-[#050505] border border-[#222222] text-[#e0d8d0] text-sm rounded-xl px-3 py-2 focus:outline-none focus:border-[#c5a059]"
                />
              </div>
            </div>

            <div>
              <label className="text-xs text-stone-400 block mb-1">ملاحظات أو هدف الخطة:</label>
              <input
                type="text"
                value={targetNotes}
                onChange={(e) => setTargetNotes(e.target.value)}
                placeholder="مثلاً: حفظ صفحتين يومياً ومراجعتها يوم الجمعة"
                className="w-full bg-[#050505] border border-[#222222] text-[#e0d8d0] text-sm rounded-xl px-3 py-2.5 font-tajawal focus:outline-none focus:border-[#c5a059] placeholder-stone-600"
              />
            </div>

            <button
              type="submit"
              className="w-full py-3 bg-[#c5a059] hover:bg-[#d4af37] text-black font-bold font-tajawal rounded-xl shadow-lg transition-all"
            >
              أضف للخطة
            </button>
          </form>
        </div>

        {/* Plans List */}
        <div className="lg:col-span-7 space-y-3">
          <h3 className="text-xl font-bold font-tajawal text-[#e0d8d0] flex items-center gap-2 mb-4">
            <BookMarked className="w-5 h-5 text-[#c5a059]" />
            جدول الخطط الحالية ({plans.length})
          </h3>

          {plans.map((p) => {
            const isDone = p.status === 'completed';
            return (
              <div
                key={p.surahNumber}
                className={`p-4 rounded-2xl border transition-all flex items-center justify-between gap-4 ${
                  isDone
                    ? 'bg-[#c5a059]/10 border-[#c5a059]/40'
                    : 'bg-[#0a0a0a] border-[#222222]'
                }`}
              >
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => handleToggleStatus(p.surahNumber)}
                    className={`p-2 rounded-xl transition-colors ${
                      isDone ? 'bg-[#c5a059] text-black' : 'bg-stone-900 text-stone-500 border border-[#222222]'
                    }`}
                    title={isDone ? 'تم الحفظ' : 'تحديد كـ تم الحفظ'}
                  >
                    <CheckCircle className="w-5 h-5" />
                  </button>

                  <div>
                    <span className="font-quran text-xl font-bold text-[#e0d8d0] block">
                      سورة {p.surahName}
                    </span>
                    <span className="text-xs text-stone-400">
                      من آية {p.startAyah} إلى آية {p.endAyah} • {p.notes}
                    </span>
                  </div>
                </div>

                <button
                  onClick={() => handleDeletePlan(p.surahNumber)}
                  className="p-2 text-stone-500 hover:text-rose-400 rounded-lg hover:bg-stone-900 transition-colors"
                  title="حذف الخطة"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            );
          })}
        </div>

      </div>

    </div>
  );
};
