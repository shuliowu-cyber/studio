"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { adminRecords as initialRecords } from "@/lib/data";
import { ArrowUpDown, Search, Plus, Check } from "lucide-react";
import { cn } from "@/lib/utils";
import { PickupCalendar } from "./pickup-calendar";
import { format } from "date-fns";

type Record = {
    id: number;
    documentNumber: string;
    studentName: string;
    scheduledDate: string;
    status: "Pending" | "Ready for Pickup" | "Archived";
};

export function AdminDashboard() {
    const [records, setRecords] = useState<Record[]>(initialRecords as Record[]);
    const [searchTerm, setSearchTerm] = useState("");

    const handleStatusChange = (recordId: number, newStatus: "Ready for Pickup" | "Archived") => {
        setRecords(records.map(r => r.id === recordId ? {...r, status: newStatus} : r));
    }

    const filteredRecords = records.filter(record => 
        record.studentName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        record.documentNumber.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const createGoogleCalendarLink = (record: Record) => {
        const eventDate = new Date(record.scheduledDate);
        if (isNaN(eventDate.getTime())) {
            return "#";
        }

        const startDateTime = new Date(eventDate);
        startDateTime.setHours(9, 0, 0, 0);
        
        const endDateTime = new Date(eventDate);
        endDateTime.setHours(10, 0, 0, 0);

        const toGoogleFormat = (date: Date) => format(date, "yyyyMMdd'T'HHmmss");

        const dates = `${toGoogleFormat(startDateTime)}/${toGoogleFormat(endDateTime)}`;
        
        const params = new URLSearchParams({
            action: 'TEMPLATE',
            text: `Document Pickup: ${record.studentName} (${record.documentNumber})`,
            details: `Scheduled pickup for document with reference number: ${record.documentNumber}.`,
            dates: dates,
        });

        return `https://calendar.google.com/calendar/render?${params.toString()}`;
    };

    const renderTable = (isActive: boolean) => {
        const tableRecords = filteredRecords.filter(r => {
            if (isActive) {
                return r.status === 'Pending' || r.status === 'Ready for Pickup';
            }
            return r.status === 'Archived';
        });
        
        return (
            <Card>
                <CardContent className="pt-0">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead className="w-[150px]">
                                    <Button variant="ghost">Document Number <ArrowUpDown className="ml-2 h-4 w-4" /></Button>
                                </TableHead>
                                <TableHead className="w-[250px]">
                                    <Button variant="ghost">Student Name <ArrowUpDown className="ml-2 h-4 w-4" /></Button>
                                </TableHead>
                                <TableHead>
                                     <Button variant="ghost">Status <ArrowUpDown className="ml-2 h-4 w-4" /></Button>
                                </TableHead>
                                <TableHead>
                                     <Button variant="ghost">Scheduled Date <ArrowUpDown className="ml-2 h-4 w-4" /></Button>
                                </TableHead>
                                <TableHead className="text-right">Actions</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {tableRecords.length > 0 ? tableRecords.map(record => (
                                <TableRow key={record.id}>
                                    <TableCell className="font-medium">{record.documentNumber}</TableCell>
                                    <TableCell className="font-medium">{record.studentName}</TableCell>
                                    <TableCell>
                                        <Badge 
                                            variant={record.status === 'Pending' ? 'destructive' : 'default'}
                                            className={cn('flex items-center w-fit', {
                                                'bg-green-600 text-primary-foreground hover:bg-green-700': record.status === 'Ready for Pickup',
                                            })}
                                        >
                                            {record.status === 'Ready for Pickup' && <Check className="mr-1 h-3 w-3" />}
                                            {record.status === 'Pending' && <span className="w-2 h-2 mr-2 rounded-full bg-white" />}
                                            {record.status}
                                        </Badge>
                                    </TableCell>
                                    <TableCell>
                                        {record.scheduledDate}
                                        <div><a href={createGoogleCalendarLink(record)} target="_blank" rel="noopener noreferrer" className="text-sm text-primary underline">View in Google Calendar</a></div>
                                    </TableCell>
                                    <TableCell className="text-right">
                                        {record.status === 'Pending' && <Button variant="outline" size="sm" onClick={() => handleStatusChange(record.id, 'Ready for Pickup')}>Ready for Pickup</Button>}
                                        {record.status === 'Ready for Pickup' && <Button variant="outline" size="sm" onClick={() => handleStatusChange(record.id, 'Archived')}>Clear/Archive</Button>}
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
        <div className="mt-8 space-y-8">
            <PickupCalendar />
            <div>
                <h2 className="text-2xl font-bold font-headline mb-4">Document Management</h2>
                <Tabs defaultValue="active">
                    <div className="flex justify-between items-center mb-4">
                        <TabsList>
                            <TabsTrigger value="active">Active</TabsTrigger>
                            <TabsTrigger value="archived">Archived</TabsTrigger>
                        </TabsList>
                        <div className="flex gap-2 items-center">
                            <div className="relative">
                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                                <Input 
                                    placeholder="Search..." 
                                    className="pl-10"
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                />
                            </div>
                            <Dialog>
                                <DialogTrigger asChild>
                                    <Button><Plus className="mr-2 h-4 w-4"/>Add Tracked Docs</Button>
                                </DialogTrigger>
                                <DialogContent>
                                    <DialogHeader>
                                        <DialogTitle>Add New Tracked Document</DialogTitle>
                                        <DialogDescription>This is a placeholder for a form to add a new document to track.</DialogDescription>
                                    </DialogHeader>
                                    <p className="py-4">Form fields for a new record would go here.</p>
                                </DialogContent>
                            </Dialog>
                        </div>
                    </div>
                    <TabsContent value="active">{renderTable(true)}</TabsContent>
                    <TabsContent value="archived">{renderTable(false)}</TabsContent>
                </Tabs>
            </div>
        </div>
    );
}
