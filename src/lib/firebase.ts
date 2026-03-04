import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
import { getAuth, GoogleAuthProvider } from "firebase/auth";
import { getDatabase } from "firebase/database";

const firebaseConfig = {
    apiKey: "AIzaSyCbuACwPYT8mUhIx5czGkWkM9WF4jB4whc",
    authDomain: "dukaan-be1a4.firebaseapp.com",
    projectId: "dukaan-be1a4",
    storageBucket: "dukaan-be1a4.firebasestorage.app",
    messagingSenderId: "937744973052",
    appId: "1:937744973052:web:099582454ee542fdcbab79",
    measurementId: "G-6N6GF3KDQW",
    databaseURL: "https://dukaan-be1a4-default-rtdb.firebaseio.com/"
};

export const app = initializeApp(firebaseConfig);
export const analytics = getAnalytics(app);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
export const db = getDatabase(app);
