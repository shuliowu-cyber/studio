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
  addDoc,
  Timestamp,
  getDocs,
  limit,
  setDoc,
  where,
} from 'firebase/firestore';
import { emailJSService } from '@/services/emailjs.service';
import { useToast } from "@/hooks/use-toast";
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faCheckCircle, faFolderOpen, faArchive, faSpinner, faEnvelope } from '@fortawesome/free-solid-svg-icons';
import { cn } from '@/lib/utils';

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
  requirements?: string;
}

const Panel: React.FC<{ children: React.ReactNode; className?: string; style?: React.CSSProperties }> = ({ children, className, style }) => (
    <div className={cn("bg-white rounded-[28px] shadow-lg p-8 border border-gray-200/80", className)} style={style}>
        {children}
    </div>
);

export function DocumentManager() {
  const { firestore: db } = useFirebase();
  const { toast } = useToast();
  
  const [documents, setDocuments] = useState<DocumentRequest[]>([]);
  const [currentTab, setCurrentTab] = useState<'active' | 'archived'>('active');
  const [loading, setLoading] = useState(true);
  const [sendingEmailId, setSendingEmailId] = useState<string | null>(null);

  const handleSendEmail = async (docRecord: DocumentRequest) => {
    setSendingEmailId(docRecord.id);

    const pickupDateTime = new Date().toLocaleString('en-US', {
        month: 'long',
        day: 'numeric',
        year: 'numeric',
        hour: 'numeric',
        minute: '2-digit',
        hour12: true,
    });
    const templateParams = {
        to_email: docRecord.email,
        citizen_name: docRecord.name,
        reference_number: docRecord.referenceNumber,
        office: docRecord.office || 'Municipal Office',
        service: docRecord.service || 'Document Processing',
        slot: pickupDateTime,
        requirements: docRecord.requirements || 'Valid ID, Authorization Letter (if applicable)',
        year: new Date().getFullYear().toString()
    };

    try {
        await emailJSService.sendPickupNotification(templateParams);
        
        if (db) {
            await updateDoc(doc(db, 'documents', docRecord.id), {
                status: 'Completed',
                isArchived: true,
            });
        }
        
        toast({ title: "✅ Success", description: `Pickup notification sent to ${docRecord.email}` });

    } catch (error: any) {
        console.error('EmailJS/Firestore Error:', error);
        toast({ variant: 'destructive', title: '❌ Failed to send email', description: error.text || error.message || 'Unknown error' });
        setSendingEmailId(null);
    }
  };

  useEffect(() => {
    if (!db) return;

    const seedMockDocuments = async () => {
        try {
            const q = query(collection(db, 'documents'), limit(1));
            const snap = await getDocs(q);
            
            if (snap.empty) {
                const mockDocs = [
                    { name: 'Marjoery Rose Ardin', email: 'jardinmarjoeryrose@gmail.com', referenceNumber: 'RE36792', office: 'Municipal Civil Registrar Office', service: 'Birth Certificate', status: 'Ready for Pickup', requirements: 'Valid ID, Affidavit of Delay', createdAt: Timestamp.now(), isArchived: false },
                    { name: 'Giovannie Gino', email: 'giovanniegino@gmail.com', referenceNumber: 'RE45218', office: 'Municipal Health Office', service: 'Medical Certificate', status: 'Ready for Pickup', requirements: 'Valid ID', createdAt: Timestamp.now(), isArchived: false },
                    { name: 'Maria Santos', email: 'maria.santos@example.com', referenceNumber: 'RE63827', office: 'Engineering Office', service: 'Building Permit', status: 'Ready for Pickup', requirements: 'Valid ID, Tax Declaration', createdAt: Timestamp.now(), isArchived: false },
                    { name: 'Juan Dela Cruz', email: 'juan.delacruz@example.com', referenceNumber: 'RE20975', office: 'Mayor\'s Office', service: 'Business Permit', status: 'Ready for Pickup', requirements: 'Valid ID, Barangay Clearance', createdAt: Timestamp.now(), isArchived: false }
                ];
                for (const docData of mockDocs) {
                    await addDoc(collection(db, 'documents'), docData);
                }
            }
        } catch (error) {
            console.error('❌ Error seeding mock data:', error);
        }
    };

    seedMockDocuments();
    
    const q = query(collection(db, "documents"), orderBy("createdAt", "desc"), limit(50));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const docs = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as DocumentRequest[];
      setDocuments(docs);
      setLoading(false);
    }, (error) => {
      console.error("Firestore error:", error);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [db]);

  const filteredDocuments = useMemo(() => {
    return documents.filter(doc => {
        if (currentTab === 'active') return doc.status === 'Ready for Pickup' && !doc.isArchived;
        if (currentTab === 'archived') return doc.isArchived === true || doc.status === 'Completed';
        return false;
    });
  }, [documents, currentTab]);

  return (
    <div className="space-y-6">
        <Panel>
            <div className="flex justify-between items-center mb-6">
                <h2 className="font-bold text-2xl text-[#0e3f54] flex items-center gap-3"><FontAwesomeIcon icon={faFolderOpen} /> Document Management</h2>
                <div className="flex gap-3">
                    <button onClick={() => setCurrentTab('active')} className={cn("px-6 py-2 rounded-full font-semibold border-none transition", currentTab === 'active' ? 'bg-slate-800 text-white' : 'bg-gray-100 hover:bg-gray-200 text-slate-700')}>
                        <FontAwesomeIcon icon={faCheckCircle} className="mr-2"/>Active
                    </button>
                    <button onClick={() => setCurrentTab('archived')} className={cn("px-6 py-2 rounded-full font-semibold border-none transition", currentTab === 'archived' ? 'bg-slate-800 text-white' : 'bg-gray-100 hover:bg-gray-200 text-slate-700')}>
                        <FontAwesomeIcon icon={faArchive} className="mr-2"/>Archived
                    </button>
                </div>
            </div>
            {loading ? <p className="text-center p-10">Loading documents...</p> : (
            <div className="overflow-x-auto">
                <table className="w-full text-sm">
                    <thead>
                        <tr className="border-b-2 border-gray-200">
                            <th className="text-left p-3 font-semibold text-gray-600">Reference #</th>
                            <th className="text-left p-3 font-semibold text-gray-600">Citizen Name</th>
                            <th className="text-left p-3 font-semibold text-gray-600">Email</th>
                            <th className="text-left p-3 font-semibold text-gray-600">Office / Service</th>
                            <th className="text-left p-3 font-semibold text-gray-600">Status</th>
                            <th className="text-left p-3 font-semibold text-gray-600">Action</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filteredDocuments.length > 0 ? filteredDocuments.map(doc => {
                            const isSending = sendingEmailId === doc.id;
                            const isSent = doc.status === 'Completed';

                            return (
                            <tr key={doc.id} className="border-b border-gray-100 hover:bg-blue-50/50">
                                <td className="p-3 font-bold">{doc.referenceNumber}</td>
                                <td className="p-3">{doc.name}</td>
                                <td className="p-3">{doc.email}</td>
                                <td className="p-3">{doc.office || '—'} <span className="text-gray-400">{doc.service && `· ${doc.service}`}</span></td>
                                <td className="p-3">
                                    <span className={cn('px-3 py-1 rounded-full font-bold text-xs uppercase', 
                                        isSent ? 'bg-gray-200 text-gray-600' : 'bg-green-100 text-green-800')}>
                                        {isSent ? 'Completed' : 'Ready'}
                                    </span>
                                </td>
                                <td className="p-3">
                                    {currentTab === 'active' && !isSent ? (
                                        <button 
                                            onClick={() => handleSendEmail(doc)} 
                                            disabled={isSending}
                                            className="bg-green-600 text-white px-4 py-2 rounded-full font-semibold text-xs flex items-center gap-2 cursor-pointer transition hover:bg-green-700 hover:scale-105 disabled:bg-gray-400 disabled:cursor-not-allowed"
                                        >
                                            {isSending ? <FontAwesomeIcon icon={faSpinner} spin/> : <FontAwesomeIcon icon={faEnvelope}/>}
                                            {isSending ? 'Sending...' : 'Ready for Pickup'}
                                        </button>
                                    ) : (
                                        <span className="text-gray-400 text-sm">No action</span>
                                    )}
                                </td>
                            </tr>
                        )}) : (
                            <tr><td colSpan={6} className="text-center p-10 text-gray-500">No {currentTab} documents found.</td></tr>
                        )}
                    </tbody>
                </table>
            </div>
            )}
        </Panel>
    </div>
  );
}
