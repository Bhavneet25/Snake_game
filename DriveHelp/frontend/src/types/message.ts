import { User } from "./user";

export interface Message {
  _id: string;
  companyId: string;
  senderId: User | string; // senderId can be populated User or raw string ID
  text: string;
  createdAt: string;
  updatedAt?: string;
}
