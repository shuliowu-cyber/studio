import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import { PlaceHolderImages } from "@/lib/placeholder-images";

export default function Home() {
  const heroImage = PlaceHolderImages.find(p => p.id === 'hero-community');

  return (
    <div className="flex flex-col">
      <section className="w-full py-20 md:py-24 lg:py-28 xl:py-32 bg-background text-foreground" id="home">
        <div className="container mx-auto px-4 md:px-6">
          <div className="grid gap-6 lg:grid-cols-2 lg:gap-12 xl:gap-16 items-center">
            <div className="flex flex-col justify-center space-y-4 text-center lg:text-left">
              <div className="space-y-4">
                <h2 className="text-5xl font-bold tracking-tighter sm:text-6xl md:text-7xl lg:text-8xl/none font-headline">
                  SA MAHABANG PILA,<br />LINGAP ANG PAG-ASA!
                </h2>
                <p className="mx-auto max-w-[700px] text-muted-foreground md:text-xl lg:mx-0">
                  Easily book appointments, track your documents, and get the help you need from your local government — all in one place.
                </p>
              </div>
              <div className="flex flex-col gap-4 min-[400px]:flex-row justify-center lg:justify-start">
                <Button size="lg" className="hover:-translate-y-1 transition-transform" asChild>
                  <Link href="/schedule">
                    Get Started
                    <ArrowRight className="h-5 w-5" />
                  </Link>
                </Button>
              </div>
            </div>
            {heroImage && (
              <div className="flex justify-center items-center">
                <Image
                  src={heroImage.imageUrl}
                  alt={heroImage.description}
                  width={600}
                  height={400}
                  className="rounded-xl shadow-2xl object-cover"
                  data-ai-hint={heroImage.imageHint}
                />
              </div>
            )}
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
    </div>
  );
}
