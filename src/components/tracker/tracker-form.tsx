"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { CheckCircle, FileClock, Loader2, Search } from "lucide-react";
import { useFirebase } from "@/firebase";
import { doc, getDocs, Timestamp, query, collection, where, limit } from "firebase/firestore";

type Status = "idle" | "loading" | "found" | "not_found";

type DocumentUpdate = {
    date: string;
    description: string;
};

type DocumentStatus = {
    status: string;
    updates: DocumentUpdate[];
};


export function TrackerForm() {
    const [refNumber, setRefNumber] = useState("");
    const [status, setStatus] = useState<Status>("idle");
    const [result, setResult] = useState<DocumentStatus | null>(null);
    const { firestore } = useFirebase();

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        if (!firestore) return;
        setStatus("loading");
        setResult(null);

        try {
            const q = query(
                collection(firestore, "documents"),
                where("referenceNumber", "==", refNumber.toUpperCase()),
                limit(1)
            );
            const querySnapshot = await getDocs(q);

            if (!querySnapshot.empty) {
                const docSnap = querySnapshot.docs[0];
                const data = docSnap.data();
                const formattedData: DocumentStatus = {
                    status: data.status,
                    updates: (data.updates || [])
                        .sort((a: {date: Timestamp}, b: {date: Timestamp}) => b.date.toMillis() - a.date.toMillis())
                        .map((u: {date: Timestamp, description: string}) => ({
                            description: u.description,
                            date: u.date ? u.date.toDate().toLocaleString() : 'Date not available'
                    }))
                };
                setResult(formattedData);
                setStatus("found");
            } else {
                setStatus("not_found");
            }
        } catch (error) {
            console.error("Error tracking document:", error);
            setStatus("not_found");
        }
    };

    const getIconForStep = (index: number) => {
        if (index === 0) {
            // Latest update
            return <FileClock className="h-5 w-5 text-primary" />;
        }
        // Historical updates
        return <CheckCircle className="h-5 w-5 text-muted-foreground" />;
    };

    return (
        <div>
            <form onSubmit={handleSubmit} className="flex w-full items-center space-x-2">
                <Input
                    type="text"
                    placeholder="Enter reference number (e.g., RE12345)"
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
                        <CardTitle>Current Status: <span className="text-primary">{result.status}</span></CardTitle>
                        <CardDescription>
                            Showing the journey of your document with reference number <span className="font-bold text-foreground">{refNumber.toUpperCase()}</span>.
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                         <div className="relative pl-6">
                            {result.updates && result.updates.length > 0 ? (
                                result.updates.map((update, index) => (
                                    <div key={index} className="relative flex items-start pb-8">
                                        {index !== result.updates.length - 1 && (
                                            <div className="absolute left-[10px] top-[10px] h-full w-0.5 bg-border" />
                                        )}
                                        <div className="relative z-10 flex h-5 w-5 items-center justify-center bg-background">
                                           {getIconForStep(index)}
                                        </div>
                                        <div className="ml-4 -mt-1">
                                            <p className="font-semibold">{update.description}</p>
                                            <p className="text-sm text-muted-foreground">{update.date}</p>
                                        </div>
                                    </div>
                                ))
                            ) : (
                                <p className="text-muted-foreground">No updates have been posted for this document yet.</p>
                            )}
                        </div>
                    </CardContent>
                </Card>
            )}
        </div>
    );
}
