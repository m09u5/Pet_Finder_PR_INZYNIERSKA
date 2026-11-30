import type { User } from "@prisma/client";
import type { UserRole } from "@pet-finder/shared";
import type { StoredImage } from "./image.repository";

export interface NewBreeding {
  id: string;
  name: string;
  description?: string;
  street: string;
  city: string;
  postalCode: string;
  logo?: StoredImage;
}

export interface NewUser {
  email: string;
  passwordHash: string;
  firstName: string;
  lastName: string;
  phone?: string;
  role: UserRole;
  breeding?: NewBreeding;
}

export interface UserProfile {
  firstName: string;
  lastName: string;
  phone: string | null;
}

export interface UserRepository {
  findByEmail(email: string): Promise<User | null>;
  findById(id: string): Promise<User | null>;
  create(user: NewUser): Promise<User>;
  updateProfile(id: string, profile: UserProfile): Promise<User>;
  becomeBreeder(id: string, breeding: NewBreeding): Promise<User>;
  delete(id: string): Promise<void>;
}
