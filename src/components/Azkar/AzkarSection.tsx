import React, { useState, useEffect } from 'react';
import { Heart, RotateCcw, Volume2, VolumeX, CheckCircle, Sparkles, Plus, Award } from 'lucide-react';
import { AZKAR_DATA } from '../../data/azkar';
import { INITIAL_TASBEEH_COUNTERS } from '../../data/tasbeeh';
import { ZikrItem, TasbeehCounter } from '../../types';

export const AzkarSection: React.FC = () => {
  const [activeCategory, setActiveCategory] = useState<string>('morning');
  
  // Local state for Azkar counts
  const [azkarCounts, setAzkarCounts] = useState<Record<string, number>>({});

  // Local state for Digital Tasbeeh Counters
  const [tasbeehCounters, setTasbeehCounters] = useState<TasbeehCounter[]>(() => {
    try {
      const saved = localStorage.getItem('muslem_tasbeeh_counters');
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.error(e);
    }
    return INITIAL_TASBEEH_COUNTERS;
  });

  const [soundEnabled, setSoundEnabled] = useState(true);

  // Save tasbeeh counters to localStorage
  useEffect(() => {
    localStorage.setItem('muslem_tasbeeh_counters', JSON.stringify(tasbeehCounters));
  }, [tasbeehCounters]);

  // Audio click sound player
  const playClickSound = () => {
    if (!soundEnabled) return;
    try {
      const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(600, ctx.currentTime);
      gain.gain.setValueAtTime(0.08, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.08);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.08);
    } catch (e) {
      // AudioContext might be restricted
    }
  };

  const handleIncrementZikr = (id: string, targetCount: number) => {
    playClickSound();
    if ('vibrate' in navigator) navigator.vibrate(25);

    setAzkarCounts(prev => {
      const current = prev[id] || 0;
      if (current < targetCount) {
        return { ...prev, [id]: current + 1 };
      }
      return prev;
    });
  };

  const handleResetZikr = (id: string) => {
    setAzkarCounts(prev => ({ ...prev, [id]: 0 }));
  };

  const handleIncrementTasbeeh = (id: string) => {
    playClickSound();
    if ('vibrate' in navigator) navigator.vibrate(35);

    setTasbeehCounters(prev =>
      prev.map(c => (c.id === id ? { ...c, count: c.count + 1 } : c))
    );
  };

  const handleResetTasbeeh = (id: string) => {
    setTasbeehCounters(prev =>
      prev.map(c => (c.id === id ? { ...c, count: 0 } : c))
    );
  };

  const categories = [
    { id: 'morning', label: 'أذكار الصباح' },
    { id: 'evening', label: 'أذكار المساء' },
    { id: 'post_prayer', label: 'أذكار بعد الصلاة' },
    { id: 'sleep', label: 'أذكار النوم' },
    { id: 'wake_up', label: 'أذكار الاستيقاظ' },
    { id: 'mosque', label: 'أذكار المسجد' },
    { id: 'food', label: 'أذكار الطعام' },
    { id: 'travel_home', label: 'المنزل والسفر' },
    { id: 'daily_remembrance', label: 'تسابيح واستغفار' },
    { id: 'tasbeeh', label: 'السبحة الإلكترونية' },
  ];

  const currentAzkarList = AZKAR_DATA.filter(a => a.category === activeCategory);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 pb-24 space-y-6">
      
      {/* Category Tabs Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 bg-[#0a0a0a] border border-[#222222] p-3 rounded-2xl shadow-xl">
        <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar w-full sm:w-auto">
          {categories.map((c) => (
            <button
              key={c.id}
              onClick={() => setActiveCategory(c.id as any)}
              className={`px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold font-tajawal whitespace-nowrap transition-all ${
                activeCategory === c.id
                  ? 'bg-[#c5a059] text-black font-bold shadow-lg shadow-[#c5a059]/20'
                  : 'bg-[#050505] text-stone-400 hover:text-stone-200 border border-[#222222]'
              }`}
            >
              {c.label}
            </button>
          ))}
        </div>

        <button
          onClick={() => setSoundEnabled(!soundEnabled)}
          className="p-2.5 bg-[#050505] text-stone-300 rounded-xl border border-[#222222] hover:bg-stone-900 transition-colors flex items-center gap-2 text-xs"
          title="صوت النقرات"
        >
          {soundEnabled ? <Volume2 className="w-4 h-4 text-[#c5a059]" /> : <VolumeX className="w-4 h-4 text-stone-500" />}
          <span className="hidden sm:inline">{soundEnabled ? 'الصوت مُمكّن' : 'الصوت مكتوم'}</span>
        </button>
      </div>

      {/* VIEW 1: INDEPENDENT DIGITAL TASBEEH COUNTERS */}
      {activeCategory === 'tasbeeh' ? (
        <div className="space-y-6">
          <div className="bg-[#0a0a0a] border border-[#c5a059]/30 rounded-2xl p-6 text-center shadow-xl">
            <div className="inline-flex items-center justify-center p-3 rounded-2xl bg-[#c5a059]/10 text-[#c5a059] mb-3 border border-[#c5a059]/20">
              <Sparkles className="w-8 h-8" />
            </div>
            <h3 className="text-2xl font-bold font-tajawal text-[#e0d8d0] gold-gradient-text">
              عدادات التسبيح والاستغفار المستقلة
            </h3>
            <p className="text-sm text-stone-400 mt-1 max-w-xl mx-auto">
              عداد منفصل لكل ذكر (استغفار، تسبيح، تحميد، تكبير، حوقلة وصلاة على النبي) مع حفظ تلقائي وسجل إنجازات يومي.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {tasbeehCounters.map((counter) => {
              const isGoalReached = counter.count >= (counter.target || 100);
              return (
                <div
                  key={counter.id}
                  className="bg-[#0a0a0a] border border-[#222222] rounded-2xl p-6 shadow-xl flex flex-col justify-between hover:border-[#c5a059]/40 transition-all relative overflow-hidden"
                >
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-bold px-2.5 py-1 rounded-md bg-[#c5a059]/10 text-[#c5a059] border border-[#c5a059]/20">
                        {counter.transliteration}
                      </span>
                      <button
                        onClick={() => handleResetTasbeeh(counter.id)}
                        className="p-1.5 text-stone-500 hover:text-rose-400 rounded-lg hover:bg-stone-900 transition-colors"
                        title="إعادة ضبط العداد"
                      >
                        <RotateCcw className="w-4 h-4" />
                      </button>
                    </div>

                    <h4 className="font-amiri text-2xl font-bold text-[#e0d8d0] mb-2 mt-3 text-center leading-relaxed">
                      {counter.title}
                    </h4>

                    {counter.reward && (
                      <p className="text-xs text-stone-400 text-center line-clamp-2 mb-4 italic">
                        "{counter.reward}"
                      </p>
                    )}
                  </div>

                  {/* Digital Counter Display */}
                  <div className="my-4 text-center">
                    <div className="inline-block bg-[#050505] border border-[#222222] rounded-2xl px-8 py-4 shadow-inner">
                      <span className="font-mono text-5xl font-black text-[#c5a059] tracking-wider">
                        {counter.count}
                      </span>
                      <span className="block text-[10px] text-stone-500 mt-1">الهدف: {counter.target || 100}</span>
                    </div>
                  </div>

                  {/* Giant Clicker Button */}
                  <button
                    onClick={() => handleIncrementTasbeeh(counter.id)}
                    className={`w-full py-4 rounded-2xl font-black text-lg font-tajawal flex items-center justify-center gap-2 transition-all transform active:scale-95 shadow-lg ${
                      isGoalReached
                        ? 'bg-amber-500 text-black hover:bg-amber-400'
                        : 'bg-[#c5a059] text-black hover:bg-[#d4af37]'
                    }`}
                  >
                    <Plus className="w-6 h-6 stroke-[3]" />
                    <span>سبّح (+1)</span>
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        /* VIEW 2: AZKAR CATEGORY CARDS */
        <div className="space-y-4">
          {currentAzkarList.map((zikr) => {
            const current = azkarCounts[zikr.id] || 0;
            const isCompleted = current >= zikr.count;

            return (
              <div
                key={zikr.id}
                className={`p-6 rounded-2xl border transition-all shadow-lg ${
                  isCompleted
                    ? 'bg-[#c5a059]/10 border-[#c5a059]/40'
                    : 'bg-[#0a0a0a] border-[#222222] hover:border-[#c5a059]/30'
                }`}
              >
                <div className="flex items-center justify-between gap-2 mb-3">
                  <span className="text-xs text-stone-400 font-semibold">{zikr.reference || 'ذكر مبارك'}</span>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-[#c5a059] bg-[#c5a059]/10 px-2.5 py-1 rounded-md border border-[#c5a059]/20">
                      التكرار المطلوب: {zikr.count}
                    </span>
                    <button
                      onClick={() => handleResetZikr(zikr.id)}
                      className="p-1 text-stone-500 hover:text-stone-300"
                      title="إعادة العداد"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <p className="font-amiri text-2xl text-[#e0d8d0] leading-relaxed mb-4 text-justify">
                  {zikr.text}
                </p>

                {zikr.reward && (
                  <p className="text-xs text-[#c5a059]/90 bg-[#050505] p-3 rounded-xl border border-[#222222] mb-4">
                    <strong>الفضل والبركة:</strong> {zikr.reward}
                  </p>
                )}

                <div className="flex items-center justify-between gap-4">
                  {/* Counter Button */}
                  <button
                    onClick={() => handleIncrementZikr(zikr.id, zikr.count)}
                    disabled={isCompleted}
                    className={`flex-1 py-3 px-6 rounded-xl font-bold font-tajawal flex items-center justify-center gap-2 transition-all ${
                      isCompleted
                        ? 'bg-[#c5a059]/20 text-[#c5a059] border border-[#c5a059]/30 cursor-default'
                        : 'bg-[#c5a059] hover:bg-[#d4af37] text-black font-bold shadow-lg active:scale-98'
                    }`}
                  >
                    {isCompleted ? (
                      <>
                        <CheckCircle className="w-5 h-5 text-[#c5a059]" />
                        <span>تم قراءة الذكر</span>
                      </>
                    ) : (
                      <>
                        <Plus className="w-5 h-5" />
                        <span>اضغط عند القراءة ({current} / {zikr.count})</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

    </div>
  );
};
