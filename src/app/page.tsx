import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowRight, FireExtinguisher, HeartPulse, PhoneCall, Shield, ShieldAlert } from "lucide-react";
import Link from "next/link";

export default function Home() {
  const hotlines = [
    {
      name: "Emergency Medical",
      number: "(056) 211-1111",
      description: "Ambulance and medical emergencies",
      icon: HeartPulse,
      href: "tel:0562111111"
    },
    {
      name: "Fire Department",
      number: "(056) 211-2222",
      description: "Fire emergencies and rescue operations",
      icon: FireExtinguisher,
      href: "tel:0562112222"
    },
    {
      name: "Police Station",
      number: "(056) 211-3333",
      description: "Police assistance and crime reporting",
      icon: Shield,
      href: "tel:0562113333"
    },
    {
      name: "MDRRMO",
      number: "(056) 211-4444",
      description: "Disaster response and management",
      icon: ShieldAlert,
      href: "tel:0562114444"
    }
  ];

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
              <Button size="lg" className="rounded-full hover:-translate-y-1 transition-transform" asChild>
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

      <section className="w-full py-16 md:py-24 bg-background" id="hotlines">
        <div className="container mx-auto px-4 md:px-6">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-bold tracking-tighter sm:text-4xl md:text-5xl font-headline mb-4">
              Emergency Hotlines
            </h2>
            <p className="max-w-2xl mx-auto text-muted-foreground md:text-lg">
              Immediate assistance available 24/7 for emergencies in Bulan.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {hotlines.map((hotline) => {
              const Icon = hotline.icon;
              return (
                <Card key={hotline.name} className="flex flex-col text-center items-center hover:shadow-lg transition-shadow">
                  <CardHeader>
                    <div className="mx-auto bg-primary/10 rounded-full p-4 w-fit mb-2">
                       <Icon className="h-8 w-8 text-primary" />
                    </div>
                    <CardTitle className="text-xl">{hotline.name}</CardTitle>
                  </CardHeader>
                  <CardContent className="flex flex-col flex-grow items-center">
                    <a href={hotline.href} className="text-2xl font-bold text-foreground hover:text-primary transition-colors">
                      {hotline.number}
                    </a>
                    <p className="text-muted-foreground mt-2 text-sm flex-grow">{hotline.description}</p>
                  </CardContent>
                </Card>
              );
            })}
          </div>
          <div className="mt-12 text-center">
            <a href="tel:911" className="inline-flex items-center justify-center rounded-full bg-destructive px-6 py-3 text-lg font-bold text-destructive-foreground transition-transform hover:scale-105">
              <PhoneCall className="mr-3 h-6 w-6" />
              Call National Emergency: 911
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}
