import React, { useState, useEffect } from 'react';
import { Clock, MapPin, Volume2, VolumeX, Bell, BellOff, Sparkles, Navigation } from 'lucide-react';
import { fetchPrayerTimes } from '../../services/quranApi';
import { PrayerTimes } from '../../types';

export const PrayerTimesSection: React.FC = () => {
  const [prayerTimes, setPrayerTimes] = useState<PrayerTimes | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedCity, setSelectedCity] = useState({ city: 'Cairo', country: 'Egypt', name: 'القاهرة، مصر' });
  const [nextPrayerInfo, setNextPrayerInfo] = useState<{ name: string; timeStr: string; remaining: string } | null>(null);
  const [adhanNotification, setAdhanNotification] = useState(true);

  const CITIES = [
    { city: 'Cairo', country: 'Egypt', name: 'القاهرة، مصر' },
    { city: 'Makkah', country: 'Saudi Arabia', name: 'مكة المكرمة، السعودية' },
    { city: 'Medina', country: 'Saudi Arabia', name: 'المدينة المنورة، السعودية' },
    { city: 'Riyadh', country: 'Saudi Arabia', name: 'الرياض، السعودية' },
    { city: 'Dubai', country: 'United Arab Emirates', name: 'دبي، الإمارات' },
    { city: 'Amman', country: 'Jordan', name: 'عمان، الأردن' },
    { city: 'Damascus', country: 'Syria', name: 'دمشق، سوريا' },
    { city: 'Baghdad', country: 'Iraq', name: 'بغداد، العراق' },
    { city: 'Algiers', country: 'Algeria', name: 'الجزائر العاصمة' },
    { city: 'Rabat', country: 'Morocco', name: 'الرباط، المغرب' },
  ];

  // Load prayer times
  useEffect(() => {
    let isMounted = true;
    setLoading(true);

    fetchPrayerTimes(undefined, undefined, selectedCity.city, selectedCity.country).then((data) => {
      if (isMounted) {
        setPrayerTimes(data);
        setLoading(false);
      }
    });

    return () => { isMounted = false; };
  }, [selectedCity]);

  // Handle Geolocation auto detect
  const handleAutoLocation = () => {
    if ('geolocation' in navigator) {
      setLoading(true);
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          fetchPrayerTimes(pos.coords.latitude, pos.coords.longitude).then((data) => {
            setPrayerTimes(data);
            setLoading(false);
          });
        },
        () => {
          alert('تعذر جلب موقعك الجغرافي تلقائياً، جاري استخدام القاهرة بشكل افتراضي.');
          setLoading(false);
        }
      );
    }
  };

  // Calculate Next Prayer countdown
  useEffect(() => {
    if (!prayerTimes) return;

    const interval = setInterval(() => {
      const now = new Date();
      const prayers = [
        { name: 'الفجر', time: prayerTimes.Fajr },
        { name: 'الشروق', time: prayerTimes.Sunrise },
        { name: 'الظهر', time: prayerTimes.Dhuhr },
        { name: 'العصر', time: prayerTimes.Asr },
        { name: 'المغرب', time: prayerTimes.Maghrib },
        { name: 'العشاء', time: prayerTimes.Isha },
      ];

      let nextP = null;
      for (const p of prayers) {
        const [h, m] = p.time.split(':').map(Number);
        const pDate = new Date();
        pDate.setHours(h, m, 0, 0);

        if (pDate > now) {
          const diffMs = pDate.getTime() - now.getTime();
          const hrs = Math.floor(diffMs / (1000 * 60 * 60));
          const mins = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));
          const secs = Math.floor((diffMs % (1000 * 60)) / 1000);

          nextP = {
            name: p.name,
            timeStr: p.time,
            remaining: `${hrs > 0 ? hrs + ' س و ' : ''}${mins} د و ${secs} ث`
          };
          break;
        }
      }

      if (!nextP) {
        // Next is Fajr tomorrow
        nextP = { name: 'الفجر (غداً)', timeStr: prayerTimes.Fajr, remaining: 'في الصباح الباكر' };
      }

      setNextPrayerInfo(nextP);
    }, 1000);

    return () => clearInterval(interval);
  }, [prayerTimes]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 pb-24 space-y-6">
      
      {/* Top Banner & Next Prayer Countdown */}
      <div className="relative overflow-hidden bg-gradient-to-br from-[#0a0a0a] via-[#0a0a0a] to-[#c5a059]/10 border border-[#222222] rounded-3xl p-6 md:p-8 shadow-2xl">
        <div className="flex flex-wrap items-center justify-between gap-6 relative z-10">
          <div>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#c5a059]/10 text-[#c5a059] border border-[#c5a059]/20 text-xs font-bold mb-3">
              <Sparkles className="w-3.5 h-3.5" />
              {prayerTimes?.hijriDate || '15 محرم 1448 هـ'}
            </span>
            <h2 className="text-3xl sm:text-4xl font-black font-tajawal text-[#e0d8d0] gold-gradient-text">
              مواقيت الصلاة والأذان
            </h2>
            <p className="text-sm text-stone-400 mt-1 flex items-center gap-1.5">
              <MapPin className="w-4 h-4 text-[#c5a059]" />
              <span>{prayerTimes?.locationName || selectedCity.name}</span>
            </p>
          </div>

          {/* Next Prayer Big Timer Widget */}
          {nextPrayerInfo && (
            <div className="bg-[#050505] border border-[#c5a059]/40 rounded-2xl p-5 shadow-2xl text-center min-w-[220px]">
              <span className="text-xs text-stone-400 block mb-1 font-tajawal">الصلاة القادمة:</span>
              <h3 className="text-2xl font-black text-[#c5a059] font-tajawal mb-1">
                صلاة {nextPrayerInfo.name} ({nextPrayerInfo.timeStr})
              </h3>
              <div className="font-mono text-xs text-[#c5a059] font-bold bg-[#c5a059]/10 py-1 px-3 rounded-lg border border-[#c5a059]/20 mt-2">
                متبقي: {nextPrayerInfo.remaining}
              </div>
            </div>
          )}
        </div>

        {/* Controls: City Selector & Adhan Notification Toggle */}
        <div className="mt-6 pt-6 border-t border-[#222222] flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <label className="text-xs text-stone-400">اختر المدينة:</label>
            <select
              value={selectedCity.name}
              onChange={(e) => {
                const found = CITIES.find(c => c.name === e.target.value);
                if (found) setSelectedCity(found);
              }}
              className="bg-[#050505] border border-[#222222] text-[#e0d8d0] text-xs sm:text-sm rounded-xl px-3 py-2 font-tajawal focus:outline-none focus:border-[#c5a059]"
            >
              {CITIES.map((c) => (
                <option key={c.name} value={c.name}>
                  {c.name}
                </option>
              ))}
            </select>

            <button
              onClick={handleAutoLocation}
              className="p-2 bg-stone-900 hover:bg-stone-800 text-stone-300 border border-[#222222] rounded-xl transition-colors"
              title="تحديد موقفي الحالي بالـ GPS"
            >
              <Navigation className="w-4 h-4 text-[#c5a059]" />
            </button>
          </div>

          <button
            onClick={() => setAdhanNotification(!adhanNotification)}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
              adhanNotification
                ? 'bg-[#c5a059] text-black hover:bg-[#d4af37]'
                : 'bg-stone-900 text-stone-400 border border-[#222222]'
            }`}
          >
            {adhanNotification ? <Bell className="w-4 h-4" /> : <BellOff className="w-4 h-4" />}
            <span>تنبيهات الأذان {adhanNotification ? 'مفعلة' : 'معطلة'}</span>
          </button>
        </div>
      </div>

      {/* Grid of 6 Prayer Times Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
        {[
          { key: 'Fajr', label: 'الفجر', icon: '🌅' },
          { key: 'Sunrise', label: 'الشروق', icon: '☀️' },
          { key: 'Dhuhr', label: 'الظهر', icon: '🌤️' },
          { key: 'Asr', label: 'العصر', icon: '⛅' },
          { key: 'Maghrib', label: 'المغرب', icon: '🌇' },
          { key: 'Isha', label: 'العشاء', icon: '🌙' },
        ].map((p) => {
          const timeVal = prayerTimes ? (prayerTimes as any)[p.key] : '--:--';
          const isNext = nextPrayerInfo?.name.includes(p.label);

          return (
            <div
              key={p.key}
              className={`p-5 rounded-2xl border text-center transition-all shadow-lg ${
                isNext
                  ? 'bg-[#0a0a0a] border-[#c5a059] shadow-[0_0_20px_rgba(197,160,89,0.15)] scale-105'
                  : 'bg-[#0a0a0a] border-[#222222] hover:border-[#c5a059]/30'
              }`}
            >
              <span className="text-3xl block mb-2">{p.icon}</span>
              <h4 className="font-bold text-[#e0d8d0] text-base font-tajawal mb-1">{p.label}</h4>
              <span className="font-mono text-2xl font-black text-[#c5a059] block tracking-wider">
                {timeVal}
              </span>
              {isNext && (
                <span className="inline-block text-[10px] bg-[#c5a059]/20 text-[#c5a059] font-bold px-2 py-0.5 rounded mt-2 border border-[#c5a059]/30">
                  الصلاة القادمة
                </span>
              )}
            </div>
          );
        })}
      </div>

    </div>
  );
};
