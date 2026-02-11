"use client";

import { useState } from "react";
import { format, addMonths, subMonths, isValid } from 'date-fns';
import { DayProps } from "react-day-picker";

import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { pickupEvents as allEvents } from '@/lib/data';
import { ChevronLeft, ChevronRight, Plus } from "lucide-react";
import { cn } from "@/lib/utils";

const eventsByDate = allEvents.reduce((acc, event) => {
    const date = event.date;
    if (!acc[date]) {
        acc[date] = [];
    }
    acc[date].push(event);
    return acc;
}, {} as Record<string, typeof allEvents>);

function CustomDay({ date, displayMonth }: DayProps) {
    if (!isValid(date)) {
        return <div className="h-full w-full" />;
    }
    const formattedDate = format(date, 'yyyy-MM-dd');
    const dayEvents = eventsByDate[formattedDate] || [];
    const isCurrentMonth = date.getMonth() === displayMonth.getMonth();

    return (
        <div className={cn("h-full relative p-1 text-left", { "text-muted-foreground opacity-50": !isCurrentMonth })}>
            <div className="flex justify-end">
                 <span className={cn("w-6 h-6 flex items-center justify-center rounded-full")}>{format(date, 'd')}</span>
            </div>
            <div className="space-y-0.5 overflow-hidden mt-1">
                {dayEvents.slice(0, 3).map((event, index) => (
                    <div key={index} className={cn(
                        "text-white text-[10px] leading-tight rounded-sm px-1 py-0.5 truncate",
                        {
                            'bg-red-500': event.status === 'pending',
                            'bg-green-600': event.status === 'ready'
                        }
                    )}>
                        {event.text}
                    </div>
                ))}
                {dayEvents.length > 3 && (
                    <div className="text-[10px] text-muted-foreground mt-0.5">
                        + {dayEvents.length - 3} more
                    </div>
                )}
            </div>
        </div>
    );
}

export function PickupCalendar() {
    const [month, setMonth] = useState(new Date('2026-02-01'));

    return (
        <div>
            <div className="flex items-center justify-between mb-4">
                <h2 className="text-2xl font-bold font-headline">Schedule Document Pickup</h2>
                 <Button><Plus className="mr-2 h-4 w-4"/>Manually Add Pickup Event</Button>
            </div>
            
            <div className="border rounded-lg p-4">
                <div className="flex items-center mb-4">
                    <div className="flex items-center gap-2">
                         <Button variant="outline" size="icon" onClick={() => setMonth(subMonths(month, 1))}><ChevronLeft/></Button>
                         <Button variant="outline" size="icon" onClick={() => setMonth(addMonths(month, 1))}><ChevronRight/></Button>
                         <Button variant="outline" onClick={() => setMonth(new Date())}>today</Button>
                    </div>
                    <h3 className="text-xl font-semibold mx-auto">{isValid(month) ? format(month, 'MMMM yyyy') : ''}</h3>
                    <div className="flex items-center">
                        <Button variant="default" size="sm" className="rounded-r-none">month</Button>
                        <Button variant="outline" size="sm" className="rounded-l-none border-l-0">week</Button>
                    </div>
                </div>

                <Calendar
                    month={month}
                    onMonthChange={setMonth}
                    showOutsideDays
                    className="p-0 [&_table]:w-full [&_table]:border-collapse"
                    classNames={{
                        head_cell: "w-[14.28%] text-sm font-normal text-muted-foreground border p-2",
                        cell: "h-32 align-top p-0 border",
                        day: 'h-full w-full',
                        day_selected: "",
                        day_today: "",
                        day_outside: " ",
                        day_disabled: "text-muted-foreground opacity-50",
                        caption_label: "hidden",
                        nav_button: "hidden",
                    }}
                    components={{
                        Day: CustomDay,
                     }}
                />
            </div>
        </div>
    );
}