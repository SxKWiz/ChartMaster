'use server';

import { db } from '@/lib/firebase';
import { collection, addDoc, getDocs, query, orderBy, Timestamp } from 'firebase/firestore';
import type { HistoryItem, AnalysisResult } from '@/lib/types';

/**
 * Saves an analysis result to the Firestore database.
 * @param analysisData - The analysis data to save.
 * @returns The ID of the newly created document.
 */
export async function saveAnalysis(analysisData: {
    symbol: string;
    interval: string;
    mode: 'Single-Agent' | 'Multi-Agent';
    result: AnalysisResult;
}): Promise<string> {
    try {
        const docRef = await addDoc(collection(db, 'history'), {
            ...analysisData.result,
            symbol: analysisData.symbol,
            interval: analysisData.interval,
            mode: analysisData.mode,
            date: Timestamp.now(),
        });
        return docRef.id;
    } catch (error) {
        console.error('Error saving analysis to Firestore:', error);
        throw new Error('Could not save analysis history.');
    }
}

/**
 * Fetches all analysis history items from Firestore, ordered by date.
 * @returns A promise that resolves with an array of history items.
 */
export async function getHistory(): Promise<HistoryItem[]> {
    try {
        const q = query(collection(db, 'history'), orderBy('date', 'desc'));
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
