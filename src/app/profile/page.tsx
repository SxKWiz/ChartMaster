"use client";

import { useState } from 'react';
import { useAuth } from '@/hooks/use-auth';
import { useToast } from '@/hooks/use-toast';
import { updatePassword as firebaseUpdatePassword, reauthenticateWithCredential, EmailAuthProvider } from 'firebase/auth';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Loader2 } from 'lucide-react';
import { deleteUserData } from '@/services/history';

export default function ProfilePage() {
  const { user, signOut } = useAuth();
  const { toast } = useToast();

  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [currentPassword, setCurrentPassword] = useState('');

  const [isUpdating, setIsUpdating] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isReauthOpen, setIsReauthOpen] = useState(false);
  const [actionToConfirm, setActionToConfirm] = useState<'password' | 'delete' | null>(null);

  const handleUpdatePassword = async () => {
    if (!user) return;
    if (newPassword !== confirmPassword) {
      toast({ variant: 'destructive', title: 'Error', description: 'Passwords do not match.' });
      return;
    }
    if (newPassword.length < 6) {
      toast({ variant: 'destructive', title: 'Error', description: 'Password must be at least 6 characters long.' });
      return;
    }

    setIsUpdating(true);
    try {
      if (user && user.providerData.some(p => p.providerId === 'password')) {
        setActionToConfirm('password');
        setIsReauthOpen(true);
      } else {
         toast({ variant: 'destructive', title: 'Error', description: "Password can only be changed for email/password accounts." });
      }
    } catch (error: any) {
      toast({ variant: 'destructive', title: 'Error', description: error.message });
      setIsUpdating(false);
    }
  };
  
  const handleDeleteAccount = async () => {
    if (!user) return;
    
    setIsDeleting(true);
    try {
       if (user && user.providerData.some(p => p.providerId === 'password')) {
            setActionToConfirm('delete');
            setIsReauthOpen(true);
        } else {
            toast({ variant: 'destructive', title: 'Error', description: "Account deletion for social logins is not supported yet." });
        }
    } catch (error: any) {
        toast({ variant: 'destructive', title: 'Error', description: error.message });
        setIsDeleting(false);
    }
  };

  const handleReauthenticateAndProceed = async () => {
    if (!user || !actionToConfirm || !currentPassword) {
        toast({variant: 'destructive', title: 'Error', description: 'Current password is required.'});
        return;
    }

    const credential = EmailAuthProvider.credential(user.email!, currentPassword);

    try {
        await reauthenticateWithCredential(user, credential);
        
        // Re-authentication successful, now proceed with the original action
        if (actionToConfirm === 'password') {
            await firebaseUpdatePassword(user, newPassword);
            toast({ title: 'Success', description: 'Your password has been updated.' });
            setNewPassword('');
            setConfirmPassword('');
        } else if (actionToConfirm === 'delete') {
            await deleteUserData(user.uid); // Delete Firestore data
            await user.delete(); // Delete Firebase Auth user
            toast({ title: 'Success', description: 'Your account has been permanently deleted.' });
            await signOut(); // Sign the user out
        }
    } catch (error: any) {
        toast({ variant: 'destructive', title: 'Authentication Failed', description: error.code === 'auth/wrong-password' ? 'Incorrect password.' : error.message });
    } finally {
        setIsReauthOpen(false);
        setCurrentPassword('');
        setActionToConfirm(null);
        setIsUpdating(false);
        setIsDeleting(false);
    }
  }


  return (
    <div className="p-4 md:p-6 space-y-6">
      <header>
        <h1 className="text-3xl font-bold tracking-tight">Profile</h1>
        <p className="text-muted-foreground">Manage your account settings.</p>
      </header>

      <Card>
        <CardHeader>
          <CardTitle>Change Password</CardTitle>
          <CardDescription>
            Enter a new password for your account. This only works for accounts created with email and password.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="new-password">New Password</Label>
            <Input 
              id="new-password" 
              type="password" 
              value={newPassword} 
              onChange={(e) => setNewPassword(e.target.value)} 
              disabled={isUpdating}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="confirm-password">Confirm New Password</Label>
            <Input 
              id="confirm-password" 
              type="password" 
              value={confirmPassword} 
              onChange={(e) => setConfirmPassword(e.target.value)} 
              disabled={isUpdating}
            />
          </div>
          <Button onClick={handleUpdatePassword} disabled={isUpdating || !newPassword || !confirmPassword}>
            {isUpdating && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Update Password
          </Button>
        </CardContent>
      </Card>

      <Card className="border-destructive">
        <CardHeader>
          <CardTitle className="text-destructive">Delete Account</CardTitle>
          <CardDescription>
            Permanently delete your account and all associated data. This action cannot be undone.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="destructive" disabled={isDeleting}>
                {isDeleting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Delete My Account
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                <AlertDialogDescription>
                  This will permanently delete your account, analysis history, and settings. This action cannot be undone.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction onClick={handleDeleteAccount} className="bg-destructive hover:bg-destructive/90">
                  Yes, delete my account
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </CardContent>
      </Card>


      <Dialog open={isReauthOpen} onOpenChange={setIsReauthOpen}>
        <DialogContent>
            <DialogHeader>
                <DialogTitle>Confirm Your Identity</DialogTitle>
                <DialogDescription>For your security, please enter your current password to proceed.</DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
                <div className="space-y-2">
                    <Label htmlFor="current-password">Current Password</Label>
                    <Input 
                        id="current-password"
                        type="password"
                        value={currentPassword}
                        onChange={(e) => setCurrentPassword(e.target.value)}
                    />
                </div>
            </div>
            <DialogFooter>
                <Button variant="outline" onClick={() => setIsReauthOpen(false)}>Cancel</Button>
                <Button onClick={handleReauthenticateAndProceed} disabled={!currentPassword}>Confirm</Button>
            </DialogFooter>
        </DialogContent>
      </Dialog>

    </div>
  );
}
