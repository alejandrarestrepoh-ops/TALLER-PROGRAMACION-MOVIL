import { initializeApp, getApp, getApps } from "firebase/app";
import { getFirestore } from "firebase/firestore"; // Necesario para las prendas
import { getAuth } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyAd7_Zqzpkn6ROnMTHzbb07zCDH5vL9jH4",
  authDomain: "tiendaropaapp-eae8b.firebaseapp.com",
  projectId: "tiendaropaapp-eae8b",
  storageBucket: "tiendaropaapp-eae8b.firebasestorage.app",
  messagingSenderId: "961704003810",
  appId: "1:961704003810:web:d4c3f272047a86cbd736bb",
  measurementId: "G-W15PDVRRBX"
};

// Inicialización oficial según la página
const app = getApps().length? getApp(): initializeApp(firebaseConfig);
const db = getFirestore(app);
const auth = getAuth(app);

// Exportamos solo lo que los otros archivos necesitan
export { app, db, auth };