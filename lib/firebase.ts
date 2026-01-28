import { initializeApp, getApps, getApp } from "firebase/app";
import { getAnalytics, isSupported } from "firebase/analytics";
import { getFirestore } from "firebase/firestore";

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyD0btzhqiRXWiO3vN2GWImvkdbL-zSIDQA",
  authDomain: "aglmanage.firebaseapp.com",
  projectId: "aglmanage",
  storageBucket: "aglmanage.firebasestorage.app",
  messagingSenderId: "794345988649",
  appId: "1:794345988649:web:009f5fdc7526ab8296f238",
  measurementId: "G-NHX61Q7VF1"
};

// Initialize Firebase
const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
const db = getFirestore(app);

// Initialize Analytics (only on client side)
let analytics;
if (typeof window !== 'undefined') {
  isSupported().then((supported) => {
    if (supported) {
      analytics = getAnalytics(app);
    }
  });
}

export { app, analytics, db };
