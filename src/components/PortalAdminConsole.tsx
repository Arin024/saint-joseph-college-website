import { Check, Megaphone, Shield } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import {
  collection,
  doc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import { useAuth } from '../context/AuthContext';
import { OperationType, db, handleFirestoreError } from '../lib/firebase';
import {
  BLUEPRINT_LIMITS,
  createSafeDocId,
  sanitizeText,
  validateStringField,
} from '../lib/validation';

interface AdminStudentRow {
  id: string;
  fullName: string;
  matricNumber: string;
  programme: string;
  level: string;
  enrollmentStatus: 'pending_verification' | 'active' | 'clinical_placement' | 'graduated';
  siwesFacility: string;
}

interface AdminApplicationRow {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  programme: string;
  qualificationSummary: string;
  status: 'submitted' | 'under_review' | 'admitted' | 'declined';
}

interface AdminCourseRow {
  id: string;
  courseCode: string;
  courseTitle: string;
  creditUnits: number;
  caScore: number;
  examScore: number;
  totalScore: number;
  grade: 'A' | 'B' | 'C' | 'D' | 'E' | 'F' | 'Pending';
  status: 'registered' | 'completed' | 'dropped';
}

interface AdminSiwesRow {
  id: string;
  facility: string;
  logDate: string;
  hoursLogged: number;
  clinicalUnit: string;
  summary: string;
  status: 'submitted' | 'verified' | 'revision_needed';
}

function computeGrade(total: number): 'A' | 'B' | 'C' | 'D' | 'E' | 'F' {
  if (total >= 70) return 'A';
  if (total >= 60) return 'B';
  if (total >= 50) return 'C';
  if (total >= 45) return 'D';
  if (total >= 40) return 'E';
  return 'F';
}

export function PortalAdminConsole() {
  const { user, isAdmin } = useAuth();
  const [students, setStudents] = useState<AdminStudentRow[]>([]);
  const [applications, setApplications] = useState<AdminApplicationRow[]>([]);
  const [selectedStudentId, setSelectedStudentId] = useState<string>('');
  const [studentCourses, setStudentCourses] = useState<AdminCourseRow[]>([]);
  const [studentLogs, setStudentLogs] = useState<AdminSiwesRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  // Notice composer state
  const [noticeTitle, setNoticeTitle] = useState('');
  const [noticeCategory, setNoticeCategory] = useState<
    'Academic Calendar' | 'Clinical & SIWES' | 'Examinations' | 'Admissions'
  >('Academic Calendar');
  const [noticeBody, setNoticeBody] = useState('');
  const [publishingNotice, setPublishingNotice] = useState(false);

  // Course grade draft map
  const [gradeDrafts, setGradeDrafts] = useState<Record<string, { ca: number; exam: number }>>({});

  useEffect(() => {
    if (!isAdmin) return;
    let active = true;

    async function loadAdminData() {
      setLoading(true);
      try {
        const [studentSnap, appSnap] = await Promise.all([
          getDocs(query(collection(db, 'students'), limit(40))),
          getDocs(query(collection(db, 'admissions'), orderBy('createdAt', 'desc'), limit(40))),
        ]);
        if (!active) return;

        const studentRows: AdminStudentRow[] = studentSnap.docs.map((d) => {
          const data = d.data();
          return {
            id: d.id,
            fullName: String(data.fullName || ''),
            matricNumber: String(data.matricNumber || ''),
            programme: String(data.programme || ''),
            level: String(data.level || ''),
            enrollmentStatus: data.enrollmentStatus || 'pending_verification',
            siwesFacility: String(data.siwesFacility || ''),
          };
        });
        setStudents(studentRows);
        if (studentRows.length > 0 && !selectedStudentId) {
          setSelectedStudentId(studentRows[0].id);
        }

        const appRows: AdminApplicationRow[] = appSnap.docs.map((d) => {
          const data = d.data();
          return {
            id: d.id,
            fullName: String(data.fullName || ''),
            email: String(data.email || ''),
            phone: String(data.phone || ''),
            programme: String(data.programme || ''),
            qualificationSummary: String(data.qualificationSummary || ''),
            status: data.status || 'submitted',
          };
        });
        setApplications(appRows);
      } catch (err) {
        handleFirestoreError(err, OperationType.LIST, 'students');
      } finally {
        if (active) setLoading(false);
      }
    }

    void loadAdminData();
    return () => {
      active = false;
    };
  }, [isAdmin, selectedStudentId]);

  useEffect(() => {
    if (!isAdmin || !selectedStudentId) return;
    let active = true;

    async function loadSelectedStudentRecords() {
      try {
        const [courseSnap, logSnap] = await Promise.all([
          getDocs(query(collection(db, 'students', selectedStudentId, 'courses'), limit(30))),
          getDocs(query(collection(db, 'students', selectedStudentId, 'siwesLogs'), limit(30))),
        ]);
        if (!active) return;

        const courses: AdminCourseRow[] = courseSnap.docs.map((d) => {
          const data = d.data();
          return {
            id: d.id,
            courseCode: String(data.courseCode || ''),
            courseTitle: String(data.courseTitle || ''),
            creditUnits: Number(data.creditUnits || 2),
            caScore: Number(data.caScore || 0),
            examScore: Number(data.examScore || 0),
            totalScore: Number(data.totalScore || 0),
            grade: data.grade || 'Pending',
            status: data.status || 'registered',
          };
        });
        setStudentCourses(courses);
        const drafts: Record<string, { ca: number; exam: number }> = {};
        courses.forEach((c) => {
          drafts[c.id] = { ca: c.caScore, exam: c.examScore };
        });
        setGradeDrafts(drafts);

        const logs: AdminSiwesRow[] = logSnap.docs.map((d) => {
          const data = d.data();
          return {
            id: d.id,
            facility: String(data.facility || ''),
            logDate: String(data.logDate || ''),
            hoursLogged: Number(data.hoursLogged || 0),
            clinicalUnit: String(data.clinicalUnit || ''),
            summary: String(data.summary || ''),
            status: data.status || 'submitted',
          };
        });
        setStudentLogs(logs);
      } catch (err) {
        handleFirestoreError(err, OperationType.LIST, `students/${selectedStudentId}/courses`);
      }
    }

    void loadSelectedStudentRecords();
    return () => {
      active = false;
    };
  }, [isAdmin, selectedStudentId]);

  if (!isAdmin || !user) return null;

  const handleUpdateStudentStatus = async (
    studentId: string,
    newStatus: AdminStudentRow['enrollmentStatus']
  ) => {
    const path = `students/${studentId}`;
    try {
      await updateDoc(doc(db, 'students', studentId), {
        enrollmentStatus: newStatus,
        updatedAt: serverTimestamp(),
      });
      setStudents((prev) =>
        prev.map((s) => (s.id === studentId ? { ...s, enrollmentStatus: newStatus } : s))
      );
      setStatusMessage(`Updated student enrollment status to ${newStatus.replace('_', ' ')}.`);
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, path);
    }
  };

  const handleUpdateApplicationStatus = async (
    applicationId: string,
    newStatus: AdminApplicationRow['status']
  ) => {
    const path = `admissions/${applicationId}`;
    try {
      await updateDoc(doc(db, 'admissions', applicationId), {
        status: newStatus,
        updatedAt: serverTimestamp(),
      });
      setApplications((prev) =>
        prev.map((a) => (a.id === applicationId ? { ...a, status: newStatus } : a))
      );
      setStatusMessage(`Application ${applicationId} marked as ${newStatus.replace('_', ' ')}.`);
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, path);
    }
  };

  const handleSaveCourseGrade = async (courseId: string) => {
    if (!selectedStudentId) return;
    const draft = gradeDrafts[courseId];
    if (!draft) return;

    const caScore = Math.max(0, Math.min(40, Number(draft.ca) || 0));
    const examScore = Math.max(0, Math.min(60, Number(draft.exam) || 0));
    const totalScore = caScore + examScore;
    const grade = computeGrade(totalScore);
    const path = `students/${selectedStudentId}/courses/${courseId}`;

    try {
      await updateDoc(doc(db, 'students', selectedStudentId, 'courses', courseId), {
        caScore,
        examScore,
        totalScore,
        grade,
        status: 'completed',
        updatedAt: serverTimestamp(),
      });
      setStudentCourses((prev) =>
        prev.map((c) =>
          c.id === courseId
            ? { ...c, caScore, examScore, totalScore, grade, status: 'completed' }
            : c
        )
      );
      setStatusMessage(`Saved grade ${grade} (${totalScore}/100) for course.`);
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, path);
    }
  };

  const handleVerifySiwesLog = async (
    logId: string,
    newStatus: AdminSiwesRow['status']
  ) => {
    if (!selectedStudentId) return;
    const path = `students/${selectedStudentId}/siwesLogs/${logId}`;
    try {
      await updateDoc(doc(db, 'students', selectedStudentId, 'siwesLogs', logId), {
        status: newStatus,
        updatedAt: serverTimestamp(),
      });
      setStudentLogs((prev) =>
        prev.map((l) => (l.id === logId ? { ...l, status: newStatus } : l))
      );
      setStatusMessage(`SIWES rotation entry marked as ${newStatus.replace('_', ' ')}.`);
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, path);
    }
  };

  const handlePublishNotice = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanTitle = sanitizeText(noticeTitle, BLUEPRINT_LIMITS.noticeTitle.maxLength);
    const cleanBody = sanitizeText(noticeBody, BLUEPRINT_LIMITS.noticeBody.maxLength);
    const errMsg =
      validateStringField('Notice title', cleanTitle, BLUEPRINT_LIMITS.noticeTitle) ||
      validateStringField('Notice body', cleanBody, BLUEPRINT_LIMITS.noticeBody);

    if (errMsg) {
      setStatusMessage(errMsg);
      return;
    }

    setPublishingNotice(true);
    const noticeId = createSafeDocId('notice');
    const path = `notices/${noticeId}`;

    try {
      await setDoc(doc(db, 'notices', noticeId), {
        title: cleanTitle,
        category: noticeCategory,
        body: cleanBody,
        authorName: user.displayName || 'Office of the Registrar',
        authorUid: user.uid,
        isPublished: true,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      setNoticeTitle('');
      setNoticeBody('');
      setStatusMessage('Official notice published to the College website and Student Portal.');
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, path);
    } finally {
      setPublishingNotice(false);
    }
  };

  return (
    <div className="space-y-8">
      <div className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-medium text-[#15803D] mb-1">
            <Shield className="w-4 h-4" />
            <span>Registrar &amp; Academic Administration Console</span>
          </div>
          <h2 className="font-display text-2xl font-semibold text-[#0F2B5B]">
            Institutional Records &amp; Approvals
          </h2>
        </div>
        {statusMessage && (
          <div className="text-xs font-medium text-[#15803D] bg-emerald-50 border border-emerald-200 px-3.5 py-2 rounded-lg">
            {statusMessage}
          </div>
        )}
      </div>

      {/* 1. Student Enrollment Verification Table */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
          <h3 className="text-sm font-semibold text-[#0F2B5B]">
            Enrolled Students ({students.length})
          </h3>
          <span className="text-xs text-slate-500">Select a student to manage grades &amp; SIWES logs</span>
        </div>
        {loading ? (
          <div className="p-6 text-sm text-slate-500">Loading student records...</div>
        ) : students.length === 0 ? (
          <div className="p-6 text-sm text-slate-500">No students have registered in the portal yet.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs text-slate-500 border-b border-slate-200">
                <tr>
                  <th className="px-6 py-3 font-medium">Matric No.</th>
                  <th className="px-6 py-3 font-medium">Student Name</th>
                  <th className="px-6 py-3 font-medium">Programme</th>
                  <th className="px-6 py-3 font-medium">Status</th>
                  <th className="px-6 py-3 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {students.map((student) => (
                  <tr
                    key={student.id}
                    className={`hover:bg-slate-50 ${
                      selectedStudentId === student.id ? 'bg-slate-50' : ''
                    }`}
                  >
                    <td className="px-6 py-3 font-mono text-xs text-[#0F2B5B] font-medium whitespace-nowrap">
                      {student.matricNumber}
                    </td>
                    <td className="px-6 py-3 font-medium text-slate-900">{student.fullName}</td>
                    <td className="px-6 py-3 text-slate-600 text-xs">{student.programme}</td>
                    <td className="px-6 py-3">
                      <select
                        value={student.enrollmentStatus}
                        aria-label={`Enrollment status for ${student.fullName}`}
                        onChange={(e) =>
                          handleUpdateStudentStatus(
                            student.id,
                            e.target.value as AdminStudentRow['enrollmentStatus']
                          )
                        }
                        className="text-xs px-2.5 py-1.5 bg-white border border-slate-200 rounded-md"
                      >
                        <option value="pending_verification">Pending Verification</option>
                        <option value="active">Active</option>
                        <option value="clinical_placement">Clinical Placement</option>
                        <option value="graduated">Graduated</option>
                      </select>
                    </td>
                    <td className="px-6 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => setSelectedStudentId(student.id)}
                        className="text-xs font-medium text-[#0F2B5B] hover:underline cursor-pointer"
                      >
                        {selectedStudentId === student.id ? 'Selected' : 'Inspect Records'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* 2. Selected Student Grading & SIWES Verification */}
      {selectedStudentId && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
            <div className="px-5 py-3.5 bg-slate-50 border-b border-slate-200">
              <h3 className="text-sm font-semibold text-[#0F2B5B]">
                Course Grading (CA 40 + Exam 60)
              </h3>
            </div>
            {studentCourses.length === 0 ? (
              <p className="p-5 text-xs text-slate-500">No courses registered for this student yet.</p>
            ) : (
              <div className="divide-y divide-slate-200">
                {studentCourses.map((course) => {
                  const draft = gradeDrafts[course.id] || {
                    ca: course.caScore,
                    exam: course.examScore,
                  };
                  return (
                    <div key={course.id} className="p-4 space-y-3">
                      <div className="flex items-center justify-between gap-2">
                        <div>
                          <p className="font-mono text-xs font-semibold text-[#0F2B5B]">
                            {course.courseCode} · {course.creditUnits} Units
                          </p>
                          <p className="text-sm font-medium text-slate-900">{course.courseTitle}</p>
                        </div>
                        <span className="font-mono text-xs font-semibold text-[#15803D]">
                          Grade: {course.grade} ({course.totalScore})
                        </span>
                      </div>
                      <div className="flex flex-wrap items-center gap-3">
                        <label className="text-xs text-slate-600 flex items-center gap-1.5">
                          CA:
                          <input
                            type="number"
                            min={0}
                            max={40}
                            value={draft.ca}
                            onChange={(e) =>
                              setGradeDrafts((prev) => ({
                                ...prev,
                                [course.id]: { ...draft, ca: Number(e.target.value) },
                              }))
                            }
                            className="w-16 px-2 py-1 text-xs font-mono border border-slate-200 rounded"
                          />
                        </label>
                        <label className="text-xs text-slate-600 flex items-center gap-1.5">
                          Exam:
                          <input
                            type="number"
                            min={0}
                            max={60}
                            value={draft.exam}
                            onChange={(e) =>
                              setGradeDrafts((prev) => ({
                                ...prev,
                                [course.id]: { ...draft, exam: Number(e.target.value) },
                              }))
                            }
                            className="w-16 px-2 py-1 text-xs font-mono border border-slate-200 rounded"
                          />
                        </label>
                        <button
                          type="button"
                          onClick={() => handleSaveCourseGrade(course.id)}
                          className="px-3 py-1 bg-[#0F2B5B] text-white text-xs font-medium rounded hover:bg-[#0B224D] cursor-pointer"
                        >
                          Post Grade
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
            <div className="px-5 py-3.5 bg-slate-50 border-b border-slate-200">
              <h3 className="text-sm font-semibold text-[#0F2B5B]">
                SIWES Clinical Rotation Verification
              </h3>
            </div>
            {studentLogs.length === 0 ? (
              <p className="p-5 text-xs text-slate-500">No SIWES clinical logs submitted by this student.</p>
            ) : (
              <div className="divide-y divide-slate-200">
                {studentLogs.map((log) => (
                  <div key={log.id} className="p-4 space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-slate-900">
                        {log.facility} · {log.clinicalUnit}
                      </span>
                      <span className="font-mono text-slate-500">
                        {log.logDate} · {log.hoursLogged}h
                      </span>
                    </div>
                    <p className="text-xs text-slate-600">{log.summary}</p>
                    <div className="flex items-center justify-between pt-1">
                      <span className="text-xs font-medium text-[#15803D]">
                        Status: {log.status.replace('_', ' ')}
                      </span>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleVerifySiwesLog(log.id, 'verified')}
                          className="inline-flex items-center gap-1 px-2.5 py-1 bg-[#15803D] text-white text-xs font-medium rounded hover:bg-emerald-800 cursor-pointer"
                        >
                          <Check className="w-3 h-3" />
                          <span>Verify</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleVerifySiwesLog(log.id, 'revision_needed')}
                          className="px-2.5 py-1 border border-slate-300 text-slate-700 text-xs font-medium rounded hover:bg-slate-50 cursor-pointer"
                        >
                          Request Revision
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* 3. Admissions Applications Queue & Notice Composer */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-200">
            <h3 className="text-sm font-semibold text-[#0F2B5B]">
              Admissions Applications ({applications.length})
            </h3>
          </div>
          {applications.length === 0 ? (
            <p className="p-6 text-xs text-slate-500">No online admission applications submitted yet.</p>
          ) : (
            <div className="divide-y divide-slate-200">
              {applications.map((app) => (
                <div key={app.id} className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <p className="text-sm font-semibold text-slate-900">{app.fullName}</p>
                    <p className="text-xs text-[#15803D] font-medium mt-0.5">{app.programme}</p>
                    <p className="text-xs text-slate-500 mt-1">
                      {app.email} · {app.phone}
                    </p>
                    <p className="text-xs text-slate-600 mt-1">{app.qualificationSummary}</p>
                  </div>
                  <select
                    value={app.status}
                    aria-label={`Admission status for ${app.fullName}`}
                    onChange={(e) =>
                      handleUpdateApplicationStatus(
                        app.id,
                        e.target.value as AdminApplicationRow['status']
                      )
                    }
                    className="text-xs px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg shrink-0"
                  >
                    <option value="submitted">Submitted</option>
                    <option value="under_review">Under Review</option>
                    <option value="admitted">Admitted</option>
                    <option value="declined">Declined</option>
                  </select>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6">
          <div className="flex items-center gap-2 text-sm font-semibold text-[#0F2B5B] mb-4">
            <Megaphone className="w-4 h-4 text-[#15803D]" />
            <span>Publish Official College Notice</span>
          </div>
          <form onSubmit={handlePublishNotice} className="space-y-4">
            <div>
              <label htmlFor="notice-title" className="block text-xs font-medium text-slate-700 mb-1">
                Notice Headline
              </label>
              <input
                id="notice-title"
                type="text"
                required
                maxLength={BLUEPRINT_LIMITS.noticeTitle.maxLength}
                value={noticeTitle}
                onChange={(e) => setNoticeTitle(e.target.value)}
                placeholder="e.g. Second Semester Examination Timetable"
                className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg"
              />
            </div>
            <div>
              <label htmlFor="notice-cat" className="block text-xs font-medium text-slate-700 mb-1">
                Category
              </label>
              <select
                id="notice-cat"
                value={noticeCategory}
                onChange={(e) =>
                  setNoticeCategory(
                    e.target.value as
                      | 'Academic Calendar'
                      | 'Clinical & SIWES'
                      | 'Examinations'
                      | 'Admissions'
                  )
                }
                className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg"
              >
                <option value="Academic Calendar">Academic Calendar</option>
                <option value="Clinical & SIWES">Clinical &amp; SIWES</option>
                <option value="Examinations">Examinations</option>
                <option value="Admissions">Admissions</option>
              </select>
            </div>
            <div>
              <label htmlFor="notice-body" className="block text-xs font-medium text-slate-700 mb-1">
                Announcement Body
              </label>
              <textarea
                id="notice-body"
                rows={4}
                required
                maxLength={BLUEPRINT_LIMITS.noticeBody.maxLength}
                value={noticeBody}
                onChange={(e) => setNoticeBody(e.target.value)}
                placeholder="Enter official details for students and applicants..."
                className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg"
              />
            </div>
            <button
              type="submit"
              disabled={publishingNotice}
              className="w-full px-4 py-2.5 bg-[#0F2B5B] text-white text-sm font-medium rounded-lg hover:bg-[#0B224D] disabled:opacity-60 cursor-pointer"
            >
              {publishingNotice ? 'Publishing...' : 'Publish Notice'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
