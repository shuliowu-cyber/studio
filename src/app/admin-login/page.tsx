'use client';

import { useState, useEffect, FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { AlertTriangle, Loader2 } from "lucide-react";
import { useFirebase, useUser } from "@/firebase";
import { signInWithEmailAndPassword } from "firebase/auth";
import { useToast } from "@/hooks/use-toast";


export default function AdminLoginPage() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    
    const { auth } = useFirebase();
    const { user, isUserLoading } = useUser();
    const router = useRouter();
    const { toast } = useToast();

    useEffect(() => {
        if (!isUserLoading && user && !user.isAnonymous) {
            router.replace('/admin');
        }
    }, [user, isUserLoading, router]);

    const handleLogin = async (e: FormEvent) => {
        e.preventDefault();
        if (!auth) return;
        setIsLoading(true);

        try {
            await signInWithEmailAndPassword(auth, email, password);
            toast({
                title: "Login Successful",
                description: "Redirecting to dashboard...",
            });
            router.replace('/admin');
        } catch (error: any) {
            let errorMessage = "An unknown error occurred.";
            if (error.code) {
                switch (error.code) {
                    case 'auth/user-not-found':
                    case 'auth/wrong-password':
                    case 'auth/invalid-credential':
                        errorMessage = 'Invalid email or password. Please try again.';
                        break;
                    case 'auth/invalid-email':
                        errorMessage = 'Please enter a valid email address.';
                        break;
                    default:
                        errorMessage = 'Failed to log in. Please try again later.';
                        break;
                }
            }
             toast({
                variant: "destructive",
                title: "Login Failed",
                description: errorMessage,
            });
        } finally {
            setIsLoading(false);
        }
    };
    
    if (isUserLoading || (user && !user.isAnonymous)) {
        return (
            <div className="flex h-screen items-center justify-center">
                <Loader2 className="h-12 w-12 animate-spin text-primary" />
            </div>
        );
    }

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
                        <form onSubmit={handleLogin} className="space-y-4">
                            <div className="space-y-2">
                                <Label htmlFor="email">Admin Email</Label>
                                <Input id="email" type="email" placeholder="admin@example.com" required value={email} onChange={(e) => setEmail(e.target.value)} />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="password">Password</Label>
                                <Input id="password" type="password" placeholder="••••••••" required value={password} onChange={(e) => setPassword(e.target.value)} />
                            </div>
                            <Button type="submit" className="w-full" disabled={isLoading}>
                               {isLoading ? <Loader2 className="animate-spin" /> : 'Secure Login'}
                            </Button>
                        </form>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
