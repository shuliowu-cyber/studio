"use client";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { AppointmentManager } from "./appointment-manager";
import { DocumentManager } from "./document-manager";
import { OfficeSettings } from "./office-settings";
import { CalendarCheck, FileCog, Settings } from "lucide-react";

export function AdminDashboard() {
    return (
        <div className="mt-6">
            <Tabs defaultValue="appointments" className="w-full">
                <TabsList className="grid w-full grid-cols-3 h-12">
                    <TabsTrigger value="appointments" className="text-sm">
                        <CalendarCheck className="mr-2 h-5 w-5" />
                        Appointments
                    </TabsTrigger>
                    <TabsTrigger value="settings" className="text-sm">
                        <Settings className="mr-2 h-5 w-5" />
                        Settings
                    </TabsTrigger>
                    <TabsTrigger value="documents" className="text-sm">
                        <FileCog className="mr-2 h-5 w-5" />
                        Document Tracking
                    </TabsTrigger>
                </TabsList>
                <TabsContent value="appointments" className="mt-6">
                    <AppointmentManager />
                </TabsContent>
                <TabsContent value="documents" className="mt-6">
                    <DocumentManager />
                </TabsContent>
                <TabsContent value="settings" className="mt-6">
                    <OfficeSettings />
                </TabsContent>
            </Tabs>
        </div>
    );
}
