import { AdminDashboard } from "@/components/admin/admin-dashboard";

export default function AdminPage() {
    return (
        <div className="container mx-auto py-12 px-4 md:px-6">
            <div className="mx-auto max-w-7xl">
                 <div className="space-y-2">
                    <h1 className="text-3xl font-bold tracking-tight font-headline">Admin Dashboard</h1>
                    <p className="text-muted-foreground">
                        Manage document requests and appointments.
                    </p>
                </div>
               <AdminDashboard />
            </div>
        </div>
    );
}
