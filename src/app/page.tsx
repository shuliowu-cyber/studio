import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowRight, FireExtinguisher, HeartPulse, Shield, ShieldAlert } from "lucide-react";
import Link from "next/link";

export default function Home() {
  return (
    <div className="flex flex-col">
      <section className="w-full py-20 md:py-24 lg:py-28 xl:py-32 bg-background text-foreground" id="home">
        <div className="container mx-auto px-4 md:px-6">
          <div className="flex flex-col items-center space-y-8 text-center">
            <div className="space-y-4">
              <h2 className="text-5xl font-bold tracking-tighter sm:text-6xl md:text-7xl lg:text-8xl/none font-headline">
                SA MAHABANG PILA,<br />LINGAP ANG PAG-ASA!
              </h2>
              <p className="mx-auto max-w-[700px] text-muted-foreground md:text-xl">
                Easily book appointments, track your documents, and get the help you need from your local government — all in one place.
              </p>
            </div>
            <div className="flex flex-col gap-4 min-[400px]:flex-row justify-center">
              <Button size="lg" className="rounded-lg hover:-translate-y-1 transition-transform" asChild>
                <Link href="/schedule">
                  Get Started
                  <ArrowRight className="h-5 w-5" />
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      <section className="w-full py-16 md:py-24 bg-muted" id="about">
        <div className="container mx-auto px-4 md:px-6 text-center">
            <h2 className="text-4xl font-bold tracking-tighter sm:text-4xl md:text-5xl font-headline mb-4">
              About LINGAP
            </h2>
            <div className="w-24 h-1.5 bg-primary rounded-full mx-auto mb-8" />
            <div className="max-w-3xl mx-auto space-y-6">
              <h3 className="text-lg font-semibold sm:text-xl">
                Your Bridge to Better Public Service
              </h3>
              <div className="space-y-4 text-muted-foreground text-sm leading-relaxed">
                <p>
                  LINGAP (which means “to care for” in Filipino) is a digital platform designed to bridge the gap between the
                  citizens of Bulan and their local government. We believe that accessing public services should be simple,
                  transparent, and respectful of your time.
                </p>
                <p>
                  Our mission is to empower every Bulaneño by providing a one-stop-shop for essential services. From
                  booking appointments for financial assistance to tracking the status of your important documents, LINGAP
                  is here to make your life easier. We are committed to serving you with the care and efficiency you deserve.
                </p>
              </div>
            </div>
          </div>
      </section>
      <section className="w-full py-16 md:py-24 bg-background text-foreground" id="hotlines">
        <div className="container mx-auto px-4 md:px-6">
          <div className="flex flex-col items-center space-y-6 text-center">
            <h2 className="text-4xl font-bold tracking-tighter sm:text-4xl md:text-5xl font-headline">
              Emergency Hotlines
            </h2>
            <p className="max-w-2xl text-muted-foreground md:text-lg">
              Immediate assistance available 24/7 for emergencies in Bulan.
            </p>
          </div>
          <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4 max-w-5xl mx-auto">
            <Card>
              <CardHeader className="items-center">
                <HeartPulse className="h-10 w-10 text-primary" />
                <CardTitle>Emergency Medical</CardTitle>
              </CardHeader>
              <CardContent className="text-center">
                <p className="text-2xl font-bold tracking-tight">(056) 211-1111</p>
                <p className="text-sm text-muted-foreground mt-1">Ambulance and medical emergencies</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="items-center">
                <FireExtinguisher className="h-10 w-10 text-primary" />
                <CardTitle>Fire Department</CardTitle>
              </CardHeader>
              <CardContent className="text-center">
                <p className="text-2xl font-bold tracking-tight">(056) 211-2222</p>
                <p className="text-sm text-muted-foreground mt-1">Fire emergencies and rescue operations</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="items-center">
                <Shield className="h-10 w-10 text-primary" />
                <CardTitle>Police Station</CardTitle>
              </CardHeader>
              <CardContent className="text-center">
                <p className="text-2xl font-bold tracking-tight">(056) 211-3333</p>
                <p className="text-sm text-muted-foreground mt-1">Police assistance and crime reporting</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="items-center">
                <ShieldAlert className="h-10 w-10 text-primary" />
                <CardTitle>MDRRMO</CardTitle>
              </CardHeader>
              <CardContent className="text-center">
                <p className="text-2xl font-bold tracking-tight">(056) 211-4444</p>
                <p className="text-sm text-muted-foreground mt-1">Disaster response and management</p>
              </CardContent>
            </Card>
          </div>
          <div className="mt-12 text-center">
            <p className="text-lg font-semibold">
              For nationwide emergencies, call: <a href="tel:911" className="text-primary font-bold hover:underline">911</a>
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
