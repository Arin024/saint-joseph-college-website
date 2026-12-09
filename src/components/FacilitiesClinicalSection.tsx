import {
  CAMPUS_FACILITIES,
  CLINICAL_PARTNERS,
  COLLEGE_IMAGES,
  STUDENT_SUPPORT_PILLARS,
} from '../data/collegeProfile';

export function FacilitiesClinicalSection() {
  return (
    <section id="facilities" className="py-12 sm:py-16 lg:py-20 bg-slate-50 border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mb-10">
          <p className="text-xs font-medium text-[#15803D] mb-2">
            03. Campus Life &amp; Clinical Training
          </p>
          <h2 className="font-display text-2xl sm:text-3xl lg:text-4xl font-semibold text-[#0F2B5B] tracking-tight">
            Modern Laboratories, Teaching Clinic &amp; Partner Hospitals
          </h2>
          <p className="text-sm sm:text-base text-slate-600 mt-3 leading-relaxed">
            Our Araromi campus combines structured classroom learning with specialised science,
            diagnostic, and computer laboratories alongside an on-campus teaching clinic and
            supervised hospital placements across Ogun State.
          </p>
        </div>

        {/* Authentic Campus Photography Showcase */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-5 mb-10">
          <figure className="md:col-span-5 bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col">
            <div className="aspect-[4/3] bg-slate-100 overflow-hidden">
              <img
                src={COLLEGE_IMAGES.examSession}
                alt="Students seated in white clinical uniforms during an academic assessment"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
            <figcaption className="p-4 text-xs text-slate-600 border-t border-slate-200">
              Students in clinical attire during an invigilated academic assessment.
            </figcaption>
          </figure>

          <figure className="md:col-span-3 bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col">
            <div className="aspect-[4/3] md:aspect-auto md:h-full bg-slate-100 overflow-hidden flex-1">
              <img
                src={COLLEGE_IMAGES.coveredWalkway}
                alt="Covered walkway and classroom corridor on campus"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
            <figcaption className="p-4 text-xs text-slate-600 border-t border-slate-200">
              Covered academic walkway linking lecture rooms and laboratories.
            </figcaption>
          </figure>

          <figure className="md:col-span-4 bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col">
            <div className="aspect-[4/3] bg-slate-100 overflow-hidden flex-1">
              <img
                src={COLLEGE_IMAGES.frontageMural}
                alt="College campus frontage and student healthcare mural in Sango Ota"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
            <figcaption className="p-4 text-xs text-slate-600 border-t border-slate-200">
              Campus frontage at No. 10, Olorunkemi Street, Sango Ota.
            </figcaption>
          </figure>
        </div>

        {/* 6 Specialized Academic Facilities */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 mb-12">
          {CAMPUS_FACILITIES.map((facility, idx) => (
            <div
              key={facility.title}
              className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6"
            >
              <p className="text-xs font-mono text-[#15803D] mb-2">
                0{idx + 1}.
              </p>
              <h3 className="text-base font-semibold text-[#0F2B5B] mb-2">
                {facility.title}
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                {facility.description}
              </p>
            </div>
          ))}
        </div>

        {/* Student Experience & Clinical Training Network */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
          <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-5 sm:p-6">
            <h3 className="font-display text-xl font-semibold text-[#0F2B5B] mb-4">
              Academic &amp; Student Support
            </h3>
            <ul className="space-y-3 text-sm text-slate-600">
              {STUDENT_SUPPORT_PILLARS.map((item) => (
                <li
                  key={item}
                  className="flex items-start gap-2.5 pb-3 border-b border-slate-100 last:border-b-0 last:pb-0"
                >
                  <span className="text-[#15803D] font-bold mt-0.5" aria-hidden="true">
                    ·
                  </span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-5 sm:p-6">
            <div className="mb-5">
              <h3 className="font-display text-xl font-semibold text-[#0F2B5B]">
                Clinical Training Affiliate Network
              </h3>
              <p className="text-xs sm:text-sm text-slate-500 mt-1">
                Students gain supervised hospital and clinic experience across partner healthcare
                institutions in Ogun State.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {CLINICAL_PARTNERS.map((partner) => (
                <div
                  key={partner.sn}
                  className="p-3.5 rounded-lg bg-slate-50 border border-slate-200"
                >
                  <p className="text-sm font-semibold text-slate-900">{partner.name}</p>
                  <p className="text-xs text-slate-600 mt-0.5">
                    {partner.type} · {partner.location}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
