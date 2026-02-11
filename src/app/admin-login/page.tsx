import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { AlertTriangle } from "lucide-react";
import Link from "next/link";

export default function AdminLoginPage() {
    return (
        <div className="container mx-auto flex min-h-[calc(100vh-120px)] items-center justify-center py-12 px-4 md:px-6">
            <div className="mx-auto w-full max-w-md space-y-6">
                 <Alert variant="destructive" className="bg-amber-500/10 border-amber-500 text-amber-700 [&>svg]:text-amber-700">
                    <AlertTriangle className="h-4 w-4" />
                    <AlertTitle className="font-bold">CAUTION: AUTHORIZED PERSONNEL ONLY.</AlertTitle>
                    <AlertDescription>
                        Access to this area is restricted to administrators. Unauthorized login attempts are monitored.
                    </AlertDescription>
                </Alert>
                <Card>
                    <CardHeader className="text-center">
                        <CardTitle className="text-2xl font-bold font-headline">Admin Secure Login</CardTitle>
                        <CardDescription>Enter your credentials to access the dashboard.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <form className="space-y-4">
                            <div className="space-y-2">
                                <Label htmlFor="username">Admin Username</Label>
                                <Input id="username" type="text" placeholder="username" required />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="password">Password</Label>
                                <Input id="password" type="password" placeholder="••••••••" required />
                            </div>
                            <Button type="submit" className="w-full" asChild>
                               <Link href="/admin">Secure Login</Link>
                            </Button>
                        </form>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
