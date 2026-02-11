
"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { pickupEvents as allEvents } from '@/lib/data';
import { Plus } from "lucide-react";

import FullCalendar from '@fullcalendar/react';
import dayGridPlugin from '@fullcalendar/daygrid';
import timeGridPlugin from '@fullcalendar/timegrid';
import interactionPlugin from '@fullcalendar/interaction';
import { EventContentArg } from "@fullcalendar/core";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";

const calendarEvents = allEvents.map(event => ({
    title: event.text,
    start: event.date,
    allDay: true,
    backgroundColor: event.status === 'pending' ? 'hsl(var(--destructive))' : '#16a34a',
    borderColor: event.status === 'pending' ? 'hsl(var(--destructive))' : '#16a34a',
}));

function renderEventContent(eventInfo: EventContentArg) {
  return (
    <div className="truncate px-1 py-px text-white text-[10px] leading-tight rounded w-full">
      {eventInfo.event.title}
    </div>
  )
}

export function PickupCalendar() {
    const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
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
                            <DialogTitle>Add New Tracked Document</DialogTitle>
                            <DialogDescription>
                                Enter the document details below.
                            </DialogDescription>
                        </DialogHeader>
                        <div className="space-y-4 py-4">
                            <div className="space-y-2">
                                <Label htmlFor="doc-number">Document Number</Label>
                                <Input id="doc-number" placeholder="e.g., T-12345" />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="student-name">Student Name</Label>
                                <Input id="student-name" placeholder="e.g., Juan Dela Cruz" />
                            </div>
                             <div className="space-y-2">
                                <Label htmlFor="contact-info">Contact Info</Label>
                                <Input id="contact-info" placeholder="student@example.com" />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="pickup-datetime">Pickup Date & Time</Label>
                                <Input id="pickup-datetime" placeholder="e.g., Monday 10:00 AM or Feb 15, 2026" />
                            </div>
                        </div>
                        <DialogFooter>
                            <Button onClick={() => setIsAddDialogOpen(false)} variant="outline">Cancel</Button>
                            <Button onClick={() => setIsAddDialogOpen(false)}>Add Document</Button>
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
                        right: 'dayGridMonth,timeGridWeek'
                    }}
                    initialView="dayGridMonth"
                    initialDate="2026-02-01"
                    events={calendarEvents}
                    editable={true}
                    selectable={true}
                    selectMirror={true}
                    dayMaxEvents={true}
                    weekends={true}
                    eventContent={renderEventContent}
                    height="650px"
                />
            </Card>
        </div>
    );
}
