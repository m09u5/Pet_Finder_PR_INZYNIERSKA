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

export interface UserRepository {
  findByEmail(email: string): Promise<User | null>;
  findById(id: string): Promise<User | null>;
  create(user: NewUser): Promise<User>;
}
