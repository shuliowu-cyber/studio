import { AppointmentScheduler } from "@/components/schedule/appointment-scheduler";

export default function SchedulePage() {
    return (
        <div className="container mx-auto py-12 px-4 md:px-6">
            <div className="mx-auto mt-10 w-full">
               <AppointmentScheduler />
            </div>
        </div>
    );
}
