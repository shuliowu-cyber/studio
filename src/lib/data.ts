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
        refNumber: "REF123456",
        applicant: "Juan Dela Cruz",
        service: "Business Permit Renewal",
        date: "2024-07-28",
        status: "Processing"
    },
    {
        id: 2,
        refNumber: "REF654321",
        applicant: "Maria Clara",
        service: "Medical Certificate",
        date: "2024-07-25",
        status: "Ready for Pickup"
    },
    {
        id: 3,
        refNumber: "REF987654",
        applicant: "Jose Rizal",
        service: "Birth Certificate Application",
        date: "2024-07-20",
        status: "Completed"
    }
];
