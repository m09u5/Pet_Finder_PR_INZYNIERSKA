import type { UserRole } from "./enums";

export interface PublicUser {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  phone: string | null;
  role: UserRole;
  emailVerified: boolean;
  latitude: number | null;
  longitude: number | null;
  createdAt: string;
}
