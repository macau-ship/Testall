// This file is not used in the app yet.
"use server"

import { collection, getDocs, addDoc, doc, updateDoc, deleteDoc, DocumentData, QueryDocumentSnapshot, query, where } from 'firebase/firestore';
import { db } from './firebase';
import type { Content } from './definitions';
import { revalidatePath } from 'next/cache';

function docToContent(doc: QueryDocumentSnapshot<DocumentData, DocumentData>): Content {
    const data = doc.data();
    return {
        id: doc.id,
        title: data.title,
        description: data.description,
        type: data.type,
        genres: data.genres || [],
        releaseDate: data.releaseDate,
        tags: data.tags || [],
        posterUrl: data.posterUrl || 'https://placehold.co/300x450.png',
        backdropUrl: data.backdropUrl || '',
        cast: data.cast || [],
        director: data.director || '',
        country: data.country || '',
        year: data.year || (data.releaseDate ? new Date(data.releaseDate).getFullYear() : 0),
        duration: data.duration || 0,
        rating: data.rating || 0,
        ageRating: data.ageRating || 'N/A',
        trailerUrl: data.trailerUrl || '',
        isFeatured: data.isFeatured || false,
        tmdbId: data.tmdbId,
        videoSources: data.videoSources || [],
        downloadLinks: data.downloadLinks || [],
    };
}

export async function getContent(): Promise<Content[]> {
    const querySnapshot = await getDocs(collection(db, 'content'));
    return querySnapshot.docs.map(docToContent);
}

export async function addContent(content: Omit<Content, 'id'>) {
    try {
        const docRef = await addDoc(collection(db, 'content'), content);
        revalidatePath('/content');
        revalidatePath('/categories');
        return { success: true, id: docRef.id };
    } catch (error) {
        console.error("Error adding document: ", error);
        return { success: false, error: 'Failed to add content.' };
    }
}

export async function updateContent(id: string, content: Partial<Omit<Content, 'id'>>) {
    try {
        const contentRef = doc(db, 'content', id);
        await updateDoc(contentRef, content);
        revalidatePath('/content');
         return { success: true };
    } catch (error) {
        console.error("Error updating document: ", error);
        return { success: false, error: 'Failed to update content.' };
    }
}

export async function deleteContent(id: string) {
    try {
        await deleteDoc(doc(db, 'content', id));
        revalidatePath('/content');
        return { success: true };
    } catch (error) {
        console.error("Error deleting document: ", error);
        return { success: false, error: 'Failed to delete content.' };
    }
}
