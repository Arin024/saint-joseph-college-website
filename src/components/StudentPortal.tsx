import {
  BookOpen,
  ClipboardCheck,
  FileText,
  LayoutDashboard,
  Lock,
  LogOut,
  Plus,
  Shield,
  Stethoscope,
  Trash2,
  UserCheck,
} from 'lucide-react';
import { Suspense, lazy, useEffect, useState } from 'react';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import { useAuth } from '../context/AuthContext';
import {
  CLINICAL_PARTNERS,
  COLLEGE_IDENTITY,
  COLLEGE_IMAGES,
  DEFAULT_NOTICES,
  PROGRAMMES_DATA,
} from '../data/collegeProfile';
import { OperationType, db, handleFirestoreError } from '../lib/firebase';
import {
  BLUEPRINT_LIMITS,
  PROGRAMMES,
  ProgrammeName,
  STUDENT_LEVELS,
  StudentLevel,
  createSafeDocId,
  sanitizeText,
  validateStringField,
} from '../lib/validation';

const PortalAdminConsole = lazy(() =>
  import('./PortalAdminConsole').then((m) => ({ default: m.PortalAdminConsole }))
);

interface StudentPortalProps {
  onBackToWebsite: () => void;
}

interface StudentProfileData {
  uid: string;
  fullName: string;
  matricNumber: string;
  programme: ProgrammeName;
  level: StudentLevel;
  academicSession: string;
  enrollmentStatus: 'pending_verification' | 'active' | 'clinical_placement' | 'graduated';
  siwesFacility: string;
  advisorName: string;
}

interface StudentPrivateData {
  email: string;
  phone: string;
  residentialAddress: string;
  nextOfKinName: string;
  nextOfKinPhone: string;
}

interface CourseItem {
  id: string;
  courseCode: string;
  courseTitle: string;
  creditUnits: number;
  semester: 'First Semester' | 'Second Semester';
  caScore: number;
  examScore: number;
  totalScore: number;
  grade: string;
  status: 'registered' | 'completed' | 'dropped';
}

interface SiwesLogItem {
  id: string;
  facility: string;
  supervisorName: string;
  logDate: string;
  hoursLogged: number;
  clinicalUnit: string;
  summary: string;
  status: 'submitted' | 'verified' | 'revision_needed';
}

interface AdmissionItem {
  id: string;
  programme: string;
  qualificationSummary: string;
  status: string;
}

type PortalTab = 'overview' | 'courses' | 'siwes' | 'profile' | 'admin';

export function StudentPortal({ onBackToWebsite }: StudentPortalProps) {
  const {
    user,
    authReady,
    isAdmin,
    signingIn,
    authError,
    signInWithGoogle,
    signOutUser,
    ensureAuthInitialized,
  } = useAuth();

  useEffect(() => {
    void ensureAuthInitialized();
  }, [ensureAuthInitialized]);

  const [activeTab, setActiveTab] = useState<PortalTab>('overview');
  const [loadingPortal, setLoadingPortal] = useState(false);
  const [profile, setProfile] = useState<StudentProfileData | null>(null);
  const [privateInfo, setPrivateInfo] = useState<StudentPrivateData | null>(null);
  const [courses, setCourses] = useState<CourseItem[]>([]);
  const [siwesLogs, setSiwesLogs] = useState<SiwesLogItem[]>([]);
  const [myApplications, setMyApplications] = useState<AdmissionItem[]>([]);
  const [portalNotice, setPortalNotice] = useState<string | null>(null);

  // Onboarding / Profile Edit state
  const [formFullName, setFormFullName] = useState('');
  const [formMatric, setFormMatric] = useState('');
  const [formProgramme, setFormProgramme] = useState<ProgrammeName>('Family Health Care Technician');
  const [formLevel, setFormLevel] = useState<StudentLevel>('Year 1');
  const [formFacility, setFormFacility] = useState(CLINICAL_PARTNERS[0].name);
  const [formPhone, setFormPhone] = useState('');
  const [formAddress, setFormAddress] = useState('');
  const [formNokName, setFormNokName] = useState('');
  const [formNokPhone, setFormNokPhone] = useState('');
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileError, setProfileError] = useState<string | null>(null);

  // SIWES Log Entry state
  const [logFacility, setLogFacility] = useState(CLINICAL_PARTNERS[0].name);
  const [logSupervisor, setLogSupervisor] = useState('');
  const [logDate, setLogDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [logHours, setLogHours] = useState(8);
  const [logUnit, setLogUnit] = useState('Primary & Maternal Health');
  const [logSummary, setLogSummary] = useState('');
  const [savingLog, setSavingLog] = useState(false);

  useEffect(() => {
    if (!authReady || !user) {
      setProfile(null);
      setPrivateInfo(null);
      setCourses([]);
      setSiwesLogs([]);
      setMyApplications([]);
      return;
    }

    let active = true;
    const uid = user.uid;

    async function loadStudentPortal() {
      setLoadingPortal(true);
      try {
        const studentRef = doc(db, 'students', uid);
        const studentSnap = await getDoc(studentRef);

        if (!active) return;

        if (studentSnap.exists()) {
          const data = studentSnap.data();
          const loadedProfile: StudentProfileData = {
            uid: String(data.uid || uid),
            fullName: String(data.fullName || user?.displayName || ''),
            matricNumber: String(data.matricNumber || ''),
            programme: (data.programme as ProgrammeName) || 'Family Health Care Technician',
            level: (data.level as StudentLevel) || 'Year 1',
            academicSession: String(data.academicSession || '2026/2027'),
            enrollmentStatus: data.enrollmentStatus || 'pending_verification',
            siwesFacility: String(data.siwesFacility || CLINICAL_PARTNERS[0].name),
            advisorName: String(data.advisorName || 'Nwajiaku Arinzechukwu'),
          };
          setProfile(loadedProfile);
          setFormFullName(loadedProfile.fullName);
          setFormMatric(loadedProfile.matricNumber);
          setFormProgramme(loadedProfile.programme);
          setFormLevel(loadedProfile.level);
          setFormFacility(loadedProfile.siwesFacility);
          setLogFacility(loadedProfile.siwesFacility);

          const [privSnap, courseSnap, logSnap] = await Promise.all([
            getDoc(doc(db, 'students', uid, 'private', 'info')),
            getDocs(query(collection(db, 'students', uid, 'courses'), limit(50))),
            getDocs(
              query(
                collection(db, 'students', uid, 'siwesLogs'),
                orderBy('createdAt', 'desc'),
                limit(50)
              )
            ),
          ]);

          if (!active) return;

          if (privSnap.exists()) {
            const pData = privSnap.data();
            const loadedPriv: StudentPrivateData = {
              email: String(pData.email || user?.email || ''),
              phone: String(pData.phone || ''),
              residentialAddress: String(pData.residentialAddress || ''),
              nextOfKinName: String(pData.nextOfKinName || ''),
              nextOfKinPhone: String(pData.nextOfKinPhone || ''),
            };
            setPrivateInfo(loadedPriv);
            setFormPhone(loadedPriv.phone);
            setFormAddress(loadedPriv.residentialAddress);
            setFormNokName(loadedPriv.nextOfKinName);
            setFormNokPhone(loadedPriv.nextOfKinPhone);
          }

          setCourses(
            courseSnap.docs.map((d) => {
              const c = d.data();
              return {
                id: d.id,
                courseCode: String(c.courseCode || ''),
                courseTitle: String(c.courseTitle || ''),
                creditUnits: Number(c.creditUnits || 2),
                semester: c.semester || 'First Semester',
                caScore: Number(c.caScore || 0),
                examScore: Number(c.examScore || 0),
                totalScore: Number(c.totalScore || 0),
                grade: String(c.grade || 'Pending'),
                status: c.status || 'registered',
              };
            })
          );

          setSiwesLogs(
            logSnap.docs.map((d) => {
              const l = d.data();
              return {
                id: d.id,
                facility: String(l.facility || ''),
                supervisorName: String(l.supervisorName || ''),
                logDate: String(l.logDate || ''),
                hoursLogged: Number(l.hoursLogged || 0),
                clinicalUnit: String(l.clinicalUnit || ''),
                summary: String(l.summary || ''),
                status: l.status || 'submitted',
              };
            })
          );
        } else {
          setProfile(null);
          setFormFullName(user?.displayName || '');
          const suggestedNum = `SJAC/2026/${uid.slice(0, 4).toUpperCase()}`;
          setFormMatric(suggestedNum);
        }

        const appSnap = await getDocs(
          query(
            collection(db, 'admissions'),
            where('applicantUid', '==', uid),
            limit(20)
          )
        );
        if (!active) return;
        setMyApplications(
          appSnap.docs.map((d) => {
            const a = d.data();
            return {
              id: d.id,
              programme: String(a.programme || ''),
              qualificationSummary: String(a.qualificationSummary || ''),
              status: String(a.status || 'submitted'),
            };
          })
        );
      } catch (err) {
        handleFirestoreError(err, OperationType.GET, `students/${uid}`);
      } finally {
        if (active) setLoadingPortal(false);
      }
    }

    void loadStudentPortal();
    return () => {
      active = false;
    };
  }, [authReady, user]);

  // 1. Auth Loading Gate
  if (!authReady) {
    return (
      <div className="min-h-[75vh] flex items-center justify-center p-6 bg-slate-50">
        <div className="text-sm text-slate-600">Verifying portal session...</div>
      </div>
    );
  }

  // 2. Unauthenticated Portal Login Screen
  if (!user) {
    return (
      <div className="min-h-[82vh] bg-slate-50 flex items-center justify-center px-4 py-12">
        <div className="max-w-4xl w-full grid grid-cols-1 lg:grid-cols-12 bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="lg:col-span-6 bg-[#0F2B5B] text-white p-8 sm:p-10 flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-3 mb-6">
                <img
                  src={COLLEGE_IMAGES.crest}
                  alt="Saint Joseph College Crest"
                  referrerPolicy="no-referrer"
                  className="w-11 h-11 object-contain bg-white rounded-full p-0.5"
                />
                <div>
                  <p className="font-display text-lg font-semibold leading-tight">
                    {COLLEGE_IDENTITY.shortName}
                  </p>
                  <p className="text-xs text-emerald-300">Motto: {COLLEGE_IDENTITY.motto}</p>
                </div>
              </div>

              <h1 className="font-display text-2xl sm:text-3xl font-semibold leading-tight mb-4">
                Secure Student &amp; Academic Portal
              </h1>
              <p className="text-sm text-slate-200 leading-relaxed mb-6">
                Sign in with your verified Google account to manage course registration, view
                continuous assessment and examination results, log SIWES clinical hours, and track
                admissions.
              </p>

              <ul className="space-y-3 text-xs sm:text-sm text-slate-200">
                <li className="flex items-center gap-2.5">
                  <Lock className="w-4 h-4 text-emerald-300 shrink-0" />
                  <span>PII-isolated student contact &amp; next-of-kin records</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <BookOpen className="w-4 h-4 text-emerald-300 shrink-0" />
                  <span>Semester course registration &amp; official gradebook</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <Stethoscope className="w-4 h-4 text-emerald-300 shrink-0" />
                  <span>SIWES logbook synced with 8 Ogun State partner hospitals</span>
                </li>
              </ul>
            </div>

            <p className="text-xs text-slate-300 pt-8 border-t border-white/15 mt-8">
              Registrar Support · Tel: {COLLEGE_IDENTITY.phone}
            </p>
          </div>

          <div className="lg:col-span-6 p-8 sm:p-10 flex flex-col justify-center">
            <p className="text-xs font-medium text-[#15803D] mb-2">
              Identity Verification
            </p>
            <h2 className="font-display text-2xl font-semibold text-[#0F2B5B] mb-2">
              Sign In to Continue
            </h2>
            <p className="text-sm text-slate-600 mb-6">
              Access requires verified Google authentication. Students, applicants, and authorized
              College officers use the same secure entry point.
            </p>

            {authError && (
              <div
                role="alert"
                className="mb-5 p-3.5 rounded-lg bg-rose-50 border border-rose-200 text-xs text-rose-800"
              >
                {authError}
              </div>
            )}

            <button
              type="button"
              disabled={signingIn}
              onClick={() => void signInWithGoogle()}
              className="w-full py-3 px-5 bg-[#0F2B5B] text-white text-sm font-medium rounded-lg hover:bg-[#0B224D] disabled:opacity-60 transition-colors cursor-pointer"
            >
              {signingIn ? 'Opening Secure Sign-In...' : 'Sign in with Google'}
            </button>

            <button
              type="button"
              onClick={onBackToWebsite}
              className="mt-4 w-full py-2.5 px-4 border border-slate-300 text-slate-700 text-sm font-medium rounded-lg hover:bg-slate-50 transition-colors cursor-pointer"
            >
              Return to College Website
            </button>
          </div>
        </div>
      </div>
    );
  }

  // 3. Create or Update Student Profile + Isolated PII
  const handleSaveProfileAndPii = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileError(null);

    if (!user.emailVerified || !user.email) {
      setProfileError('A verified email address is required to register your student profile.');
      return;
    }

    const cleanName = sanitizeText(formFullName, BLUEPRINT_LIMITS.fullName.maxLength);
    const cleanMatric = sanitizeText(
      formMatric.toUpperCase(),
      BLUEPRINT_LIMITS.matricNumber.maxLength
    );
    const cleanPhone = sanitizeText(formPhone, BLUEPRINT_LIMITS.phone.maxLength);
    const cleanAddress = sanitizeText(formAddress, BLUEPRINT_LIMITS.residentialAddress.maxLength);
    const cleanNokName = sanitizeText(formNokName, BLUEPRINT_LIMITS.nextOfKinName.maxLength);
    const cleanNokPhone = sanitizeText(formNokPhone, BLUEPRINT_LIMITS.nextOfKinPhone.maxLength);

    const validationErr =
      validateStringField('Full name', cleanName, BLUEPRINT_LIMITS.fullName) ||
      validateStringField('Matriculation number', cleanMatric, BLUEPRINT_LIMITS.matricNumber) ||
      validateStringField('Phone number', cleanPhone, BLUEPRINT_LIMITS.phone) ||
      validateStringField(
        'Residential address',
        cleanAddress,
        BLUEPRINT_LIMITS.residentialAddress
      ) ||
      validateStringField('Next of kin name', cleanNokName, BLUEPRINT_LIMITS.nextOfKinName) ||
      validateStringField('Next of kin phone', cleanNokPhone, BLUEPRINT_LIMITS.nextOfKinPhone);

    if (validationErr) {
      setProfileError(validationErr);
      return;
    }

    setSavingProfile(true);
    const uid = user.uid;
    const studentPath = `students/${uid}`;
    const piiPath = `students/${uid}/private/info`;

    try {
      if (!profile) {
        await setDoc(doc(db, 'students', uid), {
          uid,
          fullName: cleanName,
          matricNumber: cleanMatric,
          programme: formProgramme,
          level: formLevel,
          academicSession: '2026/2027',
          enrollmentStatus: 'pending_verification',
          siwesFacility: formFacility,
          advisorName: 'Nwajiaku Arinzechukwu',
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });

        await setDoc(doc(db, 'students', uid, 'private', 'info'), {
          uid,
          email: sanitizeText(user.email, BLUEPRINT_LIMITS.email.maxLength),
          phone: cleanPhone,
          residentialAddress: cleanAddress,
          nextOfKinName: cleanNokName,
          nextOfKinPhone: cleanNokPhone,
          updatedAt: serverTimestamp(),
        });

        setProfile({
          uid,
          fullName: cleanName,
          matricNumber: cleanMatric,
          programme: formProgramme,
          level: formLevel,
          academicSession: '2026/2027',
          enrollmentStatus: 'pending_verification',
          siwesFacility: formFacility,
          advisorName: 'Nwajiaku Arinzechukwu',
        });
      } else {
        await updateDoc(doc(db, 'students', uid), {
          fullName: cleanName,
          programme: formProgramme,
          level: formLevel,
          siwesFacility: formFacility,
          updatedAt: serverTimestamp(),
        });

        if (privateInfo) {
          await updateDoc(doc(db, 'students', uid, 'private', 'info'), {
            email: sanitizeText(user.email, BLUEPRINT_LIMITS.email.maxLength),
            phone: cleanPhone,
            residentialAddress: cleanAddress,
            nextOfKinName: cleanNokName,
            nextOfKinPhone: cleanNokPhone,
            updatedAt: serverTimestamp(),
          });
        } else {
          await setDoc(doc(db, 'students', uid, 'private', 'info'), {
            uid,
            email: sanitizeText(user.email, BLUEPRINT_LIMITS.email.maxLength),
            phone: cleanPhone,
            residentialAddress: cleanAddress,
            nextOfKinName: cleanNokName,
            nextOfKinPhone: cleanNokPhone,
            updatedAt: serverTimestamp(),
          });
        }

        setProfile((prev) =>
          prev
            ? {
                ...prev,
                fullName: cleanName,
                programme: formProgramme,
                level: formLevel,
                siwesFacility: formFacility,
              }
            : null
        );
      }

      setPrivateInfo({
        email: user.email,
        phone: cleanPhone,
        residentialAddress: cleanAddress,
        nextOfKinName: cleanNokName,
        nextOfKinPhone: cleanNokPhone,
      });
      setPortalNotice('Student profile and protected contact information saved.');
    } catch (err) {
      if (err instanceof Error && err.message.includes('Missing or insufficient permissions')) {
        handleFirestoreError(err, OperationType.WRITE, `${studentPath} / ${piiPath}`);
      }
      setProfileError('Unable to save student profile. Please verify your inputs and try again.');
    } finally {
      setSavingProfile(false);
    }
  };

  // 4. Register a Course from Programme Curriculum
  const handleRegisterCourse = async (course: {
    code: string;
    title: string;
    units: number;
    semester: 'First Semester' | 'Second Semester';
  }) => {
    if (!profile) return;
    const existsAlready = courses.some(
      (c) => c.courseCode === course.code && c.status !== 'dropped'
    );
    if (existsAlready) {
      setPortalNotice(`${course.code} is already registered.`);
      return;
    }

    const courseId = createSafeDocId(course.code.replace(/\s+/g, ''));
    const path = `students/${user.uid}/courses/${courseId}`;
    try {
      await setDoc(doc(db, 'students', user.uid, 'courses', courseId), {
        uid: user.uid,
        courseCode: course.code,
        courseTitle: course.title,
        creditUnits: course.units,
        semester: course.semester,
        caScore: 0,
        examScore: 0,
        totalScore: 0,
        grade: 'Pending',
        status: 'registered',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      setCourses((prev) => [
        ...prev,
        {
          id: courseId,
          courseCode: course.code,
          courseTitle: course.title,
          creditUnits: course.units,
          semester: course.semester,
          caScore: 0,
          examScore: 0,
          totalScore: 0,
          grade: 'Pending',
          status: 'registered',
        },
      ]);
      setPortalNotice(`Registered ${course.code} — ${course.title}.`);
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, path);
    }
  };

  const handleDropCourse = async (courseId: string) => {
    const path = `students/${user.uid}/courses/${courseId}`;
    try {
      await updateDoc(doc(db, 'students', user.uid, 'courses', courseId), {
        status: 'dropped',
        updatedAt: serverTimestamp(),
      });
      setCourses((prev) =>
        prev.map((c) => (c.id === courseId ? { ...c, status: 'dropped' } : c))
      );
      setPortalNotice('Course dropped from active semester registration.');
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, path);
    }
  };

  // 5. Log SIWES Clinical Rotation
  const handleAddSiwesLog = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile) return;

    const cleanSup = sanitizeText(logSupervisor, BLUEPRINT_LIMITS.supervisorName.maxLength);
    const cleanUnit = sanitizeText(logUnit, BLUEPRINT_LIMITS.clinicalUnit.maxLength);
    const cleanSummary = sanitizeText(logSummary, BLUEPRINT_LIMITS.summary.maxLength);
    const hours = Math.max(1, Math.min(24, Number(logHours) || 8));

    const errMsg =
      validateStringField('Supervisor name', cleanSup, BLUEPRINT_LIMITS.supervisorName) ||
      validateStringField('Clinical unit', cleanUnit, BLUEPRINT_LIMITS.clinicalUnit) ||
      validateStringField('Rotation summary', cleanSummary, BLUEPRINT_LIMITS.summary);

    if (errMsg) {
      setPortalNotice(errMsg);
      return;
    }

    setSavingLog(true);
    const logId = createSafeDocId('siwes');
    const path = `students/${user.uid}/siwesLogs/${logId}`;

    try {
      await setDoc(doc(db, 'students', user.uid, 'siwesLogs', logId), {
        uid: user.uid,
        facility: logFacility,
        supervisorName: cleanSup,
        logDate,
        hoursLogged: hours,
        clinicalUnit: cleanUnit,
        summary: cleanSummary,
        status: 'submitted',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      setSiwesLogs((prev) => [
        {
          id: logId,
          facility: logFacility,
          supervisorName: cleanSup,
          logDate,
          hoursLogged: hours,
          clinicalUnit: cleanUnit,
          summary: cleanSummary,
          status: 'submitted',
        },
        ...prev,
      ]);
      setLogSupervisor('');
      setLogSummary('');
      setPortalNotice('SIWES clinical rotation logged for supervisor & registrar review.');
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, path);
    } finally {
      setSavingLog(false);
    }
  };

  const handleDeleteSiwesLog = async (logId: string) => {
    const path = `students/${user.uid}/siwesLogs/${logId}`;
    try {
      await deleteDoc(doc(db, 'students', user.uid, 'siwesLogs', logId));
      setSiwesLogs((prev) => prev.filter((l) => l.id !== logId));
      setPortalNotice('Unverified SIWES log entry removed.');
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, path);
    }
  };

  if (loadingPortal) {
    return (
      <div className="min-h-[75vh] bg-slate-50 flex items-center justify-center p-6">
        <div className="text-sm text-slate-600">Loading academic records...</div>
      </div>
    );
  }

  // 6. First-time Student Onboarding (if no profile yet AND not skipping directly to Admin Console)
  if (!profile && activeTab !== 'admin') {
    return (
      <div className="min-h-[82vh] bg-slate-50 py-10 px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mx-auto">
          <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
            <div>
              <p className="text-xs font-medium text-[#15803D]">
                Student Portal Onboarding · {user.email}
              </p>
              <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[#0F2B5B]">
                Complete Your Student Record
              </h1>
            </div>
            <div className="flex items-center gap-3">
              {isAdmin && (
                <button
                  type="button"
                  onClick={() => setActiveTab('admin')}
                  className="px-4 py-2 bg-[#15803D] text-white text-xs font-medium rounded-lg hover:bg-emerald-800 cursor-pointer"
                >
                  Open Registrar Console
                </button>
              )}
              <button
                type="button"
                onClick={() => void signOutUser()}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 border border-slate-300 bg-white text-xs font-medium text-slate-700 rounded-lg hover:bg-slate-50 cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Sign Out</span>
              </button>
            </div>
          </div>

          <form
            onSubmit={handleSaveProfileAndPii}
            className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-6"
          >
            {profileError && (
              <div
                role="alert"
                className="p-3.5 rounded-lg bg-rose-50 border border-rose-200 text-xs sm:text-sm text-rose-800"
              >
                {profileError}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Full Name
                </label>
                <input
                  type="text"
                  required
                  value={formFullName}
                  onChange={(e) => setFormFullName(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Matriculation / Registration Number
                </label>
                <input
                  type="text"
                  required
                  value={formMatric}
                  onChange={(e) => setFormMatric(e.target.value.toUpperCase())}
                  placeholder="SJAC/2026/001"
                  className="w-full px-3.5 py-2.5 text-sm font-mono bg-slate-50 border border-slate-200 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Programme
                </label>
                <select
                  value={formProgramme}
                  onChange={(e) => setFormProgramme(e.target.value as ProgrammeName)}
                  className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-lg"
                >
                  {PROGRAMMES.map((p) => (
                    <option key={p} value={p}>
                      {p}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Academic Level
                </label>
                <select
                  value={formLevel}
                  onChange={(e) => setFormLevel(e.target.value as StudentLevel)}
                  className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-lg"
                >
                  {STUDENT_LEVELS.map((lvl) => (
                    <option key={lvl} value={lvl}>
                      {lvl}
                    </option>
                  ))}
                </select>
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Assigned / Preferred SIWES Clinical Facility
                </label>
                <select
                  value={formFacility}
                  onChange={(e) => setFormFacility(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-lg"
                >
                  {CLINICAL_PARTNERS.map((f) => (
                    <option key={f.sn} value={f.name}>
                      {f.name} ({f.location})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="pt-4 border-t border-slate-200">
              <p className="text-xs font-semibold text-[#0F2B5B] mb-4 flex items-center gap-1.5">
                <Lock className="w-3.5 h-3.5 text-[#15803D]" />
                <span>Protected Contact &amp; Next-of-Kin Information (PII Isolated)</span>
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Student Telephone
                  </label>
                  <input
                    type="tel"
                    required
                    value={formPhone}
                    onChange={(e) => setFormPhone(e.target.value)}
                    placeholder="0803 000 0000"
                    className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Residential Address
                  </label>
                  <input
                    type="text"
                    required
                    value={formAddress}
                    onChange={(e) => setFormAddress(e.target.value)}
                    placeholder="Sango Ota, Ogun State"
                    className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Next of Kin Full Name
                  </label>
                  <input
                    type="text"
                    required
                    value={formNokName}
                    onChange={(e) => setFormNokName(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Next of Kin Telephone
                  </label>
                  <input
                    type="tel"
                    required
                    value={formNokPhone}
                    onChange={(e) => setFormNokPhone(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-lg"
                  />
                </div>
              </div>
            </div>

            <div className="pt-2 flex justify-end">
              <button
                type="submit"
                disabled={savingProfile}
                className="px-6 py-3 bg-[#0F2B5B] text-white text-sm font-medium rounded-lg hover:bg-[#0B224D] disabled:opacity-60 cursor-pointer"
              >
                {savingProfile ? 'Creating Student Record...' : 'Save & Enter Student Portal'}
              </button>
            </div>
          </form>
        </div>
      </div>
    );
  }

  // Compute portal metrics
  const activeCourses = courses.filter((c) => c.status !== 'dropped');
  const totalCredits = activeCourses.reduce((sum, c) => sum + c.creditUnits, 0);
  const totalSiwesHours = siwesLogs.reduce((sum, l) => sum + l.hoursLogged, 0);
  const verifiedSiwesHours = siwesLogs
    .filter((l) => l.status === 'verified')
    .reduce((sum, l) => sum + l.hoursLogged, 0);

  const recommendedCurriculum =
    PROGRAMMES_DATA.find((p) => p.name === profile?.programme)?.sampleCourses ||
    PROGRAMMES_DATA[0].sampleCourses;

  return (
    <div className="min-h-[85vh] bg-slate-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Sidebar Navigation */}
          <aside className="lg:col-span-3 bg-white border border-slate-200 rounded-xl p-4 sm:p-5 space-y-4 lg:space-y-6">
            <div className="pb-3 lg:pb-4 border-b border-slate-200 flex items-center justify-between gap-3 lg:block">
              <div className="min-w-0">
                <p className="text-xs font-mono text-[#15803D] font-medium truncate">
                  {profile ? profile.matricNumber : 'ADMINISTRATOR'}
                </p>
                <h2 className="text-base font-semibold text-[#0F2B5B] mt-0.5 truncate">
                  {profile ? profile.fullName : user.displayName || user.email}
                </h2>
                <p className="text-xs text-slate-500 truncate mt-0.5">
                  {profile ? `${profile.programme} · ${profile.level}` : 'Registrar Office'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => void signOutUser()}
                className="lg:hidden inline-flex items-center gap-1.5 px-3 py-2 border border-slate-300 text-xs font-medium text-slate-700 rounded-lg hover:bg-slate-50 shrink-0 cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Sign Out</span>
              </button>
            </div>

            <nav className="flex lg:flex-col gap-1.5 lg:gap-1 overflow-x-auto pb-1 lg:pb-0">
              {profile && (
                <>
                  <button
                    type="button"
                    onClick={() => setActiveTab('overview')}
                    className={`flex items-center gap-2 px-3 py-2.5 text-xs sm:text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer lg:w-full ${
                      activeTab === 'overview'
                        ? 'bg-[#0F2B5B] text-white'
                        : 'text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    <LayoutDashboard className="w-4 h-4 shrink-0" />
                    <span>Overview</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('courses')}
                    className={`flex items-center gap-2 px-3 py-2.5 text-xs sm:text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer lg:w-full ${
                      activeTab === 'courses'
                        ? 'bg-[#0F2B5B] text-white'
                        : 'text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    <BookOpen className="w-4 h-4 shrink-0" />
                    <span>Courses &amp; Grades</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('siwes')}
                    className={`flex items-center gap-2 px-3 py-2.5 text-xs sm:text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer lg:w-full ${
                      activeTab === 'siwes'
                        ? 'bg-[#0F2B5B] text-white'
                        : 'text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    <Stethoscope className="w-4 h-4 shrink-0" />
                    <span>SIWES Logbook</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('profile')}
                    className={`flex items-center gap-2 px-3 py-2.5 text-xs sm:text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer lg:w-full ${
                      activeTab === 'profile'
                        ? 'bg-[#0F2B5B] text-white'
                        : 'text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    <UserCheck className="w-4 h-4 shrink-0" />
                    <span>Profile &amp; Admissions</span>
                  </button>
                </>
              )}

              {isAdmin && (
                <button
                  type="button"
                  onClick={() => setActiveTab('admin')}
                  className={`flex items-center gap-2 px-3 py-2.5 text-xs sm:text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer lg:w-full ${
                    activeTab === 'admin'
                      ? 'bg-[#15803D] text-white'
                      : 'text-[#15803D] hover:bg-emerald-50'
                  }`}
                >
                  <Shield className="w-4 h-4 shrink-0" />
                  <span>Registrar Console</span>
                </button>
              )}
            </nav>

            <div className="hidden lg:block pt-4 border-t border-slate-200 space-y-2">
              <button
                type="button"
                onClick={() => void signOutUser()}
                className="w-full flex items-center justify-center gap-2 px-3 py-2 border border-slate-300 text-xs font-medium text-slate-700 rounded-lg hover:bg-slate-50 cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Sign Out</span>
              </button>
            </div>
          </aside>

          {/* Main Portal Viewport */}
          <div className="lg:col-span-9 space-y-6 min-w-0">
            {/* Contextual Portal Header */}
            <div className="bg-white border border-slate-200 rounded-xl px-4 sm:px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="text-xs text-slate-500">
                <span>Student Portal</span>
                <span className="mx-2">/</span>
                <span className="font-medium text-[#0F2B5B] capitalize">{activeTab}</span>
              </div>
              <div className="text-xs font-mono text-slate-600 truncate">
                Session: {profile?.academicSession || '2026/2027'} · {user.email}
              </div>
            </div>

            {portalNotice && (
              <div className="bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs sm:text-sm px-4 py-3 rounded-lg flex items-center justify-between gap-4">
                <span>{portalNotice}</span>
                <button
                  type="button"
                  onClick={() => setPortalNotice(null)}
                  className="text-xs font-semibold hover:underline cursor-pointer"
                >
                  Dismiss
                </button>
              </div>
            )}

            {/* TAB: OVERVIEW */}
            {activeTab === 'overview' && profile && (
              <div className="space-y-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 border border-slate-200 rounded-xl bg-white divide-y sm:divide-y-0 sm:divide-x divide-slate-200">
                  <div className="p-5">
                    <p className="text-xs text-slate-500 mb-1">Enrollment Status</p>
                    <p className="text-base font-semibold text-[#0F2B5B] capitalize">
                      {profile.enrollmentStatus.replace('_', ' ')}
                    </p>
                  </div>
                  <div className="p-5">
                    <p className="text-xs text-slate-500 mb-1">Registered Units</p>
                    <p className="text-xl font-semibold font-mono tabular-nums text-[#0F2B5B]">
                      {totalCredits} Units
                    </p>
                  </div>
                  <div className="p-5">
                    <p className="text-xs text-slate-500 mb-1">SIWES Hours Logged</p>
                    <p className="text-xl font-semibold font-mono tabular-nums text-[#15803D]">
                      {totalSiwesHours}h ({verifiedSiwesHours}h verified)
                    </p>
                  </div>
                  <div className="p-5">
                    <p className="text-xs text-slate-500 mb-1">Partner Facility</p>
                    <p className="text-sm font-semibold text-slate-900 truncate">
                      {profile.siwesFacility}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="bg-white border border-slate-200 rounded-xl p-6">
                    <h3 className="text-sm font-semibold text-[#0F2B5B] mb-4">
                      Academic &amp; Clinical Assignment
                    </h3>
                    <dl className="space-y-3 text-sm">
                      <div className="flex justify-between gap-4 border-b border-slate-100 pb-2">
                        <dt className="text-slate-500">Programme</dt>
                        <dd className="font-medium text-slate-900 text-right">{profile.programme}</dd>
                      </div>
                      <div className="flex justify-between gap-4 border-b border-slate-100 pb-2">
                        <dt className="text-slate-500">Level</dt>
                        <dd className="font-medium text-slate-900">{profile.level}</dd>
                      </div>
                      <div className="flex justify-between gap-4 border-b border-slate-100 pb-2">
                        <dt className="text-slate-500">Academic Advisor</dt>
                        <dd className="font-medium text-slate-900">{profile.advisorName}</dd>
                      </div>
                      <div className="flex justify-between gap-4">
                        <dt className="text-slate-500">SIWES Placement</dt>
                        <dd className="font-medium text-[#15803D]">{profile.siwesFacility}</dd>
                      </div>
                    </dl>
                  </div>

                  <div className="bg-white border border-slate-200 rounded-xl p-6">
                    <h3 className="text-sm font-semibold text-[#0F2B5B] mb-4">
                      Institutional Announcements
                    </h3>
                    <div className="space-y-3">
                      {DEFAULT_NOTICES.slice(0, 2).map((n) => (
                        <div key={n.id} className="pb-3 border-b border-slate-100 last:border-b-0 last:pb-0">
                          <p className="text-xs font-medium text-[#15803D]">{n.category}</p>
                          <p className="text-sm font-semibold text-slate-900">{n.title}</p>
                          <p className="text-xs text-slate-600 mt-1">{n.body}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* TAB: COURSES & GRADES */}
            {activeTab === 'courses' && profile && (
              <div className="space-y-6">
                <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
                  <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
                    <div>
                      <h3 className="text-sm font-semibold text-[#0F2B5B]">
                        My Registered Courses &amp; Results
                      </h3>
                      <p className="text-xs text-slate-500 mt-0.5">
                        Continuous assessment (40%) and invigilated examination scores (60%)
                      </p>
                    </div>
                    <span className="font-mono text-xs font-semibold text-[#0F2B5B] tabular-nums">
                      {totalCredits} Total Units
                    </span>
                  </div>

                  {courses.length === 0 ? (
                    <div className="p-6 text-sm text-slate-500">
                      No courses registered yet. Add modules from your curriculum list below.
                    </div>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-sm">
                        <thead className="bg-slate-50 text-xs text-slate-500 border-b border-slate-200">
                          <tr>
                            <th className="px-5 py-3 font-medium">Code</th>
                            <th className="px-5 py-3 font-medium">Course Title</th>
                            <th className="px-5 py-3 font-medium text-right">Units</th>
                            <th className="px-5 py-3 font-medium text-right">CA</th>
                            <th className="px-5 py-3 font-medium text-right">Exam</th>
                            <th className="px-5 py-3 font-medium text-right">Total</th>
                            <th className="px-5 py-3 font-medium">Grade</th>
                            <th className="px-5 py-3 font-medium text-right">Action</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-200">
                          {courses.map((course) => (
                            <tr key={course.id} className="hover:bg-slate-50">
                              <td className="px-5 py-3 font-mono text-xs font-semibold text-[#0F2B5B] whitespace-nowrap">
                                {course.courseCode}
                              </td>
                              <td className="px-5 py-3 text-slate-800">
                                {course.courseTitle}
                                <span className="block text-xs text-slate-500">{course.semester}</span>
                              </td>
                              <td className="px-5 py-3 font-mono tabular-nums text-right">
                                {course.creditUnits}
                              </td>
                              <td className="px-5 py-3 font-mono tabular-nums text-right">
                                {course.caScore}
                              </td>
                              <td className="px-5 py-3 font-mono tabular-nums text-right">
                                {course.examScore}
                              </td>
                              <td className="px-5 py-3 font-mono tabular-nums text-right font-semibold">
                                {course.totalScore}
                              </td>
                              <td className="px-5 py-3 font-mono text-xs font-semibold text-[#15803D]">
                                {course.status === 'dropped' ? 'Dropped' : course.grade}
                              </td>
                              <td className="px-5 py-3 text-right">
                                {course.status === 'registered' && (
                                  <button
                                    type="button"
                                    onClick={() => void handleDropCourse(course.id)}
                                    className="text-xs text-rose-700 hover:underline cursor-pointer"
                                  >
                                    Drop
                                  </button>
                                )}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>

                {/* Programme Curriculum Registration Picker */}
                <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
                  <div className="px-6 py-4 bg-slate-50 border-b border-slate-200">
                    <h3 className="text-sm font-semibold text-[#0F2B5B]">
                      Available Modules for {profile.programme}
                    </h3>
                  </div>
                  <div className="divide-y divide-slate-200">
                    {recommendedCurriculum.map((item) => {
                      const alreadyRegistered = courses.some(
                        (c) => c.courseCode === item.code && c.status !== 'dropped'
                      );
                      return (
                        <div
                          key={item.code}
                          className="px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                        >
                          <div>
                            <p className="font-mono text-xs font-semibold text-[#0F2B5B]">
                              {item.code} · {item.units} Units · {item.semester}
                            </p>
                            <p className="text-sm font-medium text-slate-900">{item.title}</p>
                          </div>
                          <button
                            type="button"
                            disabled={alreadyRegistered}
                            onClick={() => void handleRegisterCourse(item)}
                            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg bg-[#0F2B5B] text-white hover:bg-[#0B224D] disabled:bg-slate-200 disabled:text-slate-500 cursor-pointer shrink-0"
                          >
                            <Plus className="w-3.5 h-3.5" />
                            <span>{alreadyRegistered ? 'Registered' : 'Register Course'}</span>
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            {/* TAB: SIWES CLINICAL LOGBOOK */}
            {activeTab === 'siwes' && profile && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                <form
                  onSubmit={handleAddSiwesLog}
                  className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 space-y-4"
                >
                  <div className="flex items-center gap-2 text-sm font-semibold text-[#0F2B5B]">
                    <ClipboardCheck className="w-4 h-4 text-[#15803D]" />
                    <span>Log Clinical Placement Hours</span>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Partner Hospital / Clinic
                    </label>
                    <select
                      value={logFacility}
                      onChange={(e) => setLogFacility(e.target.value)}
                      className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg"
                    >
                      {CLINICAL_PARTNERS.map((p) => (
                        <option key={p.sn} value={p.name}>
                          {p.name} ({p.location})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1">Date</label>
                      <input
                        type="date"
                        required
                        value={logDate}
                        onChange={(e) => setLogDate(e.target.value)}
                        className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1">
                        Hours (1–24)
                      </label>
                      <input
                        type="number"
                        min={1}
                        max={24}
                        required
                        value={logHours}
                        onChange={(e) => setLogHours(Number(e.target.value))}
                        className="w-full px-3 py-2 text-sm font-mono bg-slate-50 border border-slate-200 rounded-lg"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Clinical Supervisor
                    </label>
                    <input
                      type="text"
                      required
                      maxLength={BLUEPRINT_LIMITS.supervisorName.maxLength}
                      value={logSupervisor}
                      onChange={(e) => setLogSupervisor(e.target.value)}
                      placeholder="e.g. Matron Adeyemi"
                      className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Clinical Unit / Ward
                    </label>
                    <input
                      type="text"
                      required
                      maxLength={BLUEPRINT_LIMITS.clinicalUnit.maxLength}
                      value={logUnit}
                      onChange={(e) => setLogUnit(e.target.value)}
                      className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Procedures &amp; Activities Observed
                    </label>
                    <textarea
                      rows={3}
                      required
                      maxLength={BLUEPRINT_LIMITS.summary.maxLength}
                      value={logSummary}
                      onChange={(e) => setLogSummary(e.target.value)}
                      placeholder="Describe patient vitals, immunisation outreach, or lab procedures..."
                      className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={savingLog}
                    className="w-full py-2.5 px-4 bg-[#0F2B5B] text-white text-sm font-medium rounded-lg hover:bg-[#0B224D] disabled:opacity-60 cursor-pointer"
                  >
                    {savingLog ? 'Submitting Entry...' : 'Submit SIWES Log Entry'}
                  </button>
                </form>

                <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl overflow-hidden">
                  <div className="px-6 py-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
                    <h3 className="text-sm font-semibold text-[#0F2B5B]">
                      Clinical Rotation History ({siwesLogs.length})
                    </h3>
                    <span className="font-mono text-xs font-semibold text-[#15803D] tabular-nums">
                      {totalSiwesHours}h logged
                    </span>
                  </div>

                  {siwesLogs.length === 0 ? (
                    <div className="p-6 text-sm text-slate-500">
                      No clinical rotation hours logged yet. Submit your first SIWES entry on the left.
                    </div>
                  ) : (
                    <div className="divide-y divide-slate-200">
                      {siwesLogs.map((log) => (
                        <div key={log.id} className="p-5 space-y-2">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div>
                              <p className="text-sm font-semibold text-slate-900">
                                {log.facility} · {log.clinicalUnit}
                              </p>
                              <p className="text-xs text-slate-500">
                                Supervisor: {log.supervisorName} · {log.logDate}
                              </p>
                            </div>
                            <div className="text-right">
                              <span className="font-mono text-sm font-semibold text-[#0F2B5B] tabular-nums block">
                                {log.hoursLogged} hrs
                              </span>
                              <span
                                className={`text-xs font-medium ${
                                  log.status === 'verified'
                                    ? 'text-[#15803D]'
                                    : log.status === 'revision_needed'
                                    ? 'text-amber-700'
                                    : 'text-slate-500'
                                }`}
                              >
                                {log.status.replace('_', ' ')}
                              </span>
                            </div>
                          </div>
                          <p className="text-xs sm:text-sm text-slate-600">{log.summary}</p>
                          {log.status !== 'verified' && (
                            <div className="pt-1 flex justify-end">
                              <button
                                type="button"
                                onClick={() => void handleDeleteSiwesLog(log.id)}
                                className="inline-flex items-center gap-1 text-xs text-rose-700 hover:underline cursor-pointer"
                              >
                                <Trash2 className="w-3 h-3" />
                                <span>Delete Entry</span>
                              </button>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* TAB: PROFILE & ADMISSIONS TRACKER */}
            {activeTab === 'profile' && profile && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                <form
                  onSubmit={handleSaveProfileAndPii}
                  className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6 space-y-5"
                >
                  <h3 className="text-sm font-semibold text-[#0F2B5B]">
                    Update Student &amp; Protected Contact Record
                  </h3>

                  {profileError && (
                    <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-xs text-rose-800">
                      {profileError}
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1">
                        Full Name
                      </label>
                      <input
                        type="text"
                        required
                        value={formFullName}
                        onChange={(e) => setFormFullName(e.target.value)}
                        className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1">
                        Matric Number (Registrar Locked)
                      </label>
                      <input
                        type="text"
                        disabled
                        value={profile.matricNumber}
                        className="w-full px-3 py-2 text-sm font-mono bg-slate-100 text-slate-500 border border-slate-200 rounded-lg"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1">
                        Programme
                      </label>
                      <select
                        value={formProgramme}
                        onChange={(e) => setFormProgramme(e.target.value as ProgrammeName)}
                        className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg"
                      >
                        {PROGRAMMES.map((p) => (
                          <option key={p} value={p}>
                            {p}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1">Level</label>
                      <select
                        value={formLevel}
                        onChange={(e) => setFormLevel(e.target.value as StudentLevel)}
                        className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg"
                      >
                        {STUDENT_LEVELS.map((l) => (
                          <option key={l} value={l}>
                            {l}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block text-xs font-medium text-slate-700 mb-1">
                        SIWES Partner Facility
                      </label>
                      <select
                        value={formFacility}
                        onChange={(e) => setFormFacility(e.target.value)}
                        className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg"
                      >
                        {CLINICAL_PARTNERS.map((f) => (
                          <option key={f.sn} value={f.name}>
                            {f.name} ({f.location})
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1">
                        Telephone
                      </label>
                      <input
                        type="tel"
                        required
                        value={formPhone}
                        onChange={(e) => setFormPhone(e.target.value)}
                        className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1">
                        Residential Address
                      </label>
                      <input
                        type="text"
                        required
                        value={formAddress}
                        onChange={(e) => setFormAddress(e.target.value)}
                        className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1">
                        Next of Kin Name
                      </label>
                      <input
                        type="text"
                        required
                        value={formNokName}
                        onChange={(e) => setFormNokName(e.target.value)}
                        className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1">
                        Next of Kin Telephone
                      </label>
                      <input
                        type="tel"
                        required
                        value={formNokPhone}
                        onChange={(e) => setFormNokPhone(e.target.value)}
                        className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={savingProfile}
                    className="px-5 py-2.5 bg-[#0F2B5B] text-white text-sm font-medium rounded-lg hover:bg-[#0B224D] disabled:opacity-60 cursor-pointer"
                  >
                    {savingProfile ? 'Saving Changes...' : 'Save Profile Changes'}
                  </button>
                </form>

                <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl overflow-hidden">
                  <div className="px-6 py-4 bg-slate-50 border-b border-slate-200 flex items-center gap-2">
                    <FileText className="w-4 h-4 text-[#15803D]" />
                    <h3 className="text-sm font-semibold text-[#0F2B5B]">
                      My Admission Applications
                    </h3>
                  </div>
                  {myApplications.length === 0 ? (
                    <div className="p-6 text-xs text-slate-500">
                      No online admission applications found for your account.
                    </div>
                  ) : (
                    <div className="divide-y divide-slate-200">
                      {myApplications.map((app) => (
                        <div key={app.id} className="p-5">
                          <div className="flex items-center justify-between gap-2 mb-1">
                            <span className="text-sm font-semibold text-slate-900">
                              {app.programme}
                            </span>
                            <span className="text-xs font-medium text-[#15803D] capitalize">
                              {app.status.replace('_', ' ')}
                            </span>
                          </div>
                          <p className="text-xs text-slate-600">{app.qualificationSummary}</p>
                          <p className="text-xs font-mono text-slate-400 mt-2">Ref: {app.id}</p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* TAB: REGISTRAR / ADMIN CONSOLE */}
            {activeTab === 'admin' && isAdmin && (
              <Suspense
                fallback={
                  <div className="bg-white border border-slate-200 rounded-xl p-6 text-sm text-slate-500">
                    Loading Registrar Console...
                  </div>
                }
              >
                <PortalAdminConsole />
              </Suspense>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
