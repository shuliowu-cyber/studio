"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { ArrowUpDown, Search, Check, Loader2, Plus, Mail, Archive } from "lucide-react";
import { cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";
import { collection, doc, orderBy, query, updateDoc, setDoc } from "firebase/firestore";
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
    status: "Pending" | "Ready for Pickup" | "Completed";
    isArchived: boolean;
    createdAt: any;
    office?: string;
    service?: string;
    requirements?: string;
};

export function DocumentManager() {
    const { toast } = useToast();
    const { firestore } = useFirebase();
    const [searchTerm, setSearchTerm] = useState("");
    const [activeTab, setActiveTab] = useState("active");
    const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
    const [newDocData, setNewDocData] = useState({ documentNumber: '', name: '', email: '' });
    const [isCreating, setIsCreating] = useState(false);
    const [sendingEmailForId, setSendingEmailForId] = useState<string | null>(null);

    const docsQuery = useMemoFirebase(() => {
        if (!firestore) return null;
        return query(collection(firestore, 'documents'), orderBy('createdAt', 'desc'));
    }, [firestore]);

    const { data: records, isLoading: isRecordsLoading } = useCollection<TrackedDocument>(docsQuery);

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
            const docRef = doc(firestore, "documents", docId);
            await setDoc(docRef, {
                ...newDocData,
                documentNumber: docId,
                status: 'Pending',
                isArchived: false,
                createdAt: new Date(),
                updates: [{ date: new Date(), description: 'Document tracking initiated.' }]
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

        const emailjsServiceId = 'service_js7pmtm';
        const emailjsTemplateId = 'template_tpbn3u5';
        const emailjsPublicKey = 'fQVzAAvVR_64xx7Sg';
        const pickupDateTime = format(new Date(), 'PPP p');

        try {
            emailjs.init(emailjsPublicKey);

            const templateParams = {
                to_email: docRecord.email,
                citizen_name: docRecord.name,
                reference_number: docRecord.documentNumber,
                office: docRecord.office || 'Municipal Office',
                service: docRecord.service || 'Document Processing',
                slot: pickupDateTime,
                requirements: docRecord.requirements || 'Valid ID',
                year: new Date().getFullYear().toString()
            };

            await emailjs.send(emailjsServiceId, emailjsTemplateId, templateParams);
            
            const docRef = doc(firestore, "documents", docRecord.id);
            await updateDoc(docRef, {
                status: "Ready for Pickup",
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

    const handleArchive = (docId: string) => {
        if (!firestore) return;
        const docRef = doc(firestore, "documents", docId);
        
        updateDoc(docRef, {
            isArchived: true
        }).then(() => {
            toast({ title: 'Document Archived' });
        }).catch(err => {
            console.error(err);
            toast({ variant: 'destructive', title: 'Archive failed', description: err.message });
        });
    };

    const filteredRecords = (records || []).filter(record => 
        record.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        record.documentNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
        record.email.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const renderTable = (tab: 'active' | 'archived') => {
        const tableRecords = filteredRecords.filter(r => {
            return tab === 'active' ? !r.isArchived : r.isArchived;
        });
        
        return (
            <Card>
                <CardContent className="pt-0">
                     <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead className="w-[150px]">
                                    <Button variant="ghost">Document # <ArrowUpDown className="ml-2 h-4 w-4" /></Button>
                                </TableHead>
                                <TableHead className="w-[200px]">
                                    <Button variant="ghost">Citizen Name <ArrowUpDown className="ml-2 h-4 w-4" /></Button>
                                </TableHead>
                                <TableHead className="w-[200px]">
                                    <Button variant="ghost">Email <ArrowUpDown className="ml-2 h-4 w-4" /></Button>
                                </TableHead>
                                <TableHead>
                                     <Button variant="ghost">Office / Service <ArrowUpDown className="ml-2 h-4 w-4" /></Button>
                                </TableHead>
                                <TableHead>Status</TableHead>
                                <TableHead className="text-right">Actions</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                             {isRecordsLoading ? (
                                <TableRow>
                                    <TableCell colSpan={6} className="text-center h-24">
                                        <Loader2 className="mx-auto h-6 w-6 animate-spin" />
                                    </TableCell>
                                </TableRow>
                            ) : tableRecords.length > 0 ? tableRecords.map(record => (
                                <TableRow key={record.id}>
                                    <TableCell className="font-medium">{record.documentNumber}</TableCell>
                                    <TableCell>{record.name}</TableCell>
                                    <TableCell>{record.email}</TableCell>
                                    <TableCell>
                                        <div className="font-medium">{record.office || 'N/A'}</div>
                                        <div className="text-sm text-muted-foreground">{record.service || 'N/A'}</div>
                                    </TableCell>
                                    <TableCell>
                                        <Badge 
                                            className={cn({
                                                'bg-yellow-100 text-yellow-800 border-yellow-200': record.status === 'Pending',
                                                'bg-green-100 text-green-800 border-green-200': record.status === 'Ready for Pickup',
                                                'bg-slate-100 text-slate-800 border-slate-200': record.status === 'Completed',
                                                'bg-gray-100 text-gray-800 border-gray-200': record.isArchived,
                                            })}
                                            variant="outline"
                                        >
                                            {record.isArchived ? 'Archived' : record.status}
                                        </Badge>
                                    </TableCell>
                                    <TableCell className="text-right space-x-2">
                                        {!record.isArchived && record.status === 'Pending' && (
                                             <Button 
                                                variant="default"
                                                className="bg-green-600 hover:bg-green-700" 
                                                size="sm" 
                                                onClick={() => handleSetReadyForPickupAndEmail(record)}
                                                disabled={sendingEmailForId === record.id}
                                            >
                                                {sendingEmailForId === record.id ? <Loader2 className="mr-2 h-4 w-4 animate-spin"/> : <Mail className="mr-2 h-4 w-4"/>}
                                                Ready for Pickup
                                            </Button>
                                        )}
                                        {!record.isArchived && (
                                            <Button variant="outline" size="sm" onClick={() => handleArchive(record.id)}>
                                                <Archive className="mr-2 h-4 w-4"/>
                                                Archive
                                            </Button>
                                        )}
                                    </TableCell>
                                </TableRow>
                            )) : (
                                <TableRow>
                                    <TableCell colSpan={6} className="text-center h-24">No documents in this tab.</TableCell>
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
            <Tabs value={activeTab} onValueChange={setActiveTab}>
                <div className="flex justify-between items-center mb-4">
                    <TabsList>
                        <TabsTrigger value="active">Active</TabsTrigger>
                        <TabsTrigger value="archived">Archived</TabsTrigger>
                    </TabsList>
                    <div className="flex items-center gap-2">
                        <div className="relative">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                            <Input 
                                placeholder="Search records..." 
                                className="pl-10 w-64"
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                            />
                        </div>
                         <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
                            <DialogTrigger asChild>
                                <Button>
                                    <Plus className="mr-2 h-4 w-4" />
                                    Add Document
                                </Button>
                            </DialogTrigger>
                            <DialogContent className="sm:max-w-md">
                                <DialogHeader>
                                    <DialogTitle>Add New Document Record</DialogTitle>
                                    <DialogDescription>
                                       Manually create a new document to be tracked.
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
                                        {isCreating ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Plus className="mr-2 h-4 w-4" />}
                                        {isCreating ? 'Adding...' : 'Add Document'}
                                    </Button>
                                </DialogFooter>
                            </DialogContent>
                        </Dialog>
                    </div>
                </div>
                <TabsContent value="active">{renderTable('active')}</TabsContent>
                <TabsContent value="archived">{renderTable('archived')}</TabsContent>
            </Tabs>
        </div>
    );
}
