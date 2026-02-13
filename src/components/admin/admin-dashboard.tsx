"use client";

import { AppointmentManager } from "./appointment-manager";
import { DocumentManager } from "./document-manager";
import { OfficeSettings } from "./office-settings";

export function AdminDashboard() {
    return (
        <div className="mt-8 grid grid-cols-1 lg:grid-cols-2 gap-12 items-start">
            <div>
                <AppointmentManager />
            </div>
            <div className="space-y-12">
                <DocumentManager />
                <OfficeSettings />
            </div>
        </div>
    );
}
