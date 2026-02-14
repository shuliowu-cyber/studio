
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
  where,
  getDocs,
  limit,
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
import { Search, Plus, Mail, ArrowUpDown, Loader2, Archive, RotateCw, CheckCircle } from 'lucide-react';
import { governmentOffices } from '@/lib/offices';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { pickupScheduler } from '@/services/pickup-scheduler.service';
import { Textarea } from '@/components/ui/textarea';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';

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
  requirements?: string;
}

type SortConfig = {
    key: keyof DocumentRequest;
    direction: 'ascending' | 'descending';
} | null;

type DocumentStatusTabs = 'pending' | 'ready' | 'completed' | 'archived';

// The main component
export function DocumentManager() {
  const { firestore } = useFirebase();
  const { toast } = useToast();

  const [documents, setDocuments] = useState<DocumentRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentTab, setCurrentTab] = useState<DocumentStatusTabs>('pending');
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
      const matchesSearch =
        searchTerm.trim() === '' ||
        doc.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        doc.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
        doc.referenceNumber.toLowerCase().includes(searchTerm.toLowerCase());

      if (!matchesSearch) return false;

      if (currentTab === 'archived') {
        return doc.isArchived;
      }
      
      // For non-archived tabs
      if (doc.isArchived) return false;

      const statusMap: Record<DocumentStatusTabs, DocumentRequest['status'] | ''> = {
        pending: 'Pending',
        ready: 'Ready for Pickup',
        completed: 'Completed',
        archived: '',
      };

      return doc.status === statusMap[currentTab];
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
            pickupDateTime = docRecord.pickupSlot;
        } else {
            const schedule = await pickupScheduler.generateNextAvailableSlot(docRecord.office);
            pickupDateTime = `${schedule.formattedDate} during office hours (e.g., ${schedule.timeSlot})`;
        }
        
        const requirements = docRecord.requirements || 'Valid ID';

        const templateParams: PickupNotificationParams = {
            to_email: docRecord.email,
            citizen_name: docRecord.name,
            reference_number: docRecord.referenceNumber,
            office: docRecord.office,
            service: docRecord.service,
            slot: pickupDateTime,
            requirements: requirements,
            year: new Date().getFullYear().toString(),
        };
        
        await emailJSService.sendPickupNotification(templateParams);
        
        const docRef = doc(firestore, 'documents', docRecord.id);
        await updateDoc(docRef, {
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

  const handleMarkAsCompleted = async (docId: string) => {
    if (!firestore) return;
    try {
      await updateDoc(doc(firestore, 'documents', docId), {
        status: 'Completed',
      });
      toast({ title: `Document Marked as Completed` });
    } catch (error: any) {
      toast({ variant: 'destructive', title: 'Update Failed', description: error.message });
    }
  };
  
  const handleArchiveToggle = async (docId: string, archive: boolean) => {
    if (!firestore) return;
    try {
      await updateDoc(doc(firestore, 'documents', docId), {
        isArchived: archive,
        status: archive ? 'Archived' : 'Pending', 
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
    return <ArrowUpDown className="h-4 w-4 ml-2 text-primary" />;
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Document Management</CardTitle>
        <CardDescription>Track, manage, and notify citizens about their document requests.</CardDescription>
      </CardHeader>
      <CardContent>
        <Tabs value={currentTab} onValueChange={(value) => setCurrentTab(value as DocumentStatusTabs)} className="w-full">
            <div className="flex items-center justify-between gap-4 mb-4">
                <TabsList>
                    <TabsTrigger value="pending">Pending</TabsTrigger>
                    <TabsTrigger value="ready">Ready for Pickup</TabsTrigger>
                    <TabsTrigger value="completed">Completed</TabsTrigger>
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
                                                "bg-green-100 text-green-800 border-green-200 dark:bg-green-900/50 dark:text-green-300 dark:border-green-700": doc.status === 'Ready for Pickup',
                                                "bg-blue-100 text-blue-800 border-blue-200 dark:bg-blue-900/50 dark:text-blue-300 dark:border-blue-700": doc.status === 'Completed',
                                                "bg-yellow-100 text-yellow-800 border-yellow-200 dark:bg-yellow-900/50 dark:text-yellow-300 dark:border-yellow-700": doc.status === 'Pending',
                                            })}>
                                                {doc.status}
                                            </Badge>
                                        </TableCell>
                                        <TableCell className="space-x-2">
                                             {doc.status === 'Pending' && (
                                                <Button 
                                                    variant="outline"
                                                    size="sm"
                                                    onClick={() => handleReadyForPickup(doc)}
                                                    disabled={isSending}
                                                    className="gap-2"
                                                >
                                                    {isSending ? <Loader2 className="animate-spin h-4 w-4" /> : <Mail className="h-4 w-4" />}
                                                    {isSending ? 'Sending...' : 'Ready for Pickup'}
                                                </Button>
                                            )}
                                             {doc.status === 'Ready for Pickup' && (
                                                <Button variant="outline" size="sm" onClick={() => handleMarkAsCompleted(doc.id)} className="gap-2">
                                                    <CheckCircle className="h-4 w-4" /> Mark as Completed
                                                </Button>
                                            )}
                                            {doc.status === 'Completed' && (
                                                <Button variant="ghost" size="sm" onClick={() => handleArchiveToggle(doc.id, true)} className="gap-2 text-muted-foreground">
                                                  <Archive size={16}/> Archive
                                                </Button>
                                            )}
                                             {currentTab === 'archived' && (
                                                <Button variant="ghost" size="sm" onClick={() => handleArchiveToggle(doc.id, false)} className="gap-2 text-muted-foreground">
                                                  <RotateCw size={16}/> Restore
                                                </Button>
                                            )}
                                        </TableCell>
                                    </TableRow>
                                );
                            })
                        ) : (
                            <TableRow>
                                <TableCell colSpan={5} className="h-24 text-center">
                                    No documents in this category.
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
    const [requirements, setRequirements] = useState('');
    const [pickupSlot, setPickupSlot] = useState('');
    const [isSaving, setIsSaving] = useState(false);

    const availableServices = useMemo(() => {
        return governmentOffices.find(o => o.name === office)?.services.map(s => s.name) || [];
    }, [office]);

    useEffect(() => {
        if (office && service) {
            const serviceData = governmentOffices
                .find(o => o.name === office)?.services
                .find(s => s.name === service);
            if (serviceData) {
                setRequirements(serviceData.requirements.join(', '));
            }
        } else {
            setRequirements('');
        }
    }, [office, service]);


    const handleSave = async () => {
        if (!firestore || !name || !email || !referenceNumber || !office || !service) {
            toast({ variant: 'destructive', title: 'Missing Fields', description: 'Please fill out all required fields.' });
            return;
        }
        setIsSaving(true);
        try {
            // Check if document with this reference number already exists
            const q = query(collection(firestore, "documents"), where("referenceNumber", "==", referenceNumber.toUpperCase()), limit(1));
            const existingDocs = await getDocs(q);

            if (!existingDocs.empty) {
                toast({ variant: 'destructive', title: 'Duplicate Reference Number', description: 'A document with this reference number already exists.' });
                setIsSaving(false);
                return;
            }

            const newDoc: any = {
                name,
                email,
                referenceNumber: referenceNumber.toUpperCase(),
                office,
                service,
                status: 'Pending',
                isArchived: false,
                createdAt: serverTimestamp(),
                emailSent: false,
                requirements: requirements || '',
            };

            if (pickupSlot) {
                newDoc.pickupSlot = pickupSlot;
            }

            await addDoc(collection(firestore, 'documents'), newDoc);
            
            toast({ title: 'Document Added', description: 'The new tracked document has been saved.' });
            // Reset form and close dialog
            setName('');
            setEmail('');
            setReferenceNumber('');
            setOffice('');
            setService('');
            setRequirements('');
            setPickupSlot('');
            onOpenChange(false);
        } catch (error: any) {
            toast({ variant: 'destructive', title: 'Save Failed', description: error.message });
        } finally {
            setIsSaving(false);
        }
    };
    
    return (
         <Dialog open={isOpen} onOpenChange={onOpenChange}>
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <DialogTrigger asChild>
                    <Button size="icon" variant="outline">
                      <Plus className="h-4 w-4" />
                       <span className="sr-only">Add New Document</span>
                    </Button>
                  </DialogTrigger>
                </TooltipTrigger>
                <TooltipContent>
                  <p>Add New Document</p>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
            <DialogContent className="sm:max-w-md">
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
                    {requirements && (
                        <div className="grid grid-cols-4 items-center gap-4">
                            <Label htmlFor="requirements" className="text-right">Requirements</Label>
                            <Textarea id="requirements" value={requirements} readOnly className="col-span-3 bg-muted/50" rows={2}/>
                        </div>
                    )}
                    <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="pickup-slot" className="text-right">Pickup Slot</Label>
                        <Input 
                            id="pickup-slot" 
                            value={pickupSlot} 
                            onChange={e => setPickupSlot(e.target.value)} 
                            className="col-span-3"
                            placeholder="e.g., Feb 17, 2026 at 10:30 AM (Optional)"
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

    
