import {
  collection,
  doc,
  getDocs,
  onSnapshot,
  query,
  Unsubscribe,
  updateDoc,
  writeBatch,
} from "firebase/firestore";
import { firestore } from "../lib/firebase.ts";
import {
  NotificationItem,
  NotificationStatus,
  UserProfile,
  UserRole,
  UserStatus,
} from "../types/models.ts";

function requireDb() {
  if (!firestore) {
    throw new Error("Firestore is not configured");
  }
  return firestore;
}

export async function updateUserProfile(
  userId: string,
  updates: Partial<
    Pick<
      UserProfile,
      | "name"
      | "phoneNumber"
      | "portfolio"
      | "carrierObjective"
      | "skills"
      | "education"
      | "experience"
    >
  >
): Promise<void> {
  const db = requireDb();
  await updateDoc(doc(db, "users", userId), updates);
}

export async function getAllUsers(): Promise<UserProfile[]> {
  const db = requireDb();
  const snap = await getDocs(collection(db, "users"));
  return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<UserProfile, "id">) }));
}

export async function updateUserStatus(userId: string, status: UserStatus): Promise<void> {
  const db = requireDb();
  await updateDoc(doc(db, "users", userId), { status });
}

export async function updateUserRole(userId: string, role: UserRole): Promise<void> {
  const db = requireDb();
  await updateDoc(doc(db, "users", userId), { role });
}

export function subscribeToNotifications(
  userId: string,
  onUpdate: (items: NotificationItem[]) => void
): Unsubscribe {
  const db = requireDb();
  const q = query(collection(db, "users", userId, "notifications"));
  return onSnapshot(q, (snap) => {
    const items = snap.docs
      .map((d) => ({ id: d.id, ...(d.data() as Omit<NotificationItem, "id">) }))
      .sort((a, b) => {
        const tA = a.createdAt?.toMillis?.() ?? 0;
        const tB = b.createdAt?.toMillis?.() ?? 0;
        return tB - tA;
      });
    onUpdate(items);
  });
}

export async function setNotificationStatus(
  userId: string,
  notificationId: string,
  status: NotificationStatus
): Promise<void> {
  const db = requireDb();
  await updateDoc(doc(db, "users", userId, "notifications", notificationId), { status });
}

export async function markAllNotificationsRead(userId: string, unreadIds: string[]): Promise<void> {
  if (unreadIds.length === 0) return;
  const db = requireDb();
  const batch = writeBatch(db);
  for (const id of unreadIds) {
    batch.update(doc(db, "users", userId, "notifications", id), { status: "read" });
  }
  await batch.commit();
}
