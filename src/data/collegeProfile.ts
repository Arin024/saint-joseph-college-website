import { ProgrammeName } from '../lib/validation';

export interface ProgrammeInfo {
  id: string;
  name: ProgrammeName;
  displayTitle: string;
  category: 'Certificate & Technician' | 'Diploma Pathway';
  duration: string;
  focus: string;
  highlights: string[];
  sampleCourses: {
    code: string;
    title: string;
    units: number;
    semester: 'First Semester' | 'Second Semester';
  }[];
}

export interface ClinicalFacility {
  sn: number;
  name: string;
  location: string;
  type: 'Hospital' | 'Clinic' | 'Medical Center';
}

export const COLLEGE_IDENTITY = {
  name: 'Saint Joseph Advanced College of Health and Management Sciences',
  shortName: 'Saint Joseph College',
  motto: 'Health is Supreme',
  establishedYear: '2020',
  address: 'No. 10, Olorunkemi Street, Joju Road, Araromi, Sango Ota, Ogun State, Nigeria',
  shortAddress: 'Araromi, Sango Ota, Ogun State',
  phone: '08146671381',
  email: 'stjosephcollegeofhealth@gmail.com',
  vision:
    'To be a leading centre of excellence in health and management sciences education, producing professionals who improve the health and wellbeing of individuals, families and communities.',
  mission: [
    'Provide quality, hands-on, and ethically grounded training in health and allied sciences.',
    'Equip graduates with the clinical competence and professional discipline required for primary and community healthcare delivery.',
    'Expand access to career-ready healthcare education aligned with national standards.',
    'Contribute meaningfully to community wellbeing and regional healthcare development.',
  ],
  coreValues: [
    {
      title: 'Excellence',
      description: 'High standards in teaching, clinical practice, and assessment.',
    },
    {
      title: 'Integrity',
      description: 'Honesty, accountability, and unwavering professional ethics.',
    },
    {
      title: 'Compassion',
      description: 'Patient-centred, respectful, and empathetic care.',
    },
    {
      title: 'Discipline',
      description: 'Punctuality, order, and professional conduct.',
    },
    {
      title: 'Service',
      description: 'A dedicated commitment to community health and wellbeing.',
    },
  ],
};

export const COLLEGE_IMAGES = {
  crest: './assets/college/college_crest.png',
  mainBuilding: './assets/college/campus_main_building.jpg',
  examSession: './assets/college/students_exam_session.jpg',
  coveredWalkway: './assets/college/covered_walkway.jpg',
  frontageMural: './assets/college/campus_frontage_mural.jpg',
};

export const PROGRAMMES_DATA: ProgrammeInfo[] = [
  {
    id: 'fhct-tech',
    name: 'Family Health Care Technician',
    displayTitle: 'Family Health Care Technician',
    category: 'Certificate & Technician',
    duration: '2 Years · Full-Time',
    focus:
      'Hands-on training in family and primary healthcare support, health promotion, maternal and child health, and first-line clinical care.',
    highlights: [
      'Maternal, newborn, and child health fundamentals',
      'Primary care clinic assistance and patient triage',
      'Health promotion and household nutrition education',
      'Supervised practical sessions in our Teaching Clinic',
    ],
    sampleCourses: [
      { code: 'FHT 101', title: 'Introduction to Primary & Family Health Care', units: 3, semester: 'First Semester' },
      { code: 'FHT 103', title: 'Maternal and Child Health Support', units: 3, semester: 'First Semester' },
      { code: 'FHT 105', title: 'Human Anatomy and Physiology I', units: 3, semester: 'First Semester' },
      { code: 'FHT 102', title: 'First-Line Clinical Procedures & Vital Signs', units: 3, semester: 'Second Semester' },
      { code: 'FHT 104', title: 'Health Promotion and Family Nutrition', units: 2, semester: 'Second Semester' },
    ],
  },
  {
    id: 'chew',
    name: 'Community Health Extension Worker (CHEW)',
    displayTitle: 'Community Health Extension Worker (CHEW)',
    category: 'Certificate & Technician',
    duration: '3 Years · Full-Time',
    focus:
      'Comprehensive preparation for community-level healthcare delivery, preventive medicine, health education, disease surveillance, and clinical referral.',
    highlights: [
      'Preventive community medicine and immunisation outreach',
      'Epidemiological disease surveillance and case referral',
      'Standing orders compliance and essential pharmacology',
      'Supervised hospital placements across Ogun State',
    ],
    sampleCourses: [
      { code: 'CHEW 101', title: 'Principles of Community Health & Mobilisation', units: 3, semester: 'First Semester' },
      { code: 'CHEW 103', title: 'Disease Surveillance & Control of Communicable Diseases', units: 3, semester: 'First Semester' },
      { code: 'CHEW 105', title: 'Medical Laboratory Procedures for Primary Care', units: 2, semester: 'First Semester' },
      { code: 'CHEW 102', title: 'Community Health Standing Orders & Referral Systems', units: 3, semester: 'Second Semester' },
      { code: 'CHEW 104', title: 'Environmental Health and Water Sanitation', units: 2, semester: 'Second Semester' },
    ],
  },
  {
    id: 'nd-fhct',
    name: 'ND in Family Health Care Technology',
    displayTitle: 'Family Health Care Technology',
    category: 'Diploma Pathway',
    duration: '2 Years · Advanced Track',
    focus:
      'Advanced academic and clinical training designed to prepare mid-level family health technology specialists for modern primary care settings.',
    highlights: [
      'Structured advancement for certified health technicians',
      'Diagnostic laboratory practice and health records management',
      'Healthcare operations and management science foundations',
      'Supervised clinical rotations across partner hospitals',
    ],
    sampleCourses: [
      { code: 'NDH 201', title: 'Advanced Family Health Technology & Reproductive Care', units: 3, semester: 'First Semester' },
      { code: 'NDH 203', title: 'Health Records Management & Digital Literacy', units: 2, semester: 'First Semester' },
      { code: 'NDH 205', title: 'Clinical Diagnostic Procedures', units: 3, semester: 'First Semester' },
      { code: 'NDH 202', title: 'Primary Healthcare Management & Supervision', units: 3, semester: 'Second Semester' },
      { code: 'NDH 204', title: 'Supervised Clinical Practicum (SIWES)', units: 4, semester: 'Second Semester' },
    ],
  },
  {
    id: 'nd-ch',
    name: 'ND in Community Health',
    displayTitle: 'Community Health',
    category: 'Diploma Pathway',
    duration: '2 Years · Advanced Track',
    focus:
      'Advanced mid-level public and community health education equipping professionals for primary healthcare leadership and clinical coordination.',
    highlights: [
      'Continuing academic pathway for CHEW graduates',
      'Biostatistics, research methodology, and epidemiology',
      'Community outreach leadership and health administration',
      'Integrated field practicum and public health project',
    ],
    sampleCourses: [
      { code: 'NDC 201', title: 'Epidemiology, Biostatistics & Disease Mapping', units: 3, semester: 'First Semester' },
      { code: 'NDC 203', title: 'Public Health Administration & Ethics', units: 2, semester: 'First Semester' },
      { code: 'NDC 205', title: 'Maternal, Neonatal and Adolescent Health Programmes', units: 3, semester: 'First Semester' },
      { code: 'NDC 202', title: 'Health Education Strategy & Community Engagement', units: 3, semester: 'Second Semester' },
      { code: 'NDC 204', title: 'Field Clinical Placement & Research Project', units: 4, semester: 'Second Semester' },
    ],
  },
];

export const CAMPUS_FACILITIES = [
  {
    title: 'Health Sciences Laboratory',
    description:
      'Equipped for practical demonstrations, anatomical studies, and core clinical skills development.',
  },
  {
    title: 'Medical Diagnostic Laboratory',
    description:
      'Dedicated teaching laboratory introducing students to diagnostic procedures and specimen handling.',
  },
  {
    title: 'Computer & Informatics Lab',
    description:
      'Supports digital literacy, electronic health records management, academic research, and management studies.',
  },
  {
    title: 'On-Campus Teaching Clinic',
    description:
      'Provides supervised, real-world clinical exposure, patient vitals assessment, and primary care practice.',
  },
  {
    title: 'Modern Lecture Halls',
    description:
      'Well-ventilated, bright classrooms designed for interactive instruction and invigilated assessments.',
  },
  {
    title: 'Student Welfare & Guidance',
    description:
      'Dedicated academic advising, professional mentorship, and student support throughout clinical training.',
  },
];

export const STUDENT_SUPPORT_PILLARS = [
  'Blended classroom instruction paired with supervised practical sessions',
  'Continuous assessment and formal invigilated examinations',
  'Professional clinical dress codes that cultivate pride and identity',
  'Dedicated academic advising and student welfare support',
  'Supervised clinical rotations across eight Ogun State partner facilities',
];

export const CLINICAL_PARTNERS: ClinicalFacility[] = [
  { sn: 1, name: 'Hetta Hospital', location: 'Sango Ota', type: 'Hospital' },
  { sn: 2, name: 'Tofunmi Clinic', location: 'Ijoko Ota', type: 'Clinic' },
  { sn: 3, name: 'Testimony Clinic', location: 'Ifo', type: 'Clinic' },
  { sn: 4, name: 'Ariset Hospital', location: 'Atan Ota', type: 'Hospital' },
  { sn: 5, name: 'Ojugbele Hospital', location: 'Ojuore Ota', type: 'Hospital' },
  { sn: 6, name: 'Goodness Hospital', location: 'Lusada', type: 'Hospital' },
  { sn: 7, name: 'Novavit Hospital', location: 'Ketu, Adie-Owe, Ado Odo', type: 'Hospital' },
  {
    sn: 8,
    name: 'Saint Shiloh Medical Center',
    location: 'Igbala, Ota, Ogun State',
    type: 'Medical Center',
  },
];

export const PRINCIPAL_OFFICERS = [
  {
    position: 'Director & Provost',
    name: 'Joseph Sunday',
    focus: 'Institutional leadership, academic vision, and regulatory compliance.',
  },
  {
    position: 'Registrar',
    name: 'Mr Benjamin Makinde',
    focus: 'Admissions, student academic records, and institutional administration.',
  },
  {
    position: 'Head of Academics',
    name: 'Nwajiaku Arinzechukwu',
    focus: 'Curriculum standards, faculty coordination, and clinical assessment.',
  },
];

export const DEFAULT_NOTICES = [
  {
    id: 'default-admissions-open',
    title: '2026/2027 Academic Session Admissions',
    category: 'Admissions',
    body: 'Applications are open for Family Health Care Technician and Community Health Extension Worker (CHEW) programmes. Prospective students may apply online and track application status in the Student Portal.',
    authorName: 'Office of the Registrar',
    dateLabel: 'Admissions Office',
  },
  {
    id: 'default-siwes-orientation',
    title: 'Clinical Placement & SIWES Rotation Schedule',
    category: 'Clinical & SIWES',
    body: 'Students scheduled for supervised clinical rotations across our partner hospitals and clinics in Ogun State should log their daily rotation hours inside the Student Portal logbook.',
    authorName: 'Head of Academics',
    dateLabel: 'Clinical Training',
  },
  {
    id: 'default-exam-conduct',
    title: 'Continuous Assessment & Examination Guidelines',
    category: 'Examinations',
    body: 'Candidates sitting for continuous assessments and semester examinations are reminded to appear in approved clinical attire and confirm course registration on the Student Portal.',
    authorName: 'Academic Affairs',
    dateLabel: 'Academic Calendar',
  },
];
