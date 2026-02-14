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
import { faBuilding, faBolt, faCheckCircle, faFolderOpen, faArchive, faHistory, faEye, faSpinner, faEnvelope, faKey, faServer, faFileAlt, faExclamationCircle, faInfoCircle } from '@fortawesome/free-solid-svg-icons';
import { cn } from '@/lib/utils';
import { EMAILJS_CONFIG } from '@/services/emailjs.service';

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

interface EmailLog {
    id: number;
    status: 'success' | 'error' | 'info';
    message: string;
    details?: string;
    timestamp: string;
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
  const [logs, setLogs] = useState<EmailLog[]>([]);
  const [previewHtml, setPreviewHtml] = useState<string>('');
  const [currentTab, setCurrentTab] = useState<'active' | 'archived'>('active');
  const [loading, setLoading] = useState(true);
  const [sendingEmailId, setSendingEmailId] = useState<string | null>(null);

  const getCurrentFormattedDateTime = () => {
    const now = new Date();
    return now.toLocaleString('en-US', {
        month: 'long',
        day: 'numeric',
        year: 'numeric',
        hour: 'numeric',
        minute: '2-digit',
        hour12: true,
    });
  };

  const renderPickupEmailPreview = (data: any) => {
    const year = new Date().getFullYear();
    return `
        <style>body{font-family:'Segoe UI',sans-serif;background:#f0f7fc;padding:20px;color:#333}.email-preview-wrapper{background:white;border-radius:24px;overflow:hidden;border:1px solid #e2ecf5}.email-preview-header{background:linear-gradient(145deg,#0a3b5c,#0e4e6e);color:white;padding:28px 32px;text-align:center}.email-preview-content{padding:32px}.badge-confirm{background:#dcfce7;color:#0c5e2e;padding:8px 20px;border-radius:60px;font-weight:700;font-size:14px;display:inline-block;text-transform:uppercase}.detail-card{background:#f0f9ff;border-radius:24px;padding:24px;margin:24px 0;border:1px solid #cde5f0}.detail-row{display:flex;padding:8px 0;border-bottom:1px solid #e2ecf1;align-items:baseline}.detail-label{width:140px;color:#3c6e85;font-weight:600;font-size:14px}.detail-value{font-weight:600;color:#0a3343;font-size:14px}.pickup-note{background:#fff9e0;border-left:8px solid #f1c40f;padding:20px;border-radius:16px;margin:28px 0}.office-hours{background:#f8fafc;border-radius:16px;padding:20px;margin:24px 0}ul{margin:10px 0 10px 20px;color:#3d5a63}li{margin-bottom:8px}.tracking-number{background:#e6f0fa;padding:4px 10px;border-radius:20px;font-weight:700;color:#0e4e6e;display:inline-block}.footer{background:#f3fafd;padding:24px;text-align:center;color:#5a7e8c;font-size:13px;border-top:1px solid #d4e2ec}</style>
        <div class="email-preview-wrapper">
            <div class="email-preview-header"><h1 style="margin:0;font-size:28px">LINGAP</h1><p style="margin:8px 0 0;opacity:.9;font-size:16px">Document Tracking and Appointment System</p></div>
            <div class="email-preview-content">
                <div style="text-align:center;margin-bottom:16px"><span class="badge-confirm">✅ READY FOR PICKUP</span></div>
                <h2 style="color:#0a3b5c;margin-top:0">Hello, ${data.citizen_name}!</h2>
                <p style="font-size:16px;color:#2d4e62;margin-bottom:24px">Your document is now <strong style="color:#1f7b4d">ready for pickup</strong> at our office.</p>
                <div class="detail-card">
                    <h3 style="margin-top:0;margin-bottom:20px;color:#0a3b5c">📋 Document Details</h3>
                    <div class="detail-row"><span class="detail-label">Reference #:</span><span class="detail-value">${data.reference_number}</span></div>
                    <div class="detail-row"><span class="detail-label">Office:</span><span class="detail-value">${data.office}</span></div>
                    <div class="detail-row"><span class="detail-label">Service:</span><span class="detail-value">${data.service}</span></div>
                    <div class="detail-row"><span class="detail-label">Pickup Date & Time:</span><span class="detail-value">${data.slot}</span></div>
                    <div class="detail-row" style="border-bottom:none"><span class="detail-label">Requirements:</span><span class="detail-value">${data.requirements}</span></div>
                </div>
                <div class="pickup-note"><strong style="font-size:18px;color:#8a6100">⚠️ IMPORTANT: Bring Valid ID</strong><p style="margin-top:16px;margin-bottom:8px;color:#3d5a63;font-weight:600">To claim your document, please present the following:</p><ul><li><strong>Valid Government-issued ID</strong> (Driver's License, Passport, UMID, Postal ID, etc.)</li><li>This email notification (printed or digital copy)</li><li>Your document tracking number: <span class="tracking-number">${data.reference_number}</span></li></ul><p style="margin-top:16px;color:#8a6100;font-weight:500">📍 Claiming on behalf of someone? Bring an authorization letter and a photocopy of their valid ID.</p></div>
                <div class="office-hours"><h3 style="margin-top:0;margin-bottom:16px;color:#0a3b5c;font-size:18px">⏰ Office Hours & Location</h3><p style="margin:8px 0;color:#2d4e62"><strong>Monday - Friday:</strong> 8:00 AM - 5:00 PM</p><p style="margin:8px 0;color:#2d4e62"><strong>Closed:</strong> Saturday, Sunday and Holidays</p><p style="margin:12px 0 8px;color:#2d4e62">📍 2nd Floor, Municipal Hall, Bulan, Sorsogon</p></div>
                <p style="color:#527a8c;font-size:14px;line-height:1.6;margin-top:16px">If you have any questions, please contact our Records Office at <a href="mailto:records@lingap-bulan.gov.ph" style="color:#0e4e6e;text-decoration:none;font-weight:600">records@lingap-bulan.gov.ph</a> or call <strong style="color:#0e4e6e">(056) 123-4567</strong>.</p>
            </div>
            <div class="footer"><p style="margin:0">This is an automated email from LINGAP Municipal System.</p><p style="margin:8px 0 0">© ${year} LINGAP · Bulan Government Services</p></div>
        </div>
    `;
  };

  const addLogEntry = (status: 'success' | 'error' | 'info', message: string, details = '') => {
    const newLog: EmailLog = {
        id: Date.now(),
        status,
        message,
        details,
        timestamp: new Date().toLocaleTimeString()
    };
    setLogs(prevLogs => [newLog, ...prevLogs].slice(0, 8));
  };
  
  const handleSendEmail = async (docRecord: DocumentRequest) => {
    setSendingEmailId(docRecord.id);

    const pickupDateTime = getCurrentFormattedDateTime();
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
                status: 'Completed'
            });
        }
        
        toast({ title: "✅ Success", description: `Pickup notification sent to ${docRecord.email}` });
        addLogEntry('success', `📧 Ready for Pickup sent to ${docRecord.email}`, `Ref #: ${docRecord.referenceNumber}`);
        setPreviewHtml(renderPickupEmailPreview(templateParams));

    } catch (error: any) {
        console.error('EmailJS/Firestore Error:', error);
        toast({ variant: 'destructive', title: '❌ Failed to send email', description: error.text || error.message || 'Unknown error' });
        addLogEntry('error', `❌ Failed to send to ${docRecord.email}`, `Error: ${error.text || 'Unknown'}`);
        setSendingEmailId(null);
    }
    // No finally block to reset sendingEmailId, so button stays in a final state.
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
                addLogEntry('info', '📄 Mock documents loaded', 'RE36792, RE45218, RE63827, RE20975');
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
      if (docs.length > 0) {
        const firstDoc = docs[0];
         setPreviewHtml(renderPickupEmailPreview({
            citizen_name: firstDoc.name,
            reference_number: firstDoc.referenceNumber,
            office: firstDoc.office,
            service: firstDoc.service,
            slot: getCurrentFormattedDateTime(),
            requirements: firstDoc.requirements,
        }));
      }
    }, (error) => {
      console.error("Firestore error:", error);
      addLogEntry('error', 'Firestore connection error', error.message);
      setLoading(false);
    });

    addLogEntry('info', '📬 System ready', 'Click "Ready for Pickup" to send email');

    return () => unsubscribe();
  }, [db, toast]);

  const filteredDocuments = useMemo(() => {
    return documents.filter(doc => {
        if (currentTab === 'active') return doc.status === 'Ready for Pickup' && !doc.isArchived;
        if (currentTab === 'archived') return doc.isArchived === true || doc.status === 'Completed';
        return false;
    });
  }, [documents, currentTab]);

  return (
    <div className="space-y-6">
        <div style={{ background: 'linear-gradient(145deg, #09435c, #0e5572)'}} className="text-white p-7 rounded-2xl flex justify-between items-center">
            <div>
                <h1 className="text-3xl flex items-center gap-3">
                    <FontAwesomeIcon icon={faBuilding} /> LINGAP
                    <span className="bg-white/10 text-sm font-bold px-5 py-1 rounded-full">Document Management</span>
                </h1>
                <p className="opacity-90 mt-2 text-base flex items-center gap-2">
                    <FontAwesomeIcon icon={faEnvelope} /> Click <strong className="bg-[#2a9d8f] px-4 py-0.5 rounded-full">READY FOR PICKUP</strong> → Instant Email
                </p>
            </div>
            <div className="bg-yellow-300 text-yellow-900 px-7 py-2 rounded-full font-bold text-sm flex items-center gap-2">
                <FontAwesomeIcon icon={faCheckCircle} /> EmailJS · Active
            </div>
        </div>

        <div className="bg-amber-100 border-2 border-amber-500 rounded-full p-4 flex justify-between items-center flex-wrap gap-4">
            <div className="flex items-center gap-2 bg-white px-4 py-1 rounded-full font-mono text-sm font-bold"><FontAwesomeIcon icon={faKey} className="text-amber-800"/>Public Key: {EMAILJS_CONFIG.publicKey}</div>
            <div className="flex items-center gap-2 bg-white px-4 py-1 rounded-full font-mono text-sm font-bold"><FontAwesomeIcon icon={faServer} className="text-amber-800"/>Service ID: {EMAILJS_CONFIG.serviceId}</div>
            <div className="flex items-center gap-2 bg-white px-4 py-1 rounded-full font-mono text-sm font-bold"><FontAwesomeIcon icon={faFileAlt} className="text-amber-800"/>Template ID: {EMAILJS_CONFIG.templateId}</div>
            <span className="bg-green-700 text-white px-5 py-1 rounded-full text-xs font-bold flex items-center gap-2"><FontAwesomeIcon icon={faCheckCircle} /> ACTIVE</span>
        </div>
        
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

        <div className="grid md:grid-cols-2 gap-6">
            <Panel style={{background: '#092635', color: 'white', border: 'none'}}>
                <h3 className="flex items-center gap-3 mb-4">
                    <span className="bg-green-100 text-green-900 px-5 py-1 rounded-full font-extrabold text-sm"><FontAwesomeIcon icon={faHistory} className="mr-2"/>EMAIL DELIVERY LOG</span>
                    <span className="text-blue-200 text-xs">Real-time delivery status</span>
                </h3>
                <div className="bg-black/20 rounded-xl p-4 space-y-3 h-64 overflow-y-auto font-mono text-xs">
                    {logs.map(log => (
                        <div key={log.id} className="border-b border-white/10 pb-2">
                           <div className="flex justify-between">
                               <span className="text-yellow-300">[{log.timestamp}]</span>
                               <span className={cn('font-bold', {'text-green-300': log.status === 'success', 'text-red-300': log.status === 'error', 'text-blue-300': log.status === 'info'})}>
                                 {log.status === 'success' && <FontAwesomeIcon icon={faCheckCircle}/>}
                                 {log.status === 'error' && <FontAwesomeIcon icon={faExclamationCircle}/>}
                                 {log.status === 'info' && <FontAwesomeIcon icon={faInfoCircle}/>}
                                 <span className="ml-2">{log.status.toUpperCase()}</span>
                               </span>
                           </div>
                           <div className="mt-1 text-blue-100">{log.message}</div>
                           {log.details && <div className="mt-1 text-blue-300/60">{log.details}</div>}
                        </div>
                    ))}
                </div>
            </Panel>
            <Panel>
                <h3 className="flex items-center gap-3 mb-4">
                     <span className="bg-slate-800 text-white px-5 py-1 rounded-full font-extrabold text-sm"><FontAwesomeIcon icon={faEye} className="mr-2"/>EMAIL PREVIEW</span>
                     <span className="text-slate-500 text-xs">Citizen receives this exact email</span>
                </h3>
                <div className="bg-slate-50 rounded-2xl border border-blue-100/80 overflow-hidden h-64">
                    <iframe srcDoc={previewHtml} className="w-full h-full border-none" title="Email Preview"/>
                </div>
            </Panel>
        </div>
    </div>
  );
}
