/**
 * Script para crear el usuario admin en Firestore
 * Ejecutar: npx ts-node scripts/init-admin.ts
 * O agregar a package.json: "init-admin": "ts-node scripts/init-admin.ts"
 */

import { initializeApp } from "firebase/app";
import { getFirestore, collection, getDocs, addDoc, query, where } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyD0btzhqiRXWiO3vN2GWImvkdbL-zSIDQA",
  authDomain: "aglmanage.firebaseapp.com",
  projectId: "aglmanage",
  storageBucket: "aglmanage.firebasestorage.app",
  messagingSenderId: "794345988649",
  appId: "1:794345988649:web:009f5fdc7526ab8296f238",
  measurementId: "G-NHX61Q7VF1"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

async function initAdmin() {
  console.log("Verificando si existe usuario admin...");

  const usersRef = collection(db, "users");
  const q = query(usersRef, where("username", "==", "admin"));
  const snapshot = await getDocs(q);

  if (!snapshot.empty) {
    console.log("Usuario admin ya existe en Firestore.");
    return;
  }

  console.log("Creando usuario admin...");

  const adminUser = {
    name: "Administrador",
    username: "admin",
    password: "admin",
    role: "admin"
  };

  const docRef = await addDoc(usersRef, adminUser);
  console.log("Usuario admin creado con ID:", docRef.id);
  console.log("Credenciales: admin / admin");
}

initAdmin()
  .then(() => {
    console.log("Proceso completado.");
    process.exit(0);
  })
  .catch((error) => {
    console.error("Error:", error);
    process.exit(1);
  });
