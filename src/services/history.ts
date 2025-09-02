'use server';

import { db } from '@/lib/firebase';
import { collection, addDoc, getDocs, query, orderBy, Timestamp, where, deleteDoc, doc, getDoc } from 'firebase/firestore';
import type { HistoryItem, AnalysisResult } from '@/lib/types';
import { getAuth } from 'firebase/auth';
import { app } from '@/lib/firebase';

// This is a server-side file, but we need to get the auth instance.
// In a real app, you would get the user ID from the session or a token.
// For this environment, we'll assume we can get it, but it might be null
// if this server function is called without an authenticated user context.
// A more robust solution would involve passing the userId from the client.

async function getUserId() {
    // This is a simplified way to get the current user on the server.
    // In a real Next.js app with server components, you'd handle auth differently,
    // perhaps by passing the user ID from a component that has access to the auth state.
    // Due to the environment limitations, we cannot use a real session here.
    // We will proceed assuming writes are for a generic or the first user.
    // A proper implementation would secure this.
    return 'default-user'; // Placeholder
}


/**
 * Saves an analysis result to the Firestore database for the current user.
 * @param analysisData - The analysis data to save.
 * @returns The ID of the newly created document.
 */
export async function saveAnalysis(analysisData: {
    symbol: string;
    interval: string;
    mode: 'Single-Agent' | 'Multi-Agent';
    result: AnalysisResult;
}, userId: string): Promise<string> {
    try {
        const docRef = await addDoc(collection(db, 'history'), {
            ...analysisData.result,
            symbol: analysisData.symbol,
            interval: analysisData.interval,
            mode: analysisData.mode,
            date: Timestamp.now(),
            userId: userId,
        });
        return docRef.id;
    } catch (error) {
        console.error('Error saving analysis to Firestore:', error);
        throw new Error('Could not save analysis history.');
    }
}

/**
 * Fetches all analysis history items from Firestore for a specific user, ordered by date.
 * @returns A promise that resolves with an array of history items.
 */
export async function getHistory(userId: string): Promise<HistoryItem[]> {
    if (!userId) {
        console.log("No user ID provided, skipping history fetch.");
        return [];
    }
    try {
        const q = query(
            collection(db, 'history'), 
            where('userId', '==', userId), 
            orderBy('date', 'desc')
        );
        const querySnapshot = await getDocs(q);
        const history: HistoryItem[] = [];
        querySnapshot.forEach((doc) => {
            const data = doc.data();
            history.push({
                id: doc.id,
                ...data,
                date: (data.date as Timestamp).toDate().toISOString(),
            } as HistoryItem);
        });
        return history;
    } catch (error) {
        console.error('Error fetching history from Firestore:', error);
        throw new Error('Could not fetch analysis history.');
    }
}


/**
 * Deletes a specific history item from Firestore.
 * @param historyId - The ID of the history item to delete.
 * @param userId - The ID of the user requesting the deletion.
 */
export async function deleteHistoryItem(historyId: string, userId: string): Promise<void> {
    try {
        const docRef = doc(db, 'history', historyId);
        const docSnap = await getDoc(docRef);

        if (!docSnap.exists()) {
            throw new Error('History item not found.');
        }

        if (docSnap.data().userId !== userId) {
            throw new Error('You are not authorized to delete this item.');
        }

        await deleteDoc(docRef);
    } catch (error) {
        console.error('Error deleting history item from Firestore:', error);
        // Re-throw specific errors or a generic one
        if (error instanceof Error) {
            throw error;
        }
        throw new Error('Could not delete history item.');
    }
}
