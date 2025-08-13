
"use server"

import { collection, getDocs, doc, updateDoc, setDoc, DocumentData, QueryDocumentSnapshot } from 'firebase/firestore';
import { db } from './firebase';
import type { User } from './definitions';
import { revalidatePath } from 'next/cache';

function docToUser(doc: QueryDocumentSnapshot<DocumentData, DocumentData>): User {
    const data = doc.data();
    return {
        id: doc.id,
        name: data.name,
        email: data.email,
        role: data.role,
        avatarUrl: data.avatarUrl,
    };
}

export async function getUsers(): Promise<User[]> {
    try {
        const querySnapshot = await getDocs(collection(db, 'users'));
        return querySnapshot.docs.map(docToUser);
    } catch (error) {
        console.error("Error getting users: ", error);
        return [];
    }
}

export async function updateUserRole(id: string, role: 'Admin' | 'Editor' | 'Viewer') {
    try {
        const userRef = doc(db, 'users', id);
        await updateDoc(userRef, { role });
        revalidatePath('/users');
        return { success: true };
    } catch (error) {
        console.error("Error updating user role: ", error);
        return { success: false, error: 'Failed to update user role.' };
    }
}
