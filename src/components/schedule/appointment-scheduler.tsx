
"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Office, Service, offices, mockAvailability } from "@/lib/data";
import { ArrowLeft, ArrowRight, Check, CheckCircle, FileText, List, Loader2, User, Building, Calendar as CalendarIcon, Clock } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { format, isSameDay, parseISO } from "date-fns";

type Step = "login" | "details" | "date" | "confirm";

const GoogleIcon = () => (
    <svg className="mr-2 h-4 w-4" aria-hidden="true" focusable="false" data-prefix="fab" data-icon="google" role="img" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 488 512">
        <path fill="currentColor" d="M488 261.8C488 403.3 391.1 504 248 504 110.8 504 0 393.2 0 256S110.8 8 248 8c66.8 0 126 23.4 172.9 61.9l-72.2 72.2C322 108.8 286.6 96 248 96 172.7 96 112 156.3 112 232s60.7 136 136 136c77.4 0 115.3-43 122.5-64H248v-88h239.8c4.2 22.8 6.2 46.6 6.2 72.8z"></path>
    </svg>
);


export function AppointmentScheduler() {
    const [step, setStep] = useState<Step>("login");
    const [isLoggedIn, setIsLoggedIn] = useState(false);
    const [isLoggingIn, setIsLoggingIn] = useState(false);
    
    const [selectedOffice, setSelectedOffice] = useState<Office | null>(null);
    const [selectedService, setSelectedService] = useState<Service | null>(null);
    const [availableServices, setAvailableServices] = useState<Service[]>([]);
    
    const [selectedDate, setSelectedDate] = useState<Date | undefined>();
    const [selectedTime, setSelectedTime] = useState<string | null>(null);

    const { toast } = useToast();

    // Use mock availability data
    const unavailableDates = mockAvailability.unavailableDates.map(d => parseISO(d));
    const timeSlots = mockAvailability.timeSlots;

    const handleGoogleLogin = () => {
        setIsLoggingIn(true);
        setTimeout(() => {
            setIsLoggedIn(true);
            setIsLoggingIn(false);
            setStep("details");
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
        setStep('login');
        setIsLoggedIn(false);
        setSelectedOffice(null);
        setSelectedService(null);
        setSelectedDate(undefined);
        setSelectedTime(null);
    }
    
    const renderStep = () => {
        switch (step) {
            case "login":
                return (
                    <Card>
                        <CardHeader>
                            <CardTitle>Step 1: Verify Your Identity</CardTitle>
                            <CardDescription>To prevent spam and misuse, please sign in to continue.</CardDescription>
                        </CardHeader>
                        <CardContent className="text-center">
                            <Button size="lg" onClick={handleGoogleLogin} disabled={isLoggingIn}>
                                {isLoggingIn ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <GoogleIcon />}
                                {isLoggingIn ? 'Signing In...' : 'Sign in with Google'}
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
                            <CardDescription>Select an available date and time slot for your appointment.</CardDescription>
                        </CardHeader>
                        <CardContent className="flex flex-col md:flex-row gap-8">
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
                            <div className="flex-1 space-y-4">
                                <h3 className="font-medium">Available Time Slots for {selectedDate ? format(selectedDate, 'PPP') : '...'}</h3>
                                <div className="grid grid-cols-2 gap-2">
                                    {timeSlots.map(time => (
                                        <Button 
                                            key={time} 
                                            variant={selectedTime === time ? 'default' : 'outline'}
                                            onClick={() => setSelectedTime(time)}
                                            disabled={!selectedDate}
                                        >
                                            {time}
                                        </Button>
                                    ))}
                                </div>
                                {!selectedDate && <p className="text-sm text-muted-foreground">Please select a date to see time slots.</p>}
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
                                <p className="flex items-center gap-2 font-medium"><User className="h-4 w-4 text-primary" />Juan Dela Cruz (from Google)</p>
                                <p className="flex items-center gap-2"><Building className="h-4 w-4 text-primary" />{selectedOffice?.name}</p>
                                <p className="flex items-center gap-2"><List className="h-4 w-4 text-primary" />{selectedService?.name}</p>
                                <p className="flex items-center gap-2"><CalendarIcon className="h-4 w-4 text-primary" />{selectedDate && format(selectedDate, 'EEEE, MMMM d, yyyy')}</p>
                                <p className="flex items-center gap-2"><Clock className="h-4 w-4 text-primary" />{selectedTime}</p>
                           </div>
                           <Button size="lg" className="w-full" onClick={handleConfirmBooking}>
                                <Check className="mr-2 h-4 w-4" /> Confirm Booking
                           </Button>
                        </CardContent>
                    </Card>
                 );
        }
    };
    
    const goBack = () => {
        if (step === 'confirm') setStep('date');
        else if (step === 'date') setStep('details');
        else if (step === 'details') setStep('login');
    };

    const goNext = () => {
        if (step === 'details') setStep('date');
        else if (step === 'date') setStep('confirm');
    };

    const canGoNext = () => {
        if (step === 'login') return isLoggedIn;
        if (step === 'details') return !!selectedService;
        if (step === 'date') return !!selectedDate && !!selectedTime;
        return false;
    };


    return (
        <div className="space-y-4">
            {renderStep()}
            <div className="flex justify-between">
                <Button variant="outline" onClick={goBack} disabled={step === 'login'}>
                    <ArrowLeft className="mr-2 h-4 w-4" /> Back
                </Button>
                {step !== 'confirm' && step !== 'login' && (
                    <Button onClick={goNext} disabled={!canGoNext()}>
                        Next <ArrowRight className="ml-2 h-4 w-4" />
                    </Button>
                )}
            </div>
        </div>
    );
}
