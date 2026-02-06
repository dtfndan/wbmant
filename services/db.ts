import { db } from '@/lib/firebase';
import { collection, addDoc, getDocs, updateDoc, doc, deleteDoc, query, where, orderBy, onSnapshot } from 'firebase/firestore';

// Types
export interface User {
  id?: string;
  name: string;
  username: string;
  password?: string; // Storing plain text as per artifact simpler logic, normally should hash
  role: 'admin' | 'employee';
  email?: string;
}

export interface Client {
  id?: string;
  company: string;
  address: string;
  contact: string;
  email?: string;
}

export interface Visit {
  id?: string;
  employee: string;
  client: string;
  location: string;
  date: string;
  time: string;
  services: string[];
  notes?: string;
  signed: boolean;
  signatureData?: string; // Base64 signature
  createdAt?: any;
}

// Collections
const USERS_COL = 'users';
const CLIENTS_COL = 'clients';
const VISITS_COL = 'visits';

export const UserService = {
  getAll: async () => {
    const q = query(collection(db, USERS_COL));
    const snapshot = await getDocs(q);
    return snapshot.docs.map(d => ({ id: d.id, ...d.data() } as User));
  },
  add: async (user: User) => {
    return await addDoc(collection(db, USERS_COL), user);
  },
  delete: async (id: string) => {
    return await deleteDoc(doc(db, USERS_COL, id));
  },
  login: async (username: string, pass: string) => {
    const q = query(collection(db, USERS_COL), where("username", "==", username));
    const snapshot = await getDocs(q);
    if (snapshot.empty) return null;
    
    const user = snapshot.docs[0].data() as User;
    // Simple password check (secure apps should use Firebase Auth)
    if (user.password === pass) return { id: snapshot.docs[0].id, ...user };
    return null;
  },
  getUserByUsername: async (username: string) => {
    const q = query(collection(db, USERS_COL), where("username", "==", username));
    const snapshot = await getDocs(q);
    if (snapshot.empty) return null;
    return { id: snapshot.docs[0].id, ...snapshot.docs[0].data() } as User;
  },
  update: async (id: string, user: Partial<User>) => {
    return await updateDoc(doc(db, USERS_COL, id), user);
  }
};

export const ClientService = {
  getAll: async () => {
    const q = query(collection(db, CLIENTS_COL), orderBy("company"));
    const snapshot = await getDocs(q);
    return snapshot.docs.map(d => ({ id: d.id, ...d.data() } as Client));
  },
  subscribe: (callback: (clients: Client[]) => void) => {
    const q = query(collection(db, CLIENTS_COL), orderBy("company"));
    return onSnapshot(q, (snapshot) => {
      callback(snapshot.docs.map(d => ({ id: d.id, ...d.data() } as Client)));
    });
  },
  add: async (client: Client) => {
    return await addDoc(collection(db, CLIENTS_COL), client);
  },
  update: async (id: string, client: Partial<Client>) => {
    return await updateDoc(doc(db, CLIENTS_COL, id), client);
  },
  delete: async (id: string) => {
    return await deleteDoc(doc(db, CLIENTS_COL, id));
  }
};

export const VisitService = {
  getAll: async () => {
    const q = query(collection(db, VISITS_COL), orderBy("date", "desc"));
    const snapshot = await getDocs(q);
    return snapshot.docs.map(d => ({ id: d.id, ...d.data() } as Visit));
  },
  subscribe: (callback: (visits: Visit[]) => void) => {
    const q = query(collection(db, VISITS_COL), orderBy("createdAt", "desc")); // Assuming we add timestamp
    return onSnapshot(q, (snapshot) => {
      callback(snapshot.docs.map(d => ({ id: d.id, ...d.data() } as Visit)));
    });
  },
  add: async (visit: Visit) => {
    return await addDoc(collection(db, VISITS_COL), { ...visit, createdAt: new Date() });
  }
};
