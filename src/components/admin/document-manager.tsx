"use client";

import React, { useState, useEffect, useMemo } from 'react';
import { useFirebase } from '@/firebase';
import { collection, query, updateDoc, doc, addDoc, onSnapshot, orderBy, serverTimestamp, setDoc } from 'firebase/firestore';
import { emailJSService } from '@/services/emailjs.service';
import { pickupScheduler } from '@/services/pickup-scheduler.service';
import { toast } from 'react-hot-toast';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { ArrowUpDown, Mail, PlusCircle, Search, Archive } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter, DialogClose } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';

interface DocumentRequest {
  id: string;
  documentNumber: string;
  name: string;
  email: string;
  office?: string;
  service?: string;
  status: 'Pending' | 'Processing' | 'Ready for Pickup' | 'Completed' | 'Cancelled';
  createdAt: { toDate: () => Date };
  isArchived: boolean;
  documentStatus?: any;
  requirements?: string;
}

type SortKey = keyof DocumentRequest | 'name' | 'email' | 'status' | 'createdAt' | 'documentNumber';

export function DocumentManager() {
  const { firestore: db } = useFirebase();
  const [activeTab, setActiveTab] = useState<'active' | 'archived'>('active');
  const [searchTerm, setSearchTerm] = useState('');
  const [documents, setDocuments] = useState<DocumentRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [sendingId, setSendingId] = useState<string | null>(null);
  const [sortConfig, setSortConfig] = useState<{ key: SortKey; direction: 'asc' | 'desc' }>({ key: 'createdAt', direction: 'desc' });
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  // Form state for adding a new document
  const [newDoc, setNewDoc] = useState({ name: '', email: '', documentNumber: '', office: '', service: '' });

  useEffect(() => {
    if (!db) return;
    setLoading(true);

    const q = query(collection(db, 'documents'), orderBy('createdAt', 'desc'));

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const docs = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
      })) as DocumentRequest[];
      setDocuments(docs);
      setLoading(false);
    }, (error) => {
      console.error('Error fetching documents:', error);
      toast.error('Failed to fetch documents.');
      setLoading(false);
    });

    return () => unsubscribe();
  }, [db]);

  const handleReadyForPickup = async (document: DocumentRequest) => {
    if (!db) return;
    setSendingId(document.id);
    
    try {
      toast.loading(`Processing ${document.documentNumber}...`, { id: 'ready' });
      
      const schedule = await pickupScheduler.generateNextAvailableSlot('lingap-main-office', undefined, undefined);

      const docRef = doc(db, 'documents', document.id);
      await updateDoc(docRef, {
        status: 'Ready for Pickup',
        documentStatus: {
          isProcessing: false,
          isReadyForPickup: true,
          isPickedUp: false,
          pickupSchedule: {
            date: schedule.date,
            timeSlot: schedule.timeSlot,
            formattedDate: schedule.formattedDate,
            formattedTime: schedule.formattedTime
          },
          emailSent: false,
          emailMethod: 'emailjs'
        },
        updatedAt: new Date()
      });

      const emailResult = await emailJSService.sendPickupNotification({
        to_email: document.email,
        citizen_name: document.name,
        document_number: document.documentNumber,
        pickup_date: schedule.formattedDate,
        pickup_time: schedule.formattedTime,
        year: new Date().getFullYear(),
        reply_to: 'lingap.bulan.sor@gmail.com'
      });

      await updateDoc(docRef, {
        'documentStatus.emailSent': emailResult.success,
        'documentStatus.emailSentAt': emailResult.success ? new Date() : null,
        'documentStatus.emailResponse': emailResult.response ? JSON.stringify(emailResult.response) : null
      });

      await logNotification(document, schedule, emailResult.success);

      if (emailResult.success) {
        toast.success(
          <div>
            <div className="font-bold text-green-700">✅ Document Ready for Pickup!</div>
            <div className="text-sm">Email sent to: {document.email}</div>
            <div className="text-xs mt-1 font-mono text-gray-600">
              Ref: {document.documentNumber} | template_tpbn3u5
            </div>
          </div>,
          { id: 'ready', duration: 6000 }
        );
      } else {
        toast.error(
          <div>
            <div className="font-bold text-red-700">⚠️ Document marked Ready but email failed</div>
            <div className="text-sm">Please check EmailJS credentials.</div>
            <div className="text-xs mt-1">Ref: {document.documentNumber}</div>
          </div>,
          { id: 'ready', duration: 6000 }
        );
      }
    } catch (error: any) {
      console.error('Error marking as ready:', error);
      toast.error(
        <div>
          <div className="font-bold">❌ Failed to process</div>
          <div className="text-sm">{error.message}</div>
        </div>,
        { id: 'ready' }
      );
    } finally {
      setSendingId(null);
    }
  };
  
    const logNotification = async (document: DocumentRequest, schedule: any, success: boolean) => {
        if (!db) return;
        try {
        await addDoc(collection(db, 'notificationLogs'), {
            appointmentId: document.id,
            referenceNumber: document.documentNumber,
            type: 'email_ready_for_pickup',
            method: 'emailjs',
            serviceId: 'service_js7pmtm',
            templateId: 'template_tpbn3u5',
            recipient: document.email,
            citizenName: document.name,
            status: success ? 'sent' : 'failed',
            pickupDate: schedule.formattedDate,
            pickupTime: schedule.formattedTime,
            createdAt: new Date()
        });
        } catch (error) {
        console.error('Error logging notification:', error);
        }
    };
    
  const handleArchiveDocument = async (docId: string) => {
    if (!db) return;
    const toastId = toast.loading('Archiving document...');
    try {
        const docRef = doc(db, 'documents', docId);
        await updateDoc(docRef, {
            isArchived: true,
            updatedAt: serverTimestamp(),
        });
        toast.success('Document archived.', { id: toastId });
    } catch (error: any) {
        console.error("Error archiving document: ", error);
        toast.error(`Failed to archive: ${error.message}`, { id: toastId });
    }
  };

  const handleAddDocument = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!db || !newDoc.name || !newDoc.email || !newDoc.documentNumber) {
        toast.error("Please fill all required fields.");
        return;
    }
    const toastId = toast.loading('Adding new tracked document...');
    try {
        const docRef = doc(db, 'documents', newDoc.documentNumber);
        await setDoc(docRef, {
            ...newDoc,
            status: 'Pending',
            isArchived: false,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
        });
        toast.success('Document added successfully!', { id: toastId });
        setIsAddModalOpen(false);
        setNewDoc({ name: '', email: '', documentNumber: '', office: '', service: '' });
    } catch (error: any) {
        console.error("Error adding document: ", error);
        toast.error(`Failed to add document: ${error.message}`, { id: toastId });
    }
  };

  const sortedDocuments = useMemo(() => {
    let sortableItems = [...documents];
    if (sortConfig !== null) {
      sortableItems.sort((a, b) => {
        const key = sortConfig.key;
        let aValue: any;
        let bValue: any;

        if (key === 'createdAt') {
          aValue = a.createdAt?.toDate()?.getTime() || 0;
          bValue = b.createdAt?.toDate()?.getTime() || 0;
        } else {
          aValue = a[key as keyof DocumentRequest] || '';
          bValue = b[key as keyof DocumentRequest] || '';
        }

        if (aValue < bValue) {
          return sortConfig.direction === 'asc' ? -1 : 1;
        }
        if (aValue > bValue) {
          return sortConfig.direction === 'asc' ? 1 : -1;
        }
        return 0;
      });
    }
    return sortableItems;
  }, [documents, sortConfig]);

  const filteredDocuments = useMemo(() => sortedDocuments.filter(doc => 
    (doc.isArchived === (activeTab === 'archived')) &&
    (searchTerm === '' ||
      doc.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      doc.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      doc.documentNumber?.toLowerCase().includes(searchTerm.toLowerCase())
    )
  ), [sortedDocuments, activeTab, searchTerm]);

  const requestSort = (key: SortKey) => {
    let direction: 'asc' | 'desc' = 'asc';
    if (sortConfig && sortConfig.key === key && sortConfig.direction === 'asc') {
      direction = 'desc';
    }
    setSortConfig({ key, direction });
  };
  
  const getSortIcon = (key: SortKey) => {
    if (!sortConfig || sortConfig.key !== key) {
      return <ArrowUpDown className="ml-2 h-4 w-4 opacity-30" />;
    }
    if (sortConfig.direction === 'asc') {
      return <ArrowUpDown className="ml-2 h-4 w-4" />;
    }
    return <ArrowUpDown className="ml-2 h-4 w-4" />;
  };

  const getStatusBadge = (status: DocumentRequest['status']) => {
    switch (status) {
      case 'Pending':
        return <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold bg-yellow-100 text-yellow-800">Pending</span>;
      case 'Processing':
        return <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold bg-blue-100 text-blue-800">Processing</span>;
      case 'Ready for Pickup':
        return <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold bg-green-100 text-green-800">Ready for Pickup</span>;
      case 'Completed':
        return <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold bg-gray-100 text-gray-800">Completed</span>;
      case 'Cancelled':
         return <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold bg-red-100 text-red-800">Cancelled</span>;
      default:
        return <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold bg-gray-100 text-gray-800">{status}</span>;
    }
  }

  return (
    <div className="space-y-4">
      <h2 className="text-2xl font-bold font-headline">Document Management</h2>
      <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-2">
              <Button variant={activeTab === 'active' ? 'secondary' : 'ghost'} size="sm" onClick={() => setActiveTab('active')}>Active</Button>
              <Button variant={activeTab === 'archived' ? 'secondary' : 'ghost'} size="sm" onClick={() => setActiveTab('archived')}>Archived</Button>
          </div>
          <div className="flex items-center gap-2 flex-1">
              <div className="relative w-full max-w-sm">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input 
                      placeholder="Search by name, email, or number..." 
                      className="pl-10 h-9"
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                  />
              </div>
              <Dialog open={isAddModalOpen} onOpenChange={setIsAddModalOpen}>
                <DialogTrigger asChild>
                  <Button className="bg-yellow-500 hover:bg-yellow-600 text-white h-9">
                      <PlusCircle className="mr-2 h-4 w-4" />
                      Add Tracked Docs
                  </Button>
                </DialogTrigger>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Add New Tracked Document</DialogTitle>
                    </DialogHeader>
                    <form onSubmit={handleAddDocument} className="space-y-4">
                        <div className="space-y-1">
                            <Label htmlFor="doc-num">Document Number</Label>
                            <Input id="doc-num" value={newDoc.documentNumber} onChange={(e) => setNewDoc({...newDoc, documentNumber: e.target.value.toUpperCase()})} placeholder="e.g., DOC-2024-001" required />
                        </div>
                         <div className="space-y-1">
                            <Label htmlFor="name">Full Name</Label>
                            <Input id="name" value={newDoc.name} onChange={(e) => setNewDoc({...newDoc, name: e.target.value})} placeholder="e.g., Juan Dela Cruz" required />
                        </div>
                         <div className="space-y-1">
                            <Label htmlFor="email">Email</Label>
                            <Input id="email" type="email" value={newDoc.email} onChange={(e) => setNewDoc({...newDoc, email: e.target.value})} placeholder="e.g., juan@example.com" required/>
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-1">
                                <Label htmlFor="office">Office</Label>
                                <Input id="office" value={newDoc.office} onChange={(e) => setNewDoc({...newDoc, office: e.target.value})} placeholder="e.g., Mayor's Office" />
                            </div>
                            <div className="space-y-1">
                                <Label htmlFor="service">Service</Label>
                                <Input id="service" value={newDoc.service} onChange={(e) => setNewDoc({...newDoc, service: e.target.value})} placeholder="e.g., Business Permit" />
                            </div>
                        </div>
                        <DialogFooter>
                            <DialogClose asChild>
                                <Button type="button" variant="outline">Cancel</Button>
                            </DialogClose>
                            <Button type="submit">Add Document</Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
              </Dialog>
          </div>
      </div>
      
      <div className="border rounded-lg overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow className="bg-muted/50">
              <TableHead onClick={() => requestSort('documentNumber')}>
                <div className="flex items-center cursor-pointer">Document # {getSortIcon('documentNumber')}</div>
              </TableHead>
              <TableHead onClick={() => requestSort('name')}>
                <div className="flex items-center cursor-pointer">Name {getSortIcon('name')}</div>
              </TableHead>
              <TableHead onClick={() => requestSort('email')}>
                <div className="flex items-center cursor-pointer">Email {getSortIcon('email')}</div>
              </TableHead>
              <TableHead onClick={() => requestSort('status')}>
                <div className="flex items-center cursor-pointer">Status {getSortIcon('status')}</div>
              </TableHead>
              <TableHead>Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
                <TableRow><TableCell colSpan={5} className="h-24 text-center">Loading...</TableCell></TableRow>
            ) : filteredDocuments.length === 0 ? (
                <TableRow><TableCell colSpan={5} className="h-24 text-center">No documents found.</TableCell></TableRow>
            ) : (
              filteredDocuments.map((doc) => (
                <TableRow key={doc.id}>
                  <TableCell className="font-medium font-mono">{doc.documentNumber}</TableCell>
                  <TableCell className="font-medium">{doc.name}</TableCell>
                  <TableCell>{doc.email}</TableCell>
                  <TableCell>{getStatusBadge(doc.status)}</TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                        {(doc.status === 'Pending' || doc.status === 'Processing') && activeTab === 'active' && (
                            <Button variant="outline" size="sm" onClick={() => handleReadyForPickup(doc)} disabled={sendingId === doc.id}>
                                {sendingId === doc.id ? (
                                    <ArrowUpDown className="mr-2 h-4 w-4 animate-spin" />
                                ) : (
                                    <Mail className="mr-2 h-4 w-4" />
                                )}
                                Ready for Pickup
                            </Button>
                        )}
                        {activeTab === 'active' && (doc.status === 'Ready for Pickup' || doc.status === 'Completed' || doc.status === 'Cancelled') && (
                            <Button variant="ghost" size="sm" onClick={() => handleArchiveDocument(doc.id)}>
                                <Archive className="mr-2 h-4 w-4" />
                                Archive
                            </Button>
                        )}
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
