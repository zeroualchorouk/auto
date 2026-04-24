import { db } from './firebase';
import { 
  collection, 
  getDocs, 
  getDoc, 
  doc, 
  addDoc, 
  query, 
  where, 
  orderBy, 
  Timestamp,
  serverTimestamp,
  onSnapshot,
  updateDoc,
  deleteDoc,
  setDoc
} from 'firebase/firestore';
import { Employee, Review } from './types';

// Collection references
const EMPLOYEES_COLLECTION = 'employees';
const REVIEWS_COLLECTION = 'feedback';

// --- Employees ---

export async function getFirestoreEmployees(): Promise<Employee[]> {
  const defaults: Employee[] = [
    { id: 'mahdi', name: 'مهدي', role: 'Sales Consultant', department: 'Sales', isActive: true, joinDate: '2023-01-01' },
    { id: 'moumen', name: 'مؤمن', role: 'Sales Consultant', department: 'Sales', isActive: true, joinDate: '2023-01-01' },
    { id: 'sid_ahmed', name: 'سيد أحمد', role: 'Sales Consultant', department: 'Sales', isActive: true, joinDate: '2023-01-01' },
    { id: 'other', name: 'موظف آخر', role: 'Consultant', department: 'General', isActive: true, joinDate: '2023-01-01' },
  ];
  
  try {
    const querySnapshot = await getDocs(collection(db, EMPLOYEES_COLLECTION));
    if (querySnapshot.empty) return defaults;
    
    return querySnapshot.docs.map((doc: any) => ({
      id: doc.id,
      ...doc.data()
    } as Employee));
  } catch (error) {
    console.warn('Firestore employee fetch failed returning defaults:', error);
    return defaults;
  }
}

export async function getFirestoreEmployee(id: string): Promise<Employee | null> {
  const docSnap = await getDoc(doc(db, EMPLOYEES_COLLECTION, id));
  if (docSnap.exists()) {
    return { id: docSnap.id, ...docSnap.data() } as Employee;
  }
  return null;
}

// --- Employee CRUD (Admin) ---

export async function createFirestoreEmployee(data: { name: string; role?: string }): Promise<string> {
  const employeeData = {
    name: data.name,
    role: data.role || 'مستشار المبيعات',
    department: 'Sales',
    isActive: true,
    joinDate: new Date().toISOString().split('T')[0],
    createdAt: serverTimestamp(),
  };
  const docRef = await addDoc(collection(db, EMPLOYEES_COLLECTION), employeeData);
  return docRef.id;
}

export async function updateFirestoreEmployee(id: string, data: { name?: string; role?: string }): Promise<void> {
  const docRef = doc(db, EMPLOYEES_COLLECTION, id);
  await updateDoc(docRef, data);
}

export async function deleteFirestoreEmployee(id: string): Promise<void> {
  const docRef = doc(db, EMPLOYEES_COLLECTION, id);
  await deleteDoc(docRef);
}

export function subscribeToEmployees(callback: (employees: Employee[]) => void) {
  const q = collection(db, EMPLOYEES_COLLECTION);
  return onSnapshot(q, (snapshot) => {
    const employees = snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    } as Employee));
    callback(employees);
  }, (error) => {
    console.error('Error in employees subscription:', error);
  });
}

// --- Reviews ---

const MOCK_REVIEWS_KEY = 'automaster_mock_reviews';

export async function getFirestoreReviews(employeeName?: string): Promise<Review[]> {
  try {
    let q = collection(db, REVIEWS_COLLECTION) as any;
    
    if (employeeName) {
      q = query(q, where('employeeName', '==', employeeName), orderBy('createdAt', 'desc'));
    } else {
      q = query(q, orderBy('createdAt', 'desc'));
    }

    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map((doc: any) => {
      const data = doc.data();
      return {
        id: doc.id,
        ...data,
        createdAt: data.createdAt instanceof Timestamp 
          ? data.createdAt.toDate().toISOString() 
          : data.createdAt || new Date().toISOString()
      } as Review;
    });
  } catch (error) {
    console.warn('Firestore fetch failed, falling back to localStorage:', error);
    const mockData = typeof window !== 'undefined' ? localStorage.getItem(MOCK_REVIEWS_KEY) : null;
    const reviews: Review[] = mockData ? JSON.parse(mockData) : [];
    if (employeeName) {
       return reviews.filter(r => r.employeeName === employeeName).sort((a,b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    }
    return reviews.sort((a,b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }
}

export function subscribeToReviews(callback: (reviews: Review[]) => void, employeeName?: string) {
  let q = collection(db, REVIEWS_COLLECTION) as any;
  if (employeeName) {
    q = query(q, where('employeeName', '==', employeeName), orderBy('createdAt', 'desc'));
  } else {
    q = query(q, orderBy('createdAt', 'desc'));
  }

  return onSnapshot(q, (querySnapshot: any) => {
    const reviews = querySnapshot.docs.map((doc: any) => {
      const data = doc.data();
      return {
        id: doc.id,
        ...data,
        createdAt: data.createdAt instanceof Timestamp 
          ? data.createdAt.toDate().toISOString() 
          : data.createdAt || new Date().toISOString()
      } as Review;
    });
    callback(reviews);
  }, (error: any) => {
    console.error("Error in reviews subscription:", error);
  });
}

export async function createFirestoreReview(review: Omit<Review, 'id' | 'createdAt'>): Promise<string> {
  try {
    const docRef = await addDoc(collection(db, REVIEWS_COLLECTION), {
      ...review,
      createdAt: serverTimestamp()
    });
    return docRef.id;
  } catch (error) {
    console.error('Firestore submission failed, falling back to local storage:', error);
    const mockData = localStorage.getItem(MOCK_REVIEWS_KEY);
    const reviews = mockData ? JSON.parse(mockData) : [];
    const newReview = {
      ...review,
      id: `local_${Date.now()}`,
      createdAt: new Date().toISOString()
    };
    reviews.push(newReview);
    localStorage.setItem(MOCK_REVIEWS_KEY, JSON.stringify(reviews));
    return newReview.id;
  }
}

// --- Seeding (for initial migration) ---
// Note: This is a helper function to populate Firestore if it's empty
export async function seedFirestore(employees: Employee[], reviews: Review[]) {
  const existing = await getFirestoreEmployees();
  if (existing.length > 0) return; // Already seeded

  console.log('Seeding Firestore with initial AutoMaster data...');
  
  for (const emp of employees) {
    const { id, ...empData } = emp;
    await addDoc(collection(db, EMPLOYEES_COLLECTION), empData);
  }

  for (const review of reviews) {
    const { id, ...reviewData } = review;
    await addDoc(collection(db, REVIEWS_COLLECTION), {
      ...reviewData,
      createdAt: serverTimestamp()
    });
  }
}
