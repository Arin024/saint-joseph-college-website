import { COLLEGE_IDENTITY } from '../data/collegeProfile';

interface FooterProps {
  onOpenPortal: () => void;
}

export function Footer({ onOpenPortal }: FooterProps) {
  return (
    <footer className="bg-[#0B224D] text-slate-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 lg:gap-10 pb-10 border-b border-white/10">
          <div className="md:col-span-5">
            <div className="flex items-center gap-3 mb-4">
              <img
                src="./favicon-96x96.png"
                alt="Saint Joseph Advanced College Crest"
                width={40}
                height={40}
                loading="lazy"
                decoding="async"
                referrerPolicy="no-referrer"
                className="w-10 h-10 object-contain bg-white rounded-full p-0.5 shrink-0"
              />
              <div>
                <p className="font-display text-lg font-semibold text-white">
                  {COLLEGE_IDENTITY.shortName}
                </p>
                <p className="text-xs text-emerald-300">Motto: {COLLEGE_IDENTITY.motto}</p>
              </div>
            </div>
            <p className="text-sm text-slate-300 leading-relaxed max-w-md">
              {COLLEGE_IDENTITY.name}. Preparing competent, ethical, and compassionate healthcare
              professionals in Ogun State since {COLLEGE_IDENTITY.establishedYear}.
            </p>
          </div>

          <div className="md:col-span-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-white mb-4">
              Explore
            </h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <a href="#about" className="hover:text-white transition-colors">
                  About the College
                </a>
              </li>
              <li>
                <a href="#programmes" className="hover:text-white transition-colors">
                  Academic Programmes
                </a>
              </li>
              <li>
                <a href="#facilities" className="hover:text-white transition-colors">
                  Campus &amp; Clinics
                </a>
              </li>
              <li>
                <a href="#admissions" className="hover:text-white transition-colors">
                  Admissions
                </a>
              </li>
              <li>
                <button
                  type="button"
                  onClick={onOpenPortal}
                  className="hover:text-white transition-colors text-left cursor-pointer"
                >
                  Student Portal
                </button>
              </li>
            </ul>
          </div>

          <div className="md:col-span-4">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-white mb-4">
              Campus Contact
            </h3>
            <div className="space-y-2.5 text-sm text-slate-300">
              <p>{COLLEGE_IDENTITY.address}</p>
              <p className="font-mono tabular-nums">Tel: {COLLEGE_IDENTITY.phone}</p>
              <p className="break-all">E-mail: {COLLEGE_IDENTITY.email}</p>
            </div>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-slate-400">
          <p>
            © {new Date().getFullYear()} {COLLEGE_IDENTITY.name}. All rights reserved.
          </p>
          <p>{COLLEGE_IDENTITY.shortAddress}</p>
        </div>
      </div>
    </footer>
  );
}
