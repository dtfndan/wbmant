import { NextResponse } from 'next/server';
import { db } from '@/lib/firebase';
import { collection, getDocs, addDoc, query, where } from 'firebase/firestore';

export async function GET() {
  try {
    const usersRef = collection(db, "users");

    // Check if admin already exists
    const q = query(usersRef, where("username", "==", "admin"));
    const snapshot = await getDocs(q);

    if (!snapshot.empty) {
      return NextResponse.json({
        success: true,
        message: "Usuario admin ya existe en Firestore",
        exists: true
      });
    }

    // Create admin user
    const adminUser = {
      name: "Administrador",
      username: "admin",
      password: "admin",
      role: "admin"
    };

    const docRef = await addDoc(usersRef, adminUser);

    return NextResponse.json({
      success: true,
      message: "Usuario admin creado exitosamente",
      id: docRef.id,
      credentials: "admin / admin"
    });

  } catch (error: any) {
    return NextResponse.json({
      success: false,
      error: error.message
    }, { status: 500 });
  }
}
