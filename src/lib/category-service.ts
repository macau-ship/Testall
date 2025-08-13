"use server"

import { collection, getDocs, addDoc, doc, updateDoc, deleteDoc, DocumentData, QueryDocumentSnapshot } from 'firebase/firestore';
import { db } from './firebase';
import type { Category } from './definitions';
import { revalidatePath } from 'next/cache';

function docToCategory(doc: QueryDocumentSnapshot<DocumentData, DocumentData>): Category {
    const data = doc.data();
    return {
        id: doc.id,
        name: data.name,
        description: data.description,
        type: data.type,
    };
}

export async function getCategories(): Promise<Category[]> {
    const querySnapshot = await getDocs(collection(db, 'categories'));
    return querySnapshot.docs.map(docToCategory);
}

export async function addCategory(category: Omit<Category, 'id'>) {
    try {
        await addDoc(collection(db, 'categories'), category);
        revalidatePath('/categories');
        revalidatePath('/content');
        return { success: true };
    } catch (error) {
        console.error("Error adding document: ", error);
        return { success: false, error: 'Failed to add category.' };
    }
}

export async function updateCategory(id: string, category: Partial<Omit<Category, 'id'>>) {
    try {
        const categoryRef = doc(db, 'categories', id);
        await updateDoc(categoryRef, category);
        revalidatePath('/categories');
        revalidatePath('/content');
         return { success: true };
    } catch (error) {
        console.error("Error updating document: ", error);
        return { success: false, error: 'Failed to update category.' };
    }
}

export async function deleteCategory(id: string) {
    try {
        await deleteDoc(doc(db, 'categories', id));
        revalidatePath('/categories');
        revalidatePath('/content');
        return { success: true };
    } catch (error) {
        console.error("Error deleting document: ", error);
        return { success: false, error: 'Failed to delete category.' };
    }
}
