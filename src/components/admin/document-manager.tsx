"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { ArrowUpDown, Search, Check, Loader2, Plus, Mail } from "lucide-react";
import { cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";
import { collection, doc, orderBy, query, updateDoc, arrayUnion, setDoc } from "firebase/firestore";
import { useCollection, useFirebase, useMemoFirebase } from "@/firebase";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Label } from "@/components/ui/label";
import emailjs from '@emailjs/browser';
import { format } from "date-fns";


type TrackedDocument = {
    id: string;
    documentNumber: string;
    name: string;
    email: string;
    status: "Pending" | "Ready for Pickup" | "Archived";
    createdAt: any;
    updates: { date: any; description: string }[];
    office?: string;
    service?: string;
    requirements?: string;
};

export function DocumentManager() {
    const { toast } = useToast();
    const { firestore } = useFirebase();
    const [searchTerm, setSearchTerm] = useState("");
    const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
    const [newDocData, setNewDocData] = useState({ documentNumber: '', name: '', email: '' });
    const [isCreating, setIsCreating] = useState(false);
    const [sendingEmailForId, setSendingEmailForId] = useState<string | null>(null);

    const trackedDocsQuery = useMemoFirebase(() => {
        if (!firestore) return null;
        return query(collection(firestore, 'tracked_documents'), orderBy('createdAt', 'desc'));
    }, [firestore]);

    const { data: records, isLoading: isRecordsLoading } = useCollection<TrackedDocument>(trackedDocsQuery);

    const handleCreateDocument = async () => {
        if (!firestore) return;
        if (!newDocData.documentNumber || !newDocData.name || !newDocData.email) {
            toast({
                variant: 'destructive',
                title: 'Missing Information',
                description: 'Please fill out all fields.',
            });
            return;
        }
        setIsCreating(true);

        try {
            const docId = newDocData.documentNumber.toUpperCase();
            const docRef = doc(firestore, "tracked_documents", docId);
            const newUpdate = {
                date: new Date(),
                description: 'Document tracking initiated.'
            };
            await setDoc(docRef, {
                ...newDocData,
                documentNumber: docId,
                status: 'Pending',
                createdAt: new Date(),
                updates: [newUpdate]
            });
            toast({ title: 'Document Added', description: `Tracking for ${docId} has started.` });
            setIsAddDialogOpen(false);
            setNewDocData({ documentNumber: '', name: '', email: '' });
        } catch (err: any) {
            console.error(err);
            toast({ variant: 'destructive', title: 'Creation failed', description: err.message });
        } finally {
            setIsCreating(false);
        }
    };
    
    const handleSetReadyForPickupAndEmail = async (docRecord: TrackedDocument) => {
        if (!firestore || sendingEmailForId === docRecord.id) return;

        setSendingEmailForId(docRecord.id);

        const emailjsServiceId = 'service_tsfbjju';
        const emailjsTemplateId = 'template_uq16akn';
        const emailjsPublicKey = '93-aYvgbxAJDfCdxl';

        try {
            emailjs.init(emailjsPublicKey);

            const templateParams = {
                to_email: docRecord.email,
                citizen_name: docRecord.name,
                document_number: docRecord.documentNumber,
                pickup_date: format(new Date(), 'MMMM d, yyyy'),
                pickup_time: format(new Date(), 'h:mm a'),
                year: new Date().getFullYear().toString()
            };

            await emailjs.send(emailjsServiceId, emailjsTemplateId, templateParams);
            
            const docRef = doc(firestore, "tracked_documents", docRecord.id);
            const newUpdate = {
                date: new Date(),
                description: `Document is ready for pickup. Email notification sent to ${docRecord.email}.`
            };

            await updateDoc(docRef, {
                status: "Ready for Pickup",
                updates: arrayUnion(newUpdate)
            });

            toast({ title: `Status updated to Ready for Pickup`, description: `Email notification sent to ${docRecord.email}.` });

        } catch (error: any) {
            console.error("Failed to set status and send email:", error);
            toast({
                variant: 'destructive',
                title: 'Action Failed',
                description: error.text || error.message || 'Could not update status or send email.',
            });
        } finally {
            setSendingEmailForId(null);
        }
    };

    const handleStatusChange = (docId: string, newStatus: "Ready for Pickup" | "Archived") => {
        if (!firestore) return;
        const docRef = doc(firestore, "tracked_documents", docId);
        
        const newUpdate = {
            date: new Date(),
            description: newStatus === 'Ready for Pickup' ? 'Document is now ready for pickup.' : 'Document has been cleared/archived.'
        };

        updateDoc(docRef, {
            status: newStatus,
            updates: arrayUnion(newUpdate)
        }).then(() => {
            toast({ title: `Status updated to ${newStatus}` });
        }).catch(err => {
            console.error(err);
            toast({ variant: 'destructive', title: 'Update failed', description: err.message });
        });
    };

    const filteredRecords = (records || []).filter(record => 
        record.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        record.documentNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
        record.email.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const renderTable = (isActive: boolean) => {
        const tableRecords = filteredRecords.filter(r => {
            if (isActive) {
                return r.status === 'Pending' || r.status === 'Ready for Pickup';
            }
            return r.status === 'Archived';
        });
        
        return (
            <Card>
                <CardContent className="pt-0">
                     <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead className="w-[150px]">
                                    <Button variant="ghost">Document Number <ArrowUpDown className="ml-2 h-4 w-4" /></Button>
                                </TableHead>
                                <TableHead className="w-[200px]">
                                    <Button variant="ghost">Name <ArrowUpDown className="ml-2 h-4 w-4" /></Button>
                                </TableHead>
                                <TableHead className="w-[200px]">
                                    <Button variant="ghost">Email <ArrowUpDown className="ml-2 h-4 w-4" /></Button>
                                </TableHead>
                                <TableHead>
                                     <Button variant="ghost">Status <ArrowUpDown className="ml-2 h-4 w-4" /></Button>
                                </TableHead>
                                <TableHead className="text-right">Actions</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                             {isRecordsLoading ? (
                                <TableRow>
                                    <TableCell colSpan={5} className="text-center h-24">
                                        <Loader2 className="mx-auto h-6 w-6 animate-spin" />
                                    </TableCell>
                                </TableRow>
                            ) : tableRecords.length > 0 ? tableRecords.map(record => (
                                <TableRow key={record.id}>
                                    <TableCell className="font-medium">{record.documentNumber}</TableCell>
                                    <TableCell className="font-medium">{record.name}</TableCell>
                                    <TableCell className="font-medium">{record.email}</TableCell>
                                    <TableCell>
                                        <Badge 
                                            variant={record.status === 'Pending' ? 'destructive' : 'default'}
                                            className={cn('flex items-center w-fit', {
                                                'bg-yellow-500 text-white': record.status === 'Pending',
                                                'bg-green-600 text-primary-foreground hover:bg-green-700': record.status === 'Ready for Pickup',
                                                'bg-slate-500 text-primary-foreground': record.status === 'Archived',
                                            })}
                                        >
                                            {record.status === 'Ready for Pickup' && <Check className="mr-1 h-3 w-3" />}
                                            {record.status === 'Pending' && <span className="w-2 h-2 mr-2 rounded-full bg-white animate-pulse" />}
                                            {record.status}
                                        </Badge>
                                    </TableCell>
                                    <TableCell className="text-right">
                                        {record.status === 'Pending' && (
                                             <Button 
                                                variant="outline" 
                                                size="sm" 
                                                onClick={() => handleSetReadyForPickupAndEmail(record)}
                                                disabled={sendingEmailForId === record.id}
                                            >
                                                {sendingEmailForId === record.id ? <Loader2 className="mr-2 h-4 w-4 animate-spin"/> : <Mail className="mr-2 h-4 w-4"/>}
                                                Ready for Pickup
                                            </Button>
                                        )}
                                        {record.status === 'Ready for Pickup' && <Button variant="outline" size="sm" onClick={() => handleStatusChange(record.id, 'Archived')}>Clear/Archive</Button>}
                                    </TableCell>
                                </TableRow>
                            )) : (
                                <TableRow>
                                    <TableCell colSpan={5} className="text-center h-24">No records found.</TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>
        );
    }
    
    return (
        <div>
            <h2 className="text-2xl font-bold font-headline mb-4">Document Management</h2>
            <Tabs defaultValue="active">
                <div className="flex justify-between items-center mb-4">
                    <TabsList>
                        <TabsTrigger value="active">Active</TabsTrigger>
                        <TabsTrigger value="archived">Archived</TabsTrigger>
                    </TabsList>
                    <div className="flex items-center gap-2">
                        <div className="relative">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                            <Input 
                                placeholder="Search by name, email, or number..." 
                                className="pl-10 w-64"
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                            />
                        </div>
                         <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
                            <DialogTrigger asChild>
                                <Button>
                                    <Plus className="mr-2 h-4 w-4" />
                                    Add Tracked Docs
                                </Button>
                            </DialogTrigger>
                            <DialogContent className="sm:max-w-md">
                                <DialogHeader>
                                    <DialogTitle>Add New Tracked Document</DialogTitle>
                                    <DialogDescription>
                                       Manually create a new document record to be tracked. The initial status will be 'Pending'.
                                    </DialogDescription>
                                </DialogHeader>
                                <div className="space-y-4 py-4">
                                    <div className="space-y-2">
                                        <Label htmlFor="doc-number">Document Number</Label>
                                        <Input
                                            id="doc-number"
                                            placeholder="e.g., T-12345"
                                            value={newDocData.documentNumber}
                                            onChange={(e) => setNewDocData({ ...newDocData, documentNumber: e.target.value })}
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="name">Full Name</Label>
                                        <Input
                                            id="name"
                                            placeholder="e.g., Juan Dela Cruz"
                                            value={newDocData.name}
                                            onChange={(e) => setNewDocData({ ...newDocData, name: e.target.value })}
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="email">Contact Email</Label>
                                        <Input
                                            id="email"
                                            type="email"
                                            placeholder="juan.cruz@example.com"
                                            value={newDocData.email}
                                            onChange={(e) => setNewDocData({ ...newDocData, email: e.target.value })}
                                        />
                                    </div>
                                </div>
                                <DialogFooter>
                                    <Button
                                        onClick={() => setIsAddDialogOpen(false)}
                                        variant="outline"
                                        disabled={isCreating}
                                    >
                                        Cancel
                                    </Button>
                                    <Button onClick={handleCreateDocument} disabled={isCreating}>
                                        {isCreating ? (
                                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                        ) : (
                                            <Plus className="mr-2 h-4 w-4" />
                                        )}
                                        {isCreating ? 'Adding...' : 'Add Document'}
                                    </Button>
                                </DialogFooter>
                            </DialogContent>
                        </Dialog>
                    </div>
                </div>
                <TabsContent value="active">{renderTable(true)}</TabsContent>
                <TabsContent value="archived">{renderTable(false)}</TabsContent>
            </Tabs>
        </div>
    );
}
