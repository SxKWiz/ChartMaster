"use client";

import { useState, useEffect } from 'react';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { getHistory, deleteHistoryItem } from '@/services/history';
import type { HistoryItem } from '@/lib/types';
import { AnalysisResultCard } from '@/components/analysis/analysis-result-card';
import { Loader2, AlertCircle, Trash2 } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { useAuth } from '@/hooks/use-auth';
import { useToast } from '@/hooks/use-toast';

export default function HistoryPage() {
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [selectedItem, setSelectedItem] = useState<HistoryItem | null>(null);
  const [itemToDelete, setItemToDelete] = useState<HistoryItem | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isDeleting, setIsDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { user } = useAuth();
  const { toast } = useToast();

  useEffect(() => {
    if (!user) {
      setIsLoading(false);
      setHistory([]);
      return;
    }
    
    const fetchHistory = async () => {
      setIsLoading(true);
      setError(null);
      try {
        const historyData = await getHistory(user.uid);
        setHistory(historyData);
      } catch (e: any) {
        setError(e.message || 'Failed to fetch analysis history.');
      } finally {
        setIsLoading(false);
      }
    };
    fetchHistory();
  }, [user]);

  const handleDelete = async () => {
    if (!itemToDelete || !user) return;
    
    setIsDeleting(true);
    try {
      await deleteHistoryItem(itemToDelete.id, user.uid);
      setHistory(history.filter((item) => item.id !== itemToDelete.id));
      toast({
        title: 'Success',
        description: 'Analysis history item deleted.',
      });
    } catch (e: any) {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Failed to delete history item. ' + e.message,
      });
    } finally {
      setIsDeleting(false);
      setItemToDelete(null);
    }
  };

  if (!user && !isLoading) {
    return (
        <div className="p-4 md:p-6 space-y-6">
            <header>
                <h1 className="text-3xl font-bold tracking-tight">Analysis History</h1>
                <p className="text-muted-foreground">
                Review past AI-generated trade signals and analyses.
                </p>
            </header>
            <Card className="flex items-center justify-center p-8">
                <p className="text-muted-foreground">Please log in to view your analysis history.</p>
            </Card>
        </div>
    )
  }

  return (
    <div className="p-4 md:p-6 space-y-6">
      <header>
        <h1 className="text-3xl font-bold tracking-tight">Analysis History</h1>
        <p className="text-muted-foreground">
          Review past AI-generated trade signals and analyses.
        </p>
      </header>

      <Card>
        <CardContent className="p-0">
          {isLoading ? (
            <div className="h-[200px] flex items-center justify-center">
              <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
            </div>
          ) : error ? (
            <div className="p-6">
              <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertTitle>Error</AlertTitle>
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            </div>
          ) : history.length === 0 ? (
            <div className="p-6 text-center text-muted-foreground">
              <p>No analysis history found.</p>
              <p className="text-sm">Run an analysis on the 'Analysis' page to see your history here.</p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Date</TableHead>
                  <TableHead>Symbol</TableHead>
                  <TableHead>Interval</TableHead>
                  <TableHead>Mode</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {history.map((item) => (
                  <TableRow key={item.id}>
                    <TableCell>
                      {new Date(item.date as string).toLocaleString()}
                    </TableCell>
                    <TableCell>{item.symbol}</TableCell>
                    <TableCell>{item.interval.toUpperCase()}</TableCell>
                    <TableCell>
                      <Badge variant={item.mode === 'Multi-Agent' ? 'default' : 'secondary'}>
                        {item.mode}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right space-x-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setSelectedItem(item)}
                      >
                        View Details
                      </Button>
                       <Button
                        variant="destructive"
                        size="icon"
                        onClick={() => setItemToDelete(item)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      <Dialog open={!!selectedItem} onOpenChange={(open) => !open && setSelectedItem(null)}>
        <DialogContent className="max-w-2xl">
          {selectedItem && (
            <>
              <DialogHeader>
                <DialogTitle>Analysis Details</DialogTitle>
                <DialogDescription>
                  {selectedItem.symbol} - {selectedItem.interval.toUpperCase()} on{' '}
                  {new Date(selectedItem.date as string).toLocaleString()}
                </DialogDescription>
              </DialogHeader>
              <div className="py-4">
                <AnalysisResultCard result={selectedItem} mode={selectedItem.mode} />
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
      
      <AlertDialog open={!!itemToDelete} onOpenChange={(open) => !open && setItemToDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete the analysis history entry.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isDeleting}>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} disabled={isDeleting} className="bg-destructive hover:bg-destructive/90">
              {isDeleting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

    </div>
  );
}
