import React, { useState } from 'react';
import { Phone, MessageCircle, Copy, Check, Heart, X } from 'lucide-react';

interface SupportModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const SupportModal: React.FC<SupportModalProps> = ({ isOpen, onClose }) => {
  const [copied, setCopied] = useState(false);
  const phoneNumber = '01273999793';
  const whatsappUrl = `https://wa.me/201273999793?text=${encodeURIComponent('السلام عليكم ورحمة الله، أود المشاركة ودعم مشروع تطبيق الإسلام')}`;

  if (!isOpen) return null;

  const handleCopy = () => {
    navigator.clipboard.writeText(phoneNumber);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fadeIn">
      <div className="relative w-full max-w-md p-6 overflow-hidden bg-[#0a0a0a] border border-[#c5a059]/30 rounded-2xl shadow-2xl">
        <button
          onClick={onClose}
          className="absolute top-4 left-4 p-2 text-stone-400 hover:text-stone-100 transition-colors rounded-lg bg-stone-900/50 border border-[#222222]"
          aria-label="إغلاق"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="text-center mb-6">
          <div className="inline-flex items-center justify-center w-16 h-16 mb-4 rounded-full bg-[#c5a059]/10 border border-[#c5a059]/30 text-[#c5a059]">
            <Heart className="w-8 h-8 fill-[#c5a059]/20" />
          </div>
          <h3 className="text-2xl font-bold text-[#e0d8d0] font-tajawal">لدعم المشروع والمشاركة في العمل الصالح</h3>
          <p className="mt-2 text-sm text-stone-400">
            "إذا مات ابن آدم انقطع عمله إلا من ثلاث: صدقة جارية، أو علم ينتفع به، أو ولد صالح يدعو له"
          </p>
        </div>

        <div className="p-4 mb-6 bg-[#050505] border border-[#222222] rounded-xl text-center">
          <span className="block text-xs text-stone-400 mb-1">رقم التواصل المباشر / واتساب</span>
          <div className="flex items-center justify-center gap-2 dir-ltr">
            <span className="text-2xl font-black text-[#c5a059] tracking-wider font-mono">{phoneNumber}</span>
            <button
              onClick={handleCopy}
              className="p-1.5 text-stone-400 hover:text-[#c5a059] transition-colors rounded-md bg-stone-900 border border-[#222222]"
              title="نسخ الرقم"
            >
              {copied ? <Check className="w-4 h-4 text-[#c5a059]" /> : <Copy className="w-4 h-4" />}
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-center gap-2 px-4 py-3 font-semibold text-black bg-[#c5a059] hover:bg-[#d4af37] transition-colors rounded-xl shadow-lg shadow-[#c5a059]/20"
          >
            <MessageCircle className="w-5 h-5" />
            <span>واتساب</span>
          </a>

          <a
            href={`tel:${phoneNumber}`}
            className="flex items-center justify-center gap-2 px-4 py-3 font-semibold text-[#e0d8d0] bg-stone-900 hover:bg-stone-800 transition-colors rounded-xl border border-[#222222]"
          >
            <Phone className="w-5 h-5" />
            <span>اتصال تلفوني</span>
          </a>
        </div>

        <div className="mt-5 text-center">
          <p className="text-xs text-stone-500">جزاكم الله خيراً وبارك الله في كل من ساهم في نشر الخير</p>
        </div>
      </div>
    </div>
  );
};
