import { Landmark, FileText, Users, Stethoscope, DraftingCompass, HardHat, type LucideIcon } from 'lucide-react';

export type Service = {
    name: string;
    requirements: string[];
};

export type WorkingHours = {
    start: string; // "HH:mm"
    end: string; // "HH:mm"
    breakStart?: string; // "HH:mm"
    breakEnd?: string; // "HH:mm"
}

export type Office = {
    id: string;
    name: string;
    icon: LucideIcon;
    description: string;
    hours: string; // Display string
    workingHours: WorkingHours;
    services: Service[];
    emergency?: boolean;
    emergencyHours?: string;
};


export const governmentOffices: Office[] = [
  {
    id: 'mayor',
    name: "Mayor's Office",
    icon: Landmark,
    description: "Office of the Municipal Mayor for executive concerns and municipal governance.",
    hours: "Monday - Friday: 8:00 AM - 5:00 PM",
    workingHours: { start: "08:00", end: "17:00", breakStart: "12:00", breakEnd: "13:00"},
    services: [
      { name: "Business Permit", requirements: ["Valid ID", "Barangay Clearance", "Proof of Business"] },
      { name: "Complaint Desk", requirements: ["Affidavit of Complaint", "Valid ID"] }
    ]
  },
  {
    id: 'civil',
    name: "Municipal Civil Registrar Office",
    icon: FileText,
    description: "For birth, marriage, and death certificate applications and registrations.",
    hours: "Monday - Friday: 8:00 AM - 5:00 PM",
    workingHours: { start: "08:00", end: "17:00", breakStart: "12:00", breakEnd: "13:00"},
    services: [
      { name: "Birth Certificate", requirements: ["Valid ID", "Affidavit of Delay"] },
      { name: "Marriage Certificate", requirements: ["Valid ID", "Marriage Contract"] },
      { name: "Death Certificate", requirements: ["Valid ID", "Medical Certificate"] }
    ]
  },
  {
    id: 'mswd',
    name: "Municipal Social Welfare & Development",
    icon: Users,
    description: "Social services, financial assistance, and community development programs.",
    hours: "Monday - Friday: 8:00 AM - 5:00 PM",
    workingHours: { start: "08:00", end: "17:00", breakStart: "12:00", breakEnd: "13:00"},
    services: [
      { name: "Financial Assistance", requirements: ["Valid ID", "Barangay Indigency"] },
      { name: "Senior Citizen Benefits", requirements: ["Senior Citizen ID", "Valid ID"] }
    ]
  },
  {
    id: 'health',
    name: "Municipal Health Office",
    icon: Stethoscope,
    description: "Health services, medical consultations, and public health programs.",
    hours: "Monday - Friday: 8:00 AM - 5:00 PM",
    workingHours: { start: "08:00", end: "17:00", breakStart: "12:00", breakEnd: "13:00"},
    emergency: true,
    emergencyHours: "Emergency: 24/7",
    services: [
      { name: "Medical Consultation", requirements: ["Valid ID", "Health Card"] },
      { name: "Vaccination", requirements: ["Valid ID", "Vaccination Record"] }
    ]
  },
  {
    id: 'planning',
    name: "Municipal Planning & Development",
    icon: DraftingCompass,
    description: "Zoning, land use planning, and development permits and clearances.",
    hours: "Monday - Friday: 8:00 AM - 5:00 PM",
    workingHours: { start: "08:00", end: "17:00", breakStart: "12:00", breakEnd: "13:00"},
    services: [
      { name: "Zoning Clearance", requirements: ["Valid ID", "Land Title", "Survey Plan"] },
      { name: "Development Permit", requirements: ["Valid ID", "Building Plans", "Environmental Clearance"] }
    ]
  },
  {
    id: 'engineering',
    name: "Engineering Office",
    icon: HardHat,
    description: "Infrastructure projects, building permits, and engineering services.",
    hours: "Monday - Friday: 8:00 AM - 5:00 PM",
    workingHours: { start: "08:00", end: "17:00", breakStart: "12:00", breakEnd: "13:00"},
    services: [
      { name: "Building Permit", requirements: ["Valid ID", "Architectural Plans", "Structural Plans"] },
      { name: "Fencing Permit", requirements: ["Valid ID", "Lot Plan", "Barangay Clearance"] }
    ]
  }
];

    