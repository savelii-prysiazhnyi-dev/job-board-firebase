import { Timestamp } from "firebase/firestore";

export type UserRole = "user" | "admin";
export type UserStatus = "approved" | "suspended";
export type JobStatus = "pending" | "approved" | "rejected";
export type ApplicationStatus = "pending" | "accepted" | "rejected";
export type NotificationStatus = "unread" | "read";

export interface EducationEntry {
  degree: string;
  institution: string;
  year: string;
}

export interface ExperienceEntry {
  role: string;
  company: string;
  duration: string;
}

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  status: UserStatus;
  phoneNumber?: string;
  portfolio?: string;
  carrierObjective?: string;
  skills: string[];
  education: EducationEntry[];
  experience: ExperienceEntry[];
  createdAt?: Timestamp | null;
}

export interface JobPost {
  id: string;
  title: string;
  company: string;
  industry: string;
  location: string;
  jobType: string;
  salary: string;
  experience: string;
  noticePeriod: string;
  lastDateToApply: string;
  jobDescription: string;
  status: JobStatus;
  postedByUserId: string;
  postedByUserName: string;
  createdAt?: Timestamp | null;
  updatedAt?: Timestamp | null;
}

export interface JobInput {
  title: string;
  company: string;
  industry: string;
  location: string;
  jobType: string;
  salary: string;
  experience: string;
  noticePeriod: string;
  lastDateToApply: string;
  jobDescription: string;
}

export interface JobFilters {
  search: string;
  industry: string;
  location: string;
  experience: string;
}

export interface JobApplication {
  id: string;
  jobId: string;
  jobTitle: string;
  company: string;
  userId: string;
  userName: string;
  email: string;
  phoneNumber: string;
  status: ApplicationStatus;
  createdAt?: Timestamp | null;
}

export interface NotificationItem {
  id: string;
  title: string;
  onClick: string;
  status: NotificationStatus;
  createdAt?: Timestamp | null;
}
