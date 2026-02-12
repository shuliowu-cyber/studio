
'use client';

import { useState, useEffect, useMemo } from 'react';
import 'react-day-picker/dist/style.css';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from "@/hooks/use-toast";
import { collection, doc, setDoc } from "firebase/firestore";
import { useCollection, useFirebase, useMemoFirebase } from "@/firebase";
import { governmentOffices, Office } from '@/lib/offices';
import { Calendar } from '../ui/calendar';
import { format, parse } from 'date-fns';
import { Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';

type OfficeSettingsData = {
    id?: string; // The office ID, which is the document ID in Firestore
    dailyQuota: number;
    slotInterval: number;
    blackoutDates: string[]; // Dates stored in "yyyy-MM-dd" format
};

/**
 * Manages the settings for a single office, including quotas, intervals, and blackout dates.
 */
function OfficeSettingManager({ office, initialSettings }: { office: Office, initialSettings?: OfficeSettingsData }) {
    const { firestore } = useFirebase();
    const { toast } = useToast();

    // State for form inputs
    const [dailyQuota, setDailyQuota] = useState(20);
    const [slotInterval, setSlotInterval] = useState(30);
    const [blackoutDates, setBlackoutDates] = useState<Date[]>([]);
    const [isSaving, setIsSaving] = useState(false);

    /**
     * When initialSettings are loaded from Firestore, update the component's state.
     * This effect handles both initial load and subsequent updates.
     */
    useEffect(() => {
        if (initialSettings) {
            setDailyQuota(initialSettings.dailyQuota || 20);
            setSlotInterval(initialSettings.slotInterval || 30);
            // Parse date strings from Firestore ("yyyy-MM-dd") into Date objects for the calendar component.
            const dates = initialSettings.blackoutDates?.map(d => parse(d, 'yyyy-MM-dd', new Date())) || [];
            setBlackoutDates(dates);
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
        
        // Format the Date objects from the calendar back into "yyyy-MM-dd" strings for Firestore.
        const settingsData = {
            officeId: office.id,
            dailyQuota: Number(dailyQuota),
            slotInterval: Number(slotInterval),
            blackoutDates: blackoutDates.map(d => format(d, 'yyyy-MM-dd')),
        };

        try {
            // Use the office ID as the document ID in the 'office_settings' collection.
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
            description: "All blackout dates have been cleared. Click 'Save Settings' to apply.",
        });
    }

    return (
         <Card>
            <CardHeader>
                <CardTitle className="text-xl">{office.name}</CardTitle>
            </CardHeader>
            <CardContent className="grid lg:grid-cols-2 gap-8 items-start">
                <div className="space-y-6">
                    <div className="space-y-2">
                        <Label htmlFor={`quota-${office.id}`}>Daily Appointment Quota</Label>
                        <Input id={`quota-${office.id}`} type="number" value={dailyQuota} onChange={(e) => setDailyQuota(Number(e.target.value))} placeholder="e.g., 25" />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor={`interval-${office.id}`}>Time Slot Interval (minutes)</Label>
                        <Select value={String(slotInterval)} onValueChange={(val) => setSlotInterval(Number(val))}>
                            <SelectTrigger id={`interval-${office.id}`}>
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
                    <div className='flex gap-2'>
                        <Button onClick={handleSave} disabled={isSaving} className="w-full">
                            {isSaving ? <Loader2 className="animate-spin" /> : "Save Settings"}
                        </Button>
                         <Button onClick={handleClearBlackouts} variant="destructive" className="w-full">
                           Clear All Blackouts
                        </Button>
                    </div>
                </div>
                <div className="space-y-2">
                    <Label className="block text-center mb-2">Blackout Dates</Label>
                    <div className='flex justify-center'>
                         <Calendar
                            mode="multiple"
                            selected={blackoutDates}
                            onSelect={(dates) => setBlackoutDates(dates || [])}
                            className="rounded-md border"
                            numberOfMonths={2}
                        />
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
    // Memoize the query to prevent re-running on every render.
    const settingsQuery = useMemoFirebase(() => firestore ? collection(firestore, 'office_settings') : null, [firestore]);
    // Fetch all office settings from Firestore.
    const { data: officeSettings, isLoading } = useCollection<OfficeSettingsData>(settingsQuery);

    // Create a Map for quick lookup of settings by office ID.
    const settingsMap = useMemo(() => {
        if (!officeSettings) return new Map();
        // The document ID from Firestore is used as the key.
        return new Map(officeSettings.map(s => [s.id, s]));
    }, [officeSettings]);
    
    // Show a loader while fetching settings.
    if (isLoading) {
        return (
            <div className="space-y-4">
                <h2 className="text-2xl font-bold font-headline">Office Appointment Settings</h2>
                <div className="flex justify-center items-center h-40"><Loader2 className="h-8 w-8 animate-spin" /></div>
            </div>
        )
    }
    
    return (
        <div className="space-y-8">
            <div>
                <h2 className="text-2xl font-bold font-headline">Office Appointment Settings</h2>
                <CardDescription className="mt-1">
                    Control daily appointment limits, slot durations, and non-working days for each office.
                </CardDescription>
            </div>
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
