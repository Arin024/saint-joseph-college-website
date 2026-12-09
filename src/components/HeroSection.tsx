import { ArrowRight, Building2 } from 'lucide-react';
import { motion } from 'motion/react';
import { useState } from 'react';
import { COLLEGE_IDENTITY, COLLEGE_IMAGES } from '../data/collegeProfile';

interface HeroSectionProps {
  onOpenPortal: () => void;
}

export function HeroSection({ onOpenPortal }: HeroSectionProps) {
  const [mainImageFailed, setMainImageFailed] = useState(false);

  return (
    <section
      id="top"
      className="relative bg-gradient-to-b from-white via-white to-slate-50 border-b border-slate-200 overflow-hidden"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-12 sm:pt-12 sm:pb-16 lg:pt-14 lg:pb-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
          {/* Left Column: Editorial Identity & Proposition */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-6 flex flex-col justify-between"
          >
            <div>
              <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-slate-600 mb-5">
                <span className="text-[#15803D] font-semibold">
                  Motto: {COLLEGE_IDENTITY.motto}
                </span>
                <span aria-hidden="true">·</span>
                <span>Established {COLLEGE_IDENTITY.establishedYear}</span>
                <span aria-hidden="true">·</span>
                <span>Sango Ota, Ogun State</span>
              </div>

              <h1
                className="font-display font-semibold tracking-tight text-[#0F2B5B] leading-[1.08] mb-5"
                style={{
                  fontSize: 'clamp(2rem, 3.8vw, 3.35rem)',
                  textWrap: 'balance',
                }}
              >
                Training Frontline Leaders in{' '}
                <span className="italic font-medium text-[#15803D]">
                  Health &amp; Management
                </span>{' '}
                Sciences
              </h1>

              <p className="text-sm sm:text-base text-slate-600 leading-relaxed max-w-xl mb-8">
                Saint Joseph Advanced College of Health and Management Sciences delivers
                hands-on clinical education, diagnostic laboratory training, and supervised
                hospital rotations that prepare compassionate professionals for communities
                across Nigeria.
              </p>

              <div className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-4">
                <a
                  href="#admissions"
                  className="inline-flex items-center justify-center gap-2 px-6 py-3.5 bg-[#0F2B5B] text-white text-sm font-medium rounded-lg hover:bg-[#0B224D] transition-colors duration-150 whitespace-nowrap shrink-0"
                >
                  <span>Apply for Admission</span>
                  <ArrowRight className="w-4 h-4" />
                </a>
                <button
                  type="button"
                  onClick={onOpenPortal}
                  className="inline-flex items-center justify-center px-5 py-3.5 border border-slate-300 bg-white text-slate-800 text-sm font-medium rounded-lg hover:bg-slate-50 transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer"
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
          </motion.div>

          {/* Right Column: Layered Architectural Campus Composition */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-6 relative pb-0 sm:pb-6"
          >
            <div className="relative h-full min-h-[250px] sm:min-h-[340px] lg:min-h-[400px] rounded-2xl overflow-hidden border border-slate-200 bg-slate-100">
              {!mainImageFailed ? (
                <img
                  src={COLLEGE_IMAGES.mainBuilding}
                  alt="Saint Joseph Advanced College main campus building in Sango Ota, Ogun State"
                  referrerPolicy="no-referrer"
                  onError={() => setMainImageFailed(true)}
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
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/90 via-slate-950/45 to-transparent p-5 sm:p-6">
                <p className="text-xs font-medium text-emerald-300 mb-1">
                  Araromi Campus · Sango Ota
                </p>
                <p className="text-xs sm:text-sm text-white/95 max-w-md leading-snug sm:pl-44">
                  Dedicated health sciences, diagnostic, and informatics laboratories alongside an
                  on-campus teaching clinic.
                </p>
              </div>
            </div>

            {/* Layered Secondary Inset Photo (Desktop/Tablet visual depth) */}
            <div className="hidden sm:block absolute left-4 bottom-0 w-40 rounded-xl overflow-hidden border-2 border-white shadow-md bg-white">
              <div className="aspect-[4/3] overflow-hidden bg-slate-100">
                <img
                  src={COLLEGE_IMAGES.examSession}
                  alt="Students in clinical attire during academic assessment"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="px-2.5 py-1.5 bg-white">
                <p className="text-[11px] font-semibold text-[#0F2B5B] leading-tight">
                  Clinical Discipline
                </p>
                <p className="text-[10px] text-slate-500">Orderly Assessments</p>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Full-Width 4-Column Academic Pillars Strip */}
        <div className="mt-8 sm:mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 border border-slate-200 rounded-xl bg-white divide-y sm:divide-y-0 sm:divide-x divide-slate-200">
          <div className="p-4 sm:p-5">
            <p className="text-xs text-slate-500 mb-1">Academic Heritage</p>
            <p className="font-display text-lg font-semibold tabular-nums text-[#0F2B5B]">
              Established 2020
            </p>
            <p className="text-xs text-slate-600 mt-1">
              Serving Sango Ota &amp; Ogun State
            </p>
          </div>
          <div className="p-4 sm:p-5">
            <p className="text-xs text-slate-500 mb-1">Health Programmes</p>
            <p className="font-display text-lg font-semibold tabular-nums text-[#0F2B5B]">
              4 Career Pathways
            </p>
            <p className="text-xs text-slate-600 mt-1">
              Family Health &amp; Community Health
            </p>
          </div>
          <div className="p-4 sm:p-5">
            <p className="text-xs text-slate-500 mb-1">Clinical Rotations</p>
            <p className="font-display text-lg font-semibold tabular-nums text-[#0F2B5B]">
              8 Teaching Affiliates
            </p>
            <p className="text-xs text-slate-600 mt-1">
              Partner hospitals &amp; clinics across Ogun State
            </p>
          </div>
          <div className="p-4 sm:p-5">
            <p className="text-xs text-slate-500 mb-1">Practical Training</p>
            <p className="font-display text-lg font-semibold text-[#15803D]">
              Labs &amp; School Clinic
            </p>
            <p className="text-xs text-slate-600 mt-1">
              Hands-on diagnostic &amp; primary care exposure
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
