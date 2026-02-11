import { TrackerForm } from "@/components/tracker/tracker-form";

export default function TrackerPage() {
    return (
        <div className="container mx-auto py-12 px-4 md:px-6">
            <div className="mx-auto max-w-2xl text-center">
                <div className="inline-block rounded-lg bg-secondary px-3 py-1 text-sm">Document Status</div>
                <h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl font-headline">Track Your Request</h1>
                <p className="mt-4 text-lg text-muted-foreground">
                    Enter the reference number provided to you upon submission to check the latest status of your document.
                </p>
            </div>
            <div className="mx-auto mt-10 max-w-xl">
               <TrackerForm />
            </div>
        </div>
    );
}
