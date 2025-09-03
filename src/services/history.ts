'use server';

import { db } from '@/lib/firebase';
import { collection, addDoc, getDocs, query, orderBy, Timestamp, where, deleteDoc, doc, getDoc, writeBatch, limit, startAfter, DocumentSnapshot } from 'firebase/firestore';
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
 * Fetches analysis history items from Firestore for a specific user, with pagination.
 * @param userId - The ID of the user.
 * @param pageLimit - The number of items to fetch per page.
 * @param lastVisible - The last document snapshot from the previous fetch to use for pagination.
 * @returns A promise that resolves with an object containing history items and the last visible document.
 */
export async function getHistory(
    userId: string, 
    pageLimit: number, 
    lastVisible: DocumentSnapshot | null = null
): Promise<{ history: HistoryItem[], lastVisible: DocumentSnapshot | null }> {
    if (!userId) {
        console.log("No user ID provided, skipping history fetch.");
        return { history: [], lastVisible: null };
    }
    try {
        const constraints = [
            where('userId', '==', userId), 
            orderBy('date', 'desc'),
            limit(pageLimit)
        ];

        if (lastVisible) {
            constraints.push(startAfter(lastVisible));
        }
        
        const q = query(collection(db, 'history'), ...constraints);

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

        const newLastVisible = querySnapshot.docs[querySnapshot.docs.length - 1] || null;

        return { history, lastVisible: newLastVisible };
    } catch (error: any) {
        console.error('Error fetching history from Firestore:', error);
        // It's very likely a missing index. Provide a helpful error message.
        if (error.code === 'failed-precondition') {
             throw new Error('Could not fetch analysis history. This usually means a database index is missing. Please check your Firestore index configuration.');
        }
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
