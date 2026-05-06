import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

// القيم مأخوذة من صورتك لربط موقعك بمشروع Lawyer
const firebaseConfig = {
  apiKey: "AIzaSyCDjigSnKKUfsKWa9fPP9DE2JB0HDdVX4I",
  authDomain: "lawyer-3adae.firebaseapp.com",
  projectId: "lawyer-3adae",
  storageBucket: "lawyer-3adae.appspot.com",
  messagingSenderId: "356494621559",
  appId: "1:356494621559:web:d6c3885a2e45dd738c3f72",
  measurementId: "G-RKY718R5Z0"
};

// تشغيل Firebase
const app = initializeApp(firebaseConfig);

// تصدير الأدوات لكي نستخدمها في صفحة تسجيل الدخول والقضايا
export const auth = getAuth(app);
export const db = getFirestore(app);
