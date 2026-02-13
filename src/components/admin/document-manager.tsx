"use client";

import React, { useState, useEffect, useMemo, useRef } from 'react';
import { useFirebase } from '@/firebase';
import { collection, query, updateDoc, doc, onSnapshot, orderBy, serverTimestamp, setDoc, Timestamp, getDocs, limit } from 'firebase/firestore';
import { emailJSService, PickupNotificationParams } from '@/services/emailjs.service';
import toast from 'react-hot-toast';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { 
    faBolt, faCheckCircle, faFolderOpen, faArchive, 
    faSpinner, faHistory, faEye, faKey, faServer, faFileAlt, faInfoCircle, faExclamationCircle 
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

interface LogEntry {
  status: 'success' | 'error' | 'info';
  message: string;
  details?: string;
  timestamp: string;
}

// Main Component
export function DocumentManager() {
  const { firestore: db } = useFirebase();
  const [documents, setDocuments] = useState<DocumentRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentTab, setCurrentTab] = useState<'active' | 'archived'>('active');
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [emailPreviewHtml, setEmailPreviewHtml] = useState('');
  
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
                addLog('info', '📄 Mock documents loaded for one-click demo');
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
            addLog('error', 'Error seeding mock documents', (error as Error).message);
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
      addLog('error', 'Firestore connection error', error.message);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [db]);

  // Set initial preview and log
  useEffect(() => {
      const initialPickupTime = getCurrentFormattedDateTime();
      setEmailPreviewHtml(renderPickupEmailPreview({
          citizen_name: 'Marjoery Rose Ardin', reference_number: 'DOC-2026-001', office: 'Municipal Civil Registrar Office',
          service: 'Birth Certificate', slot: initialPickupTime, requirements: 'Valid ID, Affidavit of Delay'
      }));
       if (logs.length === 0) {
           addLog('info', '⚡ ONE-CLICK SYSTEM READY', 'Click any "ONE-CLICK SEND" button');
       }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const addLog = (status: 'success' | 'error' | 'info', message: string, details = '') => {
    const newLog: LogEntry = { status, message, details, timestamp: new Date().toLocaleTimeString() };
    setLogs(prev => [newLog, ...prev.slice(0, 7)]);
  };
  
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

          addLog('info', `Sending to ${docRecord.email}...`, `Ref: ${docRecord.referenceNumber}`);
          const response = await emailJSService.sendPickupNotification(templateParams);

          addLog('success', `📧 ONE-CLICK: Email sent to ${docRecord.email}`, `Doc: ${docRecord.referenceNumber}`);
          toast.success(`✅ Pickup notification sent to ${docRecord.email}`);
          setEmailPreviewHtml(renderPickupEmailPreview(templateParams));

          buttonElement.innerHTML = '<i class="fas fa-check-circle"></i> ✅ Sent';
          buttonElement.classList.add('sent');
          
          const docRef = doc(db, 'documents', docRecord.id);
          await updateDoc(docRef, { isArchived: true, 'pickupDetails.sentAt': serverTimestamp() });

      } catch (error: any) {
          addLog('error', `❌ ONE-CLICK FAILED: ${docRecord.email}`, `Error: ${error.text || error.message || 'Unknown'}`);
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
    <div className="space-y-6">
        <CredentialsBanner />
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
            <div className="space-y-6">
                <DocumentManagementPanel tab={currentTab} setTab={setCurrentTab} loading={loading} documents={filteredDocuments} onReadyClick={handleReadyForPickup} />
                <EmailLogPanel logs={logs} />
            </div>
            <EmailPreviewPanel html={emailPreviewHtml} />
        </div>
    </div>
  );
}

// Sub-components
const CredentialsBanner = () => (
    <div className="bg-amber-100 border-2 border-amber-400 rounded-full p-4 flex justify-between items-center flex-wrap gap-4 text-amber-800 text-sm">
        <div className="flex items-center gap-2 bg-white px-4 py-1 rounded-full font-mono font-semibold"><FontAwesomeIcon icon={faKey} /> <strong>Public Key:</strong> fQVzAAvVR_64xx7Sg</div>
        <div className="flex items-center gap-2 bg-white px-4 py-1 rounded-full font-mono font-semibold"><FontAwesomeIcon icon={faServer} /> <strong>Service ID:</strong> service_js7pmtm</div>
        <div className="flex items-center gap-2 bg-white px-4 py-1 rounded-full font-mono font-semibold"><FontAwesomeIcon icon={faFileAlt} /> <strong>Template ID:</strong> template_tpbn3u5</div>
        <span className="bg-green-700 text-white px-4 py-1 rounded-full text-xs font-semibold flex items-center gap-2"><FontAwesomeIcon icon={faBolt} /> ONE-CLICK ACTIVE</span>
    </div>
);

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

const EmailLogPanel = ({ logs }: { logs: LogEntry[] }) => (
    <div className="bg-gray-900 text-white rounded-3xl p-6 border-none">
        <div className="flex items-center gap-3 mb-4"><span className="bg-green-100 text-green-800 px-4 py-1 rounded-full font-bold text-sm"><FontAwesomeIcon icon={faHistory} className="mr-2"/> ONE-CLICK EMAIL LOG</span><span className="text-blue-200 text-sm">Real-time — citizen receives email immediately</span></div>
        <div className="bg-gray-950 text-blue-200 rounded-xl p-4 font-mono text-xs border-l-4 border-blue-400 h-64 overflow-y-auto space-y-3">
            {logs.map((log, i) => (
               <div key={i} className="pb-3 border-b border-gray-800">
                   <div className="flex justify-between"><span className="text-amber-300">[{log.timestamp}]</span><span className={cn('font-bold', {'text-green-300': log.status === 'success', 'text-red-300': log.status === 'error', 'text-blue-300': log.status === 'info'})}><FontAwesomeIcon icon={log.status === 'success' ? faCheckCircle : log.status === 'error' ? faExclamationCircle : faInfoCircle} className="mr-2"/>{log.status.toUpperCase()}</span></div>
                   <div className="mt-1 text-blue-200">{log.message}</div>
                   {log.details && <div className="mt-1 text-xs text-blue-300/70 break-all">{log.details}</div>}
               </div>
            ))}
        </div>
    </div>
);

const EmailPreviewPanel = ({ html }: { html: string }) => (
    <div className="bg-white rounded-3xl shadow-lg p-6 border border-blue-100">
        <h3 className="flex gap-4 items-center text-blue-900 mb-6"><span className="bg-blue-800 text-white px-4 py-1 rounded-full font-semibold text-sm"><FontAwesomeIcon icon={faEye} /> LIVE EMAIL PREVIEW</span><span className="text-blue-700 text-sm">Updates instantly when you click Send</span></h3>
        <div className="bg-blue-50 rounded-3xl p-0 border border-blue-200 overflow-hidden"><iframe srcDoc={html} className="w-full h-[720px] border-none" title="Email Preview"/></div>
    </div>
);

// Helper functions
function getCurrentFormattedDateTime() { return new Date().toLocaleString('en-US', { year: 'numeric', month: 'long', day: 'numeric', hour: 'numeric', minute: '2-digit', hour12: true }); }
function renderPickupEmailPreview(data: Partial<PickupNotificationParams>) {
     const year = new Date().getFullYear();
     return `
        <style>body{font-family:'Segoe UI',sans-serif;background:#f0f7fc;padding:20px;color:#333}.email-preview-wrapper{background:white;border-radius:24px;overflow:hidden;border:1px solid #e2ecf5}.email-preview-header{background:linear-gradient(145deg,#0a3b5c,#0e4e6e);color:white;padding:28px 32px;text-align:center}.email-preview-content{padding:32px}.badge-confirm{background:#dcfce7;color:#0c5e2e;padding:8px 20px;border-radius:60px;font-weight:700;font-size:14px;display:inline-block;text-transform:uppercase}.detail-card{background:#f0f9ff;border-radius:24px;padding:24px;margin:24px 0;border:1px solid #cde5f0}.detail-row{display:flex;padding:8px 0;border-bottom:1px solid #e2ecf1;align-items:baseline}.detail-label{width:140px;color:#3c6e85;font-weight:600;font-size:14px}.detail-value{font-weight:600;color:#0a3343;font-size:14px}.pickup-note{background:#fff9e0;border-left:8px solid #f1c40f;padding:20px;border-radius:16px;margin:28px 0}.footer{background:#f3fafd;padding:24px;text-align:center;color:#5a7e8c;font-size:13px;border-top:1px solid #d4e2ec}</style>
        <div class="email-preview-wrapper">
            <div class="email-preview-header"><h1 style="margin:0;font-size:28px">LINGAP</h1><p style="margin:8px 0 0;opacity:.9;font-size:16px">Document Tracking System</p></div>
            <div class="email-preview-content">
                <div style="text-align:center;margin-bottom:16px"><span class="badge-confirm">✅ READY FOR PICKUP</span></div>
                <h2 style="color:#0a3b5c;margin-top:0">Hello, ${data.citizen_name || 'Citizen'}!</h2>
                <p style="font-size:16px;color:#2d4e62">Your document is now <strong style="color:#1f7b4d">ready for pickup</strong>.</p>
                <div class="detail-card">
                    <h3 style="margin-top:0;margin-bottom:20px;color:#0a3b5c">📋 Document Details</h3>
                    <div class="detail-row"><span class="detail-label">Reference #:</span><span class="detail-value">${data.reference_number || 'N/A'}</span></div>
                    <div class="detail-row"><span class="detail-label">Office:</span><span class="detail-value">${data.office || 'N/A'}</span></div>
                    <div class="detail-row"><span class="detail-label">Service:</span><span class="detail-value">${data.service || 'N/A'}</span></div>
                    <div class="detail-row"><span class="detail-label">Pickup Slot:</span><span class="detail-value">${data.slot || 'N/A'}</span></div>
                    <div class="detail-row" style="border-bottom:none"><span class="detail-label">Requirements:</span><span class="detail-value">${data.requirements || 'N/A'}</span></div>
                </div>
                <div class="pickup-note"><strong style="font-size:16px;color:#8a6100">📎 IMPORTANT: Bring Valid ID</strong><p style="margin-top:12px;color:#3d5a63">Please present a valid government-issued ID when claiming your document.</p></div>
            </div>
            <div class="footer"><p style="margin:0">This is an automated email from LINGAP.</p><p style="margin:8px 0 0">© ${year} LINGAP · Office of the Municipal Mayor</p></div>
        </div>
     `;
}
