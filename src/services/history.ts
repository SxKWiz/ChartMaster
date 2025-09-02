'use server';

import { db } from '@/lib/firebase';
import { collection, addDoc, getDocs, query, orderBy, Timestamp, where, deleteDoc, doc, getDoc, writeBatch } from 'firebase/firestore';
import type { HistoryItem, AnalysisResult } from '@/lib/types';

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


/**
 * Deletes all data associated with a user from Firestore.
 * @param userId - The ID of the user whose data should be deleted.
 */
export async function deleteUserData(userId: string): Promise<void> {
    if (!userId) return;

    const batch = writeBatch(db);

    // Delete analysis history
    const historyQuery = query(collection(db, 'history'), where('userId', '==', userId));
    const historySnapshot = await getDocs(historyQuery);
    historySnapshot.forEach(doc => {
        batch.delete(doc.ref);
    });

    // Delete user settings
    const settingsRef = doc(db, 'userSettings', userId);
    batch.delete(settingsRef);
    
    await batch.commit();
}
