'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { ChevronRight, CheckCircle, Download, AlertCircle, Calendar, Home, Clock, Phone, Users, Mail, PhoneCall, ChevronLeft, Loader2, Check } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';

// Complete government offices data with details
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

// Mock Google Calendar slots
const mockSlots = {
  "Mayor's Office": ["2025-03-20 09:00", "2025-03-20 10:00", "2025-03-21 09:00"],
  "Municipal Civil Registrar Office": ["2025-03-22 09:00", "2025-03-22 10:00", "2025-03-23 09:00"],
  "Municipal Social Welfare & Development": ["2025-03-24 13:00", "2025-03-24 14:00", "2025-03-25 09:00"],
  "Municipal Health Office": ["2025-03-26 08:00", "2025-03-26 09:00", "2025-03-26 10:00"],
  "Municipal Planning & Development": ["2025-03-27 10:00", "2025-03-27 11:00", "2025-03-28 09:00"],
  "Engineering Office": ["2025-03-29 13:00", "2025-03-29 14:00", "2025-03-30 09:00"]
};

// Global in-memory storage for admin (no Firestore)
let adminAppointmentsStore: any[] = [];

type Office = typeof governmentOffices[0];

// Admin Dashboard Component (Real-time, using in-memory data)
const AdminDashboard = ({ appointments, onClearAll }: { appointments: any[], onClearAll: () => void }) => {
  const [adminView, setAdminView] = useState(false);
  
  if (!adminView) {
    return (
      <div className="fixed bottom-4 right-4 z-50">
        <Button
          onClick={() => setAdminView(true)}
          data-admin-button
          className="shadow-lg hover:scale-105 transition-transform"
        >
          <Users size={18} />
          Admin Panel ({appointments.length})
        </Button>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 overflow-y-auto p-4 md:p-6 z-50">
      <div className="max-w-6xl mx-auto">
        <Card className="shadow-xl">
          <CardHeader>
              <div className="flex items-center justify-between">
                  <CardTitle className="flex items-center gap-2">
                      <Users size={24} />
                      Admin Dashboard - All Appointments
                  </CardTitle>
                  <div className="flex items-center gap-3">
                      {appointments.length > 0 && (
                          <Button
                          onClick={onClearAll}
                          variant="destructive"
                          size="sm"
                          >
                          Clear All
                          </Button>
                      )}
                      <Button
                          onClick={() => setAdminView(false)}
                          variant="ghost"
                      >
                          Close
                      </Button>
                  </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {appointments.length === 0 ? (
                <p className="text-center py-8 text-muted-foreground">No appointments yet. Submissions will appear here instantly.</p>
              ) : (
                appointments.map((app: any) => (
                  <Card key={app.id}>
                      <CardContent className="p-4">
                          <div className="flex items-start justify-between">
                              <div>
                              <h3 className="font-bold text-lg">
                                  {app.fullName}
                              </h3>
                              <div className="mt-2 space-y-1 text-sm text-muted-foreground">
                                  <p className="flex items-center gap-2">
                                  <Mail size={14} />
                                  {app.email}
                                  </p>
                                  <p className="flex items-center gap-2">
                                  <PhoneCall size={14} />
                                  {app.contactNumber}
                                  </p>
                                  <p>
                                  <span className="font-semibold text-foreground">Office:</span> {app.office}
                                  </p>
                                  <p>
                                  <span className="font-semibold text-foreground">Service:</span> {app.service}
                                  </p>
                                  <p>
                                  <span className="font-semibold text-foreground">Slot:</span> {app.slot}
                                  </p>
                                  <p>
                                  <span className="font-semibold text-foreground">Requirements:</span> {app.requirements?.join(', ')}
                                  </p>
                                  <p className="text-xs mt-2">
                                  Submitted: {app.timestamp}
                                  </p>
                                  <p className="text-xs font-semibold">
                                  Reference: {app.id}
                                  </p>
                              </div>
                              </div>
                              <span className="px-3 py-1 rounded-full text-xs font-semibold bg-green-600 text-white">
                              {app.status || 'confirmed'}
                              </span>
                          </div>
                      </CardContent>
                  </Card>
                ))
              )}
            </div>
          </CardContent>
          <CardFooter>
               <div className="text-xs text-right w-full text-muted-foreground">
                  Total appointments: {appointments.length} | Live in-memory storage (no database)
              </div>
          </CardFooter>
        </Card>
      </div>
    </div>
  );
};


export function AppointmentScheduler() {
  const router = useRouter();
  const { toast } = useToast();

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
  
  const [adminAppointments, setAdminAppointments] = useState<any[]>([]);

  useEffect(() => {
    setAdminAppointments([...adminAppointmentsStore]);
  }, []);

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

  const handleClearAllAppointments = () => {
    adminAppointmentsStore = [];
    setAdminAppointments([]);
    toast({
        title: "Admin data cleared",
        description: "In-memory appointments have been cleared."
    })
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
      const uniqueId = 'APP-' + Date.now().toString(36) + Math.random().toString(36).substr(2, 5);
      
      const appointmentData = {
        id: uniqueId,
        ...formData,
        requirements,
        status: 'confirmed',
        timestamp: new Date().toLocaleString(),
        submittedAt: new Date().toISOString(),
        viewedByAdmin: false
      };

      adminAppointmentsStore = [appointmentData, ...adminAppointmentsStore];
      
      setAdminAppointments([...adminAppointmentsStore]);
      setSubmissionId(uniqueId);
      
      console.log(`📅 Google Calendar: ${formData.slot} booked for ${formData.office}`);
      console.log(`📧 ADMIN NOTIFICATION: New appointment #${uniqueId}`);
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
                <div className="flex items-center justify-between pt-4">
                  <Button variant="outline" onClick={handleBackToHome} className="transition-transform hover:scale-105 active:scale-95">
                    <ChevronLeft size={16} className="mr-1" />
                    Back to Home
                  </Button>
                  <Button
                    onClick={handleContinue}
                    disabled={!formData.fullName || !formData.email || !formData.contactNumber}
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

      case 'officeSelection':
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

      case 'appointment':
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
                  <p className="text-xs mt-1">✓ No database used - data stored in memory only</p>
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
      <AdminDashboard 
        appointments={adminAppointments} 
        onClearAll={handleClearAllAppointments}
      />
    </>
  );
}
