
"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { ArrowUpDown, Search, Plus, Check, Mail, PhoneCall, Trash2, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { format } from "date-fns";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { ScrollArea } from "../ui/scroll-area";
import { collection, doc, orderBy, query, writeBatch, setDoc, updateDoc, arrayUnion } from "firebase/firestore";
import { useCollection, useFirebase, useMemoFirebase } from "@/firebase";
import { deleteDocumentNonBlocking } from "@/firebase/non-blocking-updates";
import { PickupCalendar } from "@/components/admin/pickup-calendar";
import { OfficeSettings } from "./office-settings";

type Appointment = {
    id: string;
    fullName: string;
    email: string;
    contactNumber: string;
    office: string;
    service: string;
    slot: string;
    requirements: string[];
    submittedAt: any;
    status?: string;
    referenceNumber?: string;
};

type TrackedDocument = {
    id: string; // from useCollection, this is the document ID (e.g. REF123)
    documentNumber: string;
    name: string;
    email: string;
    status: "Pending" | "Ready for Pickup" | "Archived";
    createdAt: any;
};

export function AdminDashboard() {
    const { toast } = useToast();
    const { firestore, user: adminUser, isUserLoading: isAdminLoading } = useFirebase();

    // --- APPOINTMENTS LOGIC ---
    const appointmentsQuery = useMemoFirebase(() => {
        if (!firestore || isAdminLoading || !adminUser || adminUser.isAnonymous) return null;
        return query(collection(firestore, 'appointments'), orderBy('submittedAt', 'desc'));
    }, [firestore, adminUser, isAdminLoading]);

    const { data: appointments, isLoading: isAppointmentsLoading } = useCollection<Appointment>(appointmentsQuery);

    const handleClearAllAppointments = () => {
        if (!firestore || !appointments || appointments.length === 0) return;

        const batch = writeBatch(firestore);
        appointments.forEach(app => {
            const docRef = doc(firestore, 'appointments', app.id);
            batch.delete(docRef);
        });

        batch.commit().then(() => {
            toast({
                title: "Appointments cleared",
                description: "All appointments have been cleared from Firestore."
            })
        }).catch((err) => {
            console.error(err);
            toast({
                title: "Error",
                description: "Could not clear all appointments.",
                variant: "destructive"
            });
        });
    };

    const handleDeleteAppointment = (appointmentId: string) => {
        if (!firestore) return;
        const docRef = doc(firestore, 'appointments', appointmentId);
        deleteDocumentNonBlocking(docRef);
        toast({
            title: "Appointment Deleted",
            description: `The appointment has been removed.`,
            variant: "destructive"
        });
    };
    
    // --- DOCUMENT TRACKING LOGIC ---
    const [searchTerm, setSearchTerm] = useState("");
    const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
    const [newDocNumber, setNewDocNumber] = useState("");
    const [newName, setNewName] = useState("");
    const [newEmail, setNewEmail] = useState("");
    
    const trackedDocsQuery = useMemoFirebase(() => {
        if (!firestore) return null;
        return query(collection(firestore, 'tracked_documents'), orderBy('createdAt', 'desc'));
    }, [firestore]);

    const { data: records, isLoading: isRecordsLoading } = useCollection<TrackedDocument>(trackedDocsQuery);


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

    const handleAddRecord = () => {
        if (!newDocNumber || !newName || !newEmail) {
            toast({
                title: "Missing Information",
                description: "Please fill out all fields.",
                variant: "destructive",
            });
            return;
        }
        if (!firestore) return;

        const docId = newDocNumber.toUpperCase();
        const docRef = doc(firestore, "tracked_documents", docId);

        const newRecordData = {
            documentNumber: docId,
            name: newName,
            email: newEmail,
            status: "Pending",
            updates: [{
                date: new Date(),
                description: "Request submitted and is now pending."
            }],
            createdAt: new Date(),
        };

        setDoc(docRef, newRecordData).then(() => {
            toast({ title: "Document Added", description: `${docId} is now being tracked.` });
            setIsAddDialogOpen(false);
            setNewDocNumber("");
            setNewName("");
            setNewEmail("");
        }).catch(err => {
            console.error(err);
            toast({ variant: 'destructive', title: 'Failed to add document', description: err.message });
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
                                                'bg-green-600 text-primary-foreground hover:bg-green-700': record.status === 'Ready for Pickup',
                                            })}
                                        >
                                            {record.status === 'Ready for Pickup' && <Check className="mr-1 h-3 w-3" />}
                                            {record.status === 'Pending' && <span className="w-2 h-2 mr-2 rounded-full bg-white" />}
                                            {record.status}
                                        </Badge>
                                    </TableCell>
                                    <TableCell className="text-right">
                                        {record.status === 'Pending' && <Button variant="outline" size="sm" onClick={() => handleStatusChange(record.id, 'Ready for Pickup')}>Ready for Pickup</Button>}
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
        <div className="mt-8 space-y-8">
            <div className="space-y-4">
                 <div className="flex items-center justify-between">
                    <h2 className="text-2xl font-bold font-headline">Live Appointment Submissions</h2>
                    {(appointments || []).length > 0 && (
                        <Button onClick={handleClearAllAppointments} variant="destructive" size="sm">
                            Clear All Appointments
                        </Button>
                    )}
                </div>
                <Card>
                    <CardHeader>
                        <CardTitle>New Appointments</CardTitle>
                        <CardDescription>
                            {(appointments || []).length} new submission(s). This list updates in real-time from Firestore.
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        {isAppointmentsLoading ? (
                            <div className="flex justify-center items-center h-[320px]">
                                <Loader2 className="h-8 w-8 animate-spin text-primary" />
                            </div>
                        ) : (appointments || []).length === 0 ? (
                            <p className="text-center py-8 text-muted-foreground">No appointments yet. Submissions from the scheduler will appear here.</p>
                        ) : (
                            <ScrollArea className="h-[320px] w-full pr-4">
                                <div className="space-y-4">
                                    {appointments.map((app) => (
                                        <Card key={app.id}>
                                            <CardContent className="p-4 relative">
                                                <div className="flex items-start justify-between">
                                                    <div className="pr-8">
                                                    <h3 className="font-bold text-lg">
                                                        {app.fullName}
                                                    </h3>
                                                    <div className="mt-2 space-y-1 text-sm text-muted-foreground">
                                                        <p className="flex items-center gap-2">
                                                        <Mail size={14} />
                                                        {app.email}
                                                        </p>
                                                        <p className="flex items-center gap-2">
                                                        <PhoneCall size={14} />
                                                        {app.contactNumber}
                                                        </p>
                                                        <p>
                                                        <span className="font-semibold text-foreground">Office:</span> {app.office}
                                                        </p>
                                                        <p>
                                                        <span className="font-semibold text-foreground">Service:</span> {app.service}
                                                        </p>
                                                        <p>
                                                        <span className="font-semibold text-foreground">Slot:</span> {app.slot}
                                                        </p>
                                                        <p>
                                                        <span className="font-semibold text-foreground">Requirements:</span> {app.requirements?.join(', ')}
                                                        </p>
                                                        <p className="text-xs mt-2">
                                                            Submitted: {app.submittedAt ? format(app.submittedAt.toDate(), 'PPP p') : 'N/A'}
                                                        </p>
                                                        <p className="text-xs font-semibold">
                                                        Reference: {app.referenceNumber || app.id}
                                                        </p>
                                                    </div>
                                                    </div>
                                                    <span className="px-3 py-1 rounded-full text-xs font-semibold bg-green-600 text-white flex-shrink-0">
                                                    {app.status || 'confirmed'}
                                                    </span>
                                                </div>
                                                <Button
                                                    onClick={() => handleDeleteAppointment(app.id)}
                                                    variant="ghost"
                                                    size="icon"
                                                    className="absolute bottom-2 right-2 text-yellow-500 hover:text-yellow-600 hover:bg-yellow-500/10 rounded-full w-10 h-10"
                                                >
                                                    <Trash2 className="h-5 w-5" />
                                                    <span className="sr-only">Delete Appointment</span>
                                                </Button>
                                            </CardContent>
                                        </Card>
                                    ))}
                                </div>
                            </ScrollArea>
                        )}
                    </CardContent>
                </Card>
            </div>
             <div className="mt-8">
                <OfficeSettings />
            </div>
            <div>
                <div className="mt-8">
                    <h2 className="text-2xl font-bold font-headline mb-4">Document Management</h2>
                    <Tabs defaultValue="active">
                        <div className="flex justify-between items-center mb-4">
                            <TabsList>
                                <TabsTrigger value="active">Active</TabsTrigger>
                                <TabsTrigger value="archived">Archived</TabsTrigger>
                            </TabsList>
                            <div className="flex gap-2 items-center">
                                <div className="relative">
                                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                                    <Input 
                                        placeholder="Search..." 
                                        className="pl-10"
                                        value={searchTerm}
                                        onChange={(e) => setSearchTerm(e.target.value)}
                                    />
                                </div>
                                <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
                                    <DialogTrigger asChild>
                                        <Button><Plus className="mr-2 h-4 w-4"/>Add Tracked Docs</Button>
                                    </DialogTrigger>
                                    <DialogContent className="sm:max-w-md">
                                        <DialogHeader>
                                            <DialogTitle>Add New Tracked Document</DialogTitle>
                                            <DialogDescription>
                                                Fill in the form to add a new document.
                                            </DialogDescription>
                                        </DialogHeader>
                                        <div className="space-y-4 py-4">
                                            <div className="space-y-2">
                                                <Label htmlFor="doc-number">Document Number</Label>
                                                <Input id="doc-number" placeholder="e.g. T-12345" value={newDocNumber} onChange={(e) => setNewDocNumber(e.target.value)} />
                                            </div>
                                            <div className="space-y-2">
                                                <Label htmlFor="name">Name</Label>
                                                <Input id="name" placeholder="e.g. Juan Dela Cruz" value={newName} onChange={(e) => setNewName(e.target.value)} />
                                            </div>
                                            <div className="space-y-2">
                                                <Label htmlFor="email">Email</Label>
                                                <Input id="email" type="email" placeholder="juan.cruz@example.com" value={newEmail} onChange={(e) => setNewEmail(e.target.value)} />
                                            </div>
                                        </div>
                                        <DialogFooter>
                                            <Button onClick={() => setIsAddDialogOpen(false)} variant="outline">Cancel</Button>
                                            <Button onClick={handleAddRecord}>Add Document</Button>
                                        </DialogFooter>
                                    </DialogContent>
                                </Dialog>
                            </div>
                        </div>
                        <TabsContent value="active">{renderTable(true)}</TabsContent>
                        <TabsContent value="archived">{renderTable(false)}</TabsContent>
                    </Tabs>
                </div>
            </div>
            <div className="mt-8">
                <PickupCalendar />
            </div>
        </div>
    );
}

    