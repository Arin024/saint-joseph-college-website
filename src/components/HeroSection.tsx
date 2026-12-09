import { ArrowRight, Building2 } from 'lucide-react';
import { useState } from 'react';
import { COLLEGE_IDENTITY, COLLEGE_IMAGES } from '../data/collegeProfile';

interface HeroSectionProps {
  onOpenPortal: () => void;
}

export function HeroSection({ onOpenPortal }: HeroSectionProps) {
  const [imageFailed, setImageFailed] = useState(false);

  return (
    <section id="top" className="bg-white border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 lg:py-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
          {/* Left Column: Editorial Identity & Proposition */}
          <div className="lg:col-span-6 flex flex-col justify-between">
            <div>
              <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-slate-600 mb-4">
                <span className="text-[#15803D] font-semibold">
                  Motto: {COLLEGE_IDENTITY.motto}
                </span>
                <span aria-hidden="true">·</span>
                <span>Established {COLLEGE_IDENTITY.establishedYear}</span>
                <span aria-hidden="true">·</span>
                <span>Sango Ota, Ogun State</span>
              </div>

              <h1
                className="font-display font-semibold tracking-tight text-[#0F2B5B] leading-[1.12] mb-5"
                style={{
                  fontSize: 'clamp(1.95rem, 3.6vw, 3.25rem)',
                  textWrap: 'balance',
                }}
              >
                Excellence in Health &amp; Management Sciences Education
              </h1>

              <p className="text-sm sm:text-base text-slate-600 leading-relaxed max-w-xl mb-7">
                Saint Joseph Advanced College of Health and Management Sciences trains competent,
                ethical, and compassionate healthcare professionals equipped for primary care,
                clinical practice, and community health leadership.
              </p>

              <div className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-4">
                <a
                  href="#admissions"
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-[#0F2B5B] text-white text-sm font-medium rounded-lg hover:bg-[#0B224D] transition-colors duration-150 whitespace-nowrap shrink-0"
                >
                  <span>Apply for Admission</span>
                  <ArrowRight className="w-4 h-4" />
                </a>
                <button
                  type="button"
                  onClick={onOpenPortal}
                  className="inline-flex items-center justify-center px-5 py-3 border border-slate-300 text-slate-800 text-sm font-medium rounded-lg hover:bg-slate-50 transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Student Portal Login
                </button>
              </div>
            </div>

            <div className="mt-8 pt-5 border-t border-slate-200 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-slate-500">
              <span>{COLLEGE_IDENTITY.address}</span>
              <span aria-hidden="true" className="hidden sm:inline">
                ·
              </span>
              <span className="font-mono tabular-nums">Tel: {COLLEGE_IDENTITY.phone}</span>
            </div>
          </div>

          {/* Right Column: Authentic Campus Building Visual */}
          <div className="lg:col-span-6">
            <div className="relative h-full min-h-[240px] sm:min-h-[320px] lg:min-h-[380px] rounded-xl overflow-hidden border border-slate-200 bg-slate-100">
              {!imageFailed ? (
                <img
                  src={COLLEGE_IMAGES.mainBuilding}
                  alt="Saint Joseph Advanced College main campus building in Sango Ota, Ogun State"
                  referrerPolicy="no-referrer"
                  onError={() => setImageFailed(true)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center bg-gradient-to-br from-slate-100 to-slate-200">
                  <Building2 className="w-10 h-10 text-[#0F2B5B] mb-3" />
                  <p className="font-display text-lg font-medium text-slate-900">
                    {COLLEGE_IDENTITY.name}
                  </p>
                  <p className="text-sm text-slate-600 mt-1">Sango Ota, Ogun State</p>
                </div>
              )}
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/85 via-slate-950/45 to-transparent p-4 sm:p-6">
                <p className="text-xs font-medium text-emerald-300 mb-1">
                  Main Academic Campus · Araromi, Sango Ota
                </p>
                <p className="text-xs sm:text-sm text-white/95 leading-snug">
                  Dedicated health sciences, diagnostic, and computer laboratories alongside an
                  on-campus teaching clinic.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Full-Width 4-Column Public Academic Snapshot Strip */}
        <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 border border-slate-200 rounded-xl bg-slate-50 divide-y sm:divide-y-0 sm:divide-x divide-slate-200">
          <div className="p-4 sm:p-5">
            <p className="text-xs text-slate-500 mb-1">Academic Heritage</p>
            <p className="text-base sm:text-lg font-semibold tabular-nums text-[#0F2B5B]">
              Established 2020
            </p>
            <p className="text-xs text-slate-600 mt-0.5">
              Serving Sango Ota &amp; Ogun State
            </p>
          </div>
          <div className="p-4 sm:p-5">
            <p className="text-xs text-slate-500 mb-1">Health Programmes</p>
            <p className="text-base sm:text-lg font-semibold tabular-nums text-[#0F2B5B]">
              4 Career Pathways
            </p>
            <p className="text-xs text-slate-600 mt-0.5">
              Family Health &amp; Community Health
            </p>
          </div>
          <div className="p-4 sm:p-5">
            <p className="text-xs text-slate-500 mb-1">Clinical Rotations</p>
            <p className="text-base sm:text-lg font-semibold tabular-nums text-[#0F2B5B]">
              8 Teaching Affiliates
            </p>
            <p className="text-xs text-slate-600 mt-0.5">
              Partner hospitals &amp; clinics across Ogun State
            </p>
          </div>
          <div className="p-4 sm:p-5">
            <p className="text-xs text-slate-500 mb-1">Campus Training</p>
            <p className="text-base sm:text-lg font-semibold text-[#15803D]">
              Labs &amp; School Clinic
            </p>
            <p className="text-xs text-slate-600 mt-0.5">
              Hands-on diagnostic &amp; clinical instruction
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
