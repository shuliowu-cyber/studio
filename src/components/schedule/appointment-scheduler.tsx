
"use client";

import { useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Office, Service, offices, mockAvailability } from "@/lib/data";
import { ArrowLeft, ArrowRight, Check, CheckCircle, FileText, List, Loader2, User, Building, Calendar as CalendarIcon, Clock, Phone } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { format, isSameDay, parseISO } from "date-fns";

type Step = "guest-info" | "details" | "date" | "confirm";

const GoogleIcon = () => (
    <svg className="mr-2 h-4 w-4" aria-hidden="true" focusable="false" data-prefix="fab" data-icon="google" role="img" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 488 512">
        <path fill="currentColor" d="M488 261.8C488 403.3 391.1 504 248 504 110.8 504 0 393.2 0 256S110.8 8 248 8c66.8 0 126 23.4 172.9 61.9l-72.2 72.2C322 108.8 286.6 96 248 96 172.7 96 112 156.3 112 232s60.7 136 136 136c77.4 0 115.3-43 122.5-64H248v-88h239.8c4.2 22.8 6.2 46.6 6.2 72.8z"></path>
    </svg>
);


export function AppointmentScheduler() {
    const [step, setStep] = useState<Step>("guest-info");
    const [isLoggedIn, setIsLoggedIn] = useState(false);
    const [isLoggingIn, setIsLoggingIn] = useState(false);
    
    const [name, setName] = useState('');
    const [contact, setContact] = useState('');

    const [selectedOffice, setSelectedOffice] = useState<Office | null>(null);
    const [selectedService, setSelectedService] = useState<Service | null>(null);
    const [availableServices, setAvailableServices] = useState<Service[]>([]);
    
    const [selectedDate, setSelectedDate] = useState<Date | undefined>();
    const [selectedTime, setSelectedTime] = useState<string | null>(null);

    const { toast } = useToast();

    // Use mock availability data
    const unavailableDates = mockAvailability.unavailableDates.map(d => parseISO(d));

    const handleGoogleLogin = () => {
        setIsLoggingIn(true);
        setTimeout(() => {
            setIsLoggedIn(true);
            setIsLoggingIn(false);
        }, 1000);
    };

    const handleOfficeChange = (officeId: string) => {
        const office = offices.find(o => o.id === officeId);
        setSelectedOffice(office || null);
        setAvailableServices(office?.services || []);
        setSelectedService(null);
    };
    
    const handleServiceChange = (serviceId: string) => {
        const service = availableServices.find(s => s.id === serviceId);
        setSelectedService(service || null);
    };
    
    const handleConfirmBooking = () => {
        toast({
            title: "Appointment Booked!",
            description: `Your appointment at ${selectedOffice?.name} for ${selectedService?.name} is confirmed for ${selectedDate && format(selectedDate, 'PPP')} at ${selectedTime}.`,
            action: <CheckCircle className="text-green-500" />
        });
        // Reset state
        setStep('guest-info');
        setIsLoggedIn(false);
        setName('');
        setContact('');
        setSelectedOffice(null);
        setSelectedService(null);
        setSelectedDate(undefined);
        setSelectedTime(null);
    }
    
    const renderStep = () => {
        switch (step) {
            case "guest-info":
                return (
                    <Card>
                        <CardHeader>
                            <CardTitle>Step 1: Your Information</CardTitle>
                            <CardDescription>Please provide your details and sign in to continue.</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="space-y-2">
                                <Label htmlFor="name">Full Name</Label>
                                <Input id="name" placeholder="e.g. Juan Dela Cruz" value={name} onChange={(e) => setName(e.target.value)} required />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="contact">Contact Number</Label>
                                <Input id="contact" placeholder="e.g. 09123456789" value={contact} onChange={(e) => setContact(e.target.value)} required />
                            </div>
                             <div className="relative pt-2">
                               <div className="absolute inset-0 flex items-center">
                                  <span className="w-full border-t" />
                               </div>
                               <div className="relative flex justify-center text-xs uppercase">
                                  <span className="bg-background px-2 text-muted-foreground">And</span>
                               </div>
                            </div>
                            <Button size="lg" onClick={handleGoogleLogin} disabled={isLoggingIn || isLoggedIn} className="w-full">
                                {isLoggingIn ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : (isLoggedIn ? <Check className="mr-2 h-4 w-4"/> : <GoogleIcon />)}
                                {isLoggingIn ? 'Signing In...' : (isLoggedIn ? 'Signed In with Google' : 'Sign in with Google')}
                            </Button>
                        </CardContent>
                    </Card>
                );
            case "details":
                return (
                    <Card>
                        <CardHeader>
                            <CardTitle>Step 2: Select Office & Service</CardTitle>
                            <CardDescription>Choose the office you want to visit and the service you need.</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-6">
                            <div className="space-y-2">
                                <label className="flex items-center gap-2 text-sm font-medium"><Building className="h-4 w-4"/>Office</label>
                                <Select onValueChange={handleOfficeChange}>
                                    <SelectTrigger><SelectValue placeholder="Select an office" /></SelectTrigger>
                                    <SelectContent>
                                        {offices.map(office => (
                                            <SelectItem key={office.id} value={office.id}>{office.name}</SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                            {selectedOffice && (
                                <div className="space-y-2">
                                     <label className="flex items-center gap-2 text-sm font-medium"><List className="h-4 w-4"/>Service</label>
                                    <Select onValueChange={handleServiceChange} disabled={!selectedOffice}>
                                        <SelectTrigger><SelectValue placeholder="Select a service" /></SelectTrigger>
                                        <SelectContent>
                                            {availableServices.map(service => (
                                                <SelectItem key={service.id} value={service.id}>{service.name}</SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </div>
                            )}
                            {selectedService && (
                                <Card className="bg-accent/50">
                                    <CardHeader>
                                        <CardTitle className="flex items-center gap-2 text-base"><FileText className="h-5 w-5"/>Requirements</CardTitle>
                                    </CardHeader>
                                    <CardContent>
                                        <ul className="list-disc space-y-1 pl-5 text-sm text-muted-foreground">
                                            {selectedService.requirements.map((req, i) => <li key={i}>{req}</li>)}
                                        </ul>
                                    </CardContent>
                                </Card>
                            )}
                        </CardContent>
                    </Card>
                );
            case "date":
                return (
                     <Card>
                        <CardHeader>
                            <CardTitle>Step 3: Choose Date & Time</CardTitle>
                            <CardDescription>Select an available date, check the office's calendar, and enter your preferred time.</CardDescription>
                        </CardHeader>
                        <CardContent className="grid md:grid-cols-2 gap-8">
                            <div>
                                <Calendar
                                    mode="single"
                                    selected={selectedDate}
                                    onSelect={setSelectedDate}
                                    disabled={(date) => 
                                        date < new Date(new Date().setHours(0,0,0,0)) ||
                                        unavailableDates.some(unavailableDate => isSameDay(date, unavailableDate))
                                    }
                                    className="rounded-md border"
                                />
                                <div className="mt-4 space-y-2">
                                    <Label htmlFor="time-slot">Preferred Time Slot</Label>
                                    <Input
                                        id="time-slot"
                                        placeholder="e.g., 10:00 AM"
                                        value={selectedTime || ''}
                                        onChange={(e) => setSelectedTime(e.target.value)}
                                        disabled={!selectedDate}
                                    />
                                    <p className="text-sm text-muted-foreground">
                                        Please check the calendar on the right for open slots.
                                    </p>
                                </div>
                            </div>
                            <div className="flex flex-col">
                                <Label className="mb-2">Office Calendar</Label>
                                <div className="rounded-md border overflow-hidden">
                                     <iframe
                                        src="https://calendar.google.com/calendar/embed?height=600&wkst=1&ctz=Asia%2FManila&bgcolor=%23ffffff&src=ZW4ucGhpbGlwcGluZXMjaG9saWRheUBncm91cC52LmNhbGVuZGFyLmdvb2dsZS5jb20&color=%2309d67a"
                                        style={{ border: 0 }}
                                        width="100%"
                                        height="450"
                                    ></iframe>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                );
            case "confirm":
                 return (
                     <Card>
                        <CardHeader>
                            <CardTitle>Step 4: Confirm Your Booking</CardTitle>
                            <CardDescription>Please review your appointment details below before confirming.</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                           <div className="space-y-2 rounded-lg border p-4">
                                <p className="flex items-center gap-2 font-medium"><User className="h-4 w-4 text-primary" />{name}</p>
                                <p className="flex items-center gap-2"><Phone className="h-4 w-4 text-primary" />{contact}</p>
                                <p className="flex items-center gap-2"><Building className="h-4 w-4 text-primary" />{selectedOffice?.name}</p>
                                <p className="flex items-center gap-2"><List className="h-4 w-4 text-primary" />{selectedService?.name}</p>
                                <p className="flex items-center gap-2"><CalendarIcon className="h-4 w-4 text-primary" />{selectedDate && format(selectedDate, 'EEEE, MMMM d, yyyy')}</p>
                                <p className="flex items-center gap-2"><Clock className="h-4 w-4 text-primary" />{selectedTime}</p>
                           </div>
                           <Button size="lg" className="w-full" onClick={handleConfirmBooking}>
                                <Check className="mr-2 h-4 w-4" /> Submit Appointment
                           </Button>
                           <div className="text-center">
                            <Link href="#" className="mt-2 inline-block text-sm text-muted-foreground pointer-events-none">
                                    Download Form (available after confirmation)
                            </Link>
                           </div>
                        </CardContent>
                    </Card>
                 );
        }
    };
    
    const goBack = () => {
        if (step === 'confirm') setStep('date');
        else if (step === 'date') setStep('details');
        else if (step === 'details') setStep('guest-info');
    };

    const goNext = () => {
        if (step === 'guest-info') setStep('details');
        else if (step === 'details') setStep('date');
        else if (step === 'date') setStep('confirm');
    };

    const canGoNext = () => {
        if (step === 'guest-info') return !!name && !!contact && isLoggedIn;
        if (step === 'details') return !!selectedService;
        if (step === 'date') return !!selectedDate && !!selectedTime;
        return false;
    };


    return (
        <div className="space-y-4">
            {renderStep()}
            <div className="flex justify-between">
                <Button variant="outline" onClick={goBack} disabled={step === 'guest-info'}>
                    <ArrowLeft className="mr-2 h-4 w-4" /> Back
                </Button>
                {step !== 'confirm' && (
                    <Button onClick={goNext} disabled={!canGoNext()}>
                        Next <ArrowRight className="ml-2 h-4 w-4" />
                    </Button>
                )}
            </div>
        </div>
    );
}
