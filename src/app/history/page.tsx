"use client";

import { useState } from 'react';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { mockHistory } from '@/data/history';
import type { HistoryItem } from '@/lib/types';
import { AnalysisResultCard } from '@/components/analysis/analysis-result-card';

export default function HistoryPage() {
  const [selectedItem, setSelectedItem] = useState<HistoryItem | null>(null);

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
              {mockHistory.map((item) => (
                <TableRow key={item.id}>
                  <TableCell>
                    {new Date(item.date).toLocaleString()}
                  </TableCell>
                  <TableCell>{item.symbol}</TableCell>
                  <TableCell>{item.interval.toUpperCase()}</TableCell>
                  <TableCell>
                    <Badge variant={item.mode === 'Multi-Agent' ? 'default' : 'secondary'}>
                      {item.mode}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setSelectedItem(item)}
                    >
                      View Details
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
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
                  {new Date(selectedItem.date).toLocaleString()}
                </DialogDescription>
              </DialogHeader>
              <div className="py-4">
                <AnalysisResultCard result={selectedItem} mode={selectedItem.mode} />
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
