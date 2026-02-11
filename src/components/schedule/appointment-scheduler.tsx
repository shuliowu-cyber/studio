'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { ChevronRight, CheckCircle, Download, AlertCircle, Calendar, Home, FileText, ChevronLeft, Loader2, Clock, Phone } from 'lucide-react';
import { initializeApp } from 'firebase/app';
import { getFirestore, collection, addDoc, serverTimestamp } from 'firebase/firestore';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';

// Firebase is commented out as it requires setup. The provided config had placeholders.
// To enable, please configure firebase and uncomment the related code.
// const firebaseConfig = {
//   apiKey: "YOUR_API_KEY",
//   authDomain: "YOUR_AUTH_DOMAIN",
//   projectId: "YOUR_PROJECT_ID",
//   storageBucket: "YOUR_STORAGE_BUCKET",
//   messagingSenderId: "YOUR_MESSAGING_SENDER_ID",
//   appId: "YOUR_APP_ID"
// };
// const app = initializeApp(firebaseConfig);
// const db = getFirestore(app);

const governmentOffices = [
  {
    id: 'mayor',
    name: "Mayor's Office",
    description: "Office of the Municipal Mayor for executive concerns and municipal governance.",
    hours: "Monday - Friday: 8:00 AM - 5:00 PM",
    emergency: false,
    services: [
      { name: "Business Permit", requirements: ["Valid ID", "Barangay Clearance", "Proof of Business"] },
      { name: "Complaint Desk", requirements: ["Affidavit of Complaint", "Valid ID"] }
    ]
  },
  {
    id: 'civil',
    name: "Municipal Civil Registrar Office",
    description: "For birth, marriage, and death certificate applications and registrations.",
    hours: "Monday - Friday: 8:00 AM - 5:00 PM",
    emergency: false,
    services: [
      { name: "Birth Certificate", requirements: ["Valid ID", "Affidavit of Delay"] },
      { name: "Marriage Certificate", requirements: ["Valid ID", "Marriage Contract"] },
      { name: "Death Certificate", requirements: ["Valid ID", "Medical Certificate"] }
    ]
  },
  {
    id: 'mswd',
    name: "Municipal Social Welfare & Development",
    description: "Social services, financial assistance, and community development programs.",
    hours: "Monday - Friday: 8:00 AM - 5:00 PM",
    emergency: false,
    services: [
      { name: "Financial Assistance", requirements: ["Valid ID", "Barangay Indigency"] },
      { name: "Senior Citizen Benefits", requirements: ["Senior Citizen ID", "Valid ID"] }
    ]
  },
  {
    id: 'health',
    name: "Municipal Health Office",
    description: "Health services, medical consultations, and public health programs.",
    hours: "Monday - Friday: 8:00 AM - 5:00 PM",
    emergency: true,
    emergencyHours: "Emergency: 24/7",
    services: [
      { name: "Medical Consultation", requirements: ["Valid ID", "Health Card"] },
      { name: "Vaccination", requirements: ["Valid ID", "Vaccination Record"] }
    ]
  },
  {
    id: 'planning',
    name: "Municipal Planning & Development",
    description: "Zoning, land use planning, and development permits and clearances.",
    hours: "Monday - Friday: 8:00 AM - 5:00 PM",
    emergency: false,
    services: [
      { name: "Zoning Clearance", requirements: ["Valid ID", "Land Title", "Survey Plan"] },
      { name: "Development Permit", requirements: ["Valid ID", "Building Plans", "Environmental Clearance"] }
    ]
  },
  {
    id: 'engineering',
    name: "Engineering Office",
    description: "Infrastructure projects, building permits, and engineering services.",
    hours: "Monday - Friday: 8:00 AM - 5:00 PM",
    emergency: false,
    services: [
      { name: "Building Permit", requirements: ["Valid ID", "Architectural Plans", "Structural Plans"] },
      { name: "Fencing Permit", requirements: ["Valid ID", "Lot Plan", "Barangay Clearance"] }
    ]
  }
];

const mockSlots = {
  "Mayor's Office": ["2025-03-20 09:00", "2025-03-20 10:00", "2025-03-21 09:00"],
  "Municipal Civil Registrar Office": ["2025-03-22 09:00", "2025-03-22 10:00", "2025-03-23 09:00"],
  "Municipal Social Welfare & Development": ["2025-03-24 13:00", "2025-03-24 14:00", "2025-03-25 09:00"],
  "Municipal Health Office": ["2025-03-26 08:00", "2025-03-26 09:00", "2025-03-26 10:00"],
  "Municipal Planning & Development": ["2025-03-27 10:00", "2025-03-27 11:00", "2025-03-28 09:00"],
  "Engineering Office": ["2025-03-29 13:00", "2025-03-29 14:00", "2025-03-30 09:00"]
};

type Step = 'onboarding' | 'officeSelection' | 'appointment' | 'confirmation';
type Office = typeof governmentOffices[0];

export function AppointmentScheduler() {
  const router = useRouter();
  const { toast } = useToast();

  const [step, setStep] = useState<Step>('onboarding');
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    contactNumber: '',
    office: '',
    service: '',
    slot: ''
  });
  const [selectedOfficeObj, setSelectedOfficeObj] = useState<Office | null>(null);
  const [availableServices, setAvailableServices] = useState<string[]>([]);
  const [requirements, setRequirements] = useState<string[]>([]);
  const [availableSlots, setAvailableSlots] = useState<string[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [lastSubmitTime, setLastSubmitTime] = useState(0);
  const [submissionId, setSubmissionId] = useState<string | null>(null);

  const handleOfficeSelect = (office: Office) => {
    setFormData({ ...formData, office: office.name, service: '', slot: '' });
    setSelectedOfficeObj(office);
    setAvailableServices(office.services.map(s => s.name));
    setAvailableSlots(mockSlots[office.name as keyof typeof mockSlots] || []);
    setRequirements([]);
    setStep('appointment');
  };

  useEffect(() => {
    if (selectedOfficeObj && formData.service) {
      const serviceObj = selectedOfficeObj.services.find(s => s.name === formData.service);
      setRequirements(serviceObj?.requirements || []);
    }
  }, [formData.service, selectedOfficeObj]);

  const handleContinue = () => {
    if (!formData.fullName || !formData.email || !formData.contactNumber) {
      toast({
        variant: "destructive",
        title: "Incomplete Information",
        description: "Please fill all fields.",
      });
      return;
    }
    setStep('officeSelection');
  };

  const handleBackToHome = () => {
    router.push('/');
  };

  const isSpam = () => {
    const now = Date.now();
    if (now - lastSubmitTime < 30000) {
      toast({
        variant: "destructive",
        title: "Slow down!",
        description: "Please wait 30 seconds before submitting again.",
      });
      return true;
    }
    return false;
  };

  const handleSubmitAppointment = async () => {
    if (!formData.office || !formData.service || !formData.slot) {
      toast({
        variant: "destructive",
        title: "Incomplete Selection",
        description: "Please complete all selections.",
      });
      return;
    }

    if (isSpam()) return;

    setIsSubmitting(true);
    try {
      // const docRef = await addDoc(collection(db, 'appointments'), {
      //   ...formData,
      //   requirements,
      //   timestamp: serverTimestamp(),
      //   status: 'confirmed'
      // });
      await new Promise(resolve => setTimeout(resolve, 1000));
      const mockSubmissionId = `mock_${Date.now()}`;
      setSubmissionId(mockSubmissionId);
      
      console.log(`Updating Google Calendar: ${formData.slot} booked for ${formData.office}`);
      
      // await sendNotifications(mockSubmissionId);
      console.log(`Notification sent to guest (${formData.email}): Appointment confirmed #${mockSubmissionId}`);
      console.log(`Notification sent to secretary: New appointment #${mockSubmissionId} for ${formData.office}`);
      
      setLastSubmitTime(Date.now());
      setStep('confirmation');
    } catch (error) {
      console.error('Error submitting appointment:', error);
      toast({
        variant: "destructive",
        title: "Submission Failed",
        description: "There was an error submitting your appointment. Please try again.",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDownloadForm = () => {
    const content = `
      APPOINTMENT DETAILS
      ------------------
      Name: ${formData.fullName}
      Email: ${formData.email}
      Contact: ${formData.contactNumber}
      Office: ${formData.office}
      Service: ${formData.service}
      Slot: ${formData.slot}
      Requirements: ${requirements.join(', ')}
      Reference: ${submissionId}
    `;
    
    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `appointment-${submissionId}.txt`;
    a.click();
    URL.revokeObjectURL(url);
    toast({
      title: "Form Downloaded",
      description: "A text file with your appointment details has been downloaded.",
    });
  };

  if (step === 'onboarding') {
    return (
      <div className="max-w-3xl mx-auto">
        <div className="text-center">
            <h1 className="text-3xl font-bold tracking-tight sm:text-4xl font-headline">Before You Begin</h1>
            <p className="mt-4 text-lg text-muted-foreground">
               Please provide your details to get started.
            </p>
        </div>
        <Card className="w-full mt-10">
          <CardContent className="space-y-4 pt-6">
            <div>
              <h3 className="text-lg font-semibold">Your Information</h3>
              <p className="text-sm text-muted-foreground pt-1">This information will be used for your appointments</p>
            </div>
            <div className="space-y-2">
              <Label htmlFor="fullName">Full Name</Label>
              <Input id="fullName" type="text" value={formData.fullName} onChange={(e) => setFormData({...formData, fullName: e.target.value})} placeholder="Juan Dela Cruz"/>
            </div>
            <div className="space-y-2">
              <Label htmlFor="email">Google Account (Email)</Label>
              <Input id="email" type="email" value={formData.email} onChange={(e) => setFormData({...formData, email: e.target.value})} placeholder="juan@gmail.com"/>
            </div>
            <div className="space-y-2">
              <Label htmlFor="contactNumber">Contact Number</Label>
              <Input id="contactNumber" type="tel" value={formData.contactNumber} onChange={(e) => setFormData({...formData, contactNumber: e.target.value})} placeholder="0917 123 4567"/>
            </div>
            <div className="flex items-center justify-between pt-4">
              <Button variant="link" onClick={handleBackToHome} className="p-0">
                <Home size={16} className="mr-1" />
                Back to Home
              </Button>
              <Button onClick={handleContinue}>
                Continue
                <ChevronRight size={18} className="ml-2" />
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (step === 'officeSelection') {
    return (
      <div className="max-w-6xl mx-auto space-y-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight font-headline">Government Offices & Agencies</h1>
            <p className="text-xl text-muted-foreground mt-2">Connect with the right government offices for your needs</p>
          </div>
          <Button variant="outline" onClick={() => setStep('onboarding')}>
            <ChevronLeft className="mr-2 h-4 w-4" />
            Back
          </Button>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {governmentOffices.map((office) => (
            <Card key={office.id} className="flex flex-col cursor-pointer transition-transform hover:-translate-y-1 hover:shadow-lg" onClick={() => handleOfficeSelect(office)}>
              <CardHeader>
                <CardTitle>{office.name}</CardTitle>
                <CardDescription>{office.description}</CardDescription>
              </CardHeader>
              <CardContent className="flex-grow space-y-2">
                <div className="flex items-start gap-2 text-sm text-muted-foreground">
                  <Clock size={16} className="flex-shrink-0 mt-0.5" />
                  <span>{office.hours}</span>
                </div>
                {office.emergency && (
                  <div className="flex items-start gap-2 text-sm text-muted-foreground">
                    <Phone size={16} className="flex-shrink-0 mt-0.5" />
                    <span>{office.emergencyHours}</span>
                  </div>
                )}
              </CardContent>
              <CardFooter>
                <div className="flex justify-end w-full">
                  <span className="flex items-center gap-1 text-sm font-semibold text-primary">
                    Select Office
                    <ChevronRight size={16} />
                  </span>
                </div>
              </CardFooter>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  if (step === 'appointment') {
    return (
      <div className="max-w-3xl mx-auto">
        <Card className="w-full">
          <CardHeader>
            <CardTitle>Book Your Appointment</CardTitle>
            <CardDescription>{formData.office}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-2">
              <Label>Choose a Service</Label>
              <Select onValueChange={(value) => setFormData({...formData, service: value})} value={formData.service}>
                <SelectTrigger><SelectValue placeholder="Select Service" /></SelectTrigger>
                <SelectContent>
                  {availableServices.map(service => (<SelectItem key={service} value={service}>{service}</SelectItem>))}
                </SelectContent>
              </Select>
            </div>
            
            {requirements.length > 0 && (
              <Card className="bg-secondary/50">
                <CardHeader className="p-4"><CardTitle className="text-base flex items-center"><FileText className="mr-2 h-4 w-4"/>Requirements</CardTitle></CardHeader>
                <CardContent className="p-4 pt-0">
                  <ul className="list-disc pl-5 text-sm text-muted-foreground">
                    {requirements.map((req, idx) => <li key={idx}>{req}</li>)}
                  </ul>
                </CardContent>
              </Card>
            )}

            {formData.service && availableSlots.length > 0 && (
              <div className="space-y-2">
                <Label>Available Slots</Label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {availableSlots.map((slot) => (
                    <Button key={slot} variant={formData.slot === slot ? 'default' : 'outline'} onClick={() => setFormData({...formData, slot})}>
                      <Calendar size={16} className="mr-2" />
                      {slot}
                    </Button>
                  ))}
                </div>
              </div>
            )}
          </CardContent>
          <CardFooter className="flex items-center justify-between pt-6 mt-6 border-t">
            <Button variant="link" onClick={() => setStep('officeSelection')} className="p-0">
              <ChevronLeft size={16} className="mr-1" /> Back to Offices
            </Button>
            <Button onClick={handleSubmitAppointment} disabled={isSubmitting || !formData.slot}>
              {isSubmitting ? <Loader2 className="mr-2 h-4 w-4 animate-spin"/> : <CheckCircle size={18} className="mr-2" />}
              {isSubmitting ? 'Submitting...' : 'Submit Appointment'}
            </Button>
          </CardFooter>
        </Card>
      </div>
    );
  }

  if (step === 'confirmation') {
    return (
      <div className="max-w-3xl mx-auto">
        <Card className="w-full">
          <CardHeader className="text-center items-center">
            <div className="text-primary bg-primary/10 rounded-full p-3 w-fit">
              <CheckCircle size={48} />
            </div>
            <CardTitle className="mt-2">Appointment Confirmed!</CardTitle>
            <CardDescription>Reference: {submissionId}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="p-3 rounded-md bg-secondary text-secondary-foreground text-sm">
              <p className="font-semibold">Notification sent to:</p>
              <ul className="list-disc pl-5 mt-1">
                  <li>{formData.email} (Guest)</li>
                  <li>Secretary/Admin</li>
              </ul>
            </div>
            <Button onClick={handleDownloadForm} className="w-full">
              <Download size={18} className="mr-2"/>
              Download Form
            </Button>
            <Button onClick={handleBackToHome} variant="outline" className="w-full">
              <Home size={18} className="mr-2"/>
              Back to Home
            </Button>
            <p className="text-xs text-center text-muted-foreground flex items-center justify-center">
              <AlertCircle size={12} className="inline mr-1" />
              Spam protection active: 30s cooldown between submissions
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return null;
}
