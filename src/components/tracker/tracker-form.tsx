"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { documentStatuses } from "@/lib/data";
import { CheckCircle2, FileClock, Loader2, Search } from "lucide-react";

type Status = "idle" | "loading" | "found" | "not_found";
type DocumentStatus = typeof documentStatuses[keyof typeof documentStatuses];

export function TrackerForm() {
    const [refNumber, setRefNumber] = useState("");
    const [status, setStatus] = useState<Status>("idle");
    const [result, setResult] = useState<DocumentStatus | null>(null);

    const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setStatus("loading");
        setResult(null);

        // Simulate API call
        setTimeout(() => {
            const foundStatus = documentStatuses[refNumber.toUpperCase() as keyof typeof documentStatuses];
            if (foundStatus) {
                setResult(foundStatus);
                setStatus("found");
            } else {
                setStatus("not_found");
            }
        }, 1000);
    };

    const getIconForStep = (description: string, index: number, total: number) => {
        const isLast = index === total - 1;
        if (isLast) {
            if (description.includes('claimed') || description.includes('Completed')) return <CheckCircle2 className="h-5 w-5 text-green-500" />;
            if (description.includes('ready')) return <CheckCircle2 className="h-5 w-5 text-blue-500" />;
            return <FileClock className="h-5 w-5 text-yellow-500" />;
        }
        return <CheckCircle2 className="h-5 w-5 text-primary" />;
    }

    return (
        <div>
            <form onSubmit={handleSubmit} className="flex w-full items-center space-x-2">
                <Input
                    type="text"
                    placeholder="Enter reference number (e.g., REF123456)"
                    value={refNumber}
                    onChange={(e) => setRefNumber(e.target.value)}
                    className="h-12 text-base"
                    required
                />
                <Button type="submit" size="lg" disabled={status === "loading"}>
                    {status === "loading" ? (
                        <Loader2 className="h-5 w-5 animate-spin" />
                    ) : (
                        <Search className="h-5 w-5" />
                    )}
                    <span className="sr-only sm:not-sr-only sm:ml-2">Track</span>
                </Button>
            </form>

            {status === "loading" && (
                <div className="mt-8 text-center">
                    <Loader2 className="mx-auto h-8 w-8 animate-spin text-primary" />
                    <p className="mt-2 text-muted-foreground">Searching for your document...</p>
                </div>
            )}

            {status === "not_found" && (
                <Card className="mt-8 bg-destructive/10 border-destructive">
                    <CardHeader>
                        <CardTitle className="text-destructive">Not Found</CardTitle>
                        <CardDescription className="text-destructive/80">
                            The reference number you entered does not match any records. Please check the number and try again.
                        </CardDescription>
                    </CardHeader>
                </Card>
            )}

            {status === "found" && result && (
                <Card className="mt-8">
                    <CardHeader>
                        <CardTitle>Status: <span className="text-primary">{result.status}</span></CardTitle>
                        <CardDescription>
                            Showing the journey of your document with reference number <span className="font-bold text-foreground">{refNumber.toUpperCase()}</span>.
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                         <div className="relative pl-6">
                            {result.updates.map((update, index) => (
                                <div key={index} className="relative flex items-start pb-8">
                                    {index !== result.updates.length - 1 && (
                                        <div className="absolute left-[10px] top-[10px] h-full w-0.5 bg-border" />
                                    )}
                                    <div className="relative z-10 flex h-5 w-5 items-center justify-center">
                                       {getIconForStep(update.description, index, result.updates.length)}
                                    </div>
                                    <div className="ml-4">
                                        <p className="font-semibold">{update.description}</p>
                                        <p className="text-sm text-muted-foreground">{update.date}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </CardContent>
                </Card>
            )}
        </div>
    );
}
