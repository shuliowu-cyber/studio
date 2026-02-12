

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

    
