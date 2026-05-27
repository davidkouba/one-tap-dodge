// ── Firebase initialization ───────────────────────────────────
// This file initializes the Firebase app and exports shared instances.
// Replace the firebaseConfig values with your actual Firebase project config.
//
// To get your config:
//   1. Go to Firebase Console → Project Settings → General
//   2. Scroll to "Your apps" → Web app → Config snippet
//   3. Paste the values below

import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAnalytics, isSupported } from "firebase/analytics";


const firebaseConfig = {
  apiKey: "AIzaSyB-WgRF5xzGRPIF6jYWiT9iaq0QcqpiJx4",
  authDomain: "onetapdodgenew.firebaseapp.com",
  projectId: "onetapdodgenew",
  storageBucket: "onetapdodgenew.firebasestorage.app",
  messagingSenderId: "298632203117",
  appId: "1:298632203117:web:c737818a8aaf2a9667e864",
  measurementId: "G-H70Q5L974K"
};
// ── Initialize Firebase ──────────────────────────────────────
const app = initializeApp(firebaseConfig);

// ── Firestore (cloud save) ───────────────────────────────────
export const db = getFirestore(app);

// ── Analytics (optional — only loads in supported browsers) ──
// isSupported() returns false in SSR / some mobile webviews
let analytics = null;
isSupported().then((yes) => {
  if (yes) analytics = getAnalytics(app);
}).catch(() => {});

export function getAnalyticsInstance() {
  return analytics;
}

export default app;
