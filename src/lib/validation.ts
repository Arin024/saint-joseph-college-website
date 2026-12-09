// Synchronized verbatim with firebase-blueprint.json constraints

export const BLUEPRINT_LIMITS = {
  id: { minLength: 1, maxLength: 128, pattern: /^[a-zA-Z0-9_\-]+$/ },
  email: { minLength: 5, maxLength: 160, pattern: /^[^@\s]+@[^@\s]+\.[^@\s]+$/ },
  fullName: { minLength: 2, maxLength: 120 },
  matricNumber: { minLength: 3, maxLength: 40, pattern: /^[A-Z0-9\-/]+$/ },
  academicSession: { minLength: 4, maxLength: 20 },
  siwesFacility: { minLength: 2, maxLength: 120 },
  advisorName: { minLength: 2, maxLength: 100 },
  phone: { minLength: 7, maxLength: 30 },
  residentialAddress: { minLength: 5, maxLength: 240 },
  nextOfKinName: { minLength: 2, maxLength: 120 },
  nextOfKinPhone: { minLength: 7, maxLength: 30 },
  courseCode: { minLength: 3, maxLength: 20, pattern: /^[A-Z0-9 ]+$/ },
  courseTitle: { minLength: 3, maxLength: 120 },
  supervisorName: { minLength: 2, maxLength: 100 },
  logDate: { minLength: 8, maxLength: 20 },
  clinicalUnit: { minLength: 2, maxLength: 100 },
  summary: { minLength: 10, maxLength: 600 },
  qualificationSummary: { minLength: 5, maxLength: 400 },
  statement: { minLength: 10, maxLength: 1000 },
  noticeTitle: { minLength: 3, maxLength: 160 },
  noticeBody: { minLength: 10, maxLength: 1200 },
} as const;

export const PROGRAMMES = [
  'Family Health Care Technician',
  'Community Health Extension Worker (CHEW)',
  'ND in Family Health Care Technology',
  'ND in Community Health',
] as const;

export type ProgrammeName = (typeof PROGRAMMES)[number];

export const STUDENT_LEVELS = ['Year 1', 'Year 2', 'Year 3', 'ND I', 'ND II'] as const;
export type StudentLevel = (typeof STUDENT_LEVELS)[number];

export function sanitizeText(value: string, maxLength: number): string {
  return value.trim().slice(0, maxLength);
}

export function validateStringField(
  label: string,
  value: string,
  bounds: { minLength: number; maxLength: number; pattern?: RegExp }
): string | null {
  const trimmed = value.trim();
  if (trimmed.length < bounds.minLength) {
    return `${label} must be at least ${bounds.minLength} characters.`;
  }
  if (trimmed.length > bounds.maxLength) {
    return `${label} must not exceed ${bounds.maxLength} characters.`;
  }
  if (bounds.pattern && !bounds.pattern.test(trimmed)) {
    return `${label} contains invalid characters.`;
  }
  return null;
}

export function createSafeDocId(prefix: string): string {
  const randomPart =
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID().replace(/-/g, '').slice(0, 12)
      : Math.random().toString(36).slice(2, 14);
  const cleanPrefix = prefix.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 24);
  return `${cleanPrefix}_${Date.now()}_${randomPart}`;
}
