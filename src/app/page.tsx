"use client";

import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Landmark, FileText, HandCoins, Stethoscope, Gavel, HardHat, CalendarCheck, ShieldCheck } from "lucide-react";
import Link from "next/link";

export default function Home() {
  const [showHero, setShowHero] = useState(true);
  const [showSections, setShowSections] = useState(false);
  const officesRef = useRef<HTMLElement>(null);

  const handleGetStartedClick = () => {
    setShowHero(false);
    setShowSections(true);
  };

  return (
    <div className="flex flex-col">
      {showHero && (
        <>
          <section className="w-full py-16 md:py-24 lg:py-32 xl:py-48 bg-white text-foreground" id="home">
            <div className="container mx-auto px-4 md:px-6">
              <div className="flex flex-col items-center justify-center space-y-4 text-center">
                <div className="space-y-4">
                  <h2 className="text-5xl font-bold tracking-tighter sm:text-6xl md:text-7xl lg:text-8xl/none font-headline">
                    SA MAHABANG PILA, LINGAP ANG PAG-ASA!
                  </h2>
                  <p className="mx-auto max-w-[700px] text-muted-foreground md:text-xl">
                    Easily book appointments, track your documents, and get the help you need from your local government — all in one place.
                  </p>
                </div>
                <div className="flex flex-col gap-2 min-[400px]:flex-row">
                  <Button size="lg" className="hover:-translate-y-1 transition-transform" onClick={handleGetStartedClick}>
                    Get started
                  </Button>
                </div>
              </div>
            </div>
          </section>
          <section className="w-full py-12 md:py-24 lg:py-32 bg-secondary/5" id="about">
            <div className="container mx-auto px-4 md:px-6">
              <div className="flex flex-col items-center justify-center space-y-4 text-center">
                <div className="space-y-6">
                    <div className="space-y-3">
                        <h2 className="text-4xl font-bold tracking-tighter sm:text-5xl font-headline">About LINGAP</h2>
                        <div className="mx-auto w-24 h-1.5 bg-primary"></div>
                    </div>
                    <p className="mx-auto max-w-[900px] text-foreground font-semibold md:text-xl">
                    Your Bridge to Better Public Service
                    </p>
                    <div className="mx-auto max-w-[900px] text-muted-foreground space-y-4 md:text-lg text-justify">
                    <p>
                      LINGAP (which means "to care for" in Filipino) is a digital platform designed to bridge the gap between the citizens of Bulan and their local government. We believe that accessing public services should be simple, transparent, and respectful of your time.
                    </p>
                    <p>
                      Our mission is to empower every Bulaneño by providing a one-stop shop for essential services. From booking appointments for financial assistance to tracking the status of your important documents, LINGAP is here to make your life easier. We are committed to serving you with the care and efficiency you deserve.
                    </p>
                    </div>
                </div>
              </div>
            </div>
          </section>
        </>
      )}

      {showSections && (
        <>
          {/* Offices Section */}
          <section className="w-full py-12 md:py-24 lg:py-32 bg-secondary/5" id="offices" ref={officesRef}>
            <div className="container mx-auto px-4 md:px-6">
              <div className="flex flex-col items-center justify-center space-y-4 text-center mb-12">
                <div className="space-y-2">
                  <h2 className="text-3xl font-bold tracking-tighter sm:text-5xl font-headline">Government Offices & Agencies</h2>
                  <p className="mx-auto max-w-[900px] text-muted-foreground md:text-xl/relaxed lg:text-base/relaxed xl:text-xl/relaxed">
                    Connect with the right government offices for your needs
                  </p>
                </div>
              </div>
              <div className="mx-auto grid max-w-5xl grid-cols-1 gap-6 sm:grid-cols-2 lg:max-w-none lg:grid-cols-3 lg:gap-8">
                
                <Card className="flex flex-col transition-all duration-300 hover:-translate-y-1 shadow-lg">
                  <CardHeader className="flex flex-row items-center gap-4">
                    <Landmark className="h-8 w-8 text-primary" />
                    <CardTitle>Mayor's Office</CardTitle>
                  </CardHeader>
                  <CardContent className="flex flex-col flex-grow">
                    <p className="text-muted-foreground flex-grow">Office of the Municipal Mayor for executive concerns and municipal governance.</p>
                    <div className="mt-4 border-t pt-4 bg-muted/50 p-3 rounded-lg">
                      <h4 className="font-semibold">Office Hours</h4>
                      <p className="text-sm text-muted-foreground">Monday - Friday: 8:00 AM - 5:00 PM</p>
                    </div>
                  </CardContent>
                </Card>

                <Card className="flex flex-col transition-all duration-300 hover:-translate-y-1 shadow-lg">
                  <CardHeader className="flex flex-row items-center gap-4">
                    <FileText className="h-8 w-8 text-primary" />
                    <CardTitle>Municipal Civil Registrar Office</CardTitle>
                  </CardHeader>
                  <CardContent className="flex flex-col flex-grow">
                    <p className="text-muted-foreground flex-grow">For birth, marriage, and death certificate applications and registrations.</p>
                     <div className="mt-4 border-t pt-4 bg-muted/50 p-3 rounded-lg">
                      <h4 className="font-semibold">Office Hours</h4>
                      <p className="text-sm text-muted-foreground">Monday - Friday: 8:00 AM - 5:00 PM</p>
                    </div>
                  </CardContent>
                </Card>

                <Card className="flex flex-col transition-all duration-300 hover:-translate-y-1 shadow-lg">
                  <CardHeader className="flex flex-row items-center gap-4">
                    <HandCoins className="h-8 w-8 text-primary" />
                    <CardTitle>Municipal Social Welfare & Development</CardTitle>
                  </CardHeader>
                  <CardContent className="flex flex-col flex-grow">
                    <p className="text-muted-foreground flex-grow">Social services, financial assistance, and community development programs.</p>
                     <div className="mt-4 border-t pt-4 bg-muted/50 p-3 rounded-lg">
                      <h4 className="font-semibold">Office Hours</h4>
                      <p className="text-sm text-muted-foreground">Monday - Friday: 8:00 AM - 5:00 PM</p>
                    </div>
                  </CardContent>
                </Card>

                <Card className="flex flex-col transition-all duration-300 hover:-translate-y-1 shadow-lg">
                  <CardHeader className="flex flex-row items-center gap-4">
                    <Stethoscope className="h-8 w-8 text-primary" />
                    <CardTitle>Municipal Health Office</CardTitle>
                  </CardHeader>
                  <CardContent className="flex flex-col flex-grow">
                    <p className="text-muted-foreground flex-grow">Health services, medical consultations, and public health programs.</p>
                     <div className="mt-4 border-t pt-4 bg-muted/50 p-3 rounded-lg">
                      <h4 className="font-semibold">Office Hours</h4>
                      <p className="text-sm text-muted-foreground">Monday - Friday: 8:00 AM - 5:00 PM</p>
                      <p className="text-sm text-muted-foreground">Emergency: 24/7</p>
                    </div>
                  </CardContent>
                </Card>

                <Card className="flex flex-col transition-all duration-300 hover:-translate-y-1 shadow-lg">
                  <CardHeader className="flex flex-row items-center gap-4">
                    <Gavel className="h-8 w-8 text-primary" />
                    <CardTitle>Municipal Planning & Development</CardTitle>
                  </CardHeader>
                  <CardContent className="flex flex-col flex-grow">
                    <p className="text-muted-foreground flex-grow">Zoning, land use planning, and development permits and clearances.</p>
                     <div className="mt-4 border-t pt-4 bg-muted/50 p-3 rounded-lg">
                      <h4 className="font-semibold">Office Hours</h4>
                      <p className="text-sm text-muted-foreground">Monday - Friday: 8:00 AM - 5:00 PM</p>
                    </div>
                  </CardContent>
                </Card>

                <Card className="flex flex-col transition-all duration-300 hover:-translate-y-1 shadow-lg">
                  <CardHeader className="flex flex-row items-center gap-4">
                    <HardHat className="h-8 w-8 text-primary" />
                    <CardTitle>Engineering Office</CardTitle>
                  </CardHeader>
                  <CardContent className="flex flex-col flex-grow">
                    <p className="text-muted-foreground flex-grow">Infrastructure projects, building permits, and engineering services.</p>
                     <div className="mt-4 border-t pt-4 bg-muted/50 p-3 rounded-lg">
                      <h4 className="font-semibold">Office Hours</h4>
                      <p className="text-sm text-muted-foreground">Monday - Friday: 8:00 AM - 5:00 PM</p>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          </section>
          
          {/* Services Section */}
          <section className="w-full py-12 md:py-24 lg:py-32 bg-white" id="services">
            <div className="container mx-auto px-4 md:px-6">
              <div className="flex flex-col items-center justify-center space-y-4 text-center mb-12">
                <div className="space-y-2">
                  <h2 className="text-3xl font-bold tracking-tighter sm:text-5xl font-headline">Our Services</h2>
                  <p className="mx-auto max-w-[900px] text-muted-foreground md:text-xl/relaxed lg:text-base/relaxed xl:text-xl/relaxed">
                    Choose your service path for a more organized experience
                  </p>
                </div>
              </div>
              <div className="mx-auto grid max-w-5xl grid-cols-1 gap-6 sm:grid-cols-2 lg:max-w-none lg:grid-cols-3 lg:gap-8">
                <Card className="text-center flex flex-col items-center shadow-xl hover:-translate-y-2 transition-transform duration-300">
                  <CardHeader>
                    <div className="mx-auto bg-primary/10 text-primary p-4 rounded-full">
                      <CalendarCheck className="h-8 w-8" />
                    </div>
                  </CardHeader>
                  <CardContent className="flex flex-col flex-grow items-center">
                    <h3 className="text-xl font-bold mb-2">Appointment Booking</h3>
                    <p className="text-muted-foreground flex-grow">Schedule your government service appointments with ease. Choose from available time slots that work for you.</p>
                    <Button asChild className="mt-4" id="appointment-service-btn">
                      <Link href="/schedule">Book Appointment</Link>
                    </Button>
                  </CardContent>
                </Card>

                <Card className="text-center flex flex-col items-center shadow-xl hover:-translate-y-2 transition-transform duration-300">
                  <CardHeader>
                    <div className="mx-auto bg-primary/10 text-primary p-4 rounded-full">
                      <FileText className="h-8 w-8" />
                    </div>
                  </CardHeader>
                  <CardContent className="flex flex-col flex-grow items-center">
                    <h3 className="text-xl font-bold mb-2">Document Tracking</h3>
                    <p className="text-muted-foreground flex-grow">Track your document processing in real-time. Receive updates at every stage of your application.</p>
                    <Button asChild className="mt-4" id="document-service-btn">
                      <Link href="/tracker">Track Document</Link>
                    </Button>
                  </CardContent>
                </Card>
                
                <Card className="text-center flex flex-col items-center shadow-xl hover:-translate-y-2 transition-transform duration-300">
                  <CardHeader>
                    <div className="mx-auto bg-primary/10 text-primary p-4 rounded-full">
                      <ShieldCheck className="h-8 w-8" />
                    </div>
                  </CardHeader>
                  <CardContent className="flex flex-col flex-grow items-center">
                    <h3 className="text-xl font-bold mb-2">Secure Registration</h3>
                    <p className="text-muted-foreground flex-grow">Register securely with identity verification to protect against fraud and ensure your information is safe.</p>
                    <Button asChild className="mt-4" id="registration-service-btn">
                      <Link href="/schedule">Register Now</Link>
                    </Button>
                  </CardContent>
                </Card>
              </div>
            </div>
          </section>
        </>
      )}
    </div>
  );
}
