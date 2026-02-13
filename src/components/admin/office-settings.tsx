
'use client';

import { useState, useEffect, useMemo } from 'react';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from "@/hooks/use-toast";
import { collection, doc, setDoc } from "firebase/firestore";
import { useCollection, useFirebase, useMemoFirebase } from "@/firebase";
import { governmentOffices, Office } from '@/lib/offices';
import { format } from 'date-fns';
import { Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';

type OfficeSettingsData = {
    id?: string; // The office ID, which is the document ID in Firestore
    dailyQuota: number;
    slotInterval: number;
    blackoutDates: string[]; // Dates stored in "yyyy-MM-dd" format
};

const WEEKDAYS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];

/**
 * Builds a grid of days for a given month and year.
 * The grid is a flat array, with `null` values for empty cells at the start of the month.
 */
function buildMonthGrid(year: number, month: number): (number | null)[] {
    const startDate = new Date(year, month, 1);
    const endDate = new Date(year, month + 1, 0);
    const daysInMonth = endDate.getDate();
    const startDayOfWeek = startDate.getDay(); // 0 for Sunday, 1 for Monday...

    const grid: (number | null)[] = [];

    // Add empty cells for days before the 1st of the month
    for (let i = 0; i < startDayOfWeek; i++) {
        grid.push(null);
    }

    // Add day numbers for the month
    for (let i = 1; i <= daysInMonth; i++) {
        grid.push(i);
    }

    return grid;
}


function CustomBlackoutCalendar({
    year,
    month, // 0-indexed (0=Jan, 1=Feb)
    blackoutDates,
    onDateClick,
}: {
    year: number;
    month: number;
    blackoutDates: string[];
    onDateClick: (dateStr: string) => void;
}) {
    const monthGrid = useMemo(() => buildMonthGrid(year, month), [year, month]);
    const monthName = new Date(year, month).toLocaleString('default', { month: 'long' });
    
    const blockedCount = useMemo(() => {
         return blackoutDates.filter(d => d.startsWith(`${year}-${String(month + 1).padStart(2, '0')}`)).length;
    }, [blackoutDates, year, month]);

    return (
        <div className="w-full">
            <div className="flex justify-between items-center mb-2">
                <h4 className="font-semibold text-sm">{monthName} {year}</h4>
                <div className="text-xs bg-muted text-muted-foreground px-2 py-0.5 rounded-full">{blockedCount} blocked</div>
            </div>
            <div className="grid grid-cols-7 gap-1 text-center">
                {WEEKDAYS.map((day) => (
                    <div key={day} className="font-medium text-muted-foreground text-xs p-1">
                        {day}
                    </div>
                ))}
                {monthGrid.map((day, index) => {
                    if (day === null) {
                        return <div key={`empty-${index}`} className="aspect-square"></div>;
                    }
                    const dateStr = format(new Date(year, month, day), 'yyyy-MM-dd');
                    const isBlackout = blackoutDates.includes(dateStr);

                    return (
                        <button
                            key={day}
                            onClick={() => onDateClick(dateStr)}
                            className={cn(
                                'aspect-square flex items-center justify-center rounded-md text-sm transition-colors',
                                isBlackout
                                    ? 'bg-slate-900 text-white hover:bg-slate-800 line-through'
                                    : 'bg-white hover:bg-accent border border-gray-200'
                            )}
                        >
                            {day}
                        </button>
                    );
                })}
            </div>
        </div>
    );
}

/**
 * Manages the settings for a single office, including quotas, intervals, and blackout dates.
 */
function OfficeSettingManager({ office, initialSettings }: { office: Office, initialSettings?: OfficeSettingsData }) {
    const { firestore } = useFirebase();
    const { toast } = useToast();

    // State for form inputs
    const [dailyQuota, setDailyQuota] = useState(20);
    const [slotInterval, setSlotInterval] = useState(30);
    const [blackoutDates, setBlackoutDates] = useState<string[]>([]);
    const [isSaving, setIsSaving] = useState(false);

    /**
     * When initialSettings are loaded from Firestore, update the component's state.
     */
    useEffect(() => {
        if (initialSettings) {
            setDailyQuota(initialSettings.dailyQuota || 20);
            setSlotInterval(initialSettings.slotInterval || 30);
            setBlackoutDates(initialSettings.blackoutDates || []);
        }
    }, [initialSettings]);

    /**
     * Saves the current settings for the office to Firestore.
     */
    const handleSave = async () => {
        if (!firestore) {
            toast({ variant: "destructive", title: "Database connection not found."});
            return;
        }
        setIsSaving(true);
        
        const settingsData = {
            officeId: office.id,
            dailyQuota: Number(dailyQuota),
            slotInterval: Number(slotInterval),
            blackoutDates: blackoutDates, // Already in 'yyyy-MM-dd' format
        };

        try {
            await setDoc(doc(firestore, "office_settings", office.id), settingsData, { merge: true });
            toast({
                title: "Settings Saved",
                description: `Appointment settings for ${office.name} have been updated.`,
            });
        } catch (error: any) {
            console.error("Failed to save settings:", error);
            toast({
                variant: "destructive",
                title: "Save Failed",
                description: error.message || "Could not save settings. Please try again.",
            });
        } finally {
            setIsSaving(false);
        }
    };
    
    /**
     * Clears all selected blackout dates from the state.
     */
    const handleClearBlackouts = () => {
        setBlackoutDates([]);
        toast({
            title: "Blackouts Cleared",
            description: "All blackout dates for this office have been cleared. Click 'Save Settings' to apply.",
        });
    }

    const handleToggleBlackout = (dateStr: string) => {
        setBlackoutDates(prev =>
            prev.includes(dateStr)
                ? prev.filter(d => d !== dateStr)
                : [...prev, dateStr].sort()
        );
    };

    return (
         <Card>
            <CardHeader className="py-4">
                <CardTitle className="text-lg">{office.name}</CardTitle>
            </CardHeader>
            <CardContent className="grid lg:grid-cols-[250px_1fr] gap-x-6 gap-y-4 items-start p-4">
                <div className="space-y-4">
                    <div className="space-y-2">
                        <Label htmlFor={`quota-${office.id}`} className="text-xs">Daily Quota</Label>
                        <Select value={String(dailyQuota)} onValueChange={(val) => setDailyQuota(Number(val))}>
                            <SelectTrigger id={`quota-${office.id}`} className="h-9">
                                <SelectValue placeholder="Select quota" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="10">10</SelectItem>
                                <SelectItem value="20">20</SelectItem>
                                <SelectItem value="30">30</SelectItem>
                                <SelectItem value="40">40</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor={`interval-${office.id}`} className="text-xs">Interval (minutes)</Label>
                        <Select value={String(slotInterval)} onValueChange={(val) => setSlotInterval(Number(val))}>
                            <SelectTrigger id={`interval-${office.id}`} className="h-9">
                                <SelectValue placeholder="Select interval" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="15">15 minutes</SelectItem>
                                <SelectItem value="30">30 minutes</SelectItem>
                                <SelectItem value="45">45 minutes</SelectItem>
                                <SelectItem value="60">60 minutes</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                    <div className='flex flex-col gap-2 pt-2'>
                        <Button onClick={handleSave} disabled={isSaving} size="sm">
                            {isSaving ? <Loader2 className="animate-spin h-4 w-4" /> : "Save Settings"}
                        </Button>
                         <Button onClick={handleClearBlackouts} variant="outline" size="sm">
                           Clear Blackouts
                        </Button>
                    </div>
                </div>
                <div className="space-y-2">
                    <Label className="block text-center mb-1 text-xs font-medium">Blackout Dates</Label>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-2 bg-muted/50 p-2 rounded-md">
                        <CustomBlackoutCalendar year={2026} month={1} blackoutDates={blackoutDates} onDateClick={handleToggleBlackout} />
                        <CustomBlackoutCalendar year={2026} month={2} blackoutDates={blackoutDates} onDateClick={handleToggleBlackout} />
                    </div>
                </div>
            </CardContent>
        </Card>
    );
}

/**
 * Renders a list of OfficeSettingManager components for all available government offices.
 */
export function OfficeSettings() {
    const { firestore } = useFirebase();
    const settingsQuery = useMemoFirebase(() => firestore ? collection(firestore, 'office_settings') : null, [firestore]);
    const { data: officeSettings, isLoading } = useCollection<OfficeSettingsData>(settingsQuery);

    const settingsMap = useMemo(() => {
        if (!officeSettings) return new Map();
        return new Map(officeSettings.map(s => [s.id, s]));
    }, [officeSettings]);
    
    if (isLoading) {
        return (
            <div className="space-y-4">
                <div className="flex justify-center items-center h-40"><Loader2 className="h-8 w-8 animate-spin" /></div>
            </div>
        )
    }
    
    return (
        <div className="space-y-8">
            <CardDescription>
                Control daily appointment limits, slot durations, and non-working days for each office.
            </CardDescription>
            <div className="grid gap-8">
                {governmentOffices.map(office => (
                    <OfficeSettingManager 
                        key={office.id} 
                        office={office} 
                        initialSettings={settingsMap.get(office.id)} 
                    />
                ))}
            </div>
        </div>
    );
}
