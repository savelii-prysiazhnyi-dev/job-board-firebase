import { createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut } from "firebase/auth";
import { doc, getDoc, serverTimestamp, setDoc } from "firebase/firestore";
import { auth, firestore } from "../lib/firebase.ts";
import { UserProfile } from "../types/models.ts";

function requireFirebase() {
  if (!auth || !firestore) {
    throw new Error("Firebase is not configured. Check your .env file.");
  }
  return { auth, firestore };
}

export async function registerUser(
  name: string,
  email: string,
  password: string
): Promise<UserProfile> {
  const { auth: fbAuth, firestore: db } = requireFirebase();
  const normalizedEmail = email.trim().toLowerCase();
  const trimmedName = name.trim();

  const credential = await createUserWithEmailAndPassword(fbAuth, normalizedEmail, password);
  const uid = credential.user.uid;

  const profileData = {
    name: trimmedName,
    email: normalizedEmail,
    role: "user" as const,
    status: "approved" as const,
    phoneNumber: "",
    portfolio: "",
    carrierObjective: "",
    skills: [] as string[],
    education: [],
    experience: [],
    createdAt: serverTimestamp(),
  };

  await setDoc(doc(db, "users", uid), profileData);

  return {
    id: uid,
    ...profileData,
    createdAt: null,
  };
}

export async function loginUser(email: string, password: string): Promise<UserProfile> {
  const { auth: fbAuth, firestore: db } = requireFirebase();
  const credential = await signInWithEmailAndPassword(fbAuth, email.trim().toLowerCase(), password);
  const snap = await getDoc(doc(db, "users", credential.user.uid));

  if (!snap.exists()) {
    throw new Error("User profile not found in Firestore");
  }

  const profile = { id: snap.id, ...(snap.data() as Omit<UserProfile, "id">) };
  if (profile.status === "suspended") {
    await signOut(fbAuth);
    throw new Error("This account has been suspended by an administrator");
  }

  return profile;
}

export async function logoutUser(): Promise<void> {
  if (!auth) return;
  await signOut(auth);
}

export async function fetchUserProfile(uid: string): Promise<UserProfile | null> {
  if (!firestore) return null;
  const snap = await getDoc(doc(firestore, "users", uid));
  if (!snap.exists()) return null;
  return { id: snap.id, ...(snap.data() as Omit<UserProfile, "id">) };
}
