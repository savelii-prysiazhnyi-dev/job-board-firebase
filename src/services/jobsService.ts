import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  query,
  QueryConstraint,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from "firebase/firestore";
import { firestore } from "../lib/firebase.ts";
import {
  ApplicationStatus,
  JobApplication,
  JobFilters,
  JobInput,
  JobPost,
  JobStatus,
  UserProfile,
} from "../types/models.ts";

function requireDb() {
  if (!firestore) {
    throw new Error("Firestore is not configured");
  }
  return firestore;
}

async function notifyUser(userId: string, title: string, onClick: string): Promise<void> {
  const db = requireDb();
  await addDoc(collection(db, "users", userId, "notifications"), {
    title,
    onClick,
    status: "unread",
    createdAt: serverTimestamp(),
  });
}

async function notifyAdmins(title: string, onClick: string): Promise<void> {
  const db = requireDb();
  const adminsSnap = await getDocs(query(collection(db, "users"), where("role", "==", "admin")));
  await Promise.all(adminsSnap.docs.map((adminDoc) => notifyUser(adminDoc.id, title, onClick)));
}

function sortByCreatedDesc<T extends { createdAt?: { toMillis?: () => number } | null }>(
  items: T[]
): T[] {
  return [...items].sort((a, b) => {
    const timeA = a.createdAt?.toMillis?.() ?? 0;
    const timeB = b.createdAt?.toMillis?.() ?? 0;
    return timeB - timeA;
  });
}

export async function createJobPost(input: JobInput, user: UserProfile): Promise<string> {
  const db = requireDb();
  const status: JobStatus = user.role === "admin" ? "approved" : "pending";

  const docRef = await addDoc(collection(db, "jobs"), {
    ...input,
    status,
    postedByUserId: user.id,
    postedByUserName: user.name,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  if (status === "pending") {
    await notifyAdmins(
      `New job post "${input.title}" from ${user.name} awaits approval`,
      "/admin/jobs"
    ).catch(() => {});
  }

  return docRef.id;
}

export async function updateJobPost(jobId: string, input: Partial<JobInput>): Promise<void> {
  const db = requireDb();
  await updateDoc(doc(db, "jobs", jobId), {
    ...input,
    updatedAt: serverTimestamp(),
  });
}

export async function deleteJobPost(jobId: string): Promise<void> {
  const db = requireDb();
  await deleteDoc(doc(db, "jobs", jobId));
}

export async function getJobById(jobId: string): Promise<JobPost | null> {
  const db = requireDb();
  const snap = await getDoc(doc(db, "jobs", jobId));
  if (!snap.exists()) return null;
  return { id: snap.id, ...(snap.data() as Omit<JobPost, "id">) };
}

export async function getJobs(
  filters?: Partial<JobFilters>,
  onlyApproved = true
): Promise<JobPost[]> {
  const db = requireDb();
  const constraints: QueryConstraint[] = [];

  if (onlyApproved) {
    constraints.push(where("status", "==", "approved"));
  }
  if (filters?.industry) {
    constraints.push(where("industry", "==", filters.industry));
  }
  if (filters?.location) {
    constraints.push(where("location", "==", filters.location));
  }
  if (filters?.experience) {
    constraints.push(where("experience", "==", filters.experience));
  }

  const snap = await getDocs(query(collection(db, "jobs"), ...constraints));
  let jobs = snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<JobPost, "id">) }));

  if (filters?.search?.trim()) {
    const q = filters.search.trim().toLowerCase();
    jobs = jobs.filter(
      (j) =>
        j.title.toLowerCase().includes(q) ||
        j.company.toLowerCase().includes(q) ||
        j.location.toLowerCase().includes(q) ||
        j.industry.toLowerCase().includes(q)
    );
  }

  return sortByCreatedDesc(jobs);
}

export async function getPostedJobsByUser(userId: string): Promise<JobPost[]> {
  const db = requireDb();
  const snap = await getDocs(query(collection(db, "jobs"), where("postedByUserId", "==", userId)));
  const jobs = snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<JobPost, "id">) }));
  return sortByCreatedDesc(jobs);
}

export async function changeJobStatus(job: JobPost, status: JobStatus): Promise<void> {
  const db = requireDb();
  await updateDoc(doc(db, "jobs", job.id), {
    status,
    updatedAt: serverTimestamp(),
  });

  await notifyUser(
    job.postedByUserId,
    `Your job post "${job.title}" at ${job.company} was ${status}`,
    "/posted-jobs"
  ).catch(() => {});
}

export async function applyToJob(job: JobPost, user: UserProfile): Promise<void> {
  const db = requireDb();
  const appId = `${job.id}_${user.id}`;
  const appRef = doc(db, "applications", appId);

  const existing = await getDoc(appRef);
  if (existing.exists()) {
    throw new Error("You have already applied to this position");
  }

  await setDoc(appRef, {
    jobId: job.id,
    jobTitle: job.title,
    company: job.company,
    userId: user.id,
    userName: user.name,
    email: user.email,
    phoneNumber: user.phoneNumber ?? "",
    status: "pending" as ApplicationStatus,
    createdAt: serverTimestamp(),
  });

  await notifyUser(
    job.postedByUserId,
    `${user.name} applied for ${job.title} at ${job.company}`,
    "/posted-jobs"
  ).catch(() => {});
}

export async function getApplicationsByUser(userId: string): Promise<JobApplication[]> {
  const db = requireDb();
  const snap = await getDocs(query(collection(db, "applications"), where("userId", "==", userId)));
  const apps = snap.docs.map((d) => ({
    id: d.id,
    ...(d.data() as Omit<JobApplication, "id">),
  }));
  return sortByCreatedDesc(apps);
}

export async function getApplicationsByJob(jobId: string): Promise<JobApplication[]> {
  const db = requireDb();
  const snap = await getDocs(query(collection(db, "applications"), where("jobId", "==", jobId)));
  const apps = snap.docs.map((d) => ({
    id: d.id,
    ...(d.data() as Omit<JobApplication, "id">),
  }));
  return sortByCreatedDesc(apps);
}

export async function changeApplicationStatus(
  application: JobApplication,
  status: ApplicationStatus
): Promise<void> {
  const db = requireDb();
  await updateDoc(doc(db, "applications", application.id), { status });

  await notifyUser(
    application.userId,
    `Your application for ${application.jobTitle} at ${application.company} was ${status}`,
    "/applied-jobs"
  ).catch(() => {});
}
