"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { adminRecords as initialRecords } from "@/lib/data";
import { Archive, Bell, PlusCircle } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { EventSummaryTool } from "./event-summary-tool";

type Record = typeof initialRecords[0];

export function AdminDashboard() {
    const [records, setRecords] = useState<Record[]>(initialRecords);
    const { toast } = useToast();

    const sendNotification = (record: Record) => {
        setRecords(records.map(r => r.id === record.id ? {...r, status: "Ready for Pickup"} : r));
        toast({
            title: "Notification Sent!",
            description: `Applicant ${record.applicant} has been notified that their document is ready for pickup.`
        });
    }
    
    const archiveTask = (record: Record) => {
        setRecords(records.map(r => r.id === record.id ? {...r, status: "Archived"} : r));
         toast({
            title: "Task Archived",
            description: `Request ${record.refNumber} has been moved to archives.`
        });
    }

    const renderTable = (status: string) => {
        const filteredRecords = records.filter(r => status === 'Archived' ? r.status === 'Completed' || r.status === 'Archived' : r.status === status);
        
        return (
            <Card>
                <CardContent className="pt-6">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Ref Number</TableHead>
                                <TableHead>Applicant</TableHead>
                                <TableHead>Service</TableHead>
                                <TableHead>Date Submitted</TableHead>
                                <TableHead className="text-right">Actions</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {filteredRecords.length > 0 ? filteredRecords.map(record => (
                                <TableRow key={record.id}>
                                    <TableCell className="font-medium">{record.refNumber}</TableCell>
                                    <TableCell>{record.applicant}</TableCell>
                                    <TableCell>{record.service}</TableCell>
                                    <TableCell>{record.date}</TableCell>
                                    <TableCell className="text-right">
                                        {status === 'Processing' && <Button variant="outline" size="sm" onClick={() => sendNotification(record)}><Bell className="mr-2 h-4 w-4" />Notify</Button>}
                                        {status === 'Ready for Pickup' && <Button variant="outline" size="sm" onClick={() => archiveTask(record)}><Archive className="mr-2 h-4 w-4" />Archive</Button>}
                                    </TableCell>
                                </TableRow>
                            )) : (
                                <TableRow>
                                    <TableCell colSpan={5} className="text-center h-24">No records found.</TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>
        );
    }
    
    return (
        <div className="mt-8 space-y-4">
            <div className="flex justify-between items-center">
                <div />
                <div className="flex gap-2">
                    <EventSummaryTool />
                    <Dialog>
                        <DialogTrigger asChild>
                            <Button><PlusCircle className="mr-2 h-4 w-4"/>Add Record</Button>
                        </DialogTrigger>
                        <DialogContent>
                            <DialogHeader>
                                <DialogTitle>Add New Record</DialogTitle>
                                <DialogDescription>This is a placeholder for a form to add a new document request.</DialogDescription>
                            </DialogHeader>
                            <p className="py-4">Form fields for a new record would go here.</p>
                        </DialogContent>
                    </Dialog>
                </div>
            </div>
            <Tabs defaultValue="processing">
                <TabsList>
                    <TabsTrigger value="processing">Processing</TabsTrigger>
                    <TabsTrigger value="pickup">Ready for Pickup</TabsTrigger>
                    <TabsTrigger value="archived">Archived</TabsTrigger>
                </TabsList>
                <TabsContent value="processing">{renderTable("Processing")}</TabsContent>
                <TabsContent value="pickup">{renderTable("Ready for Pickup")}</TabsContent>
                <TabsContent value="archived">{renderTable("Archived")}</TabsContent>
            </Tabs>
        </div>
    );
}
