export { initializeApp } from 'firebase/app';
export {
  browserLocalPersistence, createUserWithEmailAndPassword, getIdToken, initializeAuth,
  onAuthStateChanged, reload, sendEmailVerification, sendPasswordResetEmail,
  signInWithEmailAndPassword, signOut,
} from 'firebase/auth';
export { collection, doc, getDocs, getFirestore, runTransaction, setLogLevel } from 'firebase/firestore/lite';
