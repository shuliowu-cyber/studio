
"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Plus } from "lucide-react";

import FullCalendar from '@fullcalendar/react';
import dayGridPlugin from '@fullcalendar/daygrid';
import timeGridPlugin from '@fullcalendar/timegrid';
import interactionPlugin from '@fullcalendar/interaction';
import { EventContentArg, EventInput } from "@fullcalendar/core";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { sendEmail } from "@/ai/flows/send-email-flow";

function renderEventContent(eventInfo: EventContentArg) {
  return (
    <div className="truncate px-1 py-px text-white text-[10px] leading-tight rounded w-full">
      <b>{eventInfo.timeText}</b>
      <p className="text-white/80">{eventInfo.event.title}</p>
    </div>
  )
}

export function PickupCalendar() {
    const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
    const [docNumber, setDocNumber] = useState('');
    const [name, setName] = useState('');
    const [contactInfo, setContactInfo] = useState('');
    const [pickupDateTime, setPickupDateTime] = useState('');
    const [events, setEvents] = useState<EventInput[]>([]);
    const { toast } = useToast();

    const handleAddEvent = async () => {
        if (!docNumber || !name || !contactInfo || !pickupDateTime) {
            toast({
                title: "Missing Information",
                description: "Please fill out all fields to add the event.",
                variant: "destructive",
            });
            return;
        }

        const newEventDate = new Date(pickupDateTime);
        if (isNaN(newEventDate.getTime())) {
            toast({
                title: "Invalid Date",
                description: "Please enter a valid date and time.",
                variant: "destructive",
            });
            return;
        }

        try {
            const emailResult = await sendEmail({
                to: contactInfo,
                subject: `Pickup Notification: Your Document "${docNumber}" is Scheduled`,
                body: `
                    <p>Dear ${name},</p>
                    <p>This is a notification regarding your document with reference number <strong>${docNumber}</strong>.</p>
                    <p>It has been scheduled for pickup on:</p>
                    <p><strong>${newEventDate.toLocaleString('en-US', { dateStyle: 'full', timeStyle: 'short' })}</strong></p>
                    <p>Please arrive at the designated office at your scheduled time. Thank you.</p>
                    <br/>
                    <p>Sincerely,</p>
                    <p>The LINGAP Team</p>
                `
            });

            if (emailResult.success) {
                toast({
                    title: "Event Added & Notified",
                    description: `An email notification has been sent to ${contactInfo}.`,
                });
                
                const newEvent: EventInput = {
                    title: `${docNumber} - ${name}`,
                    start: newEventDate,
                    allDay: false,
                    backgroundColor: '#16a34a',
                    borderColor: '#16a34a',
                };
                setEvents(prev => [...prev, newEvent]);

            } else {
                toast({
                    title: "Notification Failed",
                    description: `The event was added, but the email could not be sent. Reason: ${emailResult.message}`,
                    variant: "destructive"
                });
            }
        } catch (error) {
            console.error("Failed to send email:", error);
            toast({
                title: "An Error Occurred",
                description: "Could not send the email notification. Please try again.",
                variant: "destructive"
            });
        }

        setIsAddDialogOpen(false);
        setDocNumber('');
        setName('');
        setContactInfo('');
        setPickupDateTime('');
    };

    return (
        <div>
            <div className="flex items-center justify-between mb-4">
                <h2 className="text-2xl font-bold font-headline">Schedule Document Pickup</h2>
                <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
                    <DialogTrigger asChild>
                        <Button><Plus className="mr-2 h-4 w-4"/>Manually Add Pickup Event</Button>
                    </DialogTrigger>
                    <DialogContent className="sm:max-w-md">
                        <DialogHeader>
                            <DialogTitle>Add New Pickup Event</DialogTitle>
                            <DialogDescription>
                                Fill in the details below. An email notification will be sent automatically.
                            </DialogDescription>
                        </DialogHeader>
                        <div className="space-y-4 py-4">
                            <div className="space-y-2">
                                <Label htmlFor="doc-number">Document Number</Label>
                                <Input id="doc-number" placeholder="e.g., T-12345" value={docNumber} onChange={e => setDocNumber(e.target.value)} />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="name">Name</Label>
                                <Input id="name" placeholder="e.g., Juan Dela Cruz" value={name} onChange={e => setName(e.target.value)} />
                            </div>
                             <div className="space-y-2">
                                <Label htmlFor="contact-info">Contact Email</Label>
                                <Input id="contact-info" type="email" placeholder="juan.cruz@example.com" value={contactInfo} onChange={e => setContactInfo(e.target.value)} />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="pickup-datetime">Pickup Date & Time</Label>
                                <Input id="pickup-datetime" type="datetime-local" value={pickupDateTime} onChange={e => setPickupDateTime(e.target.value)} />
                            </div>
                        </div>
                        <DialogFooter>
                            <Button onClick={() => setIsAddDialogOpen(false)} variant="outline">Cancel</Button>
                            <Button onClick={handleAddEvent}>Sign, Save & Notify</Button>
                        </DialogFooter>
                    </DialogContent>
                </Dialog>
            </div>
            
            <Card className="p-4 [&_.fc]:text-sm [&_.fc-event]:py-1 [&_.fc-event]:px-2 [&_.fc-event]:text-xs [&_.fc-daygrid-event]:rounded-md">
                <FullCalendar
                    plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin]}
                    headerToolbar={{
                        left: 'prev,next today',
                        center: 'title',
                        right: 'dayGridMonth,timeGridWeek,timeGridDay'
                    }}
                    initialView="timeGridWeek"
                    events={events}
                    editable={true}
                    selectable={true}
                    selectMirror={true}
                    dayMaxEvents={true}
                    weekends={true}
                    eventContent={renderEventContent}
                    height="650px"
                    nowIndicator={true}
                />
            </Card>
        </div>
    );
}
