export type UserRole = 'student' | 'faculty' | 'staff' | 'admin';

export type IssueCategory =
  | 'Electrical'
  | 'Plumbing & Water'
  | 'Internet & IT'
  | 'Classroom & Furniture'
  | 'Laboratory Equipment'
  | 'Sanitation & Housekeeping'
  | 'Campus Safety & Lighting';

export type DepartmentName =
  | 'Electrical Department'
  | 'Plumbing Department'
  | 'IT Department'
  | 'Infrastructure Department'
  | 'Laboratory Maintenance'
  | 'Housekeeping Department'
  | 'Campus Safety Department';

export type SeverityLevel = 'Low' | 'Moderate' | 'High' | 'Severe';
export type UrgencyLevel = 'Low' | 'Medium' | 'High' | 'Immediate';
export type OperationalImpactLevel = 'Minimal' | 'Moderate' | 'Significant' | 'Severe';
export type RecurrenceLevel = 'First Occurrence' | 'Occasional' | 'Frequent' | 'Chronic';
export type PriorityLevel = 'Critical' | 'High' | 'Medium' | 'Low';

export type IssueStatus =
  | 'Submitted'
  | 'Under Review'
  | 'Assigned'
  | 'In Progress'
  | 'Resolved'
  | 'Rejected'
  | 'Reopened';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  department?: DepartmentName;
  designation?: string;
  createdAt: string;
}

export interface Department {
  id: string;
  name: DepartmentName;
  description: string;
  slaTargetHours: number;
  createdAt: string;
}

export interface PriorityFactorBreakdown {
  safetyRisk: number;
  peopleAffected: number;
  urgency: number;
  operationalImpact: number;
  recurrence: number;
}

export interface PriorityCalculationResult {
  score: number;
  level: PriorityLevel;
  safetyOverride: boolean;
  factors: PriorityFactorBreakdown;
  recommendedDepartment: DepartmentName;
  suggestedResponseSla: string;
  explanation: string;
}

export interface IssueAttachment {
  id: string;
  issueId: string;
  fileUrl: string;
  fileName: string;
  fileType: string;
  fileSize: number;
  createdAt: string;
}

export interface IssueUpdate {
  id: string;
  issueId: string;
  previousStatus: IssueStatus | null;
  newStatus: IssueStatus;
  updateNote: string;
  updatedBy: string;
  updatedByName: string;
  updatedByRole: UserRole;
  createdAt: string;
}

export interface Issue {
  id: string;
  complaintId: string;
  title: string;
  description: string;
  category: IssueCategory;
  location: string;
  specificArea?: string;
  severity: SeverityLevel;
  urgency: UrgencyLevel;
  peopleAffected: number;
  operationalImpact: OperationalImpactLevel;
  recurrence: RecurrenceLevel;
  immediateSafetyThreat: boolean;
  priorityScore: number;
  priorityLevel: PriorityLevel;
  safetyOverride: boolean;
  priorityFactors: PriorityFactorBreakdown;
  priorityExplanation: string;
  suggestedResponseSla: string;
  recommendedDepartment: DepartmentName;
  assignedDepartment: DepartmentName;
  assignedStaffId?: string;
  assignedStaffName?: string;
  status: IssueStatus;
  reportedById: string;
  reportedByName: string;
  reportedByRole: UserRole;
  attachment?: IssueAttachment;
  createdAt: string;
  updatedAt: string;
  resolvedAt?: string;
}

export interface NewIssueInput {
  title: string;
  description: string;
  category: IssueCategory;
  location: string;
  specificArea?: string;
  severity: SeverityLevel;
  urgency: UrgencyLevel;
  peopleAffected: number;
  operationalImpact: OperationalImpactLevel;
  recurrence: RecurrenceLevel;
  immediateSafetyThreat: boolean;
  attachment?: {
    fileUrl: string;
    fileName: string;
    fileType: string;
    fileSize: number;
  };
}

export interface DuplicateMatch {
  issue: Issue;
  similarityScore: number;
  reasons: string[];
}

export interface IssueFilters {
  search: string;
  status: IssueStatus | 'All';
  priority: PriorityLevel | 'All';
  category: IssueCategory | 'All';
  department: DepartmentName | 'All';
  location: string;
  dateRange: 'all' | '24h' | '7d' | '30d';
}
