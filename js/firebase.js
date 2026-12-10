// Inicialización única de Firebase + funciones de datos (capa de persistencia).
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js";
import {
  getFirestore, doc, setDoc, getDocs, collection, serverTimestamp, writeBatch,
} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";
import {
  getAuth, signInWithEmailAndPassword, signOut, onAuthStateChanged,
} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";
import { firebaseConfig } from "./config.js";

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
export const auth = getAuth(app);

const COL = "feedback";

/** Guarda en un solo lote el feedback de varios estudiantes (id determinista: reenviar = actualizar). */
export async function saveFeedback(subject, teacher, entries) {
  const batch = writeBatch(db);
  for (const { student, fields } of entries) {
    batch.set(
      doc(db, COL, `${subject}__${student.id}`),
      { subject, teacher, studentId: student.id, studentName: student.name, ...fields, updatedAt: serverTimestamp() },
      { merge: true } // solo escribe los campos llenados
    );
  }
  await batch.commit();
}

/** Lee todo el feedback (requiere sesión de administrador). */
export async function loadAllFeedback() {
  const snap = await getDocs(collection(db, COL));
  return snap.docs.map((d) => d.data());
}

/** Texto original del informe (colección privada "base"). */
export async function loadBase() {
  const snap = await getDocs(collection(db, "base"));
  return Object.fromEntries(snap.docs.map((d) => [d.id, d.data()]));
}

/** Carga única: sube original.json (lista de {id, tag, original}). */
export async function seedBase(list) {
  const batch = writeBatch(db);
  list.forEach((s) => batch.set(doc(db, "base", s.id), s));
  await batch.commit();
}

export const login = (email, pass) => signInWithEmailAndPassword(auth, email, pass);
export const logout = () => signOut(auth);
export const onUser = (cb) => onAuthStateChanged(auth, cb);
