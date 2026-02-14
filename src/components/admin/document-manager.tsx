
'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { useFirebase } from '@/firebase';
import {
  collection,
  query,
  updateDoc,
  doc,
  onSnapshot,
  orderBy,
  addDoc,
  Timestamp,
  serverTimestamp,
} from 'firebase/firestore';
import { useToast } from "@/hooks/use-toast";
import { cn } from '@/lib/utils';
import { emailJSService, PickupNotificationParams } from '@/services/emailjs.service';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Search, Plus, Mail, ArrowUpDown, Loader2, Calendar as CalendarIcon } from 'lucide-react';
import { governmentOffices } from '@/lib/offices';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Popover, PopoverTrigger, PopoverContent } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { format } from 'date-fns';
import { pickupScheduler } from '@/services/pickup-scheduler.service';

// Data types
interface DocumentRequest {
  id: string;
  referenceNumber: string;
  name: string;
  email: string;
  status: 'Pending' | 'Ready for Pickup' | 'Completed' | 'Archived';
  office: string;
  service: string;
  createdAt: Timestamp;
  isArchived: boolean;
  emailSent?: boolean;
  pickupSlot?: string;
}

type SortConfig = {
    key: keyof DocumentRequest;
    direction: 'ascending' | 'descending';
} | null;

// The main component
export function DocumentManager() {
  const { firestore } = useFirebase();
  const { toast } = useToast();

  const [documents, setDocuments] = useState<DocumentRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentTab, setCurrentTab] = useState<'active' | 'archived'>('active');
  const [searchTerm, setSearchTerm] = useState('');
  const [sendingEmailId, setSendingEmailId] = useState<string | null>(null);
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [sortConfig, setSortConfig] = useState<SortConfig>({ key: 'createdAt', direction: 'descending' });

  // Firestore real-time listener
  useEffect(() => {
    if (!firestore) return;

    setLoading(true);
    const q = query(collection(firestore, "documents"), orderBy("createdAt", "desc"));
    
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const docs = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as DocumentRequest[];
      setDocuments(docs);
      setLoading(false);
    }, (error) => {
      console.error("Firestore error:", error);
      toast({ variant: 'destructive', title: 'Error loading documents', description: error.message });
      setLoading(false);
    });

    return () => unsubscribe();
  }, [firestore, toast]);
  
  // Filtering and sorting logic
  const filteredAndSortedDocuments = useMemo(() => {
    let filtered = documents.filter(doc => {
      const matchesTab = currentTab === 'active' ? !doc.isArchived : doc.isArchived;
      const matchesSearch =
        searchTerm.trim() === '' ||
        doc.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        doc.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
        doc.referenceNumber.toLowerCase().includes(searchTerm.toLowerCase());
      return matchesTab && matchesSearch;
    });

    if (sortConfig !== null) {
      filtered.sort((a, b) => {
        if (a[sortConfig.key] < b[sortConfig.key]) {
          return sortConfig.direction === 'ascending' ? -1 : 1;
        }
        if (a[sortConfig.key] > b[sortConfig.key]) {
          return sortConfig.direction === 'ascending' ? 1 : -1;
        }
        return 0;
      });
    }

    return filtered;
  }, [documents, currentTab, searchTerm, sortConfig]);

  const requestSort = (key: keyof DocumentRequest) => {
    let direction: 'ascending' | 'descending' = 'ascending';
    if (sortConfig && sortConfig.key === key && sortConfig.direction === 'ascending') {
      direction = 'descending';
    }
    setSortConfig({ key, direction });
  };
  
  // Action handlers
  const handleReadyForPickup = async (docRecord: DocumentRequest) => {
    if (!firestore) return;
    setSendingEmailId(docRecord.id);

    try {
        let pickupDateTime: string;

        if (docRecord.pickupSlot) {
            // Use the pre-set pickup slot if it exists
            pickupDateTime = docRecord.pickupSlot;
        } else {
            // Otherwise, generate the next available business day for pickup
            const schedule = await pickupScheduler.generateNextAvailableSlot(docRecord.office);
            pickupDateTime = `${schedule.formattedDate} during office hours (e.g., ${schedule.timeSlot})`;
        }
        
        const templateParams: PickupNotificationParams = {
            to_email: docRecord.email,
            citizen_name: docRecord.name,
            reference_number: docRecord.referenceNumber,
            office: docRecord.office,
            service: docRecord.service,
            slot: pickupDateTime,
            year: new Date().getFullYear().toString(),
        };

        await emailJSService.sendPickupNotification(templateParams);

        await updateDoc(doc(firestore, 'documents', docRecord.id), {
            status: 'Ready for Pickup',
            emailSent: true,
            pickupSlot: pickupDateTime,
        });

        toast({ title: "Success", description: `Pickup notification sent to ${docRecord.email}.` });

    } catch (error: any) {
        console.error('EmailJS/Firestore Error:', error);
        toast({ variant: 'destructive', title: 'Failed to send email', description: error.text || error.message || 'Unknown error' });
    } finally {
        setSendingEmailId(null);
    }
  };

  const handleArchive = async (docId: string, archive: boolean) => {
    if (!firestore) return;
    try {
      await updateDoc(doc(firestore, 'documents', docId), {
        isArchived: archive,
        status: archive ? 'Archived' : 'Pending', // Or whatever the reverse status should be
      });
      toast({ title: `Document ${archive ? 'Archived' : 'Restored'}`, description: 'The document status has been updated.' });
    } catch (error: any) {
      toast({ variant: 'destructive', title: 'Update Failed', description: error.message });
    }
  };


  const getSortIcon = (key: keyof DocumentRequest) => {
    if (!sortConfig || sortConfig.key !== key) {
        return <ArrowUpDown className="h-4 w-4 ml-2 opacity-30" />;
    }
    // Icons can be changed to ArrowUp/ArrowDown if desired
    return <ArrowUpDown className="h-4 w-4 ml-2 text-primary" />;
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Document Management</CardTitle>
        <CardDescription>Track, manage, and notify citizens about their document requests.</CardDescription>
      </CardHeader>
      <CardContent>
        <Tabs value={currentTab} onValueChange={setCurrentTab} className="w-full">
            <div className="flex items-center justify-between gap-4 mb-4">
                <TabsList>
                    <TabsTrigger value="active">Active</TabsTrigger>
                    <TabsTrigger value="archived">Archived</TabsTrigger>
                </TabsList>
                <div className="flex-1 max-w-sm relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input 
                        placeholder="Search by name, email, or number..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="pl-10"
                    />
                </div>
                 <AddNewDocDialog isOpen={isAddDialogOpen} onOpenChange={setIsAddDialogOpen} />
            </div>

            <div className="border rounded-md">
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead onClick={() => requestSort('referenceNumber')} className="cursor-pointer hover:bg-muted/50">
                                <div className="flex items-center">Reference # {getSortIcon('referenceNumber')}</div>
                            </TableHead>
                             <TableHead onClick={() => requestSort('name')} className="cursor-pointer hover:bg-muted/50">
                                <div className="flex items-center">Name {getSortIcon('name')}</div>
                            </TableHead>
                            <TableHead onClick={() => requestSort('email')} className="cursor-pointer hover:bg-muted/50">
                                <div className="flex items-center">Email {getSortIcon('email')}</div>
                            </TableHead>
                            <TableHead onClick={() => requestSort('status')} className="cursor-pointer hover:bg-muted/50">
                                <div className="flex items-center">Status {getSortIcon('status')}</div>
                            </TableHead>
                            <TableHead>Actions</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {loading ? (
                             <TableRow>
                                <TableCell colSpan={5} className="h-24 text-center">
                                    <Loader2 className="h-6 w-6 animate-spin mx-auto text-primary" />
                                </TableCell>
                            </TableRow>
                        ) : filteredAndSortedDocuments.length > 0 ? (
                            filteredAndSortedDocuments.map(doc => {
                                const isSending = sendingEmailId === doc.id;
                                return (
                                    <TableRow key={doc.id}>
                                        <TableCell className="font-medium">{doc.referenceNumber}</TableCell>
                                        <TableCell>{doc.name}</TableCell>
                                        <TableCell>{doc.email}</TableCell>
                                        <TableCell>
                                            <Badge variant={
                                                doc.status === 'Completed' || doc.status === 'Archived' ? 'outline'
                                                : doc.status === 'Ready for Pickup' ? 'default'
                                                : 'secondary'
                                            } className={cn({
                                                "bg-green-100 text-green-800 border-green-200": doc.status === 'Ready for Pickup',
                                                "bg-yellow-100 text-yellow-800 border-yellow-200": doc.status === 'Pending',
                                            })}>
                                                {doc.status}
                                            </Badge>
                                        </TableCell>
                                        <TableCell>
                                            {doc.status === 'Pending' && (
                                                <Button 
                                                    variant="outline"
                                                    size="sm"
                                                    onClick={() => handleReadyForPickup(doc)}
                                                    disabled={isSending}
                                                >
                                                    {isSending ? <Loader2 className="animate-spin" /> : <Mail />}
                                                    {isSending ? 'Sending...' : 'Ready for Pickup'}
                                                </Button>
                                            )}
                                             {currentTab === 'active' && doc.status !== 'Pending' && (
                                                <Button variant="ghost" size="sm" onClick={() => handleArchive(doc.id, true)}>
                                                  Archive
                                                </Button>
                                            )}
                                             {currentTab === 'archived' && (
                                                <Button variant="ghost" size="sm" onClick={() => handleArchive(doc.id, false)}>
                                                  Unarchive
                                                </Button>
                                            )}
                                        </TableCell>
                                    </TableRow>
                                );
                            })
                        ) : (
                            <TableRow>
                                <TableCell colSpan={5} className="h-24 text-center">
                                    No documents found.
                                </TableCell>
                            </TableRow>
                        )}
                    </TableBody>
                </Table>
            </div>
        </Tabs>
      </CardContent>
    </Card>
  );
}

// Add New Document Dialog component
function AddNewDocDialog({ isOpen, onOpenChange }: {isOpen: boolean, onOpenChange: (open: boolean) => void}) {
    const { firestore } = useFirebase();
    const { toast } = useToast();
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [referenceNumber, setReferenceNumber] = useState('');
    const [office, setOffice] = useState('');
    const [service, setService] = useState('');
    const [pickupDate, setPickupDate] = useState<Date | undefined>();
    const [pickupTime, setPickupTime] = useState('');
    const [isSaving, setIsSaving] = useState(false);

    const availableServices = useMemo(() => {
        return governmentOffices.find(o => o.name === office)?.services.map(s => s.name) || [];
    }, [office]);

    const handleSave = async () => {
        if (!firestore || !name || !email || !referenceNumber || !office || !service) {
            toast({ variant: 'destructive', title: 'Missing Fields', description: 'Please fill out all required fields.' });
            return;
        }
        setIsSaving(true);
        try {
            const newDoc: any = {
                name,
                email,
                referenceNumber,
                office,
                service,
                status: 'Pending',
                isArchived: false,
                createdAt: serverTimestamp(),
                emailSent: false,
            };

            if (pickupDate) {
                const timePart = pickupTime || "any time";
                const slotString = `${format(pickupDate, 'MMMM d, yyyy')} at ${timePart}`;
                newDoc.pickupSlot = slotString;
            }

            await addDoc(collection(firestore, 'documents'), newDoc);
            
            toast({ title: 'Document Added', description: 'The new tracked document has been saved.' });
            // Reset form and close dialog
            setName('');
            setEmail('');
            setReferenceNumber('');
            setOffice('');
            setService('');
            setPickupDate(undefined);
            setPickupTime('');
            onOpenChange(false);
        } catch (error: any) {
            toast({ variant: 'destructive', title: 'Save Failed', description: error.message });
        } finally {
            setIsSaving(false);
        }
    };
    
    return (
         <Dialog open={isOpen} onOpenChange={onOpenChange}>
            <DialogTrigger asChild>
                <Button>
                    <Plus className="mr-2 h-4 w-4" /> Add Tracked Docs
                </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                    <DialogTitle>Add New Tracked Document</DialogTitle>
                    <DialogDescription>
                        Enter the details of the document to start tracking it. The status will be set to 'Pending'.
                    </DialogDescription>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                    <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="ref-num" className="text-right">Reference #</Label>
                        <Input id="ref-num" value={referenceNumber} onChange={e => setReferenceNumber(e.target.value.toUpperCase())} className="col-span-3" />
                    </div>
                    <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="name" className="text-right">Name</Label>
                        <Input id="name" value={name} onChange={e => setName(e.target.value)} className="col-span-3" />
                    </div>
                    <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="email" className="text-right">Email</Label>
                        <Input id="email" type="email" value={email} onChange={e => setEmail(e.target.value)} className="col-span-3" />
                    </div>
                     <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="office" className="text-right">Office</Label>
                        <Select onValueChange={(value) => { setOffice(value); setService(''); }} value={office}>
                            <SelectTrigger className="col-span-3">
                                <SelectValue placeholder="Select an office" />
                            </SelectTrigger>
                            <SelectContent>
                                {governmentOffices.map(o => <SelectItem key={o.id} value={o.name}>{o.name}</SelectItem>)}
                            </SelectContent>
                        </Select>
                    </div>
                    {office && availableServices.length > 0 && (
                         <div className="grid grid-cols-4 items-center gap-4">
                            <Label htmlFor="service" className="text-right">Service</Label>
                             <Select onValueChange={setService} value={service}>
                                <SelectTrigger className="col-span-3">
                                    <SelectValue placeholder="Select a service" />
                                </SelectTrigger>
                                <SelectContent>
                                    {availableServices.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}
                                </SelectContent>
                            </Select>
                        </div>
                    )}
                    <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="pickup-date" className="text-right">Pickup Date</Label>
                        <Popover>
                            <PopoverTrigger asChild>
                                <Button
                                    variant={"outline"}
                                    className={cn(
                                        "col-span-3 justify-start text-left font-normal",
                                        !pickupDate && "text-muted-foreground"
                                    )}
                                >
                                    <CalendarIcon className="mr-2 h-4 w-4" />
                                    {pickupDate ? format(pickupDate, "PPP") : <span>Pick a date (Optional)</span>}
                                </Button>
                            </PopoverTrigger>
                            <PopoverContent className="w-auto p-0">
                                <Calendar
                                    mode="single"
                                    selected={pickupDate}
                                    onSelect={setPickupDate}
                                    initialFocus
                                />
                            </PopoverContent>
                        </Popover>
                    </div>
                    <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="pickup-time" className="text-right">Pickup Time</Label>
                        <Input 
                            id="pickup-time" 
                            value={pickupTime} 
                            onChange={e => setPickupTime(e.target.value)} 
                            className="col-span-3"
                            placeholder="e.g., 10:30 AM (Optional)"
                        />
                    </div>
                </div>
                <DialogFooter>
                    <Button onClick={handleSave} disabled={isSaving}>
                        {isSaving ? <Loader2 className="animate-spin" /> : "Save Document"}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
