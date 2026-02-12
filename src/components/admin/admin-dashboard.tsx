
"use client";

import { useState, useEffect, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { ArrowUpDown, Search, Check, Mail, PhoneCall, Trash2, Loader2, XCircle } from "lucide-react";
import { cn } from "@/lib/utils";
import { format } from "date-fns";
import { useToast } from "@/hooks/use-toast";
import { ScrollArea } from "../ui/scroll-area";
import { collection, doc, orderBy, query, writeBatch, updateDoc, arrayUnion, getDoc, addDoc } from "firebase/firestore";
import { useCollection, useFirebase, useMemoFirebase } from "@/firebase";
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
    status?: 'pending' | 'confirmed' | 'rejected';
    referenceNumber: string;
};

type TrackedDocument = {
    id: string;
    documentNumber: string;
    name: string;
    email: string;
    status: "Pending" | "Ready for Pickup" | "Archived";
    createdAt: any;
    updates: { date: any; description: string }[];
};

export function AdminDashboard() {
    const { toast } = useToast();
    const { firestore, user: adminUser, isUserLoading: isAdminLoading } = useFirebase();
    const [searchTerm, setSearchTerm] = useState("");
    const [activeAppointmentTab, setActiveAppointmentTab] = useState("pending");
    const [confirmingId, setConfirmingId] = useState<string | null>(null);


    // --- APPOINTMENTS LOGIC ---
    const appointmentsQuery = useMemoFirebase(() => {
        if (!firestore || isAdminLoading || !adminUser || adminUser.isAnonymous) return null;
        return query(collection(firestore, 'appointments'), orderBy('submittedAt', 'desc'));
    }, [firestore, adminUser, isAdminLoading]);

    const { data: appointments, isLoading: isAppointmentsLoading } = useCollection<Appointment>(appointmentsQuery);
    
    // --- DOCUMENT TRACKING LOGIC ---
    const trackedDocsQuery = useMemoFirebase(() => {
        if (!firestore) return null;
        return query(collection(firestore, 'tracked_documents'), orderBy('createdAt', 'desc'));
    }, [firestore]);

    const { data: records, isLoading: isRecordsLoading } = useCollection<TrackedDocument>(trackedDocsQuery);

    const handleConfirmAppointment = async (app: Appointment) => {
        if (!firestore || confirmingId === app.id) return;
        
        setConfirmingId(app.id);

        try {
            // Step 1: Update appointment and create tracking document in a batch
            const batch = writeBatch(firestore);
            const appRef = doc(firestore, 'appointments', app.id);
            batch.update(appRef, { status: 'confirmed' });

            const trackedDocRef = doc(firestore, "tracked_documents", app.referenceNumber);
            const trackedDocSnap = await getDoc(trackedDocRef);

            if (!trackedDocSnap.exists()) {
                const newRecordData = {
                    documentNumber: app.referenceNumber,
                    name: app.fullName,
                    email: app.email,
                    status: "Ready for Pickup",
                    updates: [{
                        date: new Date(),
                        description: "Appointment confirmed. Document is ready for pickup."
                    }],
                    createdAt: new Date(),
                };
                batch.set(trackedDocRef, newRecordData);
            }
            
            await batch.commit();
            
            // Step 2: Queue the email by writing to the 'mail' collection for the Trigger Email extension
            const mailCollection = collection(firestore, 'mail');
            const mailHtml = `
                <!DOCTYPE html>
                <html>
                <head>
                    <style>
                        body { font-family: 'Inter', sans-serif; background: #f8fafc; padding: 24px; }
                        .container { max-width: 600px; margin: 0 auto; background: white; border-radius: 28px; padding: 32px; box-shadow: 0 10px 30px rgba(0,0,0,0.02); border: 1px solid #e2eaf0; }
                        .badge-confirm { background: #c8f0d9; color: #0e583a; padding: 6px 16px; border-radius: 40px; font-weight: 600; display: inline-block; }
                        h2 { color: #0a3b5c; margin-top: 0; }
                        .ref-box { background: #ecf7fd; padding: 16px; border-radius: 18px; font-family: monospace; font-size: 1.1rem; }
                        .footer { margin-top: 32px; font-size: 0.8rem; color: #6b8a99; text-align: center; border-top: 1px solid #dde7f0; padding-top: 24px; }
                    </style>
                </head>
                <body>
                    <div class="container">
                        <div style="text-align: center; margin-bottom: 24px;">
                            <span class="badge-confirm">✅ CONFIRMED</span>
                        </div>
                        <h2>Hello, ${app.fullName}!</h2>
                        <p>Your appointment has been <strong style="color: #1f7b4d;">confirmed</strong> and your document is now ready for pickup.</p>
                        
                        <div style="background: #f1f9fc; border-radius: 20px; padding: 24px; margin: 24px 0;">
                            <h3 style="margin-top: 0; color: #0a3b5c;">📋 Appointment Details</h3>
                            <table style="width: 100%; border-collapse: collapse;">
                                <tr><td style="padding: 8px 0; color: #3a6579;">Reference:</td><td style="font-weight: 700;">${app.referenceNumber}</td></tr>
                                <tr><td style="padding: 8px 0; color: #3a6579;">Office:</td><td>${app.office}</td></tr>
                                <tr><td style="padding: 8px 0; color: #3a6579;">Service:</td><td>${app.service}</td></tr>
                                <tr><td style="padding: 8px 0; color: #3a6579;">Schedule:</td><td>${app.slot}</td></tr>
                            </table>
                        </div>

                        <div style="background: #fef9e7; border-left: 6px solid #f1c40f; padding: 20px; border-radius: 16px; margin: 24px 0;">
                            <strong>📎 Ready for Pickup</strong>
                            <p style="margin-bottom: 0;">Please bring valid ID and requirements to the municipal office.</p>
                        </div>

                        <div style="text-align: center; margin-top: 32px;">
                            <a href="https://lingap.gov.ph/track?ref=${app.referenceNumber}" style="background: #1e4e6c; color: white; padding: 12px 32px; border-radius: 40px; text-decoration: none; font-weight: 600;">Track Document</a>
                        </div>
                        <div class="footer">
                            LINGAP Municipal Appointment System<br>This is an automated message.
                        </div>
                    </div>
                </body>
                </html>
            `;

            await addDoc(mailCollection, {
                to: [app.email],
                message: {
                    subject: `✅ Your LINGAP Appointment is Confirmed (Ref: ${app.referenceNumber})`,
                    html: mailHtml,
                },
            });

            toast({
                title: "Appointment Confirmed & Email Queued",
                description: `${app.fullName}'s confirmation email has been queued for sending.`,
                variant: 'default',
                className: 'bg-green-100 dark:bg-green-800'
            });


        } catch (error: any) {
            console.error("Failed to confirm appointment:", error);
            toast({
                variant: 'destructive',
                title: 'Confirmation Failed',
                description: error.message || 'Could not confirm the appointment or queue the email.',
            });
        } finally {
            setConfirmingId(null);
        }
    };
    
    const handleRejectAppointment = async (appId: string) => {
        if (!firestore) return;
        try {
            const appRef = doc(firestore, 'appointments', appId);
            await updateDoc(appRef, { status: 'rejected' });
            toast({
                title: "Appointment Rejected",
                variant: 'destructive'
            });
        } catch (error: any) {
             console.error("Failed to reject appointment:", error);
            toast({
                variant: 'destructive',
                title: 'Rejection Failed',
                description: error.message || 'Could not reject the appointment.',
            });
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

    const filteredAppointments = useMemo(() => {
        if (!appointments) return [];
        return appointments.filter(app => (app.status || 'pending') === activeAppointmentTab);
    }, [appointments, activeAppointmentTab]);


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
            <Tabs value={activeAppointmentTab} onValueChange={setActiveAppointmentTab} defaultValue="pending">
                <div className="space-y-4">
                    <div className="flex items-center justify-between">
                        <h2 className="text-2xl font-bold font-headline">Live Appointment Submissions</h2>
                         <TabsList>
                            <TabsTrigger value="pending">Pending</TabsTrigger>
                            <TabsTrigger value="confirmed">Confirmed</TabsTrigger>
                            <TabsTrigger value="rejected">Rejected</TabsTrigger>
                        </TabsList>
                    </div>
                    <Card>
                        <CardHeader>
                            <CardTitle>New Appointments</CardTitle>
                            <CardDescription>
                                {(filteredAppointments || []).length} submission(s) in the '{activeAppointmentTab}' category.
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            {isAppointmentsLoading ? (
                                <div className="flex justify-center items-center h-[320px]">
                                    <Loader2 className="h-8 w-8 animate-spin text-primary" />
                                </div>
                            ) : (filteredAppointments || []).length === 0 ? (
                                <p className="text-center py-8 text-muted-foreground">No appointments in this category.</p>
                            ) : (
                                <ScrollArea className="h-[400px] w-full pr-4">
                                    <div className="space-y-4">
                                        {filteredAppointments.map((app) => (
                                            <Card key={app.id} className="overflow-hidden">
                                                <CardContent className="p-4 relative">
                                                    <div className="flex items-start justify-between">
                                                        <div className="pr-8">
                                                            <h3 className="font-bold text-lg">{app.fullName}</h3>
                                                        </div>
                                                        <Badge className={cn("capitalize", {
                                                            'bg-yellow-500 hover:bg-yellow-600 text-white': (app.status || 'pending') === 'pending',
                                                            'bg-green-600 hover:bg-green-700 text-white': app.status === 'confirmed',
                                                            'bg-red-600 hover:bg-red-700 text-white': app.status === 'rejected',
                                                        })}>
                                                            {app.status || 'pending'}
                                                        </Badge>
                                                    </div>
                                                    <div className="mt-2 space-y-1 text-sm text-muted-foreground">
                                                        <p className="flex items-center gap-2"><Mail size={14} />{app.email}</p>
                                                        <p className="flex items-center gap-2"><PhoneCall size={14} />{app.contactNumber}</p>
                                                        <p><span className="font-semibold text-foreground">Office:</span> {app.office}</p>
                                                        <p><span className="font-semibold text-foreground">Service:</span> {app.service}</p>
                                                        <p><span className="font-semibold text-foreground">Slot:</span> {app.slot}</p>
                                                        <p><span className="font-semibold text-foreground">Requirements:</span> {app.requirements?.join(', ')}</p>
                                                        <p className="text-xs mt-2">Submitted: {app.submittedAt ? format(app.submittedAt.toDate(), 'PPP p') : 'N/A'}</p>
                                                        <p className="text-xs font-semibold">Reference: {app.referenceNumber || app.id}</p>
                                                    </div>
                                                </CardContent>
                                                 {(app.status || 'pending') === 'pending' && (
                                                    <CardFooter className="bg-muted/50 p-3 flex justify-end gap-2">
                                                        <Button size="sm" variant="destructive" onClick={() => handleRejectAppointment(app.id)}>
                                                            <XCircle className="mr-2 h-4 w-4"/> Reject
                                                        </Button>
                                                        <Button 
                                                            size="sm" 
                                                            onClick={() => handleConfirmAppointment(app)} 
                                                            className="bg-green-600 hover:bg-green-700"
                                                            disabled={confirmingId === app.id}
                                                        >
                                                            {confirmingId === app.id ? <Loader2 className="mr-2 h-4 w-4 animate-spin"/> : <Check className="mr-2 h-4 w-4"/>}
                                                            {confirmingId === app.id ? 'Confirming...' : 'Confirm'}
                                                        </Button>
                                                    </CardFooter>
                                                 )}
                                            </Card>
                                        ))}
                                    </div>
                                </ScrollArea>
                            )}
                        </CardContent>
                    </Card>
                </div>
            </Tabs>
            <div className="mt-8">
                 <PickupCalendar />
             </div>
             <div className="mt-8">
                <h2 className="text-2xl font-bold font-headline mb-4">Document Management</h2>
                <Tabs defaultValue="active">
                    <div className="flex justify-between items-center mb-4">
                        <TabsList>
                            <TabsTrigger value="active">Active</TabsTrigger>
                            <TabsTrigger value="archived">Archived</TabsTrigger>
                        </TabsList>
                        <div className="relative">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                            <Input 
                                placeholder="Search by name, email, or number..." 
                                className="pl-10 w-64"
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                            />
                        </div>
                    </div>
                    <TabsContent value="active">{renderTable(true)}</TabsContent>
                    <TabsContent value="archived">{renderTable(false)}</TabsContent>
                </Tabs>
            </div>
             <div className="mt-8">
                 <OfficeSettings />
             </div>
         </div>
    );

    

    