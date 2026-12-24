import { useState } from 'react';
import { Check, Copy, Maximize2, X } from 'lucide-react';
import {
  CHARACTER_ASSETS,
  CHARACTER_PROFILE,
  COLOR_PALETTE,
  EXPRESSIONS,
} from '../data/character';
import type { ExpressionKey } from '../types';

export function CharacterBible() {
  const [selectedExpr, setSelectedExpr] = useState<ExpressionKey>('mutlu');
  const [copiedHex, setCopiedHex] = useState<string | null>(null);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  const activeExpr = EXPRESSIONS.find((e) => e.key === selectedExpr) ?? EXPRESSIONS[0];

  const handleCopyHex = async (hex: string) => {
    try {
      await navigator.clipboard.writeText(hex);
      setCopiedHex(hex);
      window.setTimeout(() => setCopiedHex(null), 1600);
    } catch {
      setCopiedHex(null);
    }
  };

  return (
    <div className="space-y-10">
      {/* Split Hero: Exact 8yo Character Card + Bible Overview */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        <div className="lg:col-span-4 bg-white rounded-2xl border border-[#1C2430]/8 p-6 flex flex-col items-center justify-center">
          <div className="w-full max-w-[230px] aspect-[248/550] rounded-xl overflow-hidden bg-[#ECE8E2]">
            <img
              src={CHARACTER_ASSETS.hero8yo}
              alt="Ege 8 yaş ana karakter referansı"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover object-top"
            />
          </div>
          <p className="mt-4 text-xs text-[#1C2430]/60 text-center">
            {CHARACTER_PROFILE.name} · {CHARACTER_PROFILE.age} · Ön Referans
          </p>
        </div>

        <div className="lg:col-span-8 bg-white rounded-2xl border border-[#1C2430]/8 p-8 flex flex-col justify-between gap-6">
          <div className="space-y-4">
            <p className="text-xs font-medium text-[#4A76A8]">
              Ana Karakter Rehberi · {CHARACTER_PROFILE.targetAudience}
            </p>
            <h2 className="text-3xl sm:text-4xl font-semibold tracking-tight text-[#1C2430]">
              {CHARACTER_PROFILE.name}: Küçük Olayların Büyük Anlatıcısı
            </h2>
            <p className="text-[15px] leading-relaxed text-[#1C2430]/75 max-w-[65ch]">
              {CHARACTER_PROFILE.premise}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-6 border-t border-[#1C2430]/8">
            <div>
              <h3 className="text-sm font-semibold text-[#1C2430]">Kostüm ve Görünüm</h3>
              <p className="text-sm text-[#1C2430]/70 leading-relaxed mt-1.5">
                {CHARACTER_PROFILE.outfitSummary}
              </p>
            </div>
            <div>
              <h3 className="text-sm font-semibold text-[#1C2430]">Tekrar Eden Şaka</h3>
              <p className="text-sm text-[#1C2430]/70 leading-relaxed mt-1.5">
                {CHARACTER_PROFILE.runningGag}
              </p>
            </div>
          </div>

          {/* 3-Angle Turnaround */}
          <div className="pt-6 border-t border-[#1C2430]/8">
            <p className="text-xs font-medium text-[#1C2430]/55 mb-3">
              Üç Açı Referansı (Ön · Yan Profil · Arka)
            </p>
            <div className="grid grid-cols-3 gap-4">
              {[
                { label: 'Ön', src: CHARACTER_ASSETS.turnFront },
                { label: 'Yan Profil', src: CHARACTER_ASSETS.turnSide },
                { label: 'Arka', src: CHARACTER_ASSETS.turnBack },
              ].map((angle) => (
                <div key={angle.label} className="space-y-2">
                  <div className="aspect-[228/160] rounded-xl overflow-hidden bg-[#DCDADF]">
                    <img
                      src={angle.src}
                      alt={`Ege ${angle.label} açısı`}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <p className="text-xs text-[#1C2430]/65 text-center">{angle.label}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Interactive 6 Expressions Explorer */}
      <section className="bg-white rounded-2xl border border-[#1C2430]/8 p-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div>
            <h2 className="text-2xl font-semibold text-[#1C2430]">Yüz İfadeleri ve Komedi Zamanlaması</h2>
            <p className="text-sm text-[#1C2430]/65 mt-1">
              Bir ifadeye tıklayarak sahne içindeki mizahi kullanımını ve örnek abartı repliğini görün.
            </p>
          </div>
          <p className="text-xs text-[#1C2430]/55">6 İfade · Orijinal sayfadan kesildi</p>
        </div>

        <div className="grid grid-cols-3 sm:grid-cols-6 gap-4">
          {EXPRESSIONS.map((expr) => {
            const active = expr.key === selectedExpr;
            return (
              <button
                key={expr.key}
                type="button"
                onClick={() => setSelectedExpr(expr.key)}
                className={`group text-left rounded-xl p-2 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4A76A8] ${
                  active
                    ? 'bg-[#223047] text-white'
                    : 'bg-[#F7F6F2] text-[#1C2430] hover:bg-[#EEECE6]'
                }`}
              >
                <div className="aspect-square rounded-lg overflow-hidden bg-[#DBDADF]">
                  <img
                    src={expr.image}
                    alt={expr.label}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover object-top transition-transform duration-200 group-hover:scale-105"
                  />
                </div>
                <p className="text-xs font-medium text-center mt-2">{expr.label}</p>
              </button>
            );
          })}
        </div>

        <div className="pt-5 border-t border-[#1C2430]/8 grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
          <div className="md:col-span-2 w-24 aspect-square rounded-xl overflow-hidden bg-[#DBDADF]">
            <img
              src={activeExpr.image}
              alt={activeExpr.label}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover object-top"
            />
          </div>
          <div className="md:col-span-5 space-y-1">
            <p className="text-xs font-medium text-[#4A76A8]">Ne zaman kullanılır?</p>
            <p className="text-sm text-[#1C2430] leading-relaxed">{activeExpr.timingNote}</p>
          </div>
          <div className="md:col-span-5 space-y-1">
            <p className="text-xs font-medium text-[#5E3A26]">Örnek Abartı Repliği</p>
            <p className="text-sm font-medium text-[#1C2430] italic leading-relaxed">
              {activeExpr.exaggerationExample}
            </p>
          </div>
        </div>
      </section>

      {/* Color Palette & Full Evolution Sheet */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        <div className="lg:col-span-5 bg-white rounded-2xl border border-[#1C2430]/8 p-8 space-y-5">
          <div>
            <h2 className="text-xl font-semibold text-[#1C2430]">Renk Paleti</h2>
            <p className="text-sm text-[#1C2430]/65 mt-1">
              Kodu kopyalamak için herhangi bir renge tıklayın.
            </p>
          </div>
          <div className="space-y-3">
            {COLOR_PALETTE.map((swatch) => (
              <button
                key={swatch.hex}
                type="button"
                onClick={() => void handleCopyHex(swatch.hex)}
                className="w-full flex items-center justify-between gap-4 py-2 px-3 rounded-xl hover:bg-[#F7F6F2] transition-colors text-left"
              >
                <div className="flex items-center gap-3">
                  <span
                    className="w-9 h-9 rounded-lg border border-black/10 shrink-0"
                    style={{ backgroundColor: swatch.hex }}
                  />
                  <div>
                    <p className="text-sm font-medium text-[#1C2430]">{swatch.name}</p>
                    <p className="text-xs text-[#1C2430]/60">{swatch.role}</p>
                  </div>
                </div>
                <span className="flex items-center gap-1.5 font-mono text-xs tabular-nums text-[#1C2430]/70">
                  {copiedHex === swatch.hex ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-[#65754A]" />
                      Kopyalandı
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5 opacity-60" />
                      {swatch.hex}
                    </>
                  )}
                </span>
              </button>
            ))}
          </div>
        </div>

        <div className="lg:col-span-7 bg-white rounded-2xl border border-[#1C2430]/8 p-8 flex flex-col justify-between gap-4">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 className="text-xl font-semibold text-[#1C2430]">Orijinal Karakter Gelişim Sayfası</h2>
              <p className="text-sm text-[#1C2430]/65 mt-1">
                Seride zaman atlamaları veya anı sahneleri için 3–18 yaş referansı.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setLightboxOpen(true)}
              className="flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-[#223047] bg-[#F7F6F2] hover:bg-[#EEECE6] rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              <Maximize2 className="w-3.5 h-3.5" />
              Büyüt
            </button>
          </div>
          <button
            type="button"
            onClick={() => setLightboxOpen(true)}
            className="w-full overflow-hidden rounded-xl bg-[#ECEAE6] group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4A76A8]"
          >
            <img
              src={CHARACTER_ASSETS.fullSheet}
              alt="Çocukluktan gençliğe tam karakter gelişim sayfası"
              referrerPolicy="no-referrer"
              className="w-full h-auto object-contain transition-transform duration-300 group-hover:scale-[1.02]"
            />
          </button>
        </div>
      </section>

      {/* Lightbox Modal */}
      {lightboxOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-6"
          onClick={() => setLightboxOpen(false)}
        >
          <div
            className="relative max-w-6xl w-full bg-white rounded-2xl overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setLightboxOpen(false)}
              aria-label="Kapat"
              className="absolute top-4 right-4 z-10 w-10 h-10 rounded-full bg-[#223047] text-white flex items-center justify-center hover:bg-[#1C2430] transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
            <img
              src={CHARACTER_ASSETS.fullSheet}
              alt="Çocukluktan gençliğe tam karakter sayfası"
              referrerPolicy="no-referrer"
              className="w-full h-auto max-h-[86vh] object-contain bg-[#ECEAE6]"
            />
          </div>
        </div>
      )}
    </div>
  );
}
