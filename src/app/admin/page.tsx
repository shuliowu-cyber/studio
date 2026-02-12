'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useUser } from '@/firebase';
import { AdminDashboard } from "@/components/admin/admin-dashboard";
import { Loader2 } from 'lucide-react';

export default function AdminPage() {
    const { user, isUserLoading } = useUser();
    const router = useRouter();

    useEffect(() => {
        if (!isUserLoading) {
            if (!user || user.isAnonymous) {
                router.replace('/admin-login');
            }
        }
    }, [user, isUserLoading, router]);

    if (isUserLoading || !user || user.isAnonymous) {
        return (
            <div className="flex h-[calc(100vh-120px)] items-center justify-center">
                <Loader2 className="h-12 w-12 animate-spin text-primary" />
            </div>
        );
    }

    return (
        <div className="container mx-auto py-12 px-4 md:px-6">
            <div className="flex items-center gap-4">
                <h1 className="text-3xl font-bold tracking-tight font-headline">Admin Dashboard</h1>
            </div>
            <AdminDashboard />
        </div>
    );
}
