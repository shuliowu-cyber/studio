import { AppointmentScheduler } from "@/components/schedule/appointment-scheduler";

export default function SchedulePage() {
    return (
        <div className="container mx-auto py-12 px-4 md:px-6">
            <div className="mx-auto max-w-3xl text-center">
                <div className="inline-block rounded-lg bg-secondary px-3 py-1 text-sm">Online Pila</div>
                <h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl font-headline">Schedule an Appointment</h1>
                <p className="mt-4 text-lg text-muted-foreground">
                   Book your visit to a local government office in a few simple steps. Avoid long queues and save time.
                </p>
            </div>
            <div className="mx-auto mt-10 max-w-3xl">
               <AppointmentScheduler />
            </div>
        </div>
    );
}
