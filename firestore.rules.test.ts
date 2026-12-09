/**
 * Adversarial Security Rules Specification Runner ("Dirty Dozen" Payloads)
 * Verifies every invariant in security_spec.md against DRAFT_firestore.rules / firestore.rules.
 */

export interface AdversarialTestCase {
  id: number;
  name: string;
  operation: 'get' | 'list' | 'create' | 'update' | 'delete';
  path: string;
  auth: {
    uid: string;
    email: string;
    email_verified: boolean;
  } | null;
  payload?: Record<string, unknown>;
  expectedResult: 'PERMISSION_DENIED';
  enforcedByRule: string;
}

export const dirtyDozenTestCases: AdversarialTestCase[] = [
  {
    id: 1,
    name: 'Cross-Student Profile Read',
    operation: 'get',
    path: '/students/studentB',
    auth: { uid: 'studentA', email: 'a@example.com', email_verified: true },
    expectedResult: 'PERMISSION_DENIED',
    enforcedByRule: 'allow get: if isValidId(studentId) && (isOwner(studentId) || isAdmin())',
  },
  {
    id: 2,
    name: 'Blanket Student Collection Scrape',
    operation: 'list',
    path: '/students',
    auth: { uid: 'studentA', email: 'a@example.com', email_verified: true },
    expectedResult: 'PERMISSION_DENIED',
    enforcedByRule: 'allow list: if isAdmin() || (isSignedIn() && resource.data.uid == request.auth.uid)',
  },
  {
    id: 3,
    name: 'Self-Admin Privilege Escalation',
    operation: 'create',
    path: '/admins/studentA',
    auth: { uid: 'studentA', email: 'a@example.com', email_verified: true },
    payload: { uid: 'studentA', email: 'a@example.com', role: 'provost' },
    expectedResult: 'PERMISSION_DENIED',
    enforcedByRule: 'allow create: if isAdmin() ...',
  },
  {
    id: 4,
    name: 'Shadow Ghost Field Injection',
    operation: 'create',
    path: '/students/studentA',
    auth: { uid: 'studentA', email: 'a@example.com', email_verified: true },
    payload: {
      uid: 'studentA',
      fullName: 'Adaeze Okafor',
      matricNumber: 'SJAC/2026/001',
      programme: 'Community Health Extension Worker (CHEW)',
      level: 'Year 1',
      academicSession: '2026/2027',
      enrollmentStatus: 'pending_verification',
      siwesFacility: 'Hetta Hospital',
      advisorName: 'Nwajiaku Arinzechukwu',
      isVerified: true,
    },
    expectedResult: 'PERMISSION_DENIED',
    enforcedByRule: 'data.keys().hasOnly([...]) inside isValidStudentProfile',
  },
  {
    id: 5,
    name: 'Self-Enrollment Status Bypass',
    operation: 'create',
    path: '/students/studentA',
    auth: { uid: 'studentA', email: 'a@example.com', email_verified: true },
    payload: {
      uid: 'studentA',
      enrollmentStatus: 'active',
    },
    expectedResult: 'PERMISSION_DENIED',
    enforcedByRule: "incoming().enrollmentStatus == 'pending_verification'",
  },
  {
    id: 6,
    name: 'Grade Tampering',
    operation: 'update',
    path: '/students/studentA/courses/CHEW101',
    auth: { uid: 'studentA', email: 'a@example.com', email_verified: true },
    payload: { caScore: 40, examScore: 60, totalScore: 100, grade: 'A', status: 'completed' },
    expectedResult: 'PERMISSION_DENIED',
    enforcedByRule: "isOwner(studentId) branch allows affectedKeys().hasOnly(['status', 'updatedAt']) and status == 'dropped'",
  },
  {
    id: 7,
    name: 'SIWES Self-Verification',
    operation: 'create',
    path: '/students/studentA/siwesLogs/log01',
    auth: { uid: 'studentA', email: 'a@example.com', email_verified: true },
    payload: { facility: 'Hetta Hospital', status: 'verified' },
    expectedResult: 'PERMISSION_DENIED',
    enforcedByRule: "isOwner(studentId) && incoming().status == 'submitted'",
  },
  {
    id: 8,
    name: 'Terminal State Mutation on Verified SIWES Log',
    operation: 'update',
    path: '/students/studentA/siwesLogs/verifiedLog',
    auth: { uid: 'studentA', email: 'a@example.com', email_verified: true },
    payload: { hoursLogged: 24, status: 'submitted' },
    expectedResult: 'PERMISSION_DENIED',
    enforcedByRule: "existing().status != 'verified'",
  },
  {
    id: 9,
    name: 'Unverified Email Spoof',
    operation: 'create',
    path: '/admissions/app01',
    auth: { uid: 'spoofUser', email: 'christianarinze024@gmail.com', email_verified: false },
    payload: { applicantUid: 'spoofUser', status: 'submitted' },
    expectedResult: 'PERMISSION_DENIED',
    enforcedByRule: 'isVerifiedUser() enforces request.auth.token.email_verified == true',
  },
  {
    id: 10,
    name: 'PII Leak on Student Private Info',
    operation: 'get',
    path: '/students/studentB/private/info',
    auth: { uid: 'studentA', email: 'a@example.com', email_verified: true },
    expectedResult: 'PERMISSION_DENIED',
    enforcedByRule: 'allow get: if isValidId(studentId) && docId == "info" && (isOwner(studentId) || isAdmin())',
  },
  {
    id: 11,
    name: 'ID Poisoning / Oversized Document ID',
    operation: 'create',
    path: `/admissions/${'x'.repeat(200)}`,
    auth: { uid: 'studentA', email: 'a@example.com', email_verified: true },
    payload: { applicantUid: 'studentA', status: 'submitted' },
    expectedResult: 'PERMISSION_DENIED',
    enforcedByRule: 'isValidId(applicationId) checks id.size() <= 128',
  },
  {
    id: 12,
    name: 'Client Timestamp Forgery',
    operation: 'create',
    path: '/admissions/app02',
    auth: { uid: 'studentA', email: 'a@example.com', email_verified: true },
    payload: { applicantUid: 'studentA', createdAt: '2020-01-01T00:00:00Z', status: 'submitted' },
    expectedResult: 'PERMISSION_DENIED',
    enforcedByRule: 'incoming().createdAt == request.time',
  },
];
