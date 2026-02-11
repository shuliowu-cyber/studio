'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { ChevronRight, CheckCircle, Download, AlertCircle, Calendar, Home, FileText, ChevronLeft, Loader2, Landmark, HandCoins, Stethoscope, Gavel, HardHat } from 'lucide-react';
// import { initializeApp } from 'firebase/app';
// import { getFirestore, collection, addDoc, serverTimestamp } from 'firebase/firestore';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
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

const officeData = {
  "Mayor's Office": {
    services: [
      { name: "Business Permit", requirements: ["Valid ID", "Barangay Clearance", "Proof of Business"] },
      { name: "Complaint Desk", requirements: ["Affidavit of Complaint", "Valid ID"] }
    ]
  },
  "Municipal Civil Registrar Office": {
    services: [
      { name: "Birth Certificate", requirements: ["Valid ID", "Affidavit of Delay"] },
      { name: "Marriage Certificate", requirements: ["Valid ID", "Marriage Contract"] }
    ]
  },
  "Municipal Social Welfare & Development": {
      services: [
          { name: "Financial Assistance", requirements: ["Valid ID", "Proof of Income"] },
          { name: "Senior Citizen ID", requirements: ["Valid ID", "Birth Certificate"] }
      ]
  },
  "Municipal Health Office": {
      services: [
          { name: "Medical Consultation", requirements: ["Valid ID"] },
          { name: "Vaccination", requirements: ["Valid ID", "Vaccination Card"] }
      ]
  },
  "Municipal Planning & Development": {
      services: [
          { name: "Zoning Clearance", requirements: ["Land Title", "Tax Declaration"] },
          { name: "Development Permit", requirements: ["Building Plans", "Valid ID"] }
      ]
  },
  "Engineering Office": {
      services: [
          { name: "Building Permit", requirements: ["Architectural Plans", "Structural Plans"] },
          { name: "Occupancy Permit", requirements: ["Certificate of Completion", "Valid ID"] }
      ]
  }
};

const offices = [
    { name: "Mayor's Office", icon: Landmark, description: "Office of the Municipal Mayor for executive concerns and municipal governance.", hours: "Monday - Friday: 8:00 AM - 5:00 PM" },
    { name: "Municipal Civil Registrar Office", icon: FileText, description: "For birth, marriage, and death certificate applications and registrations.", hours: "Monday - Friday: 8:00 AM - 5:00 PM" },
    { name: "Municipal Social Welfare & Development", icon: HandCoins, description: "Social services, financial assistance, and community development programs.", hours: "Monday - Friday: 8:00 AM - 5:00 PM" },
    { name: "Municipal Health Office", icon: Stethoscope, description: "Health services, medical consultations, and public health programs.", hours: "Monday - Friday: 8:00 AM - 5:00 PM", hours_extra: "Emergency: 24/7" },
    { name: "Municipal Planning & Development", icon: Gavel, description: "Zoning, land use planning, and development permits and clearances.", hours: "Monday - Friday: 8:00 AM - 5:00 PM" },
    { name: "Engineering Office", icon: HardHat, description: "Infrastructure projects, building permits, and engineering services.", hours: "Monday - Friday: 8:00 AM - 5:00 PM" },
];

const mockSlots = {
  "Mayor's Office": ["2025-03-20 09:00", "2025-03-20 10:00", "2025-03-21 09:00"],
  "Municipal Civil Registrar Office": ["2025-03-22 13:00", "2025-03-22 14:00", "2025-03-23 09:00"],
  "Municipal Social Welfare & Development": ["2025-03-24 09:00", "2025-03-24 10:00"],
  "Municipal Health Office": ["2025-03-25 09:00", "2025-03-25 10:00"],
  "Municipal Planning & Development": ["2025-03-26 09:00", "2025-03-26 10:00"],
  "Engineering Office": ["2025-03-27 09:00", "2025-03-27 10:00"],
};

type Step = 'onboarding' | 'appointment' | 'confirmation';

export function AppointmentScheduler() {
  const router = useRouter();
  const [step, setStep] = useState<Step>('onboarding');
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    contactNumber: '',
    office: '',
    service: '',
    slot: ''
  });
  const [availableServices, setAvailableServices] = useState<{name: string, requirements: string[]}[]>([]);
  const [requirements, setRequirements] = useState<string[]>([]);
  const [availableSlots, setAvailableSlots] = useState<string[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [lastSubmitTime, setLastSubmitTime] = useState(0);
  const [submissionId, setSubmissionId] = useState<string | null>(null);
  const { toast } = useToast();

  useEffect(() => {
    if (formData.office) {
      const services = officeData[formData.office as keyof typeof officeData]?.services || [];
      setAvailableServices(services);
      setAvailableSlots(mockSlots[formData.office as keyof typeof mockSlots] || []);
      setFormData(prev => ({ ...prev, service: '', slot: '' }));
      setRequirements([]);
    }
  }, [formData.office]);

  useEffect(() => {
    if (formData.office && formData.service) {
      const serviceObj = officeData[formData.office as keyof typeof officeData]?.services.find(s => s.name === formData.service);
      setRequirements(serviceObj?.requirements || []);
    }
  }, [formData.service, formData.office]);

  const handleContinue = () => {
    if (!formData.fullName || !formData.email || !formData.contactNumber) {
      toast({
        variant: "destructive",
        title: "Incomplete Information",
        description: "Please fill all fields in your information.",
      });
      return;
    }
    setStep('appointment');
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
      // This part is commented out because Firebase is not yet configured.
      // When ready, uncomment and replace placeholders.
      // const docRef = await addDoc(collection(db, 'appointments'), {
      //     ...formData,
      //     requirements,
      //     timestamp: serverTimestamp(),
      //     status: 'confirmed'
      // });
      
      // Simulate submission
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

  const renderStep = () => {
    switch (step) {
      case 'onboarding':
        return (
          <Card className="w-full">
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
                  <CheckCircle size={18} className="ml-2" />
                </Button>
              </div>
            </CardContent>
          </Card>
        );
      
      case 'appointment':
        return (
          <Card className="w-full">
            <CardHeader>
              <CardTitle>Book Your Appointment</CardTitle>
              <CardDescription>Step 2: Select an Office, Service, and Time</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-8">

                <div>
                    <h3 className="text-lg font-semibold mb-1">Choose an Office</h3>
                    <p className="text-sm text-muted-foreground mb-4">Connect with the right government office for your needs.</p>
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                        {offices.map((office) => {
                            const Icon = office.icon;
                            return (
                                <Card
                                    key={office.name}
                                    className={cn(
                                        "flex flex-col cursor-pointer transition-all duration-200 hover:shadow-lg hover:-translate-y-1",
                                        formData.office === office.name && "ring-2 ring-primary shadow-lg"
                                    )}
                                    onClick={() => setFormData(prev => ({...prev, office: office.name}))}
                                >
                                    <CardHeader className="flex flex-row items-start gap-4 space-y-0">
                                        <div className='bg-primary/10 p-3 rounded-lg'>
                                            <Icon className="h-6 w-6 text-primary" />
                                        </div>
                                        <CardTitle className='text-base font-semibold pt-1'>{office.name}</CardTitle>
                                    </CardHeader>
                                    <CardContent className="flex flex-col flex-grow pt-0">
                                        <p className="text-sm text-muted-foreground flex-grow mb-4">{office.description}</p>
                                        <div className="mt-auto border-t pt-3 bg-muted/50 p-3 -m-6 mt-4 rounded-b-lg">
                                        <h4 className="font-semibold text-xs">Office Hours</h4>
                                        <p className="text-xs text-muted-foreground">{office.hours}</p>
                                        {office.hours_extra && <p className="text-xs text-muted-foreground">{office.hours_extra}</p>}
                                        </div>
                                    </CardContent>
                                </Card>
                            );
                        })}
                    </div>
                </div>

                {formData.office && (
                  <div className="space-y-4">
                    <div>
                      <Label>Choose a Service for <span className='font-semibold text-primary'>{formData.office}</span></Label>
                      <Select onValueChange={(value) => setFormData({...formData, service: value})} value={formData.service}>
                        <SelectTrigger><SelectValue placeholder="Select Service" /></SelectTrigger>
                        <SelectContent>
                          {availableServices.map(service => (<SelectItem key={service.name} value={service.name}>{service.name}</SelectItem>))}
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
                      <div>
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
                  </div>
                )}
              </div>
              <div className="flex items-center justify-between pt-6 mt-6 border-t">
                <Button variant="link" onClick={() => setStep('onboarding')} className="p-0">
                  <ChevronLeft size={16} className="mr-1" /> Back
                </Button>
                <Button onClick={handleSubmitAppointment} disabled={isSubmitting || !formData.slot}>
                  {isSubmitting ? <Loader2 className="mr-2 h-4 w-4 animate-spin"/> : <CheckCircle size={18} className="mr-2" />}
                  {isSubmitting ? 'Submitting...' : 'Submit Appointment'}
                </Button>
              </div>
            </CardContent>
          </Card>
        );

      case 'confirmation':
        return (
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
        );
      
      default:
        return null;
    }
  }

  return (
    <div className="w-full">
      {renderStep()}
    </div>
  );
}
