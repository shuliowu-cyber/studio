"use client"

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { summarizeCalendarEvent } from "@/ai/flows/calendar-event-summary";
import { Loader2, Sparkles } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

export function EventSummaryTool() {
    const [eventText, setEventText] = useState("Team meeting tomorrow at 10 AM in the main conference room to discuss Q3 budget allocations. Project leads need to present their proposals. Coffee and donuts will be provided.");
    const [summary, setSummary] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleSummarize = async () => {
        setIsLoading(true);
        setError(null);
        setSummary("");

        try {
            const result = await summarizeCalendarEvent({ calendarEvent: eventText });
            setSummary(result.summary);
        } catch (e) {
            setError("Failed to generate summary. Please try again.");
            console.error(e);
        } finally {
            setIsLoading(false);
        }
    }

    return (
        <Dialog>
            <DialogTrigger asChild>
                <Button variant="outline">
                    <Sparkles className="mr-2 h-4 w-4" /> AI Event Summarizer
                </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                    <DialogTitle>Calendar Event Summarizer</DialogTitle>
                    <DialogDescription>
                        Use our AI tool to generate a concise, human-readable summary from a detailed calendar event entry.
                    </DialogDescription>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                    <Textarea
                        placeholder="Paste your calendar event details here..."
                        value={eventText}
                        onChange={(e) => setEventText(e.target.value)}
                        rows={6}
                    />
                    {summary && (
                        <Alert>
                            <Sparkles className="h-4 w-4" />
                            <AlertTitle>AI Summary</AlertTitle>
                            <AlertDescription>{summary}</AlertDescription>
                        </Alert>
                    )}
                     {error && (
                        <Alert variant="destructive">
                            <AlertTitle>Error</AlertTitle>
                            <AlertDescription>{error}</AlertDescription>
                        </Alert>
                    )}
                </div>
                <DialogFooter>
                    <Button onClick={handleSummarize} disabled={isLoading || !eventText}>
                        {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Sparkles className="mr-2 h-4 w-4" />}
                        {isLoading ? 'Generating...' : 'Summarize'}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
