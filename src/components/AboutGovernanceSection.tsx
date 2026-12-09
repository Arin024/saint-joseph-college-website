import { COLLEGE_IDENTITY, PRINCIPAL_OFFICERS } from '../data/collegeProfile';

export function AboutGovernanceSection() {
  return (
    <section id="about" className="py-12 sm:py-16 lg:py-20 bg-slate-50 border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Mission, Vision & Institutional Purpose */}
          <div className="lg:col-span-6 space-y-6">
            <div>
              <p className="text-xs font-medium text-[#15803D] mb-2">
                01. About the College
              </p>
              <h2 className="font-display text-2xl sm:text-3xl lg:text-4xl font-semibold text-[#0F2B5B] tracking-tight mb-4">
                Training Frontline Health Professionals for Community Impact
              </h2>
              <p className="text-sm sm:text-base text-slate-600 leading-relaxed max-w-prose">
                Founded in {COLLEGE_IDENTITY.establishedYear} in Sango Ota, Ogun State,{' '}
                <strong className="font-semibold text-slate-900">
                  {COLLEGE_IDENTITY.name}
                </strong>{' '}
                is dedicated to practical, ethically grounded education in primary healthcare and
                health management sciences. Guided by our motto,{' '}
                <em>&ldquo;{COLLEGE_IDENTITY.motto},&rdquo;</em> our graduates serve families,
                clinics, and communities across Nigeria.
              </p>
            </div>

            <div className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 space-y-5">
              <div>
                <h3 className="text-xs font-semibold uppercase tracking-wider text-[#15803D] mb-2">
                  Our Vision
                </h3>
                <p className="text-sm text-slate-800 leading-relaxed">
                  {COLLEGE_IDENTITY.vision}
                </p>
              </div>

              <div className="pt-4 border-t border-slate-200">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-[#15803D] mb-2.5">
                  Our Mission
                </h3>
                <ul className="space-y-2 text-sm text-slate-600">
                  {COLLEGE_IDENTITY.mission.map((point) => (
                    <li key={point} className="flex items-start gap-2.5">
                      <span className="text-[#0F2B5B] font-semibold mt-0.5" aria-hidden="true">
                        ·
                      </span>
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          {/* Core Values & Executive Academic Leadership */}
          <div className="lg:col-span-6 space-y-6">
            <div className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6">
              <h3 className="text-sm font-semibold text-[#0F2B5B] mb-4">
                Institutional Core Values
              </h3>
              <dl className="divide-y divide-slate-100 text-sm">
                {COLLEGE_IDENTITY.coreValues.map((val) => (
                  <div
                    key={val.title}
                    className="py-2.5 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-baseline gap-1 sm:gap-3"
                  >
                    <dt className="font-semibold text-slate-900 sm:min-w-[115px] shrink-0">
                      {val.title}
                    </dt>
                    <dd className="text-slate-600">{val.description}</dd>
                  </div>
                ))}
              </dl>
            </div>

            <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
              <div className="px-5 sm:px-6 py-3.5 bg-[#0F2B5B] text-white">
                <h3 className="text-sm font-semibold">Executive Academic Leadership</h3>
              </div>
              <div className="divide-y divide-slate-200">
                {PRINCIPAL_OFFICERS.map((officer) => (
                  <div key={officer.position} className="px-5 sm:px-6 py-4">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                      <span className="text-sm font-semibold text-slate-900">{officer.name}</span>
                      <span className="text-xs font-medium text-[#15803D]">{officer.position}</span>
                    </div>
                    <p className="text-xs text-slate-500 mt-1">{officer.focus}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
