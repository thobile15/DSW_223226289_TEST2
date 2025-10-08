
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getDatabase } from "firebase/database";


const firebaseConfig = {
  apiKey: "AIzaSyBh_3OQN71A2GYWkCfuk0G6KuQBrJIX7V8",
  authDomain: "dsw-test2-223226289-3bfd9.firebaseapp.com",
  projectId: "dsw-test2-223226289-3bfd9",
  storageBucket: "dsw-test2-223226289-3bfd9.firebasestorage.app",
  messagingSenderId: "787605089567",
  appId: "1:787605089567:web:fbcb7123f5b9e3bcd8942a",
  databaseURL: "https://dsw-test2-223226289-3bfd9-default-rtdb.firebaseio.com"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getDatabase(app);
