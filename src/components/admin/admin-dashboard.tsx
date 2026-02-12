"use client";

import { AppointmentManager } from "./appointment-manager";
import { DocumentManager } from "./document-manager";
import { PickupCalendar } from "@/components/admin/pickup-calendar";
import { OfficeSettings } from "./office-settings";

export function AdminDashboard() {
    return (
        <div className="mt-8 space-y-12">
            <AppointmentManager />
            <DocumentManager />
            <div className="space-y-4">
                <h2 className="text-2xl font-bold font-headline">Schedule Document Pickup</h2>
                <p className="text-muted-foreground">Manually schedule a pickup and send an email notification to the citizen.</p>
                <PickupCalendar />
            </div>
            <OfficeSettings />
        </div>
    );
}
