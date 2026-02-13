"use client";

import React, { useState, useEffect } from 'react';
import { useFirebase } from '@/firebase';
import { collection, query, updateDoc, doc, addDoc, onSnapshot, orderBy } from 'firebase/firestore';
import { emailJSService } from '@/services/emailjs.service';
import { pickupScheduler } from '@/services/pickup-scheduler.service';
import { toast } from 'react-hot-toast';
import { format } from 'date-fns';

interface DocumentRequest {
  id: string;
  documentNumber: string;
  name: string;
  email: string;
  contactNumber?: string;
  office?: string;
  service?: string;
  status: 'Pending' | 'Processing' | 'Ready for Pickup' | 'Completed' | 'Cancelled';
  createdAt: { toDate: () => Date };
  isArchived: boolean;
  documentStatus?: any;
  requirements?: string;
}

export function DocumentManager() {
  const { firestore: db } = useFirebase();
  const [activeTab, setActiveTab] = useState<'active' | 'archived'>('active');
  const [searchTerm, setSearchTerm] = useState('');
  const [documents, setDocuments] = useState<DocumentRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [sendingId, setSendingId] = useState<string | null>(null);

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
        office_name: document.office || 'Bulan Municipal Hall',
        office_address: 'Bulan Municipal Hall, MVGG+X4H, Bulan - Magallanes Rd, Bulan, 4706 Sorsogon',
        requirements: document.requirements || 'Valid ID'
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
  
  const filteredDocuments = documents.filter(doc => 
    (doc.isArchived === (activeTab === 'archived')) &&
    (searchTerm === '' ||
      doc.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      doc.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      doc.documentNumber?.toLowerCase().includes(searchTerm.toLowerCase())
    )
  );

  const getStatusBadge = (status: DocumentRequest['status']) => {
    switch (status) {
      case 'Pending':
        return <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">⏳ Pending</span>;
      case 'Processing':
        return <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">⚙️ Processing</span>;
      case 'Ready for Pickup':
        return <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">✅ Ready for Pickup</span>;
      case 'Completed':
        return <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-800">📋 Completed</span>;
      case 'Cancelled':
         return <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-red-100 text-red-800">❌ Cancelled</span>;
      default:
        return <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-800">{status}</span>;
    }
  }

  return (
    <div className="bg-white rounded-xl shadow-lg overflow-hidden">
      <div className="border-b border-gray-200 px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex gap-4">
            <button
              onClick={() => setActiveTab('active')}
              className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                activeTab === 'active'
                  ? 'bg-[#09435c] text-white'
                  : 'text-gray-600 hover:bg-gray-100'
              }`}
            >
              Active
            </button>
            <button
              onClick={() => setActiveTab('archived')}
              className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                activeTab === 'archived'
                  ? 'bg-[#09435c] text-white'
                  : 'text-gray-600 hover:bg-gray-100'
              }`}
            >
              Archived
            </button>
          </div>
          
          <div className="relative">
            <input
              type="text"
              placeholder="Search by name, email, or ref..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#09435c] focus:border-transparent w-80"
            />
            <svg
              className="absolute left-3 top-2.5 h-5 w-5 text-gray-400"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
              />
            </svg>
          </div>
        </div>
      </div>

      <div className="px-6 py-3 bg-gray-50 border-b border-gray-200">
        <div className="grid grid-cols-12 gap-4 text-xs font-medium text-gray-500 uppercase tracking-wider">
          <div className="col-span-4">Email</div>
          <div className="col-span-2">Document Ref</div>
          <div className="col-span-2">Office</div>
          <div className="col-span-2">Status</div>
          <div className="col-span-2">Actions</div>
        </div>
      </div>

      <div className="divide-y divide-gray-200">
        {loading ? (
          <div className="px-6 py-8 text-center text-gray-500">
            Loading documents...
          </div>
        ) : filteredDocuments.length === 0 ? (
          <div className="px-6 py-8 text-center text-gray-500">
            No documents found
          </div>
        ) : (
          filteredDocuments.map((doc) => (
            <div key={doc.id} className="px-6 py-4 hover:bg-gray-50 transition-colors">
              <div className="grid grid-cols-12 gap-4 items-center">
                <div className="col-span-4">
                  <div className="flex items-center">
                    <div className="bg-blue-100 rounded-full p-2 mr-3">
                      <svg className="w-4 h-4 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                      </svg>
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-900">{doc.email}</p>
                      <p className="text-xs text-gray-500">{doc.name}</p>
                    </div>
                  </div>
                </div>

                <div className="col-span-2">
                  <p className="text-sm font-mono font-medium text-gray-900">{doc.documentNumber}</p>
                  <p className="text-xs text-gray-500">{doc.createdAt ? format(doc.createdAt.toDate(), 'P') : ''}</p>
                </div>

                <div className="col-span-2">
                  <p className="text-sm text-gray-900">{doc.office}</p>
                  <p className="text-xs text-gray-500">{doc.service}</p>
                </div>

                <div className="col-span-2">
                  {getStatusBadge(doc.status)}
                </div>

                <div className="col-span-2">
                  {activeTab === 'active' && (doc.status === 'Pending' || doc.status === 'Processing') ? (
                    <button
                      onClick={() => handleReadyForPickup(doc)}
                      disabled={sendingId === doc.id}
                      className="bg-[#1f7b4d] hover:bg-[#0f5e38] text-white px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed transition-all hover:shadow-md"
                    >
                      {sendingId === doc.id ? (
                        <>
                          <svg className="animate-spin h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                          </svg>
                          <span>Sending...</span>
                        </>
                      ) : (
                        <>
                          <span>📎</span>
                          <span>Ready for Pickup</span>
                        </>
                      )}
                    </button>
                  ) : (
                    <span className="text-sm text-gray-400">No actions</span>
                  )}
                </div>
              </div>

              {doc.documentStatus?.emailSent && (
                <div className="mt-2 ml-12 text-xs text-green-600 flex items-center gap-2">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                  </svg>
                  <span>
                    Email sent to {doc.email} • 
                    {doc.documentStatus?.pickupSchedule?.formattedDate || 'Pickup scheduled'}
                  </span>
                  <span className="text-gray-400 font-mono text-[10px]">
                    template_tpbn3u5
                  </span>
                </div>
              )}
            </div>
          ))
        )}
      </div>

      <div className="px-6 py-3 bg-gray-50 border-t border-gray-200">
        <div className="flex items-center justify-between text-xs">
          <div className="flex items-center gap-4">
            <span className="text-gray-600">📧 Email Service:</span>
            <span className="font-mono bg-[#fef3c7] px-2 py-1 rounded text-[#92400e]">
              service_js7pmtm
            </span>
            <span className="font-mono bg-[#fef3c7] px-2 py-1 rounded text-[#92400e]">
              template_tpbn3u5
            </span>
            <span className="font-mono bg-[#fef3c7] px-2 py-1 rounded text-[#92400e]">
              fQVzAAvVR_64xx7Sg
            </span>
          </div>
          <span className="text-green-600 flex items-center gap-1">
            <span className="w-2 h-2 bg-green-600 rounded-full animate-pulse"></span>
            Auto-email enabled on "Ready for Pickup"
          </span>
        </div>
      </div>
    </div>
  );
}
