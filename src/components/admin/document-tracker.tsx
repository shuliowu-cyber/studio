'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { History } from "lucide-react";

export function DocumentTracker() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Document Status Tracker</CardTitle>
        <CardDescription>
          This section provides a different view for tracking document progress.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col items-center justify-center text-center h-64">
        <History className="h-32 w-32 text-muted-foreground/50 mb-4" />
        <h3 className="text-lg font-semibold">Feature Under Development</h3>
        <p className="text-muted-foreground mt-2 max-w-sm">
          A dedicated view for tracking document timelines and history will be available here soon.
        </p>
      </CardContent>
    </Card>
  );
}
