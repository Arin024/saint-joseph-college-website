import { ArrowRight, BookOpen, Check } from 'lucide-react';
import { motion } from 'motion/react';
import { useState } from 'react';
import { PROGRAMMES_DATA, ProgrammeInfo } from '../data/collegeProfile';
import { ProgrammeName } from '../lib/validation';

interface ProgrammesSectionProps {
  onSelectProgrammeForAdmission: (programme: ProgrammeName) => void;
}

export function ProgrammesSection({
  onSelectProgrammeForAdmission,
}: ProgrammesSectionProps) {
  const [filter, setFilter] = useState<'all' | 'certificate' | 'diploma'>('all');
  const [selectedId, setSelectedId] = useState<string>(PROGRAMMES_DATA[0].id);

  const visibleProgrammes = PROGRAMMES_DATA.filter((prog) => {
    if (filter === 'certificate') return prog.category === 'Certificate & Technician';
    if (filter === 'diploma') return prog.category === 'Diploma Pathway';
    return true;
  });

  const activeProgramme: ProgrammeInfo =
    visibleProgrammes.find((p) => p.id === selectedId) || visibleProgrammes[0];

  const totalCoreUnits = activeProgramme.sampleCourses.reduce(
    (sum, course) => sum + course.units,
    0
  );

  return (
    <section id="programmes" className="py-12 sm:py-16 lg:py-20 bg-white border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-8 sm:mb-10">
          <div>
            <p className="text-xs font-medium text-[#15803D] mb-2">
              02. Academic Programmes
            </p>
            <h2 className="font-display text-2xl sm:text-3xl lg:text-4xl font-semibold text-[#0F2B5B] tracking-tight">
              Career-Ready Health &amp; Management Studies
            </h2>
            <p className="text-sm sm:text-base text-slate-600 mt-2.5 max-w-2xl">
              Explore our competency-based health sciences programmes designed to prepare
              practitioners for primary healthcare clinics, hospitals, and community health systems.
            </p>
          </div>

          {/* Interactive Segmented Filter Control */}
          <div className="inline-flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg self-start lg:self-auto shrink-0">
            <button
              type="button"
              onClick={() => setFilter('all')}
              className={`px-3 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                filter === 'all'
                  ? 'bg-white text-[#0F2B5B] shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              All Tracks
            </button>
            <button
              type="button"
              onClick={() => setFilter('certificate')}
              className={`px-3 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                filter === 'certificate'
                  ? 'bg-white text-[#0F2B5B] shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Certificate &amp; Technician
            </button>
            <button
              type="button"
              onClick={() => setFilter('diploma')}
              className={`px-3 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                filter === 'diploma'
                  ? 'bg-white text-[#0F2B5B] shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Diploma Pathways
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
          {/* Programme Selector List */}
          <div className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-3">
            {visibleProgrammes.map((prog, index) => {
              const isSelected = prog.id === activeProgramme.id;
              return (
                <button
                  key={prog.id}
                  type="button"
                  onClick={() => setSelectedId(prog.id)}
                  className={`w-full text-left p-4 sm:p-5 rounded-xl border transition-colors duration-150 cursor-pointer ${
                    isSelected
                      ? 'bg-[#0F2B5B] border-[#0F2B5B] text-white'
                      : 'bg-slate-50 border-slate-200 text-slate-900 hover:bg-slate-100/80'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-1.5">
                    <div
                      className={`text-xs flex flex-wrap items-center gap-1.5 ${
                        isSelected ? 'text-emerald-300' : 'text-[#15803D]'
                      }`}
                    >
                      <span>{prog.category}</span>
                      <span aria-hidden="true">·</span>
                      <span>{prog.duration}</span>
                    </div>
                    <span
                      className={`font-mono text-xs tabular-nums ${
                        isSelected ? 'text-slate-300' : 'text-slate-400'
                      }`}
                    >
                      0{index + 1}
                    </span>
                  </div>
                  <h3 className="text-base sm:text-lg font-semibold leading-snug">
                    {prog.displayTitle}
                  </h3>
                </button>
              );
            })}
          </div>

          {/* Selected Programme Syllabus & Outcomes Sheet */}
          <motion.div
            key={activeProgramme.id}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-7 bg-slate-50 border border-slate-200 rounded-xl p-5 sm:p-7"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-slate-200">
              <div>
                <div className="text-xs font-medium text-[#15803D] mb-1">
                  {activeProgramme.category} · {activeProgramme.duration}
                </div>
                <h3 className="font-display text-xl sm:text-2xl font-semibold text-[#0F2B5B]">
                  {activeProgramme.displayTitle}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => onSelectProgrammeForAdmission(activeProgramme.name)}
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-[#15803D] text-white text-xs font-medium rounded-lg hover:bg-emerald-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>Apply for Programme</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <p className="text-sm sm:text-base text-slate-700 leading-relaxed mt-5">
              {activeProgramme.focus}
            </p>

            <div className="mt-6">
              <h4 className="text-xs font-semibold text-slate-900 uppercase tracking-wider mb-3">
                Key Learning Outcomes
              </h4>
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {activeProgramme.highlights.map((item) => (
                  <li key={item} className="flex items-start gap-2 text-sm text-slate-600">
                    <Check className="w-4 h-4 text-[#15803D] shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Responsive Core Coursework List */}
            <div className="mt-7 bg-white border border-slate-200 rounded-lg overflow-hidden">
              <div className="px-4 py-3 bg-slate-100/70 border-b border-slate-200 flex items-center justify-between">
                <div className="flex items-center gap-2 text-xs font-semibold text-[#0F2B5B]">
                  <BookOpen className="w-4 h-4 text-[#15803D]" />
                  <span>Core Curriculum Modules</span>
                </div>
                <span className="text-xs text-slate-500 font-mono tabular-nums">
                  {activeProgramme.sampleCourses.length} Modules · {totalCoreUnits} Units
                </span>
              </div>

              <div className="divide-y divide-slate-200">
                {activeProgramme.sampleCourses.map((course) => (
                  <div
                    key={course.code}
                    className="px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-1.5 sm:gap-4 hover:bg-slate-50"
                  >
                    <div className="flex items-baseline gap-2.5 min-w-0">
                      <span className="font-mono text-xs font-semibold text-[#0F2B5B] shrink-0">
                        {course.code}
                      </span>
                      <span className="text-sm text-slate-800">{course.title}</span>
                    </div>
                    <div className="flex items-center gap-3 text-xs text-slate-500 shrink-0">
                      <span>{course.semester}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums font-medium text-slate-700">
                        {course.units} Units
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
