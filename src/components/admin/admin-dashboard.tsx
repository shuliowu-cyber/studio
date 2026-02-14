"use client";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { AppointmentManager } from "./appointment-manager";
import { DocumentManager } from "./document-manager";
import { OfficeSettings } from "./office-settings";
import { CalendarCheck, FileText, Settings, History } from "lucide-react";
import { DocumentTracker } from "./document-tracker";

export function AdminDashboard() {
    return (
        <div className="mt-6">
            <Tabs defaultValue="appointments" className="w-full">
                <TabsList className="grid w-full grid-cols-4 h-12">
                    <TabsTrigger value="appointments" className="text-sm">
                        <CalendarCheck className="mr-2 h-6 w-6" />
                        Appointments
                    </TabsTrigger>
                    <TabsTrigger value="documents" className="text-sm">
                        <FileText className="mr-2 h-6 w-6" />
                        Document Management
                    </TabsTrigger>
                    <TabsTrigger value="settings" className="text-sm">
                        <Settings className="mr-2 h-6 w-6" />
                        Settings
                    </TabsTrigger>
                     <TabsTrigger value="document-tracking" className="text-sm">
                        <History className="mr-2 h-6 w-6" />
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
                <TabsContent value="document-tracking" className="mt-6">
                    <DocumentTracker />
                </TabsContent>
            </Tabs>
        </div>
    );
}
