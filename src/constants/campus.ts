import {
  Department,
  DepartmentName,
  IssueCategory,
  IssueStatus,
  OperationalImpactLevel,
  PriorityLevel,
  RecurrenceLevel,
  SeverityLevel,
  UrgencyLevel,
  User,
} from '../types/campusfix';

export const ISSUE_CATEGORIES: IssueCategory[] = [
  'Electrical',
  'Plumbing & Water',
  'Internet & IT',
  'Classroom & Furniture',
  'Laboratory Equipment',
  'Sanitation & Housekeeping',
  'Campus Safety & Lighting',
];

export const CATEGORY_TO_DEPARTMENT: Record<IssueCategory, DepartmentName> = {
  Electrical: 'Electrical Department',
  'Plumbing & Water': 'Plumbing Department',
  'Internet & IT': 'IT Department',
  'Classroom & Furniture': 'Infrastructure Department',
  'Laboratory Equipment': 'Laboratory Maintenance',
  'Sanitation & Housekeeping': 'Housekeeping Department',
  'Campus Safety & Lighting': 'Campus Safety Department',
};

export const CAMPUS_BUILDINGS: string[] = [
  'Central Library',
  'Academic Block A',
  'Academic Block B',
  'Computer Science Lab Wing',
  'Physics & Chemistry Labs',
  'Main Cafeteria',
  'Boys Hostel H1',
  'Girls Hostel H2',
  'Campus Parking & Gate 2',
  'Main Auditorium',
  'Administrative Block',
  'Sports Complex',
];

export const BUILDING_CRITICALITY_BONUS: Record<string, number> = {
  'Physics & Chemistry Labs': 15,
  'Computer Science Lab Wing': 12,
  'Central Library': 10,
  'Academic Block A': 10,
  'Academic Block B': 10,
  'Boys Hostel H1': 10,
  'Girls Hostel H2': 10,
  'Main Auditorium': 8,
  'Main Cafeteria': 8,
  'Administrative Block': 6,
  'Campus Parking & Gate 2': 5,
  'Sports Complex': 4,
};

export const SEVERITY_OPTIONS: { value: SeverityLevel; label: string; hint: string }[] = [
  { value: 'Low', label: 'Low', hint: 'Minor inconvenience, normal operations unaffected' },
  { value: 'Moderate', label: 'Moderate', hint: 'Noticeable issue impacting comfort or efficiency' },
  { value: 'High', label: 'High', hint: 'Major malfunction affecting equipment or classes' },
  { value: 'Severe', label: 'Severe', hint: 'Critical failure, property risk, or hazard' },
];

export const URGENCY_OPTIONS: { value: UrgencyLevel; label: string; hint: string }[] = [
  { value: 'Low', label: 'Low', hint: 'Can wait for routine weekly maintenance' },
  { value: 'Medium', label: 'Medium', hint: 'Needs attention within 24–48 hours' },
  { value: 'High', label: 'High', hint: 'Needs urgent resolution today' },
  { value: 'Immediate', label: 'Immediate', hint: 'Requires emergency action right now' },
];

export const OPERATIONAL_IMPACT_OPTIONS: {
  value: OperationalImpactLevel;
  label: string;
  hint: string;
}[] = [
  { value: 'Minimal', label: 'Minimal', hint: 'Workarounds available; no classes interrupted' },
  { value: 'Moderate', label: 'Moderate', hint: 'Reduces capacity or slows daily activities' },
  { value: 'Significant', label: 'Significant', hint: 'Disrupts classes, labs, or essential services' },
  { value: 'Severe', label: 'Severe', hint: 'Complete shutdown of room, lab, or utility' },
];

export const RECURRENCE_OPTIONS: { value: RecurrenceLevel; label: string; hint: string }[] = [
  { value: 'First Occurrence', label: 'First Occurrence', hint: 'Newly observed problem' },
  { value: 'Occasional', label: 'Occasional', hint: 'Happened 2–3 times recently' },
  { value: 'Frequent', label: 'Frequent', hint: 'Happens repeatedly every week' },
  { value: 'Chronic', label: 'Chronic (> 7 days)', hint: 'Unresolved persistent campus issue' },
];

export const LIFECYCLE_STEPS: IssueStatus[] = [
  'Submitted',
  'Under Review',
  'Assigned',
  'In Progress',
  'Resolved',
];

export const ALL_STATUSES: IssueStatus[] = [
  'Submitted',
  'Under Review',
  'Assigned',
  'In Progress',
  'Resolved',
  'Reopened',
  'Rejected',
];

export const ALL_PRIORITY_LEVELS: PriorityLevel[] = ['Critical', 'High', 'Medium', 'Low'];

export const PRIORITY_WEIGHTS = {
  safetyRisk: 0.35,
  peopleAffected: 0.2,
  urgency: 0.2,
  operationalImpact: 0.15,
  recurrence: 0.1,
} as const;

export const DEPARTMENTS: Department[] = [
  {
    id: 'dept-elec',
    name: 'Electrical Department',
    description: 'Power distribution, lighting, fans, wiring, sockets, and backup generators.',
    slaTargetHours: 6,
    createdAt: '2026-01-10T08:00:00Z',
  },
  {
    id: 'dept-plumb',
    name: 'Plumbing Department',
    description: 'Water supply lines, leakages, washrooms, drainage, and hostel water tanks.',
    slaTargetHours: 8,
    createdAt: '2026-01-10T08:00:00Z',
  },
  {
    id: 'dept-it',
    name: 'IT Department',
    description: 'Campus Wi-Fi, Ethernet switches, lab desktops, smart boards, and projectors.',
    slaTargetHours: 6,
    createdAt: '2026-01-10T08:00:00Z',
  },
  {
    id: 'dept-infra',
    name: 'Infrastructure Department',
    description: 'Classroom desks, chairs, doors, windows, ceilings, and structural repairs.',
    slaTargetHours: 24,
    createdAt: '2026-01-10T08:00:00Z',
  },
  {
    id: 'dept-lab',
    name: 'Laboratory Maintenance',
    description: 'Specialized lab instruments, fume hoods, calibration, and workbench utilities.',
    slaTargetHours: 12,
    createdAt: '2026-01-10T08:00:00Z',
  },
  {
    id: 'dept-house',
    name: 'Housekeeping Department',
    description: 'Sanitation, waste management, deep cleaning, and common area hygiene.',
    slaTargetHours: 12,
    createdAt: '2026-01-10T08:00:00Z',
  },
  {
    id: 'dept-safety',
    name: 'Campus Safety Department',
    description: 'Emergency hazards, exterior lighting, fire equipment, and pathway security.',
    slaTargetHours: 2,
    createdAt: '2026-01-10T08:00:00Z',
  },
];

export const DEMO_USERS: User[] = [
  {
    id: 'usr-student-1',
    name: 'Aarav Mehta',
    email: 'aarav.mehta@campus.edu',
    role: 'student',
    designation: 'B.Tech Computer Science (3rd Year)',
    createdAt: '2026-01-15T09:00:00Z',
  },
  {
    id: 'usr-faculty-1',
    name: 'Dr. Priya Nair',
    email: 'priya.nair@campus.edu',
    role: 'faculty',
    designation: 'Associate Professor, Physics',
    createdAt: '2026-01-15T09:00:00Z',
  },
  {
    id: 'usr-staff-elec',
    name: 'Rajesh Kumar',
    email: 'rajesh.elec@campus.edu',
    role: 'staff',
    department: 'Electrical Department',
    designation: 'Senior Electrical Technician',
    createdAt: '2026-01-15T09:00:00Z',
  },
  {
    id: 'usr-staff-plumb',
    name: 'Suresh Verma',
    email: 'suresh.plumb@campus.edu',
    role: 'staff',
    department: 'Plumbing Department',
    designation: 'Lead Plumbing Supervisor',
    createdAt: '2026-01-15T09:00:00Z',
  },
  {
    id: 'usr-staff-it',
    name: 'Neha Joshi',
    email: 'neha.it@campus.edu',
    role: 'staff',
    department: 'IT Department',
    designation: 'Network & Lab Systems Engineer',
    createdAt: '2026-01-15T09:00:00Z',
  },
  {
    id: 'usr-staff-infra',
    name: 'Manoj Patel',
    email: 'manoj.infra@campus.edu',
    role: 'staff',
    department: 'Infrastructure Department',
    designation: 'Civil & Furniture Inspector',
    createdAt: '2026-01-15T09:00:00Z',
  },
  {
    id: 'usr-staff-lab',
    name: 'Kavita Deshmukh',
    email: 'kavita.lab@campus.edu',
    role: 'staff',
    department: 'Laboratory Maintenance',
    designation: 'Lab Equipment Specialist',
    createdAt: '2026-01-15T09:00:00Z',
  },
  {
    id: 'usr-staff-house',
    name: 'Ramesh Yadav',
    email: 'ramesh.house@campus.edu',
    role: 'staff',
    department: 'Housekeeping Department',
    designation: 'Sanitation Operations Lead',
    createdAt: '2026-01-15T09:00:00Z',
  },
  {
    id: 'usr-staff-safety',
    name: 'Col. Arjun Singh',
    email: 'arjun.safety@campus.edu',
    role: 'staff',
    department: 'Campus Safety Department',
    designation: 'Campus Safety Officer',
    createdAt: '2026-01-15T09:00:00Z',
  },
  {
    id: 'usr-admin-1',
    name: 'Vikram Rao',
    email: 'vikram.rao@campus.edu',
    role: 'admin',
    designation: 'Chief Campus Operations Administrator',
    createdAt: '2026-01-15T09:00:00Z',
  },
];
