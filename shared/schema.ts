import { z } from "zod";

export type ChitGroupStatus = "active" | "completed" | "pending";
export type PaymentStatus = "paid" | "pending" | "overdue";
export type MemberStatus = "active" | "inactive";

export interface ChitGroup {
  id: string;
  name: string;
  totalAmount: number;
  monthlyContribution: number;
  duration: number;
  startDate: string;
  status: ChitGroupStatus;
  description?: string;
  createdAt: string;
}

export interface Member {
  id: string;
  chitGroupId: string;
  name: string;
  phone: string;
  email?: string;
  address?: string;
  status: MemberStatus;
  joinDate: string;
  createdAt: string;
}

export interface Contribution {
  id: string;
  chitGroupId: string;
  memberId: string;
  month: number;
  year: number;
  amount: number;
  paidDate?: string;
  status: PaymentStatus;
  notes?: string;
  createdAt: string;
}

export interface Auction {
  id: string;
  chitGroupId: string;
  winnerId: string;
  month: number;
  year: number;
  auctionDate: string;
  totalPot: number;
  winningBid: number;
  amountReceived: number;
  notes?: string;
  createdAt: string;
}

export const chitGroupSchema = z.object({
  name: z.string().min(1, "Name is required"),
  totalAmount: z.number().min(1, "Total amount must be positive"),
  monthlyContribution: z.number().min(1, "Monthly contribution must be positive"),
  duration: z.number().min(1, "Duration must be at least 1 month"),
  startDate: z.string().min(1, "Start date is required"),
  status: z.enum(["active", "completed", "pending"]),
  description: z.string().optional(),
});

export const memberSchema = z.object({
  chitGroupId: z.string().min(1, "Chit group is required"),
  name: z.string().min(1, "Name is required"),
  phone: z.string().min(1, "Phone is required"),
  email: z.string().email().optional().or(z.literal("")),
  address: z.string().optional(),
  status: z.enum(["active", "inactive"]),
  joinDate: z.string().min(1, "Join date is required"),
});

export const contributionSchema = z.object({
  chitGroupId: z.string().min(1, "Chit group is required"),
  memberId: z.string().min(1, "Member is required"),
  month: z.number().min(1).max(12),
  year: z.number().min(2020),
  amount: z.number().min(0),
  paidDate: z.string().optional(),
  status: z.enum(["paid", "pending", "overdue"]),
  notes: z.string().optional(),
});

export const auctionSchema = z.object({
  chitGroupId: z.string().min(1, "Chit group is required"),
  winnerId: z.string().min(1, "Winner is required"),
  month: z.number().min(1).max(12),
  year: z.number().min(2020),
  auctionDate: z.string().min(1, "Auction date is required"),
  totalPot: z.number().min(0),
  winningBid: z.number().min(0),
  amountReceived: z.number().min(0),
  notes: z.string().optional(),
});

export type InsertChitGroup = z.infer<typeof chitGroupSchema>;
export type InsertMember = z.infer<typeof memberSchema>;
export type InsertContribution = z.infer<typeof contributionSchema>;
export type InsertAuction = z.infer<typeof auctionSchema>;
