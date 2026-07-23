import React, { useState, useEffect, useRef } from 'react';
import { 
  Play, Pause, SkipForward, SkipBack, Search, BookOpen, 
  Volume2, VolumeX, BookMarked, Copy, Share2, Info, 
  Check, RefreshCw, Layers, ArrowRight, Award, Sparkles,
  ChevronRight, ChevronLeft, Bookmark, ChevronsDown, Gauge,
  X
} from 'lucide-react';
import { ALL_SURAHS } from '../../data/quranSurahs';
import { RECITERS } from '../../data/reciters';
import { fetchSurahAyahs, fetchAyahTafsir, getSurahAudioUrl } from '../../services/quranApi';
import { Surah, Ayah, Reciter, LastOpenedSurah } from '../../types';
import { KhatmModal } from './KhatmModal';

interface QuranReaderProps {
  initialSurahNum?: number;
}

export const QuranReader: React.FC<QuranReaderProps> = ({ initialSurahNum = 1 }) => {
  // Read saved last surah from localStorage for instant restoration on page reload
  const getSavedSurah = (): { surah: Surah; hasSaved: boolean } => {
    try {
      const saved = localStorage.getItem('muslem_last_surah');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed?.surahNumber) {
          const found = ALL_SURAHS.find(s => s.number === parsed.surahNumber);
          if (found) return { surah: found, hasSaved: true };
        }
      }
    } catch (e) {
      console.error('Error reading saved surah:', e);
    }
    return { surah: ALL_SURAHS.find(s => s.number === initialSurahNum) || ALL_SURAHS[0], hasSaved: false };
  };

  const initialSurahData = getSavedSurah();

  // Mode: 'index' (Grid index of all surahs) or 'surah' (Dedicated separate Surah reading page)
  const [viewMode, setViewMode] = useState<'index' | 'surah'>(
    initialSurahData.hasSaved ? 'surah' : 'index'
  );
  
  const [selectedSurah, setSelectedSurah] = useState<Surah>(initialSurahData.surah);
  const [ayahs, setAyahs] = useState<Ayah[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedJuz, setSelectedJuz] = useState<number | 'all'>('all');

  // Reciter & Audio state
  const [selectedReciter, setSelectedReciter] = useState<Reciter>(RECITERS[0]);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [playbackSpeed, setPlaybackSpeed] = useState(1);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  // Tafsir modal state
  const [activeTafsirAyah, setActiveTafsirAyah] = useState<{ ayahNum: number; text: string } | null>(null);
  const [tafsirLoading, setTafsirLoading] = useState(false);

  // Khatm Al-Quran modal state
  const [isKhatmModalOpen, setIsKhatmModalOpen] = useState(false);

  // Auto Scroll state for comfortable reading
  const [isAutoScrolling, setIsAutoScrolling] = useState(false);
  const [autoScrollSpeed, setAutoScrollSpeed] = useState<number>(2); // 1: Very Slow, 2: Slow, 3: Medium, 4: Fast, 5: Very Fast
  const [showAutoScrollMenu, setShowAutoScrollMenu] = useState(false);

  // Auto Scroll Effect
  useEffect(() => {
    if (!isAutoScrolling || viewMode !== 'surah') return;

    // Speed mappings: interval ms and pixel step
    const speedIntervals: Record<number, number> = { 1: 55, 2: 35, 3: 22, 4: 15, 5: 10 };
    const stepPixels: Record<number, number> = { 1: 1, 2: 1, 3: 1, 4: 2, 5: 2 };

    const intervalId = setInterval(() => {
      const isAtBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 25;
      if (isAtBottom) {
        setIsAutoScrolling(false);
        setShowAutoScrollMenu(false);
        return;
      }
      window.scrollBy({ top: stepPixels[autoScrollSpeed] || 1, behavior: 'auto' });
    }, speedIntervals[autoScrollSpeed] || 35);

    return () => clearInterval(intervalId);
  }, [isAutoScrolling, autoScrollSpeed, viewMode]);

  // Auto hide speed menu after 4 seconds if untouched
  useEffect(() => {
    if (!showAutoScrollMenu) return;

    const timer = setTimeout(() => {
      setShowAutoScrollMenu(false);
    }, 4000);

    return () => clearTimeout(timer);
  }, [showAutoScrollMenu, autoScrollSpeed]);

  const handleToggleAutoScroll = () => {
    if (!isAutoScrolling) {
      setIsAutoScrolling(true);
      setShowAutoScrollMenu(true);
    } else {
      if (!showAutoScrollMenu) {
        setShowAutoScrollMenu(true);
      } else {
        setIsAutoScrolling(false);
        setShowAutoScrollMenu(false);
      }
    }
  };

  // Bookmark / Copy state
  const [copiedAyah, setCopiedAyah] = useState<number | null>(null);
  const [lastOpened, setLastOpened] = useState<LastOpenedSurah | null>(() => {
    const saved = localStorage.getItem('muslem_last_surah');
    return saved ? JSON.parse(saved) : null;
  });

  // Handle initial surah parameter update or external search selection
  useEffect(() => {
    if (initialSurahNum && initialSurahNum !== 1) {
      const found = ALL_SURAHS.find(s => s.number === initialSurahNum);
      if (found) {
        setSelectedSurah(found);
        setViewMode('surah');
      }
    }
  }, [initialSurahNum]);

  // Load Ayahs when selectedSurah changes
  useEffect(() => {
    let isMounted = true;
    setLoading(true);

    fetchSurahAyahs(selectedSurah.number).then((data) => {
      if (isMounted) {
        setAyahs(data);
        setLoading(false);
      }
    });

    // Save Last Opened Surah to localStorage
    const lastSurahObj: LastOpenedSurah = {
      surahNumber: selectedSurah.number,
      surahName: selectedSurah.name,
      ayahNumber: 1,
      timestamp: Date.now()
    };
    localStorage.setItem('muslem_last_surah', JSON.stringify(lastSurahObj));
    setLastOpened(lastSurahObj);

    // Scroll window to top when changing surah
    window.scrollTo({ top: 0, behavior: 'smooth' });
    setIsAutoScrolling(false);

    return () => {
      isMounted = false;
    };
  }, [selectedSurah]);

  // Handle audio play/pause
  useEffect(() => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.play().catch(() => setIsPlaying(false));
      } else {
        audioRef.current.pause();
      }
    }
  }, [isPlaying, selectedSurah, selectedReciter]);

  const currentAudioUrl = getSurahAudioUrl(selectedSurah.number, selectedReciter.serverUrl);

  const togglePlay = () => {
    setIsPlaying(!isPlaying);
  };

  const handleNextSurah = () => {
    if (selectedSurah.number < 114) {
      const nextSurah = ALL_SURAHS.find(s => s.number === selectedSurah.number + 1);
      if (nextSurah) {
        setSelectedSurah(nextSurah);
        setIsPlaying(false);
      }
    }
  };

  const handlePrevSurah = () => {
    if (selectedSurah.number > 1) {
      const prevSurah = ALL_SURAHS.find(s => s.number === selectedSurah.number - 1);
      if (prevSurah) {
        setSelectedSurah(prevSurah);
        setIsPlaying(false);
      }
    }
  };

  const handleOpenSurahPage = (surah: Surah) => {
    setSelectedSurah(surah);
    setIsPlaying(false);
    setViewMode('surah');
  };

  const handleOpenTafsir = async (ayahNumberInSurah: number) => {
    setTafsirLoading(true);
    setActiveTafsirAyah({ ayahNum: ayahNumberInSurah, text: 'جاري تحميل التفسير...' });
    const text = await fetchAyahTafsir(selectedSurah.number, ayahNumberInSurah);
    setActiveTafsirAyah({ ayahNum: ayahNumberInSurah, text });
    setTafsirLoading(false);
  };

  const handleCopyAyah = (text: string, ayahNum: number) => {
    const formattedText = `﴿ ${text} ﴾ [سورة ${selectedSurah.name}: الآية ${ayahNum}]`;
    navigator.clipboard.writeText(formattedText);
    setCopiedAyah(ayahNum);
    setTimeout(() => setCopiedAyah(null), 2000);
  };

  // Filtered Surahs list for index view
  const filteredSurahs = ALL_SURAHS.filter(s => {
    const matchesSearch = s.name.includes(searchQuery) || s.number.toString() === searchQuery;
    const matchesJuz = selectedJuz === 'all' || s.juz === selectedJuz;
    return matchesSearch && matchesJuz;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 pb-28 space-y-6">
      
      {/* Hidden Audio Element */}
      <audio
        ref={audioRef}
        src={currentAudioUrl}
        onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
        onLoadedMetadata={(e) => setDuration(e.currentTarget.duration)}
        onEnded={handleNextSurah}
      />

      {/* VIEW MODE 1: INDEX OF ALL SURAHS (فهرس القرآن الكريم) */}
      {viewMode === 'index' && (
        <div className="space-y-6">
          
          {/* Hero Banner */}
          <div className="bg-gradient-to-br from-[#0a0a0a] via-[#0a0a0a] to-[#c5a059]/15 border border-[#222222] rounded-3xl p-6 md:p-8 shadow-2xl relative overflow-hidden">
            <div className="flex flex-wrap items-center justify-between gap-6 relative z-10">
              <div>
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#c5a059]/10 text-[#c5a059] border border-[#c5a059]/20 text-xs font-bold mb-3">
                  <Sparkles className="w-3.5 h-3.5" />
                  المصحف الشريف الكامل
                </span>
                <h2 className="text-3xl sm:text-4xl font-black font-tajawal text-[#e0d8d0] gold-gradient-text">
                  فهرس سور القرآن الكريم
                </h2>
                <p className="text-sm text-stone-400 mt-1 max-w-xl font-tajawal">
                  اختر أي سورة للانتقال إلى قراءتها والاستماع لها بالتلاوة العذبة مع خيارات التفسير والانتقال بين السور.
                </p>
              </div>

              {/* Actions & Last Read Widget */}
              <div className="flex flex-wrap items-center gap-3">
                {lastOpened && (
                  <button
                    onClick={() => {
                      const found = ALL_SURAHS.find(s => s.number === lastOpened.surahNumber);
                      if (found) handleOpenSurahPage(found);
                    }}
                    className="flex items-center gap-2 bg-[#050505] border border-[#c5a059]/40 hover:border-[#c5a059] text-[#c5a059] px-4 py-2.5 rounded-2xl text-xs font-bold transition-all shadow-lg"
                  >
                    <BookMarked className="w-4 h-4 text-[#c5a059]" />
                    <span>تابع القراءة: سورة {lastOpened.surahName}</span>
                  </button>
                )}

                <button
                  onClick={() => setIsKhatmModalOpen(true)}
                  className="flex items-center gap-2 bg-[#c5a059] hover:bg-[#d4af37] text-black px-4 py-2.5 rounded-2xl text-xs font-bold transition-all shadow-lg shadow-[#c5a059]/20"
                >
                  <Award className="w-4 h-4 fill-black" />
                  <span>دعاء ختم القرآن</span>
                </button>
              </div>
            </div>

            {/* Stats Bar */}
            <div className="mt-6 pt-6 border-t border-[#222222] grid grid-cols-2 sm:grid-cols-4 gap-4 text-center">
              <div className="bg-[#050505]/60 p-3 rounded-2xl border border-[#222222]">
                <span className="text-[10px] text-stone-400 block">عدد السور</span>
                <span className="font-mono text-xl font-black text-[#c5a059]">114 سورة</span>
              </div>
              <div className="bg-[#050505]/60 p-3 rounded-2xl border border-[#222222]">
                <span className="text-[10px] text-stone-400 block">الأجزاء</span>
                <span className="font-mono text-xl font-black text-[#c5a059]">30 جزءاً</span>
              </div>
              <div className="bg-[#050505]/60 p-3 rounded-2xl border border-[#222222]">
                <span className="text-[10px] text-stone-400 block">عدد الآيات</span>
                <span className="font-mono text-xl font-black text-[#c5a059]">6,236 آية</span>
              </div>
              <div className="bg-[#050505]/60 p-3 rounded-2xl border border-[#222222]">
                <span className="text-[10px] text-stone-400 block">التنزيل</span>
                <span className="font-mono text-xl font-black text-[#c5a059]">86 مكية / 28 مدنية</span>
              </div>
            </div>
          </div>

          {/* Search & Juz Filters */}
          <div className="bg-[#0a0a0a] border border-[#222222] rounded-2xl p-4 shadow-xl space-y-3">
            <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
              {/* Search Box */}
              <div className="relative w-full sm:w-80">
                <Search className="w-4 h-4 text-stone-400 absolute right-3 top-3" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="ابحث باسم السورة أو رقمها..."
                  className="w-full pr-9 pl-3 py-2 bg-[#050505] border border-[#222222] rounded-xl text-xs text-[#e0d8d0] placeholder-stone-500 focus:outline-none focus:border-[#c5a059]"
                />
              </div>

              <div className="text-xs text-stone-400 font-tajawal">
                عرض {filteredSurahs.length} سورة من أصل 114
              </div>
            </div>

            {/* Juz Filter Buttons */}
            <div className="flex items-center gap-2 overflow-x-auto pb-1 pt-1 no-scrollbar">
              <button
                onClick={() => setSelectedJuz('all')}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-colors ${
                  selectedJuz === 'all'
                    ? 'bg-[#c5a059] text-black'
                    : 'bg-[#050505] text-stone-400 hover:text-stone-200 border border-[#222222]'
                }`}
              >
                جميع الأجزاء
              </button>
              {Array.from({ length: 30 }, (_, i) => i + 1).map((j) => (
                <button
                  key={j}
                  onClick={() => setSelectedJuz(j)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-colors ${
                    selectedJuz === j
                      ? 'bg-[#c5a059] text-black'
                      : 'bg-[#050505] text-stone-400 hover:text-stone-200 border border-[#222222]'
                  }`}
                >
                  جزء {j}
                </button>
              ))}
            </div>
          </div>

          {/* Surahs Grid List */}
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {filteredSurahs.map((surah) => (
              <div
                key={surah.number}
                onClick={() => handleOpenSurahPage(surah)}
                className="group cursor-pointer bg-[#0a0a0a] border border-[#222222] hover:border-[#c5a059]/50 rounded-2xl p-4 transition-all duration-200 shadow-lg hover:shadow-[#c5a059]/10 hover:-translate-y-0.5 flex flex-col justify-between"
              >
                <div className="flex items-start justify-between gap-3 mb-3">
                  <div className="flex items-center gap-3">
                    <span className="flex items-center justify-center w-10 h-10 rounded-xl bg-[#050505] border border-[#c5a059]/30 text-[#c5a059] font-bold text-sm shadow-inner">
                      {surah.number}
                    </span>
                    <div>
                      <h3 className="font-quran text-2xl text-[#e0d8d0] group-hover:text-[#c5a059] transition-colors">
                        سورة {surah.name}
                      </h3>
                      <span className="text-[11px] text-stone-400 font-tajawal">
                        {surah.revelationType === 'Meccan' ? 'مكية' : 'مدنية'} • {surah.numberOfAyahs} آية
                      </span>
                    </div>
                  </div>
                </div>

                <div className="pt-3 border-t border-[#222222]/80 flex items-center justify-between text-xs text-stone-400 font-tajawal">
                  <span>الجزء {surah.juz} • صفحة {surah.page}</span>
                  <span className="text-[#c5a059] font-bold group-hover:translate-x-[-2px] transition-transform flex items-center gap-1">
                    اقرأ السورة ←
                  </span>
                </div>
              </div>
            ))}
          </div>

        </div>
      )}

      {/* VIEW MODE 2: DEDICATED SEPARATE SURAH PAGE (صفحة القراءة المنفصلة للسورة) */}
      {viewMode === 'surah' && (
        <div className="space-y-6 animate-fadeIn">
          
          {/* Top Bar Navigation */}
          <div className="flex flex-wrap items-center justify-between gap-3 bg-[#0a0a0a] border border-[#222222] rounded-2xl p-4 shadow-xl">
            <button
              onClick={() => setViewMode('index')}
              className="flex items-center gap-2 text-xs sm:text-sm font-bold text-[#c5a059] bg-[#c5a059]/10 hover:bg-[#c5a059]/20 border border-[#c5a059]/30 px-4 py-2.5 rounded-xl transition-all"
            >
              <ArrowRight className="w-4 h-4" />
              <span>فهرس السور</span>
            </button>

            <div className="flex items-center gap-2">
              <button
                onClick={handlePrevSurah}
                disabled={selectedSurah.number === 1}
                className="flex items-center gap-1.5 text-xs text-stone-300 bg-stone-900 border border-[#222222] hover:border-[#c5a059]/40 disabled:opacity-30 px-3 py-2 rounded-xl transition-colors"
                title="السورة السابقة"
              >
                <ChevronRight className="w-4 h-4" />
                <span className="hidden sm:inline">السورة السابقة</span>
              </button>

              <span className="text-xs font-bold text-[#e0d8d0] bg-[#050505] px-3 py-2 rounded-xl border border-[#222222]">
                {selectedSurah.number} / 114
              </span>

              <button
                onClick={handleNextSurah}
                disabled={selectedSurah.number === 114}
                className="flex items-center gap-1.5 text-xs text-stone-300 bg-stone-900 border border-[#222222] hover:border-[#c5a059]/40 disabled:opacity-30 px-3 py-2 rounded-xl transition-colors"
                title="السورة التالية"
              >
                <span className="hidden sm:inline">السورة التالية</span>
                <ChevronLeft className="w-4 h-4" />
              </button>
            </div>

            <button
              onClick={() => setIsKhatmModalOpen(true)}
              className="flex items-center gap-1.5 text-xs font-bold text-black bg-[#c5a059] hover:bg-[#d4af37] px-4 py-2.5 rounded-xl transition-all shadow-md"
            >
              <Award className="w-4 h-4 fill-black" />
              <span>دعاء ختم القرآن</span>
            </button>
          </div>

          {/* Surah Header & Reciter Player Card */}
          <div className="bg-[#0a0a0a] border border-[#222222] rounded-3xl p-6 shadow-2xl space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#222222] pb-6">
              <div>
                <span className="text-xs font-bold text-[#c5a059] bg-[#c5a059]/10 border border-[#c5a059]/20 px-3 py-1 rounded-full">
                  الجزء {selectedSurah.juz} • صفحة {selectedSurah.page}
                </span>
                <h2 className="text-3xl sm:text-4xl font-black font-quran gold-gradient-text mt-3">
                  سورة {selectedSurah.name}
                </h2>
                <p className="text-xs sm:text-sm text-stone-400 mt-1 font-tajawal">
                  تنزيل: {selectedSurah.revelationType === 'Meccan' ? 'مكية' : 'مدنية'} | عدد آياتها: {selectedSurah.numberOfAyahs} آية
                </p>
              </div>

              {/* Reciter Selector */}
              <div className="flex items-center gap-2 bg-[#050505] p-2 rounded-2xl border border-[#222222]">
                <span className="text-xs text-stone-400 px-2 font-tajawal">القارئ:</span>
                <select
                  value={selectedReciter.id}
                  onChange={(e) => {
                    const found = RECITERS.find(r => r.id === e.target.value);
                    if (found) setSelectedReciter(found);
                  }}
                  className="bg-[#0a0a0a] border border-[#222222] text-[#c5a059] font-tajawal text-xs sm:text-sm rounded-xl px-3 py-2 focus:outline-none focus:border-[#c5a059]"
                >
                  {RECITERS.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.name} ({r.style})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Audio Player Controls Bar */}
            <div className="flex flex-wrap items-center justify-between gap-4 bg-[#050505] p-4 rounded-2xl border border-[#222222]">
              <div className="flex items-center gap-3">
                <button
                  onClick={togglePlay}
                  className="p-3.5 bg-[#c5a059] hover:bg-[#d4af37] text-black font-bold rounded-xl shadow-lg transition-transform hover:scale-105 flex items-center gap-2"
                  title={isPlaying ? 'إيقاف مؤقت' : 'تشغيل التلاوة الصوتية'}
                >
                  {isPlaying ? <Pause className="w-5 h-5 fill-black" /> : <Play className="w-5 h-5 fill-black" />}
                  <span className="text-xs font-bold font-tajawal">{isPlaying ? 'إيقاف' : 'استمع للسورة'}</span>
                </button>
              </div>

              <div className="flex-1 min-w-[200px] mx-2">
                <div className="flex justify-between text-[10px] text-stone-400 mb-1 font-mono">
                  <span>{Math.floor(currentTime / 60)}:{String(Math.floor(currentTime % 60)).padStart(2, '0')}</span>
                  <span>{Math.floor(duration / 60)}:{String(Math.floor(duration % 60)).padStart(2, '0')}</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={duration || 100}
                  value={currentTime}
                  onChange={(e) => {
                    if (audioRef.current) {
                      audioRef.current.currentTime = Number(e.target.value);
                      setCurrentTime(Number(e.target.value));
                    }
                  }}
                  className="w-full accent-[#c5a059] h-1.5 bg-stone-800 rounded-lg cursor-pointer"
                />
              </div>

              {/* Speed & Auto-Scroll Controls */}
              <div className="flex items-center gap-2 border-r border-[#222222] pr-2">
                <button
                  onClick={handleToggleAutoScroll}
                  className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold font-tajawal transition-all ${
                    isAutoScrolling
                      ? 'bg-[#c5a059] text-black shadow-lg shadow-[#c5a059]/20'
                      : 'bg-stone-900 text-[#c5a059] border border-[#c5a059]/30 hover:bg-[#c5a059]/10'
                  }`}
                  title="تحريك الصفحة تلقائياً للقراءة المريحة"
                >
                  <ChevronsDown className={`w-4 h-4 ${isAutoScrolling ? 'animate-bounce' : ''}`} />
                  <span>{isAutoScrolling ? 'إيقاف التحريك' : 'تحريك تلقائي'}</span>
                </button>

                <button
                  onClick={() => {
                    const speeds = [1, 1.25, 1.5, 2];
                    const nextSpeed = speeds[(speeds.indexOf(playbackSpeed) + 1) % speeds.length];
                    setPlaybackSpeed(nextSpeed);
                    if (audioRef.current) audioRef.current.playbackRate = nextSpeed;
                  }}
                  className="text-xs text-stone-300 font-bold bg-stone-900 px-3 py-2 rounded-xl border border-[#222222] hover:border-[#c5a059]/40"
                  title="سرعة التلاوة الصوتية"
                >
                  صوت: {playbackSpeed}x
                </button>
              </div>
            </div>
          </div>

          {/* Dedicated Quran Text Canvas */}
          <div className="bg-[#0a0a0a] border border-[#222222] rounded-3xl p-6 md:p-10 min-h-[550px] shadow-2xl relative">
            
            {/* Bismillah Banner (except Surah 9 - At-Tawbah) */}
            {selectedSurah.number !== 9 && (
              <div className="text-center py-6 mb-10 border-b border-[#222222]">
                <span className="font-quran text-3xl sm:text-4xl text-[#c5a059] font-bold tracking-wide">
                  بِسْمِ اللَّهِ الرَّحْمَنِ الرَّحِيمِ
                </span>
              </div>
            )}

            {loading ? (
              <div className="flex flex-col items-center justify-center py-24 text-stone-500 space-y-4">
                <RefreshCw className="w-10 h-10 text-[#c5a059] animate-spin" />
                <p className="text-base font-tajawal">جاري تحميل آيات سورة {selectedSurah.name}...</p>
              </div>
            ) : (
              <div className="space-y-6 leading-loose text-justify dir-rtl">
                {ayahs.map((ayah) => (
                  <div 
                    key={ayah.numberInSurah}
                    className="p-5 rounded-2xl hover:bg-[#050505] transition-colors border border-transparent hover:border-[#222222] group relative"
                  >
                    {/* Ayah Text */}
                    <p className="font-quran text-2xl sm:text-3xl text-[#e0d8d0] leading-[2.5] tracking-wide inline">
                      {ayah.text}{' '}
                      <span className="inline-flex items-center justify-center w-10 h-10 mx-2 rounded-full bg-[#c5a059]/10 border border-[#c5a059]/30 text-[#c5a059] text-xs font-bold font-sans">
                        {ayah.numberInSurah}
                      </span>
                    </p>

                    {/* Ayah Actions (Tafsir, Copy) */}
                    <div className="flex items-center gap-2 mt-4 pt-3 border-t border-[#222222] opacity-90 sm:opacity-0 group-hover:opacity-100 transition-opacity">
                      <button
                        onClick={() => handleOpenTafsir(ayah.numberInSurah)}
                        className="flex items-center gap-1.5 px-3 py-1.5 text-xs text-[#c5a059] bg-[#c5a059]/10 hover:bg-[#c5a059]/20 rounded-xl border border-[#c5a059]/20 transition-colors font-bold font-tajawal"
                      >
                        <Info className="w-4 h-4" />
                        <span>التفسير الميسر</span>
                      </button>

                      <button
                        onClick={() => handleCopyAyah(ayah.text, ayah.numberInSurah)}
                        className="flex items-center gap-1.5 px-3 py-1.5 text-xs text-stone-400 hover:text-stone-200 bg-stone-900 border border-[#222222] rounded-xl transition-colors font-tajawal"
                      >
                        {copiedAyah === ayah.numberInSurah ? (
                          <>
                            <Check className="w-4 h-4 text-[#c5a059]" />
                            <span className="text-[#c5a059]">تم نسخ الآية</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-4 h-4" />
                            <span>نسخ الآية</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Sticky Bottom Navigation Controls for Next Surah, Previous Surah, Auto Scroll, Index, & Khatm */}
          <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-40 max-w-xl w-[92%] bg-[#0a0a0a]/95 backdrop-blur-lg border border-[#c5a059]/40 rounded-2xl p-2.5 shadow-2xl flex items-center justify-between gap-2 dir-rtl">
            <button
              onClick={handlePrevSurah}
              disabled={selectedSurah.number === 1}
              className="flex-1 flex items-center justify-center gap-1 py-2 px-2 bg-stone-900 hover:bg-stone-800 disabled:opacity-30 text-stone-300 border border-[#222222] rounded-xl text-xs font-bold transition-all"
            >
              <ChevronRight className="w-4 h-4 text-[#c5a059]" />
              <span className="truncate">السورة السابقة</span>
            </button>

            <button
              onClick={handleToggleAutoScroll}
              className={`flex items-center justify-center gap-1 py-2 px-2.5 rounded-xl text-xs font-bold transition-all ${
                isAutoScrolling
                  ? 'bg-[#c5a059] text-black shadow-lg shadow-[#c5a059]/30'
                  : 'bg-stone-900 text-[#c5a059] border border-[#222222] hover:border-[#c5a059]/40'
              }`}
              title="تحريك الصفحة تلقائياً للقراءة المريحة"
            >
              <ChevronsDown className={`w-4 h-4 ${isAutoScrolling ? 'animate-bounce' : ''}`} />
              <span className="truncate">{isAutoScrolling ? 'إيقاف' : 'تحريك'}</span>
            </button>

            <button
              onClick={() => setViewMode('index')}
              className="flex-1 flex items-center justify-center gap-1 py-2 px-2 bg-stone-900 hover:bg-stone-800 text-[#c5a059] border border-[#222222] rounded-xl text-xs font-bold transition-all"
            >
              <BookOpen className="w-4 h-4 text-[#c5a059]" />
              <span className="truncate">الفهرس</span>
            </button>

            <button
              onClick={handleNextSurah}
              disabled={selectedSurah.number === 114}
              className="flex-1 flex items-center justify-center gap-1 py-2 px-2 bg-stone-900 hover:bg-stone-800 disabled:opacity-30 text-stone-300 border border-[#222222] rounded-xl text-xs font-bold transition-all"
            >
              <span className="truncate">السورة التالية</span>
              <ChevronLeft className="w-4 h-4 text-[#c5a059]" />
            </button>

            <button
              onClick={() => setIsKhatmModalOpen(true)}
              className="flex items-center justify-center p-2 bg-[#c5a059] hover:bg-[#d4af37] text-black rounded-xl text-xs font-bold transition-all shadow-md shrink-0"
              title="دعاء وسجل ختم القرآن الكريم"
            >
              <Award className="w-4 h-4 fill-black" />
            </button>
          </div>

          {/* Floating Auto-Scroll Speed Controller Panel (Appears on clicking 'تحريك', auto-dismisses after 4s) */}
          {showAutoScrollMenu && (
            <div className="fixed bottom-20 left-1/2 -translate-x-1/2 sm:left-auto sm:right-6 sm:translate-x-0 z-50 bg-[#0a0a0a]/95 backdrop-blur-xl border border-[#c5a059] rounded-2xl p-3.5 shadow-2xl flex flex-col gap-2.5 animate-fadeIn text-right dir-rtl w-[90%] sm:w-[280px]">
              <div className="flex items-center justify-between border-b border-[#222222] pb-2">
                <span className="text-xs font-bold text-[#c5a059] font-tajawal flex items-center gap-1.5">
                  <ChevronsDown className="w-4 h-4 animate-bounce" />
                  التحريك التلقائي {isAutoScrolling ? 'شغال' : 'متوقف'}
                </span>
                <button
                  onClick={() => setShowAutoScrollMenu(false)}
                  className="p-1 text-stone-400 hover:text-white rounded-lg bg-stone-900 border border-[#222222]"
                  title="إغلاق القائمة"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-[11px] text-stone-300 font-tajawal">
                  <span>سرعة الحركة:</span>
                  <span className="font-bold text-[#c5a059]">
                    {autoScrollSpeed === 1 && 'بطيء جداً (1x)'}
                    {autoScrollSpeed === 2 && 'بطيء (2x)'}
                    {autoScrollSpeed === 3 && 'متوسط (3x)'}
                    {autoScrollSpeed === 4 && 'سريع (4x)'}
                    {autoScrollSpeed === 5 && 'سريع جداً (5x)'}
                  </span>
                </div>

                <div className="flex items-center gap-1">
                  {[1, 2, 3, 4, 5].map((spd) => (
                    <button
                      key={spd}
                      onClick={() => setAutoScrollSpeed(spd)}
                      className={`flex-1 py-1.5 rounded-lg text-xs font-bold transition-all ${
                        autoScrollSpeed === spd
                          ? 'bg-[#c5a059] text-black font-black'
                          : 'bg-[#050505] text-stone-400 hover:text-stone-200 border border-[#222222]'
                      }`}
                    >
                      {spd}x
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-center gap-2 pt-1">
                {isAutoScrolling ? (
                  <button
                    onClick={() => {
                      setIsAutoScrolling(false);
                      setShowAutoScrollMenu(false);
                    }}
                    className="flex-1 py-1.5 bg-red-950/60 hover:bg-red-900/60 text-red-200 border border-red-800/40 rounded-xl text-xs font-bold transition-colors font-tajawal"
                  >
                    إيقاف التحريك
                  </button>
                ) : (
                  <button
                    onClick={() => setIsAutoScrolling(true)}
                    className="flex-1 py-1.5 bg-[#c5a059] hover:bg-[#d4af37] text-black rounded-xl text-xs font-bold transition-colors font-tajawal"
                  >
                    بدء التحريك
                  </button>
                )}
                <button
                  onClick={() => setShowAutoScrollMenu(false)}
                  className="px-3 py-1.5 bg-stone-900 hover:bg-stone-800 text-stone-300 border border-[#222222] rounded-xl text-xs font-bold transition-colors font-tajawal"
                >
                  إخفاء
                </button>
              </div>
            </div>
          )}

        </div>
      )}

      {/* Tafsir Modal */}
      {activeTafsirAyah && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-fadeIn">
          <div className="bg-[#0a0a0a] border border-[#c5a059]/40 rounded-3xl max-w-xl w-full p-6 shadow-2xl relative">
            <div className="flex items-center justify-between pb-4 border-b border-[#222222]">
              <h4 className="font-bold text-lg text-[#c5a059] font-tajawal flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-[#c5a059]" />
                التفسير الميسر (سورة {selectedSurah.name} - الآية {activeTafsirAyah.ayahNum})
              </h4>
              <button 
                onClick={() => setActiveTafsirAyah(null)}
                className="p-2 text-stone-400 hover:text-stone-100 bg-stone-900 border border-[#222222] rounded-xl"
              >
                ✕
              </button>
            </div>
            
            <div className="py-5 text-[#e0d8d0] font-amiri text-xl leading-relaxed max-h-[60vh] overflow-y-auto text-justify">
              {tafsirLoading ? 'جاري جلب التفسير الميسر...' : activeTafsirAyah.text}
            </div>

            <div className="text-left pt-3 border-t border-[#222222]">
              <button
                onClick={() => setActiveTafsirAyah(null)}
                className="px-5 py-2.5 text-xs font-bold text-black bg-[#c5a059] rounded-xl hover:bg-[#d4af37] transition-all"
              >
                حسناً
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Khatm Al-Quran Supplication & Completion Modal */}
      <KhatmModal
        isOpen={isKhatmModalOpen}
        onClose={() => setIsKhatmModalOpen(false)}
      />

    </div>
  );
};
