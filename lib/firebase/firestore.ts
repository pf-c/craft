import {
  getFirestore,
  collection,
  addDoc,
  getDocs,
  serverTimestamp,
} from "firebase/firestore"
import { firebaseApp } from "./client"
import { COLLECTIONS } from "./collections"
import type { AppBlueprint } from "@/lib/schemas/composite.schema"

export const db = getFirestore(firebaseApp)

export async function saveGeneration(
  userId: string,
  prompt: string,
  blueprint: AppBlueprint,
  repairLog: unknown[]
) {
  return addDoc(collection(db, COLLECTIONS.GENERATIONS), {
    userId,
    prompt,
    blueprint,
    repairLog,
    createdAt: serverTimestamp(),
  })
}

export async function getGenerations(userId: string) {
  const snap = await getDocs(collection(db, COLLECTIONS.GENERATIONS))
  return snap.docs
    .map((d) => ({ id: d.id, ...d.data() }))
    .filter((d: Record<string, unknown>) => d.userId === userId)
}
