import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { PlaceHolderImages } from "@/lib/placeholder-images";
import { ArrowRight, CalendarCheck, Search } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

export default function Home() {
  const heroImage = PlaceHolderImages.find(p => p.id === "hero-community");

  return (
    <div className="flex flex-col">
      <section className="w-full py-12 md:py-24 lg:py-32 xl:py-48 bg-secondary/50">
        <div className="container px-4 md:px-6">
          <div className="grid gap-6 lg:grid-cols-[1fr_400px] lg:gap-12 xl:grid-cols-[1fr_600px]">
            {heroImage && (
               <div className="relative mx-auto aspect-video overflow-hidden rounded-xl object-cover sm:w-full lg:order-last lg:aspect-square">
                <Image
                  src={heroImage.imageUrl}
                  alt={heroImage.description}
                  fill
                  className="object-cover"
                  data-ai-hint={heroImage.imageHint}
                />
               </div>
            )}
            <div className="flex flex-col justify-center space-y-4">
              <div className="space-y-2">
                <h1 className="text-3xl font-bold tracking-tighter sm:text-5xl xl:text-6xl/none font-headline">
                  Streamlining Public Service for You
                </h1>
                <p className="max-w-[600px] text-muted-foreground md:text-xl">
                  LINGAP Connect is your one-stop portal for local government services. Track your documents and schedule appointments with ease.
                </p>
              </div>
              <div className="flex flex-col gap-2 min-[400px]:flex-row">
                <Button asChild size="lg">
                  <Link href="/schedule">
                    Schedule an Appointment
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Link>
                </Button>
                <Button asChild variant="secondary" size="lg">
                  <Link href="/tracker">
                    Track a Document
                  </Link>
                </Button>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="w-full py-12 md:py-24 lg:py-32">
        <div className="container px-4 md:px-6">
          <div className="flex flex-col items-center justify-center space-y-4 text-center">
            <div className="space-y-2">
              <h2 className="text-3xl font-bold tracking-tighter sm:text-5xl font-headline">How It Works</h2>
              <p className="max-w-[900px] text-muted-foreground md:text-xl/relaxed lg:text-base/relaxed xl:text-xl/relaxed">
                Accessing government services has never been this simple. Our platform is designed to be intuitive and user-friendly.
              </p>
            </div>
          </div>
          <div className="mx-auto grid max-w-5xl items-start gap-8 sm:grid-cols-2 md:gap-12 lg:max-w-none lg:grid-cols-2 mt-12">
              <Card className="w-full transition-all hover:shadow-lg">
                <CardHeader>
                  <div className="flex items-center gap-4">
                    <div className="bg-primary/10 text-primary p-3 rounded-full">
                      <Search className="h-6 w-6"/>
                    </div>
                    <CardTitle>Document Tracker</CardTitle>
                  </div>
                </CardHeader>
                <CardContent>
                  <CardDescription>
                    Enter your reference number to get real-time updates on the status of your documents. No more waiting in long lines just for an update.
                  </CardDescription>
                  <Button asChild variant="link" className="px-0">
                    <Link href="/tracker">
                      Track Now <ArrowRight className="ml-2 h-4 w-4" />
                    </Link>
                  </Button>
                </CardContent>
              </Card>

              <Card className="w-full transition-all hover:shadow-lg">
                <CardHeader>
                  <div className="flex items-center gap-4">
                     <div className="bg-primary/10 text-primary p-3 rounded-full">
                       <CalendarCheck className="h-6 w-6"/>
                     </div>
                    <CardTitle>Online Pila (Queue)</CardTitle>
                  </div>
                </CardHeader>
                <CardContent>
                  <CardDescription>
                    Book your appointments online. Pick your preferred date and time, and get a confirmation instantly. Secure your spot without leaving your home.
                  </CardDescription>
                   <Button asChild variant="link" className="px-0">
                    <Link href="/schedule">
                      Book an Appointment <ArrowRight className="ml-2 h-4 w-4" />
                    </Link>
                  </Button>
                </CardContent>
              </Card>
          </div>
        </div>
      </section>
    </div>
  );
}
