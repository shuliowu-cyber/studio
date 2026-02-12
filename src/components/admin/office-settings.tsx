
'use client';

import { useState, useEffect, useMemo } from 'react';
import 'react-day-picker/dist/style.css';
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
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
    id?: string;
    dailyQuota: number;
    slotInterval: number;
    blackoutDates: string[]; // YYYY-MM-DD
};

function OfficeSettingManager({ office, initialSettings }: { office: Office, initialSettings?: OfficeSettingsData }) {
    const { firestore } = useFirebase();
    const { toast } = useToast();
    const [dailyQuota, setDailyQuota] = useState(20);
    const [slotInterval, setSlotInterval] = useState(30);
    const [blackoutDates, setBlackoutDates] = useState<Date[]>([]);
    const [isSaving, setIsSaving] = useState(false);

    useEffect(() => {
        if (initialSettings) {
            setDailyQuota(initialSettings.dailyQuota || 20);
            setSlotInterval(initialSettings.slotInterval || 30);
            setBlackoutDates(initialSettings.blackoutDates?.map(d => parse(d, 'yyyy-MM-dd', new Date())) || []);
        }
    }, [initialSettings]);

    const handleSave = async () => {
        if (!firestore) return;
        setIsSaving(true);
        const settingsData = {
            officeId: office.id,
            dailyQuota: Number(dailyQuota),
            slotInterval: Number(slotInterval),
            blackoutDates: blackoutDates.map(d => format(d, 'yyyy-MM-dd')),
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
    
    return (
        <Card>
            <CardHeader className="p-4">
                <CardTitle className="text-base">{office.name}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 p-4 pt-0">
                <div className="grid sm:grid-cols-2 gap-2 items-start">
                     <div className="space-y-1">
                        <Label htmlFor={`quota-${office.id}`} className="text-xs">Daily Appointment Quota</Label>
                        <Input id={`quota-${office.id}`} type="number" value={dailyQuota} onChange={(e) => setDailyQuota(Number(e.target.value))} className="h-8 text-sm" />
                    </div>
                    <div className="space-y-1">
                        <Label htmlFor={`interval-${office.id}`} className="text-xs">Time Slot Interval (minutes)</Label>
                        <Select value={String(slotInterval)} onValueChange={(val) => setSlotInterval(Number(val))}>
                            <SelectTrigger id={`interval-${office.id}`} className="h-8 text-sm">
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
                </div>
                <div className="space-y-2">
                    <Label className='text-center block text-xs'>Blackout Dates</Label>
                    <Calendar
                        mode="multiple"
                        selected={blackoutDates}
                        onSelect={(dates) => setBlackoutDates(dates || [])}
                        className="rounded-md border mx-auto p-1"
                        numberOfMonths={2}
                        classNames={{
                            months: "flex flex-col sm:flex-row space-y-4 sm:space-x-2 sm:space-y-0",
                            month: "space-y-2",
                            caption_label: "text-xs font-medium",
                            head_row: "flex",
                            head_cell: "text-muted-foreground rounded-md w-7 font-normal text-center text-[0.7rem]",
                            row: "flex mt-1",
                            cell: "h-7 w-7 text-center text-xs p-0 relative [&:has([aria-selected])]:bg-accent first:[&:has([aria-selected])]:rounded-l-md last:[&:has([aria-selected])]:rounded-r-md focus-within:relative focus-within:z-20",
                            day: cn(
                              buttonVariants({ variant: "ghost" }),
                              "h-7 w-7 p-0 font-normal aria-selected:opacity-100"
                            ),
                            day_selected: "bg-primary text-primary-foreground hover:bg-primary hover:text-primary-foreground focus:bg-primary focus:text-primary-foreground",
                            day_outside: "day-outside text-muted-foreground opacity-50 aria-selected:bg-accent/50 aria-selected:text-muted-foreground aria-selected:opacity-30",
                            day_disabled: "text-muted-foreground opacity-50",
                            day_hidden: "invisible",
                            nav_button: cn(
                              buttonVariants({ variant: "outline" }),
                              "h-5 w-5 bg-transparent p-0 opacity-50 hover:opacity-100"
                            ),
                        }}
                    />
                </div>
            </CardContent>
            <CardFooter className="p-4">
                 <Button onClick={handleSave} disabled={isSaving} className="w-full" size="sm">
                    {isSaving ? <Loader2 className="animate-spin" /> : "Save Settings"}
                </Button>
            </CardFooter>
        </Card>
    );
}

export function OfficeSettings() {
    const { firestore } = useFirebase();
    const settingsQuery = useMemoFirebase(() => firestore ? collection(firestore, 'office_settings') : null, [firestore]);
    const { data: officeSettings, isLoading } = useCollection<OfficeSettingsData>(settingsQuery);

    const settingsMap = useMemo(() => {
        if (!officeSettings) return new Map();
        return new Map(officeSettings.map(s => [s.id, s]));
    }, [officeSettings]);
    
    if (isLoading) {
        return <div className="flex justify-center items-center h-40"><Loader2 className="h-8 w-8 animate-spin" /></div>
    }
    
    return (
        <div className="space-y-2">
            <h2 className="text-2xl font-bold font-headline">Office Appointment Settings</h2>
            <CardDescription>
                Control daily appointment limits, slot durations, and non-working days for each office.
            </CardDescription>
            <div className="grid gap-4 md:grid-cols-2">
                {governmentOffices.map(office => (
                    <OfficeSettingManager key={office.id} office={office} initialSettings={settingsMap.get(office.id)} />
                ))}
            </div>
        </div>
    );
}
