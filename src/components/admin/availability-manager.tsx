
"use client";

import { useState } from "react";
import { format } from "date-fns";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { X } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const defaultTimeSlots = ["09:00 AM", "10:00 AM", "11:00 AM", "01:00 PM", "02:00 PM", "03:00 PM"];

export function AvailabilityManager() {
    const [unavailableDates, setUnavailableDates] = useState<Date[]>([]);
    const [selectedDate, setSelectedDate] = useState<Date | undefined>(new Date());
    const [notes, setNotes] = useState<Record<string, string>>({});
    const [timeSlots, setTimeSlots] = useState<string[]>(defaultTimeSlots);
    const [newTimeSlot, setNewTimeSlot] = useState("");
    const [maxAppointments, setMaxAppointments] = useState(10);
    const { toast } = useToast();
    
    const handleAddTimeSlot = () => {
        if (newTimeSlot && !timeSlots.includes(newTimeSlot)) {
            // A simple time format validation could be added here
            setTimeSlots([...timeSlots, newTimeSlot].sort());
            setNewTimeSlot("");
        }
    };
    
    const handleRemoveTimeSlot = (slotToRemove: string) => {
        setTimeSlots(timeSlots.filter(slot => slot !== slotToRemove));
    };

    const handleSaveChanges = () => {
        // In a real app, this would save to a database (e.g., Firestore).
        console.log({
            unavailableDates: unavailableDates.map(d => format(d, 'yyyy-MM-dd')),
            timeSlots,
            maxAppointments,
            notes
        });
        toast({
            title: "Settings Saved!",
            description: "Your availability settings have been updated.",
        });
    };

    return (
        <Card>
            <CardHeader>
                <CardTitle>Manage Appointment Schedule</CardTitle>
                <CardDescription>
                    Set unavailable dates, manage time slots, define capacity, and add notes for specific days.
                </CardDescription>
            </CardHeader>
            <CardContent className="grid md:grid-cols-2 gap-8">
                <div>
                    <Label className="mb-2 block">Office Availability Calendar</Label>
                    <Calendar
                        mode="multiple"
                        selected={unavailableDates}
                        onSelect={(dates) => setUnavailableDates(dates || [])}
                        onDayClick={setSelectedDate}
                        className="rounded-md border"
                        modifiers={{
                            unavailable: unavailableDates,
                            selected: selectedDate,
                        }}
                        modifiersClassNames={{
                            unavailable: "text-muted-foreground line-through",
                            selected: "border-2 border-primary"
                        }}
                        footer={`Toggle dates by clicking on them. ${unavailableDates.length} dates marked as unavailable.`}
                    />
                </div>
                <div className="space-y-6">
                    <div className="space-y-4 p-4 border rounded-lg">
                        <h3 className="text-lg font-medium">Settings for {selectedDate ? format(selectedDate, "PPP") : "all available days"}</h3>
                         <div className="space-y-2">
                            <Label htmlFor="notes">Daily Notes</Label>
                            <Textarea 
                                id="notes"
                                placeholder="e.g., Special event, half-day only..."
                                value={selectedDate ? notes[format(selectedDate, 'yyyy-MM-dd')] || '' : ''}
                                onChange={(e) => {
                                    if (selectedDate) {
                                        const newNotes = {...notes};
                                        newNotes[format(selectedDate, 'yyyy-MM-dd')] = e.target.value;
                                        setNotes(newNotes);
                                    }
                                }}
                                disabled={!selectedDate}
                            />
                        </div>
                    </div>

                    <div className="space-y-4 p-4 border rounded-lg">
                        <h3 className="text-lg font-medium">General Settings</h3>
                         <div className="space-y-2">
                            <Label htmlFor="max-appointments">Cut-off / Max Appointments per Slot</Label>
                            <Input 
                                id="max-appointments" 
                                type="number" 
                                value={maxAppointments}
                                onChange={(e) => setMaxAppointments(parseInt(e.target.value, 10))}
                            />
                        </div>
                        <div className="space-y-4">
                            <Label>Available Time Slots (for all open days)</Label>
                            <div className="space-y-2 max-h-48 overflow-y-auto pr-2">
                                {timeSlots.map(slot => (
                                    <div key={slot} className="flex items-center justify-between gap-2 p-2 border rounded-md bg-secondary/50">
                                        <span>{slot}</span>
                                        <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => handleRemoveTimeSlot(slot)}>
                                            <X className="h-4 w-4" />
                                        </Button>
                                    </div>
                                ))}
                            </div>
                            <div className="flex gap-2">
                                <Input 
                                    placeholder="e.g., 04:00 PM"
                                    value={newTimeSlot}
                                    onChange={(e) => setNewTimeSlot(e.target.value)}
                                />
                                <Button onClick={handleAddTimeSlot}>Add Slot</Button>
                            </div>
                        </div>
                    </div>

                     <Button className="w-full" size="lg" onClick={handleSaveChanges}>Save Changes</Button>
                </div>
            </CardContent>
        </Card>
    );
}

