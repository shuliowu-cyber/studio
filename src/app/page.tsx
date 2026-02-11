import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Landmark, FileText, HandCoins, Stethoscope, Gavel, HardHat } from "lucide-react";
import Link from "next/link";

export default function Home() {

  return (
    <div className="flex flex-col">
      <section className="w-full py-20 md:py-28 lg:py-32 xl:py-40 bg-white text-foreground" id="home">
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
              <Button size="lg" className="hover:-translate-y-1 transition-transform" asChild>
                <Link href="/schedule">Get started</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      <section className="w-full py-16 md:py-24 bg-background" id="about">
        <div className="container mx-auto px-4 md:px-6">
          <div className="grid items-center gap-6 lg:grid-cols-2 lg:gap-12">
            <div className="space-y-4 text-center lg:text-left">
              <div className="inline-block rounded-lg bg-secondary px-3 py-1 text-sm font-medium">About LINGAP</div>
                <div className="space-y-2">
                    <div className="w-24 h-1.5 bg-primary rounded-full" />
                    <h2 className="text-3xl font-bold tracking-tighter sm:text-5xl font-headline">Your Bridge to Better Public Service</h2>
                </div>
              <p className="max-w-[600px] text-muted-foreground md:text-xl/relaxed lg:text-base/relaxed xl:text-xl/relaxed mx-auto lg:mx-0">
                LINGAP (which means "to care for" in Filipino) is a digital platform designed to bridge the gap between the citizens of Bulan and their local government. We believe that accessing public services should be simple, transparent, and respectful of your time.
              </p>
              <p className="max-w-[600px] text-muted-foreground md:text-xl/relaxed lg:text-base/relaxed xl:text-xl/relaxed mx-auto lg:mx-0">
                Our mission is to empower every Bulaneño by providing a one-stop shop for essential services. From booking appointments for financial assistance to tracking the status of your important documents, LINGAP is here to make your life easier. We are committed to serving you with the care and efficiency you deserve.
              </p>
            </div>
          </div>
        </div>
      </section>

    </div>
  );
}
