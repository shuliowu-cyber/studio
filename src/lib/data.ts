
/**
 * Global in-memory storage for appointments created in the scheduler.
 * This is for demonstration purposes and will be cleared on page refresh.
 */
export let adminAppointmentsStore: any[] = [];

export type Office = {
  id: string;
  name: string;
  services: Service[];
};

export type Service = {
  id: string;
  name: string;
  requirements: string[];
};

export const offices: Office[] = [
  {
    id: "city-hall",
    name: "City Hall",
    services: [
      {
        id: "cedula",
        name: "Community Tax Certificate (Cedula)",
        requirements: ["Valid ID", "Accomplished Application Form"],
      },
      {
        id: "business-permit",
        name: "Business Permit Renewal",
        requirements: ["Previous Year's Permit", "DTI/SEC Registration", "Barangay Clearance"],
      },
      {
        id: "property-tax",
        name: "Real Property Tax Payment",
        requirements: ["Previous Tax Receipt", "Tax Declaration Number"],
      },
    ],
  },
  {
    id: "health-office",
    name: "City Health Office",
    services: [
      {
        id: "medical-cert",
        name: "Medical Certificate",
        requirements: ["Valid ID", "Request Slip"],
      },
      {
        id: "vaccination",
        name: "Vaccination Services",
        requirements: ["Vaccination Card (if available)", "Valid ID"],
      },
    ],
  },
  {
    id: "civil-registrar",
    name: "Civil Registrar's Office",
    services: [
        {
            id: 'birth-cert',
            name: 'Birth Certificate Application',
            requirements: ['Valid ID of applicant/parent', 'Hospital Record (if available)'],
        },
        {
            id: 'marriage-license',
            name: 'Marriage License Application',
            requirements: ['Birth Certificate', 'CENOMAR', 'Valid IDs'],
        }
    ]
  }
];

export const documentStatuses: Record<string, { status: string; updates: { date: string; description: string }[] }> = {
    "REF123456": {
        status: "Processing",
        updates: [
            { date: "2024-07-28", description: "Request submitted." },
            { date: "2024-07-29", description: "Documents under review." },
        ]
    },
    "REF654321": {
        status: "Ready for Pickup",
        updates: [
            { date: "2024-07-25", description: "Request submitted." },
            { date: "2024-07-26", description: "Request approved." },
            { date: "2024-07-27", description: "Document is now ready for pickup at Window 3." },
        ]
    },
    "REF987654": {
        status: "Completed",
        updates: [
            { date: "2024-07-20", description: "Request submitted." },
            { date: "2024-07-21", description: "Document ready for pickup." },
            { date: "2024-07-22", description: "Document claimed by owner." },
        ]
    }
};

export const adminRecords = [
    {
        id: 1,
        documentNumber: "T-12345",
        studentName: "Juan Dela Cruz",
        scheduledDate: "February 13th, 2026",
        status: "Ready for Pickup"
    },
    {
        id: 2,
        documentNumber: "REF-67890",
        studentName: "Maria Clara",
        scheduledDate: "February 13th, 2026",
        status: "Pending"
    },
    {
        id: 3,
        documentNumber: "TRK-11223",
        studentName: "Jose Rizal",
        scheduledDate: "February 14th, 2026",
        status: "Ready for Pickup"
    },
    {
        id: 4,
        documentNumber: "T-54321",
        studentName: "Andres Bonifacio",
        scheduledDate: "February 14th, 2026",
        status: "Pending"
    },
    {
        id: 5,
        documentNumber: "ARC-001",
        studentName: "Apolinario Mabini",
        scheduledDate: "February 10th, 2026",
        status: "Archived"
    }
];

export type PickupEvent = {
    date: string; // YYYY-MM-DD
    text: string;
    status: 'pending' | 'ready';
};

export const pickupEvents: PickupEvent[] = [
    { date: '2026-02-20', text: 'REF-67890', status: 'pending' },
    { date: '2026-02-20', text: 'T-12345 - Juc', status: 'ready' },
    { date: '2026-02-21', text: 'T-54321 - And', status: 'pending' },
    { date: '2026-02-21', text: 'TRK-11223 - Jo', status: 'ready' },
    { date: '2026-02-16', text: 'FULL-1 - Stude', status: 'pending' },
    { date: '2026-02-16', text: 'FULL-10 - Stud', status: 'pending' },
    { date: '2026-02-16', text: 'FULL-11 - Stud', status: 'pending' },
    { date: '2026-02-16', text: 'FULL-2 - Stud', status: 'pending' },
    { date: '2026-02-16', text: 'FULL-3 - Stud', status: 'pending' },
    { date: '2026-02-16', text: 'FULL-4 - Stud', status: 'pending' },
    { date: '2026-02-16', text: 'FULL-5 - Stud', status: 'pending' },
    { date: '2026-02-16', text: 'FULL-6 - Stud', status: 'pending' },
];

// Mock data for appointment availability, to be replaced by Firestore.
export const mockAvailability = {
    unavailableDates: [
        '2026-02-17', // Example holiday
        '2026-02-24', // Example maintenance day
        '2026-02-25', // Example another closed day
    ],
    timeSlots: ["09:00 AM", "10:00 AM", "11:00 AM", "01:00 PM", "02:00 PM"],
    maxAppointmentsPerSlot: 5, 
};
