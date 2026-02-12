"use client";

import { useState, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Check, Mail, PhoneCall, Loader2, XCircle } from "lucide-react";
import { cn } from "@/lib/utils";
import { format } from "date-fns";
import { useToast } from "@/hooks/use-toast";
import { ScrollArea } from "../ui/scroll-area";
import { collection, doc, orderBy, query, writeBatch, updateDoc, getDoc } from "firebase/firestore";
import { useCollection, useFirebase, useMemoFirebase } from "@/firebase";
import emailjs from '@emailjs/browser';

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

export function AppointmentManager() {
    const { toast } = useToast();
    const { firestore, user: adminUser, isUserLoading: isAdminLoading } = useFirebase();
    const [activeAppointmentTab, setActiveAppointmentTab] = useState("pending");
    const [confirmingId, setConfirmingId] = useState<string | null>(null);

    const appointmentsQuery = useMemoFirebase(() => {
        if (!firestore || isAdminLoading || !adminUser || adminUser.isAnonymous) return null;
        return query(collection(firestore, 'appointments'), orderBy('submittedAt', 'desc'));
    }, [firestore, adminUser, isAdminLoading]);

    const { data: appointments, isLoading: isAppointmentsLoading } = useCollection<Appointment>(appointmentsQuery);

    const handleConfirmAppointment = async (app: Appointment) => {
        if (!firestore || confirmingId === app.id) return;
        
        setConfirmingId(app.id);

        try {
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
                    status: "Pending",
                    updates: [{
                        date: new Date(),
                        description: "Appointment confirmed. Document is being processed."
                    }],
                    createdAt: new Date(),
                };
                batch.set(trackedDocRef, newRecordData);
            }
            
            await batch.commit();
            
            const emailjsServiceId = 'service_o3h8cg8';
            const emailjsTemplateId = 'template_m5ohcab';
            const emailjsPublicKey = '93-aYvgbxAJDfCdxl';

            emailjs.init(emailjsPublicKey);

            const templateParams = {
                to_email: app.email,
                citizen_name: app.fullName,
                reference_number: app.referenceNumber,
                office: app.office,
                service: app.service,
                slot: app.slot,
                requirements: app.requirements?.join(', '),
                year: new Date().getFullYear(),
            };

            await emailjs.send(emailjsServiceId, emailjsTemplateId, templateParams);
            
            toast({
                title: "Appointment Confirmed & Email Sent",
                description: `A confirmation email has been sent to ${app.fullName}.`,
                variant: 'default',
                className: 'bg-green-100 dark:bg-green-800'
            });

        } catch (error: any) {
            console.error("Failed to confirm appointment:", error);
            toast({
                variant: 'destructive',
                title: 'Confirmation Failed',
                description: error.message || 'Could not confirm the appointment or send the email.',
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

    const filteredAppointments = useMemo(() => {
        if (!appointments) return [];
        return appointments.filter(app => (app.status || 'pending') === activeAppointmentTab);
    }, [appointments, activeAppointmentTab]);
    
    return (
        <div>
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
        </div>
    );
}
