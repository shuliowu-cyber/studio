'use client';

import { useState } from 'react';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Loader2, Search, Send, FileClock, CheckCircle } from 'lucide-react';
import { useFirebase } from '@/firebase';
import { doc, getDocs, updateDoc, arrayUnion, serverTimestamp, Timestamp, query, collection, where, limit } from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';

interface DocumentUpdate {
    date: Timestamp;
    description: string;
}

interface TrackedDocument {
    id: string;
    name: string;
    email: string;
    status: string;
    updates: DocumentUpdate[];
    referenceNumber: string;
}

export function DocumentTracker() {
    const { firestore } = useFirebase();
    const { toast } = useToast();

    const [refNumber, setRefNumber] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [document, setDocument] = useState<TrackedDocument | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [newStatus, setNewStatus] = useState('');
    const [isUpdating, setIsUpdating] = useState(false);

    const handleSearch = async (e?: React.FormEvent) => {
        if (e) e.preventDefault();
        if (!refNumber || !firestore) return;
        
        setIsLoading(true);
        setDocument(null);
        setError(null);
        
        try {
            const q = query(
                collection(firestore, 'documents'),
                where('referenceNumber', '==', refNumber.toUpperCase()),
                limit(1)
            );
            const querySnapshot = await getDocs(q);

            if (!querySnapshot.empty) {
                const docSnap = querySnapshot.docs[0];
                const data = { id: docSnap.id, ...docSnap.data() } as TrackedDocument;
                // Sort updates descending by date
                data.updates?.sort((a, b) => b.date.toMillis() - a.date.toMillis());
                setDocument(data);
            } else {
                setError('No document found with that reference number. Please check and try again.');
            }
        } catch (err) {
            console.error(err);
            setError('An error occurred while fetching the document.');
        } finally {
            setIsLoading(false);
        }
    };

    const handleUpdateStatus = async () => {
        if (!newStatus || !document || !firestore) return;
        
        setIsUpdating(true);
        try {
            const docRef = doc(firestore, 'documents', document.id);
            
            const newUpdate = {
                description: newStatus,
                date: new Date() // Will be converted to Timestamp by Firestore
            };

            await updateDoc(docRef, {
                status: newStatus,
                updates: arrayUnion(newUpdate),
                updatedAt: serverTimestamp()
            });

            toast({
                title: 'Status Updated',
                description: `The document status has been successfully updated to "${newStatus}".`,
            });
            
            // Refresh the document data
            await handleSearch();
            setNewStatus('');

        } catch (err) {
            console.error(err);
            toast({
                variant: 'destructive',
                title: 'Update Failed',
                description: 'There was an error updating the document status.',
            });
        } finally {
            setIsUpdating(false);
        }
    };


    return (
        <Card>
            <CardHeader>
                <CardTitle>Document Status Tracker</CardTitle>
                <CardDescription>
                    Find a document by its reference number and post a status update. This update will be visible to the citizen.
                </CardDescription>
            </CardHeader>
            <CardContent>
                <form onSubmit={handleSearch} className="flex items-center gap-2">
                    <Input
                        placeholder="Enter reference number (e.g., RE12345)"
                        value={refNumber}
                        onChange={(e) => setRefNumber(e.target.value)}
                        className="h-11 text-base"
                    />
                    <Button type="submit" size="lg" disabled={isLoading}>
                        {isLoading ? <Loader2 className="animate-spin" /> : <Search />}
                        <span className="ml-2 hidden sm:inline">Search</span>
                    </Button>
                </form>

                {isLoading && (
                    <div className="mt-8 flex justify-center items-center">
                        <Loader2 className="h-8 w-8 animate-spin text-primary" />
                    </div>
                )}
                
                {error && (
                    <Alert variant="destructive" className="mt-6">
                        <AlertTitle>Search Error</AlertTitle>
                        <AlertDescription>{error}</AlertDescription>
                    </Alert>
                )}

                {document && (
                    <div className="mt-8 space-y-6">
                        <Separator />
                        <div className="grid md:grid-cols-2 gap-4">
                             <div>
                                <h3 className="font-semibold text-lg">Document Details</h3>
                                <p className="text-sm text-muted-foreground">Requestor: <span className="font-medium text-foreground">{document.name}</span></p>
                                <p className="text-sm text-muted-foreground">Email: <span className="font-medium text-foreground">{document.email}</span></p>
                                <p className="text-sm text-muted-foreground">Reference #: <span className="font-medium text-foreground">{document.referenceNumber}</span></p>
                                <div className="mt-2">
                                     <h4 className="text-sm font-semibold">Current Status:</h4>
                                     <Badge className="text-base mt-1">{document.status}</Badge>
                                </div>
                            </div>
                             <div>
                                <h3 className="font-semibold text-lg mb-2">Update History</h3>
                                <div className="relative pl-6 max-h-48 overflow-y-auto">
                                    {document.updates?.map((update, index) => (
                                        <div key={index} className="relative flex items-start pb-4">
                                            {index !== document.updates.length - 1 && (
                                                <div className="absolute left-[9px] top-[9px] h-full w-0.5 bg-border" />
                                            )}
                                            <div className="relative z-10 flex h-5 w-5 items-center justify-center bg-background">
                                                {index === 0 ? (
                                                    <FileClock className="h-5 w-5 text-primary" />
                                                ) : (
                                                    <CheckCircle className="h-5 w-5 text-muted-foreground" />
                                                )}
                                            </div>
                                            <div className="ml-4 -mt-1">
                                                <p className="font-medium text-sm">{update.description}</p>
                                                <p className="text-xs text-muted-foreground">{update.date.toDate().toLocaleString()}</p>
                                            </div>
                                        </div>
                                    ))}
                                    {(!document.updates || document.updates.length === 0) && (
                                        <p className="text-sm text-muted-foreground">No updates posted yet.</p>
                                    )}
                                </div>
                            </div>
                        </div>

                        <Separator />

                        <div>
                            <Label htmlFor="new-status" className="font-semibold text-lg">Post a New Status Update</Label>
                            <p className="text-sm text-muted-foreground mb-3">
                                This will become the new "Current Status" and will be added to the history.
                            </p>
                            <div className="space-y-3">
                                <Textarea
                                    id="new-status"
                                    placeholder="e.g., 'Your document is now being processed by the Mayor's office.'"
                                    value={newStatus}
                                    onChange={(e) => setNewStatus(e.target.value)}
                                />
                                <div className="flex justify-end">
                                    <Button onClick={handleUpdateStatus} disabled={!newStatus || isUpdating}>
                                        {isUpdating ? <Loader2 className="animate-spin" /> : <Send />}
                                        <span className="ml-2">Post Update</span>
                                    </Button>
                                </div>
                            </div>
                        </div>
                    </div>
                )}
            </CardContent>
        </Card>
    );
}
