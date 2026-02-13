"use client";

import { AppointmentManager } from "./appointment-manager";
import { DocumentManager } from "./document-manager";
import { OfficeSettings } from "./office-settings";

export function AdminDashboard() {
    return (
        <div className="mt-8 space-y-12">
            <AppointmentManager />
            <DocumentManager />
            <OfficeSettings />
        </div>
    );
}
