"use client";

import React, { useState, useEffect, useMemo } from 'react';
import { useFirebase } from '@/firebase';
import {
  collection,
  query,
  updateDoc,
  doc,
  onSnapshot,
  orderBy,
  serverTimestamp,
  addDoc,
  Timestamp,
} from 'firebase/firestore';
import { emailJSService, PickupNotificationParams } from '@/services/emailjs.service';
import { useToast } from "@/hooks/use-toast";
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogClose } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Search, Plus, Mail, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';

// Interfaces
interface DocumentRequest {
  id: string;
  referenceNumber: string;
  name: string;
  email: string;
  status: 'Pending' | 'Ready for Pickup' | 'Completed' | 'Cancelled';
  createdAt: Timestamp;
  isArchived: boolean;
  office?: string;
  service?: string;
  pickupDate?: string;
  pickupTime?: string;
  requirements?: string;
}

export function DocumentManager() {
  const { firestore: db } = useFirebase();
  const { toast } = useToast();
  const [documents, setDocuments] = useState<DocumentRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentTab, setCurrentTab] = useState<'active' | 'archived'>('active');
  const [searchQuery, setSearchQuery] = useState('');
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  
  // State for new document form
  const [newDoc, setNewDoc] = useState({
    referenceNumber: '',
    name: '',
    email: '',
    pickupDate: '',
    pickupTime: '',
    requirements: '',
  });
  const [isSubmittingNewDoc, setIsSubmittingNewDoc] = useState(false);
  const [sendingEmailId, setSendingEmailId] = useState<string | null>(null);

  // Load documents from Firestore
  useEffect(() => {
    if (!db) return;
    setLoading(true);
    const q = query(collection(db, "documents"), orderBy("createdAt", "desc"));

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
  }, [db, toast]);

  const handleAddNewDocument = async () => {
      if (!db || !newDoc.name || !newDoc.email || !newDoc.referenceNumber) {
          toast({ variant: 'destructive', title: 'Missing Fields', description: 'Please fill out all required fields.' });
          return;
      }
      setIsSubmittingNewDoc(true);
      try {
          await addDoc(collection(db, 'documents'), {
              ...newDoc,
              status: 'Pending',
              isArchived: false,
              createdAt: serverTimestamp(),
          });
          toast({ title: 'Document Added', description: `Tracked document for ${newDoc.name} has been created.` });
          setIsAddDialogOpen(false);
          setNewDoc({ referenceNumber: '', name: '', email: '', pickupDate: '', pickupTime: '', requirements: '' });
      } catch (error: any) {
          console.error("Error adding document:", error);
          toast({ variant: 'destructive', title: 'Failed to Add Document', description: error.message });
      } finally {
          setIsSubmittingNewDoc(false);
      }
  };

  const handleReadyForPickup = async (docRecord: DocumentRequest) => {
      if (!db || sendingEmailId) return;
      
      setSendingEmailId(docRecord.id);

      try {
          const pickupSlot = `${docRecord.pickupDate} at ${docRecord.pickupTime}`;
          const templateParams: PickupNotificationParams = {
              to_email: docRecord.email,
              citizen_name: docRecord.name,
              reference_number: docRecord.referenceNumber,
              office: docRecord.office || 'Municipal Office',
              service: docRecord.service || 'Document Request',
              slot: pickupSlot,
              requirements: docRecord.requirements || 'Valid ID, Authorization Letter (if applicable)',
              year: new Date().getFullYear().toString()
          };

          await emailJSService.sendPickupNotification(templateParams);
          
          const docRef = doc(db, 'documents', docRecord.id);
          await updateDoc(docRef, { status: 'Ready for Pickup' });

          toast({ title: 'Notification Sent', description: `Email sent to ${docRecord.name} for pickup.` });
      } catch (error: any) {
          console.error("EmailJS/Firestore Error:", error);
          toast({ variant: 'destructive', title: 'Action Failed', description: error.text || error.message || 'Could not send email or update status.' });
      } finally {
          setSendingEmailId(null);
      }
  };

  const handleArchive = async (docId: string) => {
      if (!db) return;
      try {
          const docRef = doc(db, 'documents', docId);
          await updateDoc(docRef, { isArchived: true });
          toast({ title: 'Document Archived' });
      } catch (error: any) {
          console.error("Archive Error:", error);
          toast({ variant: 'destructive', title: 'Archive Failed', description: error.message });
      }
  };
  
  const filteredDocuments = useMemo(() => {
    return documents.filter(doc => {
        const matchesTab = currentTab === 'active' ? !doc.isArchived : doc.isArchived;
        if (!matchesTab) return false;

        if (!searchQuery) return true;

        const searchLower = searchQuery.toLowerCase();
        return (
            doc.name.toLowerCase().includes(searchLower) ||
            doc.email.toLowerCase().includes(searchLower) ||
            doc.referenceNumber.toLowerCase().includes(searchLower)
        );
    });
  }, [documents, currentTab, searchQuery]);

  const renderStatusBadge = (status: DocumentRequest['status']) => {
      const statusStyles: { [key in DocumentRequest['status']]: string } = {
          'Pending': 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/50 dark:text-yellow-300',
          'Ready for Pickup': 'bg-blue-100 text-blue-800 dark:bg-blue-900/50 dark:text-blue-300',
          'Completed': 'bg-green-100 text-green-800 dark:bg-green-900/50 dark:text-green-300',
          'Cancelled': 'bg-red-100 text-red-800 dark:bg-red-900/50 dark:text-red-300',
      };
      return <Badge variant="outline" className={cn('capitalize', statusStyles[status])}>{status}</Badge>;
  }

  const renderActions = (doc: DocumentRequest) => {
      if (currentTab === 'archived') {
          return <span className="text-sm text-muted-foreground">Archived</span>;
      }

      const isSending = sendingEmailId === doc.id;

      switch(doc.status) {
          case 'Pending':
              return (
                  <Button variant="outline" size="sm" onClick={() => handleReadyForPickup(doc)} disabled={isSending}>
                      {isSending ? <Loader2 className="animate-spin" /> : <Mail />}
                      Ready for Pickup
                  </Button>
              );
          case 'Ready for Pickup':
          case 'Completed':
          case 'Cancelled':
              return <Button variant="outline" size="sm" onClick={() => handleArchive(doc.id)}>Archive</Button>;
          default:
              return null;
      }
  };

  return (
    <Card>
        <CardHeader>
            <CardTitle>Document Management</CardTitle>
            <CardDescription>Search, view, and manage tracked documents.</CardDescription>
        </CardHeader>
        <CardContent>
            <div className="flex items-center justify-between gap-4 mb-4">
                <Tabs value={currentTab} onValueChange={(value) => setCurrentTab(value as 'active' | 'archived')} className="w-auto">
                    <TabsList>
                        <TabsTrigger value="active">Active</TabsTrigger>
                        <TabsTrigger value="archived">Archived</TabsTrigger>
                    </TabsList>
                </Tabs>
                <div className="flex items-center gap-2 flex-1 max-w-sm">
                    <div className="relative w-full">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <Input 
                            placeholder="Search by name, email, or number..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="pl-10"
                        />
                    </div>
                    <Button onClick={() => setIsAddDialogOpen(true)}>
                        <Plus className="h-4 w-4" />
                        <span className="hidden sm:inline ml-2">Add Tracked Doc</span>
                    </Button>
                </div>
            </div>

            <div className="border rounded-lg">
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Reference #</TableHead>
                            <TableHead>Name</TableHead>
                            <TableHead>Email</TableHead>
                            <TableHead>Status</TableHead>
                            <TableHead className="text-right">Actions</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {loading ? (
                            <TableRow><TableCell colSpan={5} className="h-24 text-center"><Loader2 className="mx-auto animate-spin" /></TableCell></TableRow>
                        ) : filteredDocuments.length > 0 ? (
                            filteredDocuments.map(doc => (
                                <TableRow key={doc.id}>
                                    <TableCell className="font-medium">{doc.referenceNumber}</TableCell>
                                    <TableCell>{doc.name}</TableCell>
                                    <TableCell>{doc.email}</TableCell>
                                    <TableCell>{renderStatusBadge(doc.status)}</TableCell>
                                    <TableCell className="text-right">{renderActions(doc)}</TableCell>
                                </TableRow>
                            ))
                        ) : (
                            <TableRow><TableCell colSpan={5} className="text-center h-24">No documents found.</TableCell></TableRow>
                        )}
                    </TableBody>
                </Table>
            </div>
        </CardContent>

        <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
            <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                    <DialogTitle>Add New Tracked Document</DialogTitle>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                    <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="ref-num" className="text-right">Reference #</Label>
                        <Input id="ref-num" value={newDoc.referenceNumber} onChange={(e) => setNewDoc({...newDoc, referenceNumber: e.target.value})} className="col-span-3" />
                    </div>
                    <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="name" className="text-right">Name</Label>
                        <Input id="name" value={newDoc.name} onChange={(e) => setNewDoc({...newDoc, name: e.target.value})} className="col-span-3" />
                    </div>
                    <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="email" className="text-right">Email</Label>
                        <Input id="email" type="email" value={newDoc.email} onChange={(e) => setNewDoc({...newDoc, email: e.target.value})} className="col-span-3" />
                    </div>
                    <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="pickup-date" className="text-right">Pickup Date</Label>
                        <Input id="pickup-date" type="date" value={newDoc.pickupDate} onChange={(e) => setNewDoc({...newDoc, pickupDate: e.target.value})} className="col-span-3" />
                    </div>
                     <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="pickup-time" className="text-right">Pickup Time</Label>
                        <Input id="pickup-time" type="time" value={newDoc.pickupTime} onChange={(e) => setNewDoc({...newDoc, pickupTime: e.target.value})} className="col-span-3" />
                    </div>
                    <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="requirements" className="text-right">Requirements</Label>
                        <Input id="requirements" value={newDoc.requirements} onChange={(e) => setNewDoc({...newDoc, requirements: e.target.value})} className="col-span-3" placeholder="e.g. Valid ID"/>
                    </div>
                </div>
                <DialogFooter>
                    <DialogClose asChild><Button variant="outline">Cancel</Button></DialogClose>
                    <Button onClick={handleAddNewDocument} disabled={isSubmittingNewDoc}>
                        {isSubmittingNewDoc && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                        Add Document
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    </Card>
  );
}
