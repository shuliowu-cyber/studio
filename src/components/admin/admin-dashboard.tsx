
"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { adminRecords as initialRecords } from "@/lib/data";
import { ArrowUpDown, Search, Plus, Check, Calendar as CalendarIcon, Mail, PhoneCall, Trash2, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { format } from "date-fns";
import { Label } from "@/components/ui/label";
import dynamic from "next/dynamic";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { useToast } from "@/hooks/use-toast";
import { ScrollArea } from "../ui/scroll-area";
import { collection, doc, orderBy, query, writeBatch } from "firebase/firestore";
import { useCollection, useFirebase, useMemoFirebase, useUser, initiateAnonymousSignIn } from "@/firebase";
import { deleteDocumentNonBlocking } from "@/firebase/non-blocking-updates";

const PickupCalendar = dynamic(() => import("./pickup-calendar").then((mod) => mod.PickupCalendar), {
    ssr: false,
    loading: () => <p>Loading calendar...</p>,
});

type Record = {
    id: number;
    documentNumber: string;
    studentName: string;
    scheduledDate: string;
    status: "Pending" | "Ready for Pickup" | "Archived";
};

export function AdminDashboard() {
    const { toast } = useToast();
    const { firestore, auth } = useFirebase();
    const { user, isUserLoading } = useUser();

    useEffect(() => {
        if (auth && !isUserLoading && !user) {
            initiateAnonymousSignIn(auth);
        }
    }, [user, isUserLoading, auth]);

    const appointmentsQuery = useMemoFirebase(() => {
        if (!firestore || !user) return null;
        return query(collection(firestore, 'appointments'), orderBy('submittedAt', 'desc'));
    }, [firestore, user]);

    const { data: appointments, isLoading, error } = useCollection<any>(appointmentsQuery);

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
    
    const [records, setRecords] = useState<Record[]>(initialRecords as Record[]);
    const [searchTerm, setSearchTerm] = useState("");
    const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
    const [newDocNumber, setNewDocNumber] = useState("");
    const [newStudentName, setNewStudentName] = useState("");
    const [newScheduledDate, setNewScheduledDate] = useState<Date | undefined>();

    const handleStatusChange = (recordId: number, newStatus: "Ready for Pickup" | "Archived") => {
        setRecords(records.map(r => r.id === recordId ? {...r, status: newStatus} : r));
    }

    const handleAddRecord = () => {
        if (!newDocNumber || !newStudentName || !newScheduledDate) {
            // Ideally, show a toast or validation message, but for now, just return.
            return;
        }

        const newRecord: Record = {
            id: Date.now(), // Use timestamp for a more unique ID
            documentNumber: newDocNumber,
            studentName: newStudentName,
            scheduledDate: format(newScheduledDate, "MMMM do, yyyy"),
            status: "Pending",
        };

        setRecords([newRecord, ...records]);

        // Reset form and close dialog
        setNewDocNumber("");
        setNewStudentName("");
        setNewScheduledDate(undefined);
        setIsAddDialogOpen(false);
    };

    const filteredRecords = records.filter(record => 
        record.studentName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        record.documentNumber.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const createGoogleCalendarLink = (record: Record) => {
        const eventDate = new Date(record.scheduledDate.replace(/(\d+)(st|nd|rd|th)/, "$1"));
        if (isNaN(eventDate.getTime())) {
            return "#";
        }

        const startDateTime = new Date(eventDate);
        startDateTime.setHours(9, 0, 0, 0);
        
        const endDateTime = new Date(eventDate);
        endDateTime.setHours(10, 0, 0, 0);

        const toGoogleFormat = (date: Date) => format(date, "yyyyMMdd'T'HHmmss");

        const dates = `${toGoogleFormat(startDateTime)}/${toGoogleFormat(endDateTime)}`;
        
        const params = new URLSearchParams({
            action: 'TEMPLATE',
            text: `Document Pickup: ${record.studentName} (${record.documentNumber})`,
            details: `Scheduled pickup for document with reference number: ${record.documentNumber}.`,
            dates: dates,
        });

        return `https://calendar.google.com/calendar/render?${params.toString()}`;
    };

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
                                <TableHead className="w-[250px]">
                                    <Button variant="ghost">Student Name <ArrowUpDown className="ml-2 h-4 w-4" /></Button>
                                </TableHead>
                                <TableHead>
                                     <Button variant="ghost">Status <ArrowUpDown className="ml-2 h-4 w-4" /></Button>
                                </TableHead>
                                <TableHead>
                                     <Button variant="ghost">Scheduled Date <ArrowUpDown className="ml-2 h-4 w-4" /></Button>
                                </TableHead>
                                <TableHead className="text-right">Actions</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {tableRecords.length > 0 ? tableRecords.map(record => (
                                <TableRow key={record.id}>
                                    <TableCell className="font-medium">{record.documentNumber}</TableCell>
                                    <TableCell className="font-medium">{record.studentName}</TableCell>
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
                                    <TableCell>
                                        {record.scheduledDate}
                                        <div><a href={createGoogleCalendarLink(record)} target="_blank" rel="noopener noreferrer" className="text-sm text-primary underline">View in Google Calendar</a></div>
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
                        {isLoading ? (
                            <div className="flex justify-center items-center h-[320px]">
                                <Loader2 className="h-8 w-8 animate-spin text-primary" />
                            </div>
                        ) : error ? (
                             <p className="text-center py-8 text-destructive">Error loading appointments.</p>
                        ) : (appointments || []).length === 0 ? (
                            <p className="text-center py-8 text-muted-foreground">No appointments yet. Submissions from the scheduler will appear here.</p>
                        ) : (
                            <ScrollArea className="h-[320px] w-full pr-4">
                                <div className="space-y-4">
                                    {appointments.map((app: any) => (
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
                                                        Reference: {app.id}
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
            <div>
                <PickupCalendar />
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
                                    <DialogContent className="sm:max-w-[800px]">
                                        <DialogHeader>
                                            <DialogTitle>Add New Tracked Document</DialogTitle>
                                            <DialogDescription>
                                                Reference the Google Calendar for availability and fill in the form to add a new document.
                                            </DialogDescription>
                                        </DialogHeader>
                                        <div className="grid md:grid-cols-2 gap-8 py-4">
                                            <div className="space-y-4">
                                                <div className="space-y-2">
                                                    <Label htmlFor="doc-number">Document Number</Label>
                                                    <Input id="doc-number" placeholder="e.g. T-12345" value={newDocNumber} onChange={(e) => setNewDocNumber(e.target.value)} />
                                                </div>
                                                <div className="space-y-2">
                                                    <Label htmlFor="student-name">Student Name</Label>
                                                    <Input id="student-name" placeholder="e.g. Juan Dela Cruz" value={newStudentName} onChange={(e) => setNewStudentName(e.target.value)} />
                                                </div>
                                                <div className="space-y-2">
                                                    <Label htmlFor="pickup-date">Scheduled Pickup Date</Label>
                                                     <Popover>
                                                        <PopoverTrigger asChild>
                                                            <Button
                                                                variant={"outline"}
                                                                className={cn(
                                                                    "w-full justify-start text-left font-normal",
                                                                    !newScheduledDate && "text-muted-foreground"
                                                                )}
                                                            >
                                                                <CalendarIcon className="mr-2 h-4 w-4" />
                                                                {newScheduledDate ? format(newScheduledDate, "PPP") : <span>Pick a date</span>}
                                                            </Button>
                                                        </PopoverTrigger>
                                                        <PopoverContent className="w-auto p-0">
                                                            <Calendar
                                                                mode="single"
                                                                selected={newScheduledDate}
                                                                onSelect={setNewScheduledDate}
                                                                initialFocus
                                                            />
                                                        </PopoverContent>
                                                    </Popover>
                                                </div>
                                            </div>
                                            <div className="flex flex-col">
                                                <Label className="mb-2">Team Calendar</Label>
                                                <div className="rounded-md border overflow-hidden">
                                                    <iframe
                                                        src="https://calendar.google.com/calendar/embed?height=600&wkst=1&ctz=Asia%2FManila&bgcolor=%23ffffff&src=ZW4ucGhpbGlwcGluZXMjaG9saWRheUBncm91cC52LmNhbGVuZGFyLmdvb2dsZS5jb20&color=%2309d67a"
                                                        style={{ border: 0 }}
                                                        width="100%"
                                                        height="450"
                                                    ></iframe>
                                                </div>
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
        </div>
    );
}

    