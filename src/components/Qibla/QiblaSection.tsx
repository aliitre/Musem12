import React, { useState, useEffect } from 'react';
import { Compass, MapPin, RefreshCw, Navigation, ShieldCheck } from 'lucide-react';

export const QiblaSection: React.FC = () => {
  const [qiblaAngle, setQiblaAngle] = useState<number>(136.5); // Default for Cairo ~136.5deg
  const [deviceHeading, setDeviceHeading] = useState<number | null>(null);
  const [userCoords, setUserCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [statusMsg, setStatusMsg] = useState<string>('جاري تحديد موفعك لحساب اتجاه القبلة بفياس زاوية الكعبة الشريفة...');

  // Makkah Coordinates
  const MAKKAH_LAT = 21.422487;
  const MAKKAH_LNG = 39.826206;

  // Calculate Qibla bearing from user coords to Makkah
  const calculateQibla = (lat: number, lng: number) => {
    const phi1 = (lat * Math.PI) / 180;
    const phi2 = (MAKKAH_LAT * Math.PI) / 180;
    const deltaLambda = ((MAKKAH_LNG - lng) * Math.PI) / 180;

    const y = Math.sin(deltaLambda);
    const x = Math.cos(phi1) * Math.tan(phi2) - Math.sin(phi1) * Math.cos(deltaLambda);

    let bearing = (Math.atan2(y, x) * 180) / Math.PI;
    bearing = (bearing + 360) % 360;
    return bearing;
  };

  useEffect(() => {
    if ('geolocation' in navigator) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const lat = pos.coords.latitude;
          const lng = pos.coords.longitude;
          setUserCoords({ lat, lng });
          const bearing = calculateQibla(lat, lng);
          setQiblaAngle(bearing);
          setStatusMsg(`تم تحديد موقعك بنجاح (${lat.toFixed(2)}° N, ${lng.toFixed(2)}° E). اتجاه القبلة هو ${bearing.toFixed(1)}° بالنسبة للشمال.`);
        },
        () => {
          setStatusMsg('تعذر الوصول إلى الموقع الجغرافي. تم تحديد اتجاه القبلة الافتراضي للشرق الأوسط (136.5°).');
        }
      );
    }

    // Device Orientation Listener for Mobile Smartphones
    const handleOrientation = (e: DeviceOrientationEvent) => {
      let alpha = e.alpha;
      if (alpha !== null && alpha !== undefined) {
        setDeviceHeading(360 - alpha);
      }
    };

    if (window.DeviceOrientationEvent) {
      window.addEventListener('deviceorientation', handleOrientation, true);
    }

    return () => {
      if (window.DeviceOrientationEvent) {
        window.removeEventListener('deviceorientation', handleOrientation, true);
      }
    };
  }, []);

  const relativeQibla = deviceHeading !== null ? (qiblaAngle - deviceHeading + 360) % 360 : qiblaAngle;

  return (
    <div className="max-w-4xl mx-auto px-4 py-6 pb-24 space-y-6">
      <div className="bg-[#0a0a0a] border border-[#222222] rounded-3xl p-6 md:p-8 text-center shadow-2xl space-y-6">
        
        <div className="inline-flex items-center justify-center p-3 rounded-2xl bg-[#c5a059]/10 text-[#c5a059] border border-[#c5a059]/20 mb-2">
          <Compass className="w-10 h-10 animate-spin-slow" />
        </div>

        <div>
          <h2 className="text-3xl font-black font-tajawal text-[#e0d8d0] gold-gradient-text">
            بوصلة القبلة الإلكترونية
          </h2>
          <p className="text-xs text-stone-400 mt-2 max-w-md mx-auto font-tajawal">
            {statusMsg}
          </p>
        </div>

        {/* Visual Compass Graphic */}
        <div className="relative w-64 h-64 sm:w-80 sm:h-80 mx-auto my-8 flex items-center justify-center">
          
          {/* Outer Ring */}
          <div className="absolute inset-0 rounded-full border-4 border-[#222222] bg-[#050505] shadow-2xl flex items-center justify-center">
            {/* Cardinal Marks */}
            <span className="absolute top-2 font-mono font-bold text-xs text-rose-400">N (الشمال)</span>
            <span className="absolute bottom-2 font-mono font-bold text-xs text-stone-500">S (الجنوب)</span>
            <span className="absolute right-3 font-mono font-bold text-xs text-stone-500">E (الشرق)</span>
            <span className="absolute left-3 font-mono font-bold text-xs text-stone-500">W (الغرب)</span>
          </div>

          {/* Rotating Compass Needle to Kaaba */}
          <div
            className="relative w-full h-full transition-transform duration-500 flex items-center justify-center"
            style={{ transform: `rotate(${relativeQibla}deg)` }}
          >
            {/* Kaaba Direction Needle */}
            <div className="absolute top-6 flex flex-col items-center">
              <div className="w-10 h-10 rounded-xl bg-[#050505] border-2 border-[#c5a059] shadow-xl flex items-center justify-center text-xs text-[#c5a059] font-bold mb-1">
                🕋
              </div>
              <div className="w-2 h-24 bg-gradient-to-t from-[#c5a059] to-[#d4af37] rounded-full shadow-lg shadow-[#c5a059]/30" />
            </div>
          </div>

          {/* Center Hub */}
          <div className="absolute w-8 h-8 rounded-full bg-[#c5a059] border-4 border-[#0a0a0a] shadow-lg" />
        </div>

        {/* Qibla Angle Metrics */}
        <div className="grid grid-cols-2 gap-4 max-w-sm mx-auto">
          <div className="p-4 rounded-2xl bg-[#050505] border border-[#222222] text-center">
            <span className="text-[10px] text-stone-400 block mb-1">زاوية القبلة</span>
            <span className="font-mono text-2xl font-black text-[#c5a059]">
              {qiblaAngle.toFixed(1)}°
            </span>
          </div>

          <div className="p-4 rounded-2xl bg-[#050505] border border-[#222222] text-center">
            <span className="text-[10px] text-stone-400 block mb-1">الموقع المحسوب</span>
            <span className="font-tajawal text-xs font-bold text-[#e0d8d0]">
              {userCoords ? `${userCoords.lat.toFixed(1)}°, ${userCoords.lng.toFixed(1)}°` : 'تلقائي'}
            </span>
          </div>
        </div>

        <div className="text-xs text-stone-500 font-tajawal max-w-md mx-auto">
          * نوصي بالابتعاد عن المعادن الكبيرة أو الأجهزة الكهرومغناطيسية للحصول على أدق قراءة على الموبايل.
        </div>

      </div>
    </div>
  );
};
