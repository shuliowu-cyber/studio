import { AdminDashboard } from "@/components/admin/admin-dashboard";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { LogOut, Settings, User } from "lucide-react";
import Link from "next/link";

export default function AdminPage() {
    return (
        <div className="container mx-auto py-12 px-4 md:px-6">
            <div className="flex gap-12">
                <aside>
                    <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <Avatar className="h-12 w-12 cursor-pointer">
                                <AvatarImage src="https://picsum.photos/seed/admin-avatar/100/100" data-ai-hint="abstract avatar" />
                                <AvatarFallback>AD</AvatarFallback>
                            </Avatar>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="start">
                            <DropdownMenuLabel>My Account</DropdownMenuLabel>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem>
                                <User />
                                <span>Profile</span>
                            </DropdownMenuItem>
                            <DropdownMenuItem>
                                <Settings />
                                <span>Settings</span>
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem asChild>
                                <Link href="/admin-login">
                                    <LogOut />
                                    <span>Log out</span>
                                </Link>
                            </DropdownMenuItem>
                        </DropdownMenuContent>
                    </DropdownMenu>
                </aside>

                <div className="flex-1">
                    <div className="space-y-2">
                        <h1 className="text-3xl font-bold tracking-tight font-headline">Document Management</h1>
                    </div>
                    <AdminDashboard />
                </div>
            </div>
        </div>
    );
}
