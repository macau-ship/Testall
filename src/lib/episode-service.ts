"use server"

import { collection, getDocs, addDoc, doc, updateDoc, deleteDoc, DocumentData, QueryDocumentSnapshot, query, where, orderBy } from 'firebase/firestore';
import { db } from './firebase';
import type { Episode } from './definitions';
import { revalidatePath } from 'next/cache';

function docToEpisode(doc: QueryDocumentSnapshot<DocumentData, DocumentData>): Episode {
    const data = doc.data();
    return {
        id: doc.id,
        seriesId: data.seriesId,
        title: data.title,
        description: data.description,
        episodeNumber: data.episodeNumber,
        releaseDate: data.releaseDate,
        posterUrl: data.posterUrl || 'https://placehold.co/400x225.png',
        videoSources: data.videoSources || [],
        downloadLinks: data.downloadLinks || [],
    };
}

export async function getEpisodes(seriesId: string): Promise<Episode[]> {
    const q = query(collection(db, 'episodes'), where('seriesId', '==', seriesId), orderBy('episodeNumber', 'asc'));
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map(docToEpisode);
}

export async function addEpisode(episode: Partial<Omit<Episode, 'id'>>) {
    try {
        await addDoc(collection(db, 'episodes'), episode);
        revalidatePath('/episodes');
        return { success: true };
    } catch (error) {
        console.error("Error adding document: ", error);
        return { success: false, error: 'Failed to add episode.' };
    }
}

export async function updateEpisode(id: string, episode: Partial<Omit<Episode, 'id'>>) {
    try {
        const episodeRef = doc(db, 'episodes', id);
        await updateDoc(episodeRef, episode);
        revalidatePath('/episodes');
         return { success: true };
    } catch (error) {
        console.error("Error updating document: ", error);
        return { success: false, error: 'Failed to update episode.' };
    }
}

export async function deleteEpisode(id: string) {
    try {
        await deleteDoc(doc(db, 'episodes', id));
        revalidatePath('/episodes');
        return { success: true };
    } catch (error) {
        console.error("Error deleting document: ", error);
        return { success: false, error: 'Failed to delete episode.' };
    }
}
