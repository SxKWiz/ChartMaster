'use server';

import { db } from '@/lib/firebase';
import { doc, setDoc, getDoc, updateDoc } from 'firebase/firestore';

/**
 * Saves the user's theme preference to Firestore.
 * @param userId - The ID of the user.
 * @param theme - The theme to save ('light' or 'dark').
 */
export async function saveThemePreference(userId: string, theme: 'light' | 'dark'): Promise<void> {
    try {
        const userSettingsRef = doc(db, 'userSettings', userId);
        // Use setDoc with merge: true to create or update the document.
        await setDoc(userSettingsRef, { theme }, { merge: true });
    } catch (error) {
        console.error('Error saving theme preference:', error);
        throw new Error('Could not save theme preference.');
    }
}

/**
 * Retrieves the user's theme preference from Firestore.
 * @param userId - The ID of the user.
 * @returns The saved theme ('light' or 'dark') or null if not set.
 */
export async function getThemePreference(userId: string): Promise<'light' | 'dark' | null> {
    try {
        const userSettingsRef = doc(db, 'userSettings', userId);
        const docSnap = await getDoc(userSettingsRef);

        if (docSnap.exists() && docSnap.data().theme) {
            return docSnap.data().theme;
        }
        return null;
    } catch (error) {
        console.error('Error getting theme preference:', error);
        throw new Error('Could not get theme preference.');
    }
}
