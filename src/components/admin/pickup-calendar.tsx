
"use client";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { pickupEvents as allEvents } from '@/lib/data';
import { Plus } from "lucide-react";

import FullCalendar from '@fullcalendar/react';
import dayGridPlugin from '@fullcalendar/daygrid';
import timeGridPlugin from '@fullcalendar/timegrid';
import interactionPlugin from '@fullcalendar/interaction';
import { EventContentArg } from "@fullcalendar/core";

const calendarEvents = allEvents.map(event => ({
    title: event.text,
    start: event.date,
    allDay: true,
    backgroundColor: event.status === 'pending' ? 'hsl(var(--destructive))' : '#16a34a',
    borderColor: event.status === 'pending' ? 'hsl(var(--destructive))' : '#16a34a',
}));

function renderEventContent(eventInfo: EventContentArg) {
  return (
    <div className="truncate px-1 py-0.5 text-white text-[10px] leading-tight rounded-sm w-full">
      {eventInfo.event.title}
    </div>
  )
}

export function PickupCalendar() {
    return (
        <div>
            <div className="flex items-center justify-between mb-4">
                <h2 className="text-2xl font-bold font-headline">Schedule Document Pickup</h2>
                 <Button><Plus className="mr-2 h-4 w-4"/>Manually Add Pickup Event</Button>
            </div>
            
            <Card className="p-4 [&_.fc]:text-sm">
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
