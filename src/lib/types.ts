export type Role = "tradesperson" | "contractor" | "admin" | "foreman";

export type State =
  | "MA"
  | "NH"
  | "ME"
  | "VT"
  | "CT"
  | "RI";

export type Trade =
  | "HVAC"
  | "Sheet Metal"
  | "Electrical"
  | "Plumbing"
  | "General Labor"
  | "Carpentry"
  | "Welding";

export type ExperienceLevel = "Apprentice" | "Journeyman" | "Lead" | "Foreman";

export type CertificationKind =
  | "OSHA 10"
  | "OSHA 30"
  | "EPA 608"
  | "HVAC Journeyman"
  | "Gas Piping"
  | "Welding Cert";

export interface Certification {
  id: string;
  kind: CertificationKind;
  expiresOn?: string;
  fileName?: string;
  ocrConfidence?: number;
}

export type WorkerStatus =
  | "applicant"
  | "screening"
  | "i9-pending"
  | "ready"
  | "assigned"
  | "inactive"
  | "removed";

export interface Reference {
  id: string;
  name: string;
  relation: string;
  phone: string;
}

export interface Availability {
  weekdays: boolean[]; // length 7, Sun..Sat
  notes?: string;
}

export interface Worker {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  city: string;
  state: State;
  trade: Trade;
  secondaryTrades?: Trade[];
  experienceLevel: ExperienceLevel;
  yearsExperience: number;
  certifications: Certification[];
  references: Reference[];
  payRate: number; // hourly
  status: WorkerStatus;
  rating: number; // 0-5
  showUpRate: number; // 0-100
  certifiedPro: boolean;
  favorite?: boolean;
  i9Status: "pending" | "approved" | "rejected";
  i9Confidence?: number;
  i9DocList?: "A" | "B+C";
  ssnLast4?: string;
  bankLinked?: boolean;
  handbookAck: boolean;
  safetyVideoDone: boolean;
  skillsBasicScore?: number; // 0-100
  skillsAdvancedScore?: number;
  policyAck: boolean;
  availability: Availability;
  referredBy?: string;
  referralCode: string;
  createdAt: string;
}

export type JobStatus =
  | "draft"
  | "open"
  | "dispatching"
  | "filled"
  | "in-progress"
  | "completed"
  | "cancelled";

export interface Assignment {
  id: string;
  jobId: string;
  workerId: string;
  state: "invited" | "accepted" | "declined" | "auto-assigned" | "removed";
  invitedAt: string;
  respondedAt?: string;
  matchScore: number; // 0-10
}

export interface JobRequirement {
  osha?: "10" | "30";
  gasPiping?: boolean;
  minYears?: number;
  backgroundCheck?: boolean;
}

export interface Job {
  id: string;
  clientId: string;
  title: string;
  address: string;
  city: string;
  state: State;
  trade: Trade;
  experienceLevel: ExperienceLevel;
  headcount: number;
  startDate: string; // ISO
  startTime: string; // HH:mm
  estDurationDays: number;
  supervisorName: string;
  supervisorPhone: string;
  requirements: JobRequirement;
  billRate: number; // computed quote
  status: JobStatus;
  createdAt: string;
  notes?: string;
}

export interface Client {
  id: string;
  companyName: string;
  contactName: string;
  email: string;
  phone: string;
  city: string;
  state: State;
  type: "Subcontractor" | "GC";
  paymentMethods: ("Check" | "ACH" | "Wire" | "Card")[];
  accountManagerId?: string;
  onboardedAt: string;
  documentsSigned: boolean;
  insuranceOnFile: boolean;
}

export interface TimeEntry {
  id: string;
  jobId: string;
  workerId: string;
  date: string; // YYYY-MM-DD
  clockIn?: string;
  clockOut?: string;
  hours: number;
  perDiem?: number;
  travelStipend?: number;
  incentive?: number;
  status: "draft" | "submitted" | "foreman-approved" | "rejected" | "paid";
  foremanApprovedAt?: string;
  foremanName?: string;
  note?: string;
}

export interface Invoice {
  id: string;
  number: string;
  jobId: string;
  clientId: string;
  weekEnding: string;
  hours: number;
  amount: number;
  status: "draft" | "sent" | "factored" | "paid" | "disputed";
  sentAt?: string;
  paidAt?: string;
}

export interface PayrollRun {
  id: string;
  weekEnding: string;
  status: "draft" | "review" | "signed-off" | "paid";
  totalGross: number;
  totalBilled: number;
  margin: number;
  signedOffBy?: string;
  signedOffAt?: string;
}

export interface PayrollLine {
  id: string;
  runId: string;
  workerId: string;
  jobId: string;
  hours: number;
  payRate: number;
  billRate: number;
  perDiem: number;
  travelStipend: number;
  incentive: number;
  gross: number;
  billed: number;
  margin: number;
}

export interface Message {
  id: string;
  threadId: string;
  fromRole: Role;
  fromName: string;
  body: string;
  createdAt: string;
  action?: { kind: "remove-worker" | "request-more" | "send-profile"; payload?: any };
}

export interface Thread {
  id: string;
  jobId?: string;
  clientId?: string;
  workerId?: string;
  subject: string;
  participants: Role[];
  lastUpdated: string;
}

export interface Document {
  id: string;
  ownerId: string;
  ownerType: "worker" | "client" | "job";
  name: string;
  kind: "Agreement" | "Insurance" | "Incident" | "Handbook" | "I-9" | "Certification" | "Other";
  uploadedAt: string;
  size: string;
}

export interface RecruiterCall {
  id: string;
  workerId: string;
  date: string;
  time: string;
  recruiterName: string;
  status: "scheduled" | "completed" | "cancelled";
  proposedRate?: { low: number; high: number };
  agreedRate?: number;
}

export interface Notification {
  id: string;
  forRole: Role;
  forUserId?: string;
  title: string;
  body: string;
  createdAt: string;
  read: boolean;
  link?: string;
}

export interface AppState {
  workers: Worker[];
  clients: Client[];
  jobs: Job[];
  assignments: Assignment[];
  timeEntries: TimeEntry[];
  invoices: Invoice[];
  payrollRuns: PayrollRun[];
  payrollLines: PayrollLine[];
  messages: Message[];
  threads: Thread[];
  documents: Document[];
  recruiterCalls: RecruiterCall[];
  notifications: Notification[];
  // session
  currentRole: Role;
  currentWorkerId?: string;
  currentClientId?: string;
}
