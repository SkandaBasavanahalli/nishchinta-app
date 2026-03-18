import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyAfc9crjM4a5YP9r1c7Gn1ShFCtWZ_kk5o",
  authDomain: "nishchinta-demo.firebaseapp.com",
  projectId: "nishchinta-demo",
  storageBucket: "nishchinta-demo.firebasestorage.app",
  messagingSenderId: "10776273411",
  appId: "1:10776273411:web:1c7866b613c17f2baf2436"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
