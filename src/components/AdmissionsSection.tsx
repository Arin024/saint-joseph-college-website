import { CheckCircle2, Lock, Mail, MapPin, Phone } from 'lucide-react';
import React, { useEffect, useRef, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { COLLEGE_IDENTITY, DEFAULT_NOTICES } from '../data/collegeProfile';
import {
  BLUEPRINT_LIMITS,
  PROGRAMMES,
  ProgrammeName,
  createSafeDocId,
  sanitizeText,
  validateStringField,
} from '../lib/validation';

interface AdmissionsSectionProps {
  preselectedProgramme: ProgrammeName | null;
  onOpenPortal: () => void;
}

interface NoticeItem {
  id: string;
  title: string;
  category: string;
  body: string;
  authorName: string;
  dateLabel: string;
}

export function AdmissionsSection({
  preselectedProgramme,
  onOpenPortal,
}: AdmissionsSectionProps) {
  const { user, signInWithGoogle, signingIn } = useAuth();
  const [notices, setNotices] = useState<NoticeItem[]>(DEFAULT_NOTICES);
  const sectionRef = useRef<HTMLElement | null>(null);
  const noticesFetchedRef = useRef(false);

  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [programme, setProgramme] = useState<ProgrammeName>(
    preselectedProgramme || 'Family Health Care Technician'
  );
  const [qualificationSummary, setQualificationSummary] = useState('');
  const [statement, setStatement] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [submittedAppId, setSubmittedAppId] = useState<string | null>(null);

  useEffect(() => {
    if (preselectedProgramme) {
      setProgramme(preselectedProgramme);
    }
  }, [preselectedProgramme]);

  useEffect(() => {
    if (user?.displayName && !fullName) {
      setFullName(user.displayName);
    }
  }, [user, fullName]);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    let active = true;
    async function loadNotices() {
      if (noticesFetchedRef.current) return;
      noticesFetchedRef.current = true;
      try {
        const [{ collection, getDocs, limit, query, where }, { db }] = await Promise.all([
          import('firebase/firestore'),
          import('../lib/firebase'),
        ]);
        const q = query(
          collection(db, 'notices'),
          where('isPublished', '==', true),
          limit(10)
        );
        const snap = await getDocs(q);
        if (!active || snap.empty) return;
        const sortedDocs = [...snap.docs].sort((a, b) => {
          const aSec = a.data().createdAt?.seconds || 0;
          const bSec = b.data().createdAt?.seconds || 0;
          return bSec - aSec;
        });
        const liveNotices: NoticeItem[] = sortedDocs.slice(0, 6).map((d) => {
          const data = d.data();
          return {
            id: d.id,
            title: String(data.title || ''),
            category: String(data.category || 'Academic Calendar'),
            body: String(data.body || ''),
            authorName: String(data.authorName || 'Office of the Registrar'),
            dateLabel: 'Official Notice',
          };
        });
        setNotices(liveNotices);
      } catch {
        // Keep institutional default notices if network unavailable
      }
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          void loadNotices();
          observer.disconnect();
        }
      },
      { rootMargin: '200px' }
    );
    observer.observe(el);

    return () => {
      active = false;
      observer.disconnect();
    };
  }, []);

  const handleSubmitApplication = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    let activeUser = user;
    if (!activeUser) {
      activeUser = await signInWithGoogle();
      if (!activeUser) {
        setFormError(
          'Google sign-in is required to verify your identity and track your admission application.'
        );
        return;
      }
    }

    if (!activeUser.emailVerified || !activeUser.email) {
      setFormError('Your email address must be verified before submitting an application.');
      return;
    }

    const cleanName = sanitizeText(fullName, BLUEPRINT_LIMITS.fullName.maxLength);
    const cleanPhone = sanitizeText(phone, BLUEPRINT_LIMITS.phone.maxLength);
    const cleanQual = sanitizeText(
      qualificationSummary,
      BLUEPRINT_LIMITS.qualificationSummary.maxLength
    );
    const cleanStatement = sanitizeText(statement, BLUEPRINT_LIMITS.statement.maxLength);

    const validationErr =
      validateStringField('Full name', cleanName, BLUEPRINT_LIMITS.fullName) ||
      validateStringField('Phone number', cleanPhone, BLUEPRINT_LIMITS.phone) ||
      validateStringField(
        'Academic qualifications',
        cleanQual,
        BLUEPRINT_LIMITS.qualificationSummary
      ) ||
      validateStringField('Personal statement', cleanStatement, BLUEPRINT_LIMITS.statement);

    if (validationErr) {
      setFormError(validationErr);
      return;
    }

    setSubmitting(true);
    const applicationId = createSafeDocId('app');
    const path = `admissions/${applicationId}`;

    try {
      const [{ doc, serverTimestamp, setDoc }, { OperationType, db, handleFirestoreError }] =
        await Promise.all([import('firebase/firestore'), import('../lib/firebase')]);

      try {
        await setDoc(doc(db, 'admissions', applicationId), {
          applicantUid: activeUser.uid,
          fullName: cleanName,
          email: sanitizeText(activeUser.email, BLUEPRINT_LIMITS.email.maxLength),
          phone: cleanPhone,
          programme,
          qualificationSummary: cleanQual,
          statement: cleanStatement,
          status: 'submitted',
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        setSubmittedAppId(applicationId);
        setQualificationSummary('');
        setStatement('');
      } catch (err) {
        if (err instanceof Error && err.message.includes('Missing or insufficient permissions')) {
          handleFirestoreError(err, OperationType.CREATE, path);
        }
        setFormError(
          'Unable to submit application right now. Please try again or contact the Registrar.'
        );
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section
      ref={sectionRef}
      id="admissions"
      className="py-12 sm:py-16 lg:py-20 bg-slate-50 border-b border-slate-200"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* 3-Step Admissions Pathway */}
        <div className="mb-10 grid grid-cols-1 md:grid-cols-3 border border-slate-200 rounded-xl bg-white divide-y md:divide-y-0 md:divide-x divide-slate-200">
          <div className="p-5">
            <p className="text-xs font-mono text-[#15803D] mb-1">Step 01</p>
            <h3 className="text-sm font-semibold text-[#0F2B5B]">Choose Your Track</h3>
            <p className="text-xs text-slate-600 mt-1">
              Select from Family Health Care Technician, CHEW, or Diploma pathways.
            </p>
          </div>
          <div className="p-5">
            <p className="text-xs font-mono text-[#15803D] mb-1">Step 02</p>
            <h3 className="text-sm font-semibold text-[#0F2B5B]">Submit Verified Form</h3>
            <p className="text-xs text-slate-600 mt-1">
              Verify your Google identity and submit your academic credentials online.
            </p>
          </div>
          <div className="p-5">
            <p className="text-xs font-mono text-[#15803D] mb-1">Step 03</p>
            <h3 className="text-sm font-semibold text-[#0F2B5B]">Track in Student Portal</h3>
            <p className="text-xs text-slate-600 mt-1">
              Follow Registrar review status and complete onboarding directly in the portal.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Left Column: College Notices & Direct Contact */}
          <div className="lg:col-span-5 space-y-6 sm:space-y-8">
            <div>
              <p className="text-xs font-medium text-[#15803D] mb-2">
                04. Admissions &amp; Official Bulletin
              </p>
              <h2 className="font-display text-2xl sm:text-3xl lg:text-4xl font-semibold text-[#0F2B5B] tracking-tight">
                Begin Your Healthcare Training
              </h2>
              <p className="text-sm sm:text-base text-slate-600 mt-3 leading-relaxed">
                Submit a verified admission application online and track your status inside the
                Student Portal, or visit our Admissions Office in Araromi, Sango Ota.
              </p>
            </div>

            {/* Direct Contact Box */}
            <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
              <h3 className="text-sm font-semibold text-[#0F2B5B]">
                Office of the Registrar &amp; Admissions
              </h3>
              <div className="space-y-3 text-sm text-slate-600">
                <div className="flex items-start gap-3">
                  <MapPin className="w-4 h-4 text-[#15803D] shrink-0 mt-0.5" />
                  <span>{COLLEGE_IDENTITY.address}</span>
                </div>
                <div className="flex items-center gap-3">
                  <Phone className="w-4 h-4 text-[#15803D] shrink-0" />
                  <a
                    href={`tel:${COLLEGE_IDENTITY.phone}`}
                    className="font-mono tabular-nums text-slate-900 hover:text-[#0F2B5B]"
                  >
                    {COLLEGE_IDENTITY.phone}
                  </a>
                </div>
                <div className="flex items-center gap-3">
                  <Mail className="w-4 h-4 text-[#15803D] shrink-0" />
                  <a
                    href={`mailto:${COLLEGE_IDENTITY.email}`}
                    className="text-slate-900 hover:text-[#0F2B5B] break-all"
                  >
                    {COLLEGE_IDENTITY.email}
                  </a>
                </div>
              </div>
            </div>

            {/* Official Notices */}
            <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
              <div className="px-6 py-3.5 bg-[#0F2B5B] text-white flex items-center justify-between">
                <h3 className="text-sm font-semibold">Official College Notices</h3>
                <span className="text-xs text-slate-300 font-mono tabular-nums">
                  {notices.length} Notices
                </span>
              </div>
              <div className="divide-y divide-slate-200">
                {notices.map((notice) => (
                  <article key={notice.id} className="p-5">
                    <div className="text-xs text-[#15803D] font-medium mb-1">
                      {notice.category} · {notice.dateLabel}
                    </div>
                    <h4 className="text-sm font-semibold text-slate-900 mb-1.5">
                      {notice.title}
                    </h4>
                    <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                      {notice.body}
                    </p>
                    <p className="text-xs text-slate-400 mt-2">{notice.authorName}</p>
                  </article>
                ))}
              </div>
            </div>
          </div>

          {/* Right Column: Online Admission Application Form */}
          <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6 sm:p-8">
            <div className="pb-5 border-b border-slate-200 mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 className="font-display text-2xl font-semibold text-[#0F2B5B]">
                  Online Admission Application
                </h3>
                <p className="text-xs text-slate-500 mt-1">
                  Verified Google Sign-In protects your application record and links directly to the Student Portal.
                </p>
              </div>
              <div className="inline-flex items-center gap-1.5 text-xs text-slate-600 font-medium shrink-0">
                <Lock className="w-3.5 h-3.5 text-[#15803D]" />
                <span>{user ? `Signed in: ${user.email}` : 'Verified Sign-In Required'}</span>
              </div>
            </div>

            {submittedAppId ? (
              <div className="py-8 text-center max-w-md mx-auto">
                <CheckCircle2 className="w-12 h-12 text-[#15803D] mx-auto mb-4" />
                <h4 className="font-display text-2xl font-semibold text-[#0F2B5B] mb-2">
                  Application Submitted
                </h4>
                <p className="text-sm text-slate-600 mb-4">
                  Your application for <strong className="text-slate-900">{programme}</strong> has been
                  received by the Admissions Office.
                </p>
                <p className="text-xs font-mono text-slate-500 mb-6">
                  Reference ID: {submittedAppId}
                </p>
                <div className="flex flex-wrap justify-center gap-3">
                  <button
                    type="button"
                    onClick={onOpenPortal}
                    className="px-5 py-2.5 bg-[#0F2B5B] text-white text-sm font-medium rounded-lg hover:bg-[#0B224D] transition-colors cursor-pointer"
                  >
                    Track in Student Portal
                  </button>
                  <button
                    type="button"
                    onClick={() => setSubmittedAppId(null)}
                    className="px-4 py-2.5 border border-slate-300 text-slate-700 text-sm font-medium rounded-lg hover:bg-slate-50 transition-colors cursor-pointer"
                  >
                    Submit Another
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmitApplication} className="space-y-5">
                {formError && (
                  <div
                    role="alert"
                    className="p-3.5 rounded-lg bg-rose-50 border border-rose-200 text-xs sm:text-sm text-rose-800"
                  >
                    {formError}
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label htmlFor="adm-name" className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Applicant Full Name
                    </label>
                    <input
                      id="adm-name"
                      type="text"
                      required
                      maxLength={BLUEPRINT_LIMITS.fullName.maxLength}
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="e.g. Adebayo Oluwaseun"
                      className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:bg-white focus:border-[#0F2B5B]"
                    />
                  </div>
                  <div>
                    <label htmlFor="adm-phone" className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Telephone Number
                    </label>
                    <input
                      id="adm-phone"
                      type="tel"
                      required
                      maxLength={BLUEPRINT_LIMITS.phone.maxLength}
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="e.g. 0803 000 0000"
                      className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:bg-white focus:border-[#0F2B5B]"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="adm-programme" className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Programme of Interest
                  </label>
                  <select
                    id="adm-programme"
                    value={programme}
                    onChange={(e) => setProgramme(e.target.value as ProgrammeName)}
                    className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:bg-white focus:border-[#0F2B5B]"
                  >
                    {PROGRAMMES.map((prog) => (
                      <option key={prog} value={prog}>
                        {prog}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="adm-qual" className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Prior Qualifications (O&apos;Level / Certificate / Technician)
                  </label>
                  <input
                    id="adm-qual"
                    type="text"
                    required
                    maxLength={BLUEPRINT_LIMITS.qualificationSummary.maxLength}
                    value={qualificationSummary}
                    onChange={(e) => setQualificationSummary(e.target.value)}
                    placeholder="e.g. WAEC 5 credits including Biology, Chemistry, English & Mathematics"
                    className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:bg-white focus:border-[#0F2B5B]"
                  />
                </div>

                <div>
                  <label htmlFor="adm-statement" className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Motivation &amp; Career Statement
                  </label>
                  <textarea
                    id="adm-statement"
                    rows={4}
                    required
                    maxLength={BLUEPRINT_LIMITS.statement.maxLength}
                    value={statement}
                    onChange={(e) => setStatement(e.target.value)}
                    placeholder="Briefly describe your interest in primary or community healthcare training..."
                    className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:bg-white focus:border-[#0F2B5B]"
                  />
                </div>

                <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <p className="text-xs text-slate-500">
                    {user
                      ? 'Submitting with your verified Google account.'
                      : 'Clicking submit will prompt secure Google Sign-In.'}
                  </p>
                  <button
                    type="submit"
                    disabled={submitting || signingIn}
                    className="px-6 py-3 bg-[#0F2B5B] text-white text-sm font-medium rounded-lg hover:bg-[#0B224D] disabled:opacity-60 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    {submitting
                      ? 'Submitting Application...'
                      : user
                      ? 'Submit Application'
                      : 'Verify with Google & Submit'}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
