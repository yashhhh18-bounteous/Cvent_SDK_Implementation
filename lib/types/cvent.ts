export interface Event {
  id: string;
  title: string;
  description: string;
  location: string;
  venueType: "hotel" | "cruise";
  startDate: string;
  endDate: string;
  capacity: number;
  featured: boolean;
  createdAt: string;
}

export interface Attendee {
  id: string;
  eventId: string;
  firstName: string;
  lastName: string;
  email: string;
  company?: string;
  admissionItemId?: string;
  createdAt: string;
}

export interface Contact {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  company?: string;
  createdAt: string;
}

export interface AdmissionItem {
  id: string;
  eventId: string;
  name: string;
  description: string;
  price?: number;
  currency?: string;
}

export type EventCreateInput = Pick<
  Event,
  "title" | "description" | "location" | "venueType" | "startDate" | "endDate" | "capacity"
> & {
  featured?: boolean;
};

export type AttendeeCreateInput = Pick<Attendee, "firstName" | "lastName" | "email"> & {
  company?: string;
  admissionItemId?: string;
};

export type ContactCreateInput = Pick<Contact, "firstName" | "lastName" | "email"> & {
  phone?: string;
  company?: string;
};

