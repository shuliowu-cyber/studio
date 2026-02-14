'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { CheckCircle, Download, AlertCircle, Calendar, ChevronLeft, Loader2, Check, Clock } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import { useFirebase, useUser } from '@/firebase';
import { initiateAnonymousSignIn } from '@/firebase/non-blocking-login';
import { addDocumentNonBlocking } from '@/firebase/non-blocking-updates';
import { collection, doc, onSnapshot, query, where, Timestamp } from 'firebase/firestore';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { TrackerForm } from "@/components/tracker/tracker-form";
import { governmentOffices, Office, WorkingHours } from '@/lib/offices';
import { addMinutes, format, set, parse, startOfMonth, endOfMonth, isSameDay } from 'date-fns';
import { DayPicker } from 'react-day-picker';
import 'react-day-picker/dist/style.css';


type OfficeSettingsData = {
    id?: string;
    dailyQuota: number;
    slotInterval: number;
    blackoutDates: string[]; // YYYY-MM-DD
    blackoutSlots?: string[]; // yyyy-MM-dd hh:mm a
};


export function AppointmentScheduler() {
  const router = useRouter();
  const { toast } = useToast();
  const { auth, firestore } = useFirebase();
  const { user, isUserLoading } = useUser();

  const [step, setStep] = useState('main');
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
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [lastSubmitTime, setLastSubmitTime] = useState(0);
  const [submissionId, setSubmissionId] = useState<string | null>(null);
  const [confirmedAppointmentData, setConfirmedAppointmentData] = useState<any | null>(null);
  
  // State for dynamic scheduling
  const [settings, setSettings] = useState<OfficeSettingsData | null>(null);
  const [isLoadingSettings, setIsLoadingSettings] = useState(true);
  const [selectedDate, setSelectedDate] = useState<Date | undefined>();

  // State for fetching and managing appointments by month
  const [displayedMonth, setDisplayedMonth] = useState(startOfMonth(new Date()));
  const [monthlyAppointments, setMonthlyAppointments] = useState<any[]>([]);
  const [isLoadingMonthlyAppointments, setIsLoadingMonthlyAppointments] = useState(false);


  useEffect(() => {
    // On load, check for saved user info. Default step is 'main'.
    const savedFullName = localStorage.getItem('fullName');
    const savedEmail = localStorage.getItem('email');
    const savedContactNumber = localStorage.getItem('contactNumber');

    if (savedFullName && savedEmail && savedContactNumber) {
        // If info exists, populate the form. Stay on 'main' step.
        setFormData(prev => ({
            ...prev,
            fullName: savedFullName,
            email: savedEmail,
            contactNumber: savedContactNumber
        }));
    } else {
        // If no info, switch to onboarding to collect it.
        setStep('onboarding');
    }
  }, []);
  
  useEffect(() => {
    if (!isUserLoading && !user) {
        initiateAnonymousSignIn(auth);
    }
  }, [user, isUserLoading, auth]);

  // Fetch settings when an office is selected
  useEffect(() => {
    if (!firestore || !selectedOfficeObj) return;

    setIsLoadingSettings(true);
    setSettings(null);
    setSelectedDate(undefined); // Reset date on office change
    
    const settingsRef = doc(firestore, 'office_settings', selectedOfficeObj.id);
    const unsub = onSnapshot(settingsRef, (docSnap) => {
        if (docSnap.exists()) {
            setSettings(docSnap.data() as OfficeSettingsData);
        } else {
            // Provide default settings if none are configured in the admin panel
            setSettings({ dailyQuota: 20, slotInterval: 30, blackoutDates: [], blackoutSlots: [] });
            console.warn(`No appointment settings found for ${selectedOfficeObj.name}. Using defaults.`);
        }
        setIsLoadingSettings(false);
    });
    return () => unsub();
  }, [firestore, selectedOfficeObj]);

  // Fetch all appointments for the displayed month
  useEffect(() => {
      if (!firestore || !selectedOfficeObj) {
          setMonthlyAppointments([]);
          return;
      }

      setIsLoadingMonthlyAppointments(true);
      const q = query(
          collection(firestore, "appointments"),
          where("office", "==", selectedOfficeObj.name),
          where("submittedAt", ">=", startOfMonth(displayedMonth)),
          where("submittedAt", "<=", endOfMonth(displayedMonth))
      );

      const unsub = onSnapshot(q, (snapshot) => {
          const appointments = snapshot.docs.map(doc => doc.data());
          setMonthlyAppointments(appointments);
          setIsLoadingMonthlyAppointments(false);
      }, (error) => {
          console.error("Error fetching monthly appointments:", error);
          setIsLoadingMonthlyAppointments(false);
      });
      
      return () => unsub();
  }, [firestore, selectedOfficeObj, displayedMonth]);

  const dailyCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    monthlyAppointments.forEach(app => {
        const day = format(app.submittedAt.toDate(), 'yyyy-MM-dd');
        counts[day] = (counts[day] || 0) + 1;
    });
    return counts;
  }, [monthlyAppointments]);

  const fullyBookedDates = useMemo(() => {
      if (!settings) return [];
      const fullDates: Date[] = [];
      for (const dateStr in dailyCounts) {
          if (dailyCounts[dateStr] >= settings.dailyQuota) {
              fullDates.push(parse(dateStr, 'yyyy-MM-dd', new Date()));
          }
      }
      return fullDates;
  }, [dailyCounts, settings]);

  const appointmentsOnDate = useMemo(() => {
      if (!selectedDate) return [];
      return monthlyAppointments.filter(app => 
          isSameDay(app.submittedAt.toDate(), selectedDate)
      );
  }, [monthlyAppointments, selectedDate]);


  const handleOfficeSelect = (office: Office) => {
    setFormData({ ...formData, office: office.name, service: '', slot: '' });
    setSelectedOfficeObj(office);
    setAvailableServices(office.services.map(s => s.name));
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
    localStorage.setItem('fullName', formData.fullName);
    localStorage.setItem('email', formData.email);
    localStorage.setItem('contactNumber', formData.contactNumber);

    setStep('main');
  };

  const handleBackToHome = () => {
    router.push('/');
  };

  const handleBookAnother = () => {
    setSubmissionId(null);
    setConfirmedAppointmentData(null);
    // Reset appointment-specific form data, but keep user info from localStorage
    setFormData(prev => ({
        ...prev,
        office: '',
        service: '',
        slot: ''
    }));
    setSelectedOfficeObj(null);
    setAvailableServices([]);
    setRequirements([]);
    setSelectedDate(undefined);
    setStep('main');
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
  
    const generateTimeSlots = (workingHours: WorkingHours, interval: number, date: Date): Date[] => {
        const slots: Date[] = [];
        const [startHour, startMinute] = workingHours.start.split(':').map(Number);
        const [endHour, endMinute] = workingHours.end.split(':').map(Number);

        let currentTime = set(date, { hours: startHour, minutes: startMinute, seconds: 0, milliseconds: 0 });
        const endTime = set(date, { hours: endHour, minutes: endMinute, seconds: 0, milliseconds: 0 });

        const breakStartTime = workingHours.breakStart ? set(date, { hours: Number(workingHours.breakStart.split(':')[0]), minutes: Number(workingHours.breakStart.split(':')[1])}) : null;
        const breakEnd = workingHours.breakEnd ? set(date, { hours: Number(workingHours.breakEnd.split(':')[0]), minutes: Number(workingHours.breakEnd.split(':')[1])}) : null;

        while (currentTime < endTime) {
            let inBreak = false;
            if (breakStartTime && breakEnd) {
                if (currentTime >= breakStartTime && currentTime < breakEnd) {
                    inBreak = true;
                }
            }

            if (!inBreak) {
                slots.push(new Date(currentTime));
            }
            currentTime = addMinutes(currentTime, interval);
        }
        return slots;
    };

    const availableSlots = useMemo(() => {
        if (!settings || !selectedOfficeObj || !selectedDate) return [];

        if (appointmentsOnDate.length >= settings.dailyQuota) {
            return [];
        }
        
        const allDaySlots = generateTimeSlots(selectedOfficeObj.workingHours, settings.slotInterval, selectedDate);
        
        const bookedSlots = appointmentsOnDate.map(app => app.slot);
        const blackedOutSlots = settings.blackoutSlots || [];

        return allDaySlots.filter(slot => {
            const slotStr = format(slot, "yyyy-MM-dd hh:mm a");
            return !bookedSlots.includes(slotStr) && !blackedOutSlots.includes(slotStr);
        });

    }, [settings, selectedOfficeObj, selectedDate, appointmentsOnDate]);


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
      
      const fiveDigitNumber = Math.floor(10000 + Math.random() * 90000);
      const referenceNumber = `RE${fiveDigitNumber}`;
      
      const slotDate = parse(formData.slot, "yyyy-MM-dd hh:mm a", new Date());

      const appointmentData = {
        ...formData,
        requirements,
        referenceNumber: referenceNumber,
        status: 'pending',
        submittedAt: Timestamp.fromDate(slotDate),
        viewedByAdmin: false,
        userId: user.uid,
      };

      const docRef = await addDocumentNonBlocking(appointmentsCollection, appointmentData);
      
      setSubmissionId(referenceNumber);
      setConfirmedAppointmentData(appointmentData);
      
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
    if (!confirmedAppointmentData) return;

    const content = `
      APPOINTMENT DETAILS
      ------------------
      Name: ${confirmedAppointmentData.fullName}
      Email: ${confirmedAppointmentData.email}
      Contact: ${confirmedAppointmentData.contactNumber}
      Office: ${confirmedAppointmentData.office}
      Service: ${confirmedAppointmentData.service}
      Slot: ${confirmedAppointmentData.slot}
      Requirements: ${confirmedAppointmentData.requirements.join(', ')}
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
                  <Button variant="outline" onClick={handleBackToHome}>
                    <ChevronLeft size={18} className="mr-2" />
                    Back to Home
                  </Button>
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

      case 'main':
        return (
            <div className="max-w-6xl mx-auto space-y-8">
                <div className="text-center">
                    <h1 className="text-4xl font-bold tracking-tight font-headline">Government Offices & Agencies</h1>
                    <p className="mt-2 text-lg text-muted-foreground">Connect with the right government offices for your needs</p>
                </div>
                <Tabs defaultValue="appointment" className="w-full">
                    <TabsList className="grid w-full grid-cols-2">
                        <TabsTrigger value="appointment">Book an Appointment</TabsTrigger>
                        <TabsTrigger value="tracking">Track a Document</TabsTrigger>
                    </TabsList>
                    <TabsContent value="appointment">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-8">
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
                    </TabsContent>
                    <TabsContent value="tracking">
                       <div className="mt-8">
                         <Card>
                            <CardHeader>
                                <CardTitle>Track Your Request</CardTitle>
                                <CardDescription>
                                    Enter the reference number provided to you upon submission to check the latest status of your document.
                                </CardDescription>
                            </CardHeader>
                            <CardContent>
                                <TrackerForm />
                            </CardContent>
                        </Card>
                       </div>
                    </TabsContent>
                </Tabs>
            </div>
        );

      case 'appointment':
        const blackoutDatesAsDates = settings?.blackoutDates.map(d => parse(d, 'yyyy-MM-dd', new Date())) || [];
        return (
          <div className="max-w-4xl mx-auto">
            {selectedOfficeObj && (
                <div className="mb-8 space-y-4">
                    <div className="bg-foreground text-background rounded-lg py-10 px-6 text-center">
                        <h1 className="text-4xl font-bold tracking-tight font-headline">{selectedOfficeObj.name}</h1>
                    </div>
                </div>
            )}

            <Card className="w-full">
              <CardHeader>
                <CardTitle>Book Your Appointment</CardTitle>
                <CardDescription>Select a service, date, and an available time slot.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-2">
                  <Label>1. Choose a Service</Label>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {selectedOfficeObj?.services.map((service) => (
                      <Card
                        key={service.name}
                        onClick={() => setFormData({ ...formData, service: service.name, slot: '' })}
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
                
                {isLoadingSettings && <div className="flex justify-center p-8"><Loader2 className="animate-spin mx-auto" /></div>}

                {!isLoadingSettings && settings && formData.service && (
                    <div className="grid md:grid-cols-2 gap-6">
                         <div className="space-y-2">
                             <Label>2. Select a Date</Label>
                             <DayPicker
                                mode="single"
                                selected={selectedDate}
                                onSelect={setSelectedDate}
                                fromDate={new Date()}
                                month={displayedMonth}
                                onMonthChange={setDisplayedMonth}
                                disabled={[...blackoutDatesAsDates, ...fullyBookedDates, { dayOfWeek: [0, 6] }]}
                                className="rounded-md border justify-center flex"
                             />
                             <p className="text-xs text-muted-foreground text-center">Dates in gray are unavailable.</p>
                         </div>

                         <div className="space-y-2">
                            <Label>3. Available Slots</Label>
                            {selectedDate ? (
                                <>
                                {isLoadingMonthlyAppointments ? <div className="flex justify-center p-8"><Loader2 className="animate-spin mx-auto" /></div> :
                                (
                                    availableSlots.length > 0 ? (
                                        <div className="grid grid-cols-2 gap-2 max-h-60 overflow-y-auto pr-2">
                                            {availableSlots.map((slot) => (
                                                <Button 
                                                    key={slot.toISOString()}
                                                    variant={formData.slot === format(slot, "yyyy-MM-dd hh:mm a") ? 'default' : 'outline'} 
                                                    onClick={() => setFormData({...formData, slot: format(slot, "yyyy-MM-dd hh:mm a")})}
                                                >
                                                    <Calendar size={16} className="mr-2" />
                                                    {format(slot, "hh:mm a")}
                                                </Button>
                                            ))}
                                        </div>
                                    ) : (
                                        <div className="text-center text-sm text-muted-foreground bg-secondary/50 p-4 rounded-md h-full flex items-center justify-center">
                                            <p>No available slots for {format(selectedDate, 'PPP')}. Please select another date.</p>
                                        </div>
                                    )
                                )}
                                </>
                            ) : (
                                <div className="text-center text-sm text-muted-foreground bg-secondary/50 p-4 rounded-md h-full flex items-center justify-center">
                                    <p>Please select a date to see available slots.</p>
                                </div>
                            )}
                         </div>
                    </div>
                )}
              </CardContent>
              <CardFooter className="flex items-center justify-between pt-6 mt-6 border-t">
                <Button variant="outline" onClick={() => setStep('main')}>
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
                <CardTitle className="mt-2">Appointment Submitted!</CardTitle>
                <CardDescription>Your request is pending review. Reference: {submissionId}</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="p-3 rounded-md bg-secondary text-secondary-foreground text-sm">
                  <p>You will receive an email notification once your appointment is confirmed.</p>
                </div>
                <Button onClick={handleDownloadForm} className="w-full">
                  <Download size={18} className="mr-2"/>
                  Download Form
                </Button>
                <Button onClick={handleBookAnother} variant="outline" className="w-full transition-transform hover:scale-105 active:scale-95">
                  <ChevronLeft size={18} className="mr-2"/>
                  Book Another Appointment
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
