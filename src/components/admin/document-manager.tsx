"use client";

import React, { useState, useEffect, useMemo, useRef } from 'react';
import { useFirebase } from '@/firebase';
import { collection, query, updateDoc, doc, onSnapshot, orderBy, serverTimestamp, setDoc, Timestamp, getDocs, limit } from 'firebase/firestore';
import { emailJSService, PickupNotificationParams } from '@/services/emailjs.service';
import toast from 'react-hot-toast';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { 
    faBolt, faCheckCircle, faFolderOpen, faArchive, 
    faSpinner
} from '@fortawesome/free-solid-svg-icons';
import { cn } from '@/lib/utils';

// Interfaces
interface DocumentRequest {
  id: string;
  referenceNumber: string;
  name: string;
  email: string;
  office: string;
  service: string;
  requirements?: string;
  status: 'Ready for Pickup' | string; 
  createdAt: Timestamp;
  isArchived: boolean;
}

// Main Component
export function DocumentManager() {
  const { firestore: db } = useFirebase();
  const [documents, setDocuments] = useState<DocumentRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentTab, setCurrentTab] = useState<'active' | 'archived'>('active');
  
  const sentEmailIds = useRef<Set<string>>(new Set());

  // SEED MOCK DATA
  useEffect(() => {
    if (!db) return;
    const seedMockDocuments = async () => {
        try {
            const q = query(collection(db, 'documents'), limit(1));
            const snap = await getDocs(q);
            
            if (snap.empty) {
                console.log("Seeding mock documents...");
                const mockDocs = [
                    { name: 'Marjoery Rose Ardin', email: 'jardinmarjoeryrose@gmail.com', referenceNumber: 'DOC-2026-001', office: 'Municipal Civil Registrar Office', service: 'Birth Certificate', status: 'Ready for Pickup', requirements: 'Valid ID, Affidavit of Delay', createdAt: Timestamp.now(), isArchived: false },
                    { name: 'Giovannie Gino', email: 'giovanniegino@gmail.com', referenceNumber: 'DOC-2026-002', office: 'Municipal Health Office', service: 'Medical Certificate', status: 'Ready for Pickup', requirements: 'Valid ID', createdAt: Timestamp.now(), isArchived: false },
                    { name: 'Maria Santos', email: 'maria.santos@example.com', referenceNumber: 'DOC-2026-003', office: 'Engineering Office', service: 'Building Permit', status: 'Ready for Pickup', requirements: 'Valid ID, Tax Declaration', createdAt: Timestamp.now(), isArchived: false }
                ];
                for (const docData of mockDocs) {
                    await setDoc(doc(db, 'documents', docData.referenceNumber), docData);
                }
            }
        } catch (error) {
            console.error('❌ Error seeding mock data:', error);
        }
    };
    seedMockDocuments();
  }, [db]);

  // LOAD DOCUMENTS from Firestore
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
      setLoading(false);
    });

    return () => unsubscribe();
  }, [db]);

  // Toast on ready
  useEffect(() => {
       toast.success('⚡ ONE-CLICK SYSTEM READY');
  }, []);

  
  const handleReadyForPickup = async (docRecord: DocumentRequest, buttonElement: HTMLButtonElement) => {
      if (!db || sentEmailIds.current.has(docRecord.id)) return;

      sentEmailIds.current.add(docRecord.id);
      buttonElement.disabled = true;
      buttonElement.innerHTML = '<i class="fas fa-spinner fa-spin"></i> ⏳ Sending...';

      try {
          const pickupDateTime = getCurrentFormattedDateTime();
          const templateParams: PickupNotificationParams = {
              to_email: docRecord.email, citizen_name: docRecord.name, reference_number: docRecord.referenceNumber,
              office: docRecord.office || 'Municipal Office', service: docRecord.service || 'Document Processing',
              slot: pickupDateTime, requirements: docRecord.requirements || 'Valid ID, Authorization Letter (if applicable)',
              year: new Date().getFullYear().toString()
          };

          const response = await emailJSService.sendPickupNotification(templateParams);

          toast.success(`✅ Pickup notification sent to ${docRecord.email}`);

          buttonElement.innerHTML = '<i class="fas fa-check-circle"></i> ✅ Sent';
          buttonElement.classList.add('sent');
          
          const docRef = doc(db, 'documents', docRecord.id);
          await updateDoc(docRef, { isArchived: true, 'pickupDetails.sentAt': serverTimestamp() });

      } catch (error: any) {
          toast.error(`❌ Failed to send: ${error.message || 'Check console'}`);
          buttonElement.disabled = false;
          buttonElement.innerHTML = '<i class="fas fa-bolt"></i> ONE-CLICK SEND';
          sentEmailIds.current.delete(docRecord.id);
      }
  };
  
  const filteredDocuments = useMemo(() => {
      return documents.filter(doc => {
          if (currentTab === 'active') return doc.status === 'Ready for Pickup' && !doc.isArchived;
          return doc.isArchived === true;
      });
  }, [documents, currentTab]);

  return (
    <DocumentManagementPanel tab={currentTab} setTab={setCurrentTab} loading={loading} documents={filteredDocuments} onReadyClick={handleReadyForPickup} />
  );
}

// Sub-components
const DocumentManagementPanel = ({ tab, setTab, loading, documents, onReadyClick }: any) => (
    <div className="bg-white rounded-3xl shadow-lg p-6 border border-blue-100">
        <div className="flex justify-between items-center mb-6">
            <h2 className="font-bold text-blue-900 text-2xl flex items-center gap-3"><FontAwesomeIcon icon={faFolderOpen} /> Document Management</h2>
            <div className="flex gap-2">
                <button onClick={() => setTab('active')} className={cn('px-5 py-2 rounded-full font-semibold transition', tab === 'active' ? 'bg-blue-800 text-white' : 'bg-blue-50 text-blue-800 hover:bg-blue-100')}><FontAwesomeIcon icon={faCheckCircle} className="mr-2" />Active</button>
                <button onClick={() => setTab('archived')} className={cn('px-5 py-2 rounded-full font-semibold transition', tab === 'archived' ? 'bg-blue-800 text-white' : 'bg-blue-50 text-blue-800 hover:bg-blue-100')}><FontAwesomeIcon icon={faArchive} className="mr-2" />Archived</button>
            </div>
        </div>
        {loading ? <p className="text-center py-10">Loading Documents...</p> : <DocumentTable documents={documents} onReadyClick={onReadyClick} tab={tab} />}
    </div>
);

const DocumentTable = ({ documents, onReadyClick, tab }: any) => {
    if (documents.length === 0) return <div className="py-12 text-center text-gray-500"><FontAwesomeIcon icon={faFolderOpen} className="text-3xl mb-4" /><p>No {tab} documents found.</p></div>;
    return (
        <div className="overflow-x-auto">
            <table className="w-full border-collapse">
                <thead><tr>
                    <th className="text-left p-2 pb-3 text-gray-500 font-semibold border-b-2 border-gray-200 text-xs">Citizen / Email</th>
                    <th className="text-left p-2 pb-3 text-gray-500 font-semibold border-b-2 border-gray-200 text-xs">Reference #</th>
                    <th className="text-left p-2 pb-3 text-gray-500 font-semibold border-b-2 border-gray-200 text-xs">Status</th>
                    <th className="text-left p-2 pb-3 text-gray-500 font-semibold border-b-2 border-gray-200 text-xs">Action</th>
                </tr></thead>
                <tbody>{documents.map((doc: DocumentRequest) => (
                    <tr key={doc.id} className="hover:bg-gray-50">
                        <td className="p-3 border-b border-gray-100"><div className="font-bold text-gray-800">{doc.name}</div><div className="text-sm text-gray-500">{doc.email}</div></td>
                        <td className="p-3 border-b border-gray-100 text-sm font-mono">{doc.referenceNumber}</td>
                        <td className="p-3 border-b border-gray-100"><span className={cn('px-3 py-1 rounded-full font-bold text-xs uppercase', tab === 'active' ? 'bg-green-100 text-green-800' : 'bg-gray-200 text-gray-600')}>{tab === 'active' ? 'Ready for Pickup' : 'Archived'}</span></td>
                        <td className="p-3 border-b border-gray-100">{tab === 'active' ? (
                            <button className="bg-green-700 hover:bg-green-800 text-white px-4 py-2 rounded-full font-semibold text-xs flex items-center gap-2 transition-transform hover:scale-105 disabled:bg-gray-400 disabled:scale-100 disabled:cursor-not-allowed" onClick={(e) => onReadyClick(doc, e.currentTarget)}>
                                <FontAwesomeIcon icon={faBolt} /> ONE-CLICK SEND
                            </button>
                        ) : (<span className="text-sm text-gray-400">No actions</span>)}</td>
                    </tr>
                ))}</tbody>
            </table>
        </div>
    );
};

// Helper functions
function getCurrentFormattedDateTime() { return new Date().toLocaleString('en-US', { year: 'numeric', month: 'long', day: 'numeric', hour: 'numeric', minute: '2-digit', hour12: true }); }
