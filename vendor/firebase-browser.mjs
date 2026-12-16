export { initializeApp } from 'firebase/app';
export {
  browserLocalPersistence, browserPopupRedirectResolver, createUserWithEmailAndPassword,
  getIdToken, GoogleAuthProvider, initializeAuth,
  onAuthStateChanged, reload, sendEmailVerification, sendPasswordResetEmail,
  signInWithEmailAndPassword, signInWithPopup, signOut, updatePassword,
} from 'firebase/auth';
export { collection, doc, getDocs, getFirestore, runTransaction, setLogLevel } from 'firebase/firestore/lite';
