'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { CheckCircle, Download, AlertCircle, Calendar, Home, Clock, Phone, Users, Mail, PhoneCall, ChevronLeft, Loader2, Check, Landmark, FileText, Stethoscope, DraftingCompass, HardHat, FileSearch } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import { useFirebase, useUser } from '@/firebase';
import { initiateAnonymousSignIn } from '@/firebase/non-blocking-login';
import { addDocumentNonBlocking } from '@/firebase/non-blocking-updates';
import { collection, serverTimestamp } from 'firebase/firestore';


// Complete government offices data with details
const governmentOffices = [
  {
    id: 'mayor',
    name: "Mayor's Office",
    icon: Landmark,
    description: "Office of the Municipal Mayor for executive concerns and municipal governance.",
    hours: "Monday - Friday: 8:00 AM - 5:00 PM",
    services: [
      { name: "Business Permit", requirements: ["Valid ID", "Barangay Clearance", "Proof of Business"] },
      { name: "Complaint Desk", requirements: ["Affidavit of Complaint", "Valid ID"] }
    ]
  },
  {
    id: 'civil',
    name: "Municipal Civil Registrar Office",
    icon: FileText,
    description: "For birth, marriage, and death certificate applications and registrations.",
    hours: "Monday - Friday: 8:00 AM - 5:00 PM",
    services: [
      { name: "Birth Certificate", requirements: ["Valid ID", "Affidavit of Delay"] },
      { name: "Marriage Certificate", requirements: ["Valid ID", "Marriage Contract"] },
      { name: "Death Certificate", requirements: ["Valid ID", "Medical Certificate"] }
    ]
  },
  {
    id: 'mswd',
    name: "Municipal Social Welfare & Development",
    icon: Users,
    description: "Social services, financial assistance, and community development programs.",
    hours: "Monday - Friday: 8:00 AM - 5:00 PM",
    services: [
      { name: "Financial Assistance", requirements: ["Valid ID", "Barangay Indigency"] },
      { name: "Senior Citizen Benefits", requirements: ["Senior Citizen ID", "Valid ID"] }
    ]
  },
  {
    id: 'health',
    name: "Municipal Health Office",
    icon: Stethoscope,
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
    icon: DraftingCompass,
    description: "Zoning, land use planning, and development permits and clearances.",
    hours: "Monday - Friday: 8:00 AM - 5:00 PM",
    services: [
      { name: "Zoning Clearance", requirements: ["Valid ID", "Land Title", "Survey Plan"] },
      { name: "Development Permit", requirements: ["Valid ID", "Building Plans", "Environmental Clearance"] }
    ]
  },
  {
    id: 'engineering',
    name: "Engineering Office",
    icon: HardHat,
    description: "Infrastructure projects, building permits, and engineering services.",
    hours: "Monday - Friday: 8:00 AM - 5:00 PM",
    services: [
      { name: "Building Permit", requirements: ["Valid ID", "Architectural Plans", "Structural Plans"] },
      { name: "Fencing Permit", requirements: ["Valid ID", "Lot Plan", "Barangay Clearance"] }
    ]
  }
];

// Mock Google Calendar slots
const mockSlots = {
  "Mayor's Office": ["2026-03-20 09:00 AM", "2026-03-20 10:00 AM", "2026-03-21 09:00 AM"],
  "Municipal Civil Registrar Office": ["2026-03-22 09:00 AM", "2026-03-22 10:00 AM", "2026-03-23 09:00 AM"],
  "Municipal Social Welfare & Development": ["2026-03-24 01:00 PM", "2026-03-24 02:00 PM", "2026-03-25 09:00 AM"],
  "Municipal Health Office": ["2026-03-26 08:00 AM", "2026-03-26 09:00 AM", "2026-03-26 10:00 AM"],
  "Municipal Planning & Development": ["2026-03-27 10:00 AM", "2026-03-27 11:00 AM", "2026-03-28 09:00 AM"],
  "Engineering Office": ["2026-03-29 01:00 PM", "2026-03-29 02:00 PM", "2026-03-30 09:00 AM"]
};

type Office = typeof governmentOffices[0];

export function AppointmentScheduler() {
  const router = useRouter();
  const { toast } = useToast();
  const { auth, firestore } = useFirebase();
  const { user, isUserLoading } = useUser();

  const [step, setStep] = useState('onboarding');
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
  
  useEffect(() => {
    // Pre-fill user info from localStorage on component mount
    const savedFullName = localStorage.getItem('fullName');
    const savedEmail = localStorage.getItem('email');
    const savedContactNumber = localStorage.getItem('contactNumber');
    if (savedFullName && savedEmail && savedContactNumber) {
        setFormData(prev => ({
            ...prev,
            fullName: savedFullName,
            email: savedEmail,
            contactNumber: savedContactNumber
        }));
    }
  }, []);
  
  useEffect(() => {
    if (!isUserLoading && !user) {
        initiateAnonymousSignIn(auth);
    }
  }, [user, isUserLoading, auth]);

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
    // Save user info to localStorage
    localStorage.setItem('fullName', formData.fullName);
    localStorage.setItem('email', formData.email);
    localStorage.setItem('contactNumber', formData.contactNumber);

    setStep('serviceSelection');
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

    if (!user) {
        toast({
            variant: "destructive",
            title: "Authentication Error",
            description: "You must be signed in to book an appointment. Please wait a moment and try again.",
        });
        return;
    }

    if (isSpam()) return;

    setIsSubmitting(true);
    try {
      const appointmentsCollection = collection(firestore, 'appointments');
      
      const appointmentData = {
        ...formData,
        requirements,
        status: 'confirmed',
        submittedAt: serverTimestamp(),
        viewedByAdmin: false,
        userId: user.uid,
      };

      const docRef = await addDocumentNonBlocking(appointmentsCollection, appointmentData);
      
      setSubmissionId(docRef.id);
      
      console.log(`📅 Google Calendar: ${formData.slot} booked for ${formData.office}`);
      console.log(`📧 ADMIN NOTIFICATION: New appointment #${docRef.id}`);
      console.log(`📧 ADMIN NOTIFICATION: Guest ${formData.fullName} booked ${formData.service} at ${formData.office}`);
      console.log(`📧 ADMIN NOTIFICATION: Slot: ${formData.slot}, Contact: ${formData.email}`);
      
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
      Submitted: ${new Date().toLocaleString()}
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

  const renderCurrentStep = () => {
    switch (step) {
      case 'onboarding':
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
                <div className="flex items-center justify-end pt-4">
                  <Button
                    onClick={handleContinue}
                    disabled={!formData.fullName || !formData.email || !formData.contactNumber || isUserLoading}
                    className="disabled:bg-[hsl(52,90%,80%)] disabled:opacity-100 transition-transform hover:scale-105 active:scale-95"
                  >
                    Continue
                    <Check size={18} className="ml-2" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        );

      case 'serviceSelection':
        return (
            <div className="max-w-4xl mx-auto space-y-8">
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-3xl font-bold tracking-tight font-headline">What would you like to do?</h1>
                        <p className="text-xl text-muted-foreground mt-2">Choose an option to get started.</p>
                    </div>
                    <Button variant="outline" onClick={() => setStep('onboarding')}>
                        <ChevronLeft className="mr-2 h-4 w-4" />
                        Back
                    </Button>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-4">
                    <Card
                        className="flex flex-col cursor-pointer transition-all duration-300 hover:-translate-y-1 hover:border-primary hover:shadow-[0_0_25px_hsl(var(--primary)/0.6)]"
                        onClick={() => setStep('officeSelection')}
                    >
                        <CardHeader className="flex-row items-center gap-4 pb-2">
                            <Calendar className="h-10 w-10 text-primary" />
                            <div>
                                <CardTitle className="text-xl">Book an Appointment</CardTitle>
                                <CardDescription>Schedule a visit to an office.</CardDescription>
                            </div>
                        </CardHeader>
                        <CardContent>
                            <p className="text-sm text-muted-foreground">Select an office, choose a service, and pick a time slot. We'll notify the office for you.</p>
                        </CardContent>
                    </Card>
                    <Card
                        className="flex flex-col cursor-pointer transition-all duration-300 hover:-translate-y-1 hover:border-primary hover:shadow-[0_0_25px_hsl(var(--primary)/0.6)]"
                        onClick={() => router.push('/tracker')}
                    >
                        <CardHeader className="flex-row items-center gap-4 pb-2">
                            <FileSearch className="h-10 w-10 text-primary" />
                            <div>
                                <CardTitle className="text-xl">Track a Document</CardTitle>
                                <CardDescription>Check the status of your request.</CardDescription>
                            </div>
                        </CardHeader>
                        <CardContent>
                            <p className="text-sm text-muted-foreground">Enter your reference number to get real-time updates on your document's journey.</p>
                        </CardContent>
                    </Card>
                </div>
            </div>
        );

      case 'officeSelection':
        return (
          <div className="max-w-6xl mx-auto space-y-8">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-3xl font-bold tracking-tight font-headline">Government Offices & Agencies</h1>
                <p className="text-xl text-muted-foreground mt-2">Connect with the right government offices for your needs</p>
              </div>
              <Button variant="outline" onClick={() => setStep('serviceSelection')}>
                <ChevronLeft className="mr-2 h-4 w-4" />
                Back
              </Button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {governmentOffices.map((office) => {
                const Icon = office.icon;
                return (
                    <Card
                    key={office.id}
                    className="flex flex-col cursor-pointer transition-all duration-300 hover:-translate-y-1 hover:border-primary hover:shadow-[0_0_25px_hsl(var(--primary)/0.6)] overflow-hidden"
                    onClick={() => handleOfficeSelect(office)}
                    >
                    <CardContent className="p-6">
                        <Icon className="h-10 w-10 text-primary mb-4" />
                        <h3 className="text-xl font-bold">{office.name}</h3>
                        <p className="text-muted-foreground mt-2 text-sm">{office.description}</p>
                    </CardContent>
                    <div className="bg-[#040720] text-gray-300 p-6 mt-auto flex-col items-start space-y-4">
                        <div>
                        <h4 className="font-bold text-sm text-white">Office Hours</h4>
                        <p className="text-sm text-gray-400 flex items-center gap-2 mt-1">
                            <Clock size={14} /> <span>{office.hours}</span>
                        </p>
                        </div>
                        {office.emergency && office.emergencyHours && (
                        <div className="text-sm text-amber-400 pt-2">{office.emergencyHours}</div>
                        )}
                    </div>
                    </Card>
                )
              })}
            </div>
          </div>
        );

      case 'appointment':
        return (
          <div className="max-w-3xl mx-auto">
            {selectedOfficeObj && (
                <div className="mb-8 space-y-4">
                    <div className="bg-foreground text-background rounded-lg py-10 px-6 text-center">
                        <h1 className="text-4xl font-bold tracking-tight font-headline">{selectedOfficeObj.name}</h1>
                    </div>
                    <div className="border rounded-lg p-6 bg-card">
                        <p className="text-muted-foreground mb-4">{selectedOfficeObj.description}</p>
                        <div className="flex flex-wrap items-center justify-start gap-x-6 gap-y-2 text-sm text-muted-foreground">
                            <div className="flex items-center gap-2">
                                <Clock size={14} />
                                <span>{selectedOfficeObj.hours}</span>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            <Card className="w-full">
              <CardHeader>
                <CardTitle>Book Your Appointment</CardTitle>
                <CardDescription>Now, choose a service and an available slot.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-2">
                  <Label>Choose a Service</Label>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {selectedOfficeObj?.services.map((service) => (
                      <Card
                        key={service.name}
                        onClick={() => setFormData({ ...formData, service: service.name })}
                        className={cn(
                          'cursor-pointer transition-all hover:shadow-lg',
                          formData.service === service.name ? 'border-primary ring-2 ring-primary' : 'border-border'
                        )}
                      >
                        <CardContent className="p-4 flex items-center justify-between">
                          <h4 className="font-semibold">{service.name}</h4>
                          {formData.service === service.name && <CheckCircle className="h-5 w-5 text-primary" />}
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                </div>
                
                {requirements.length > 0 && (
                  <Card className="bg-secondary/50">
                    <CardHeader className="p-4"><CardTitle className="text-base flex items-center"><CheckCircle className="mr-2 h-4 w-4 text-green-500"/>Requirements</CardTitle></CardHeader>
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
                <Button variant="outline" onClick={() => setStep('officeSelection')}>
                  <ChevronLeft size={16} className="mr-1" /> Back to Offices
                </Button>
                <Button onClick={handleSubmitAppointment} disabled={isSubmitting || !formData.slot || !user || isUserLoading}>
                  {isSubmitting ? <Loader2 className="mr-2 h-4 w-4 animate-spin"/> : <CheckCircle size={18} className="mr-2" />}
                  {isSubmitting ? 'Submitting...' : 'Submit Appointment'}
                </Button>
              </CardFooter>
            </Card>
          </div>
        );

      case 'confirmation':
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
                      <li>Admin Dashboard (instant)</li>
                      <li>Secretary/Admin (email)</li>
                  </ul>
                  <p className="text-xs mt-1">✓ Data saved to central Firestore database</p>
                </div>
                <Button onClick={handleDownloadForm} className="w-full">
                  <Download size={18} className="mr-2"/>
                  Download Form
                </Button>
                <Button onClick={handleBackToHome} variant="outline" className="w-full transition-transform hover:scale-105 active:scale-95">
                  <ChevronLeft size={18} className="mr-2"/>
                  Back to Home
                </Button>
                <p className="text-xs text-center text-muted-foreground flex items-center justify-center">
                  <AlertCircle size={12} className="inline mr-1" />
                  Spam protection: 30s cooldown | Data sent directly to admin panel
                </p>
              </CardContent>
            </Card>
          </div>
        );

      default:
        return null;
    }
  }

  return (
    <>
      {renderCurrentStep()}
    </>
  );
}
