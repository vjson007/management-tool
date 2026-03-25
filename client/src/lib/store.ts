import { useState, useCallback } from "react";
import type {
  ChitGroup, Member, Contribution, Auction,
  InsertChitGroup, InsertMember, InsertContribution, InsertAuction
} from "@shared/schema";

const KEYS = {
  chitGroups: "chitfund_groups",
  members: "chitfund_members",
  contributions: "chitfund_contributions",
  auctions: "chitfund_auctions",
};

function getFromStorage<T>(key: string): T[] {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function setToStorage<T>(key: string, data: T[]): void {
  localStorage.setItem(key, JSON.stringify(data));
}

function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

// ChitGroups
export function getChitGroups(): ChitGroup[] {
  return getFromStorage<ChitGroup>(KEYS.chitGroups);
}

export function saveChitGroup(data: InsertChitGroup): ChitGroup {
  const groups = getChitGroups();
  const group: ChitGroup = { ...data, id: generateId(), createdAt: new Date().toISOString() };
  groups.push(group);
  setToStorage(KEYS.chitGroups, groups);
  return group;
}

export function updateChitGroup(id: string, data: Partial<InsertChitGroup>): ChitGroup | null {
  const groups = getChitGroups();
  const idx = groups.findIndex(g => g.id === id);
  if (idx === -1) return null;
  groups[idx] = { ...groups[idx], ...data };
  setToStorage(KEYS.chitGroups, groups);
  return groups[idx];
}

export function deleteChitGroup(id: string): void {
  const groups = getChitGroups().filter(g => g.id !== id);
  setToStorage(KEYS.chitGroups, groups);
  const members = getMembers().filter(m => m.chitGroupId !== id);
  setToStorage(KEYS.members, members);
  const contributions = getContributions().filter(c => c.chitGroupId !== id);
  setToStorage(KEYS.contributions, contributions);
  const auctions = getAuctions().filter(a => a.chitGroupId !== id);
  setToStorage(KEYS.auctions, auctions);
}

// Members
export function getMembers(chitGroupId?: string): Member[] {
  const all = getFromStorage<Member>(KEYS.members);
  return chitGroupId ? all.filter(m => m.chitGroupId === chitGroupId) : all;
}

export function saveMember(data: InsertMember): Member {
  const members = getMembers();
  const member: Member = { ...data, id: generateId(), createdAt: new Date().toISOString() };
  members.push(member);
  setToStorage(KEYS.members, members);
  return member;
}

export function updateMember(id: string, data: Partial<InsertMember>): Member | null {
  const members = getMembers();
  const idx = members.findIndex(m => m.id === id);
  if (idx === -1) return null;
  members[idx] = { ...members[idx], ...data };
  setToStorage(KEYS.members, members);
  return members[idx];
}

export function deleteMember(id: string): void {
  const members = getMembers().filter(m => m.id !== id);
  setToStorage(KEYS.members, members);
  const contributions = getContributions().filter(c => c.memberId !== id);
  setToStorage(KEYS.contributions, contributions);
}

// Contributions
export function getContributions(chitGroupId?: string): Contribution[] {
  const all = getFromStorage<Contribution>(KEYS.contributions);
  return chitGroupId ? all.filter(c => c.chitGroupId === chitGroupId) : all;
}

export function saveContribution(data: InsertContribution): Contribution {
  const contribs = getContributions();
  const contribution: Contribution = { ...data, id: generateId(), createdAt: new Date().toISOString() };
  contribs.push(contribution);
  setToStorage(KEYS.contributions, contribs);
  return contribution;
}

export function updateContribution(id: string, data: Partial<InsertContribution>): Contribution | null {
  const contribs = getContributions();
  const idx = contribs.findIndex(c => c.id === id);
  if (idx === -1) return null;
  contribs[idx] = { ...contribs[idx], ...data };
  setToStorage(KEYS.contributions, contribs);
  return contribs[idx];
}

export function deleteContribution(id: string): void {
  const contribs = getContributions().filter(c => c.id !== id);
  setToStorage(KEYS.contributions, contribs);
}

// Auctions
export function getAuctions(chitGroupId?: string): Auction[] {
  const all = getFromStorage<Auction>(KEYS.auctions);
  return chitGroupId ? all.filter(a => a.chitGroupId === chitGroupId) : all;
}

export function saveAuction(data: InsertAuction): Auction {
  const auctions = getAuctions();
  const auction: Auction = { ...data, id: generateId(), createdAt: new Date().toISOString() };
  auctions.push(auction);
  setToStorage(KEYS.auctions, auctions);
  return auction;
}

export function updateAuction(id: string, data: Partial<InsertAuction>): Auction | null {
  const auctions = getAuctions();
  const idx = auctions.findIndex(a => a.id === id);
  if (idx === -1) return null;
  auctions[idx] = { ...auctions[idx], ...data };
  setToStorage(KEYS.auctions, auctions);
  return auctions[idx];
}

export function deleteAuction(id: string): void {
  const auctions = getAuctions().filter(a => a.id !== id);
  setToStorage(KEYS.auctions, auctions);
}

// Seed data
export function seedData(): void {
  const existing = getChitGroups();
  if (existing.length > 0) return;

  const now = new Date().toISOString();

  const group1: ChitGroup = {
    id: "group-1",
    name: "Lakshmi Chit Fund",
    totalAmount: 120000,
    monthlyContribution: 10000,
    duration: 12,
    startDate: "2025-01-01",
    status: "active",
    description: "Monthly savings chit for family members",
    createdAt: now,
  };
  const group2: ChitGroup = {
    id: "group-2",
    name: "Ganesh Gold Chit",
    totalAmount: 240000,
    monthlyContribution: 20000,
    duration: 12,
    startDate: "2025-03-01",
    status: "active",
    description: "Gold investment chit group",
    createdAt: now,
  };
  const group3: ChitGroup = {
    id: "group-3",
    name: "Saraswathi Mini Chit",
    totalAmount: 60000,
    monthlyContribution: 5000,
    duration: 12,
    startDate: "2024-06-01",
    status: "completed",
    description: "Small savings chit completed successfully",
    createdAt: now,
  };

  setToStorage(KEYS.chitGroups, [group1, group2, group3]);

  const members: Member[] = [
    { id: "mem-1", chitGroupId: "group-1", name: "Ravi Kumar", phone: "9876543210", email: "ravi@example.com", address: "Chennai, Tamil Nadu", status: "active", joinDate: "2025-01-01", createdAt: now },
    { id: "mem-2", chitGroupId: "group-1", name: "Priya Devi", phone: "9876543211", email: "priya@example.com", address: "Coimbatore, Tamil Nadu", status: "active", joinDate: "2025-01-01", createdAt: now },
    { id: "mem-3", chitGroupId: "group-1", name: "Suresh Babu", phone: "9876543212", address: "Madurai, Tamil Nadu", status: "active", joinDate: "2025-01-01", createdAt: now },
    { id: "mem-4", chitGroupId: "group-1", name: "Anitha Raj", phone: "9876543213", email: "anitha@example.com", status: "active", joinDate: "2025-01-15", createdAt: now },
    { id: "mem-5", chitGroupId: "group-2", name: "Vijay Shankar", phone: "9876543214", email: "vijay@example.com", address: "Bangalore, Karnataka", status: "active", joinDate: "2025-03-01", createdAt: now },
    { id: "mem-6", chitGroupId: "group-2", name: "Meena Krishnan", phone: "9876543215", status: "active", joinDate: "2025-03-01", createdAt: now },
    { id: "mem-7", chitGroupId: "group-3", name: "Karthik Raja", phone: "9876543216", email: "karthik@example.com", status: "inactive", joinDate: "2024-06-01", createdAt: now },
  ];
  setToStorage(KEYS.members, members);

  const contributions: Contribution[] = [
    { id: "con-1", chitGroupId: "group-1", memberId: "mem-1", month: 1, year: 2025, amount: 10000, paidDate: "2025-01-05", status: "paid", createdAt: now },
    { id: "con-2", chitGroupId: "group-1", memberId: "mem-2", month: 1, year: 2025, amount: 10000, paidDate: "2025-01-07", status: "paid", createdAt: now },
    { id: "con-3", chitGroupId: "group-1", memberId: "mem-3", month: 1, year: 2025, amount: 10000, paidDate: "2025-01-10", status: "paid", createdAt: now },
    { id: "con-4", chitGroupId: "group-1", memberId: "mem-4", month: 1, year: 2025, amount: 10000, status: "pending", createdAt: now },
    { id: "con-5", chitGroupId: "group-1", memberId: "mem-1", month: 2, year: 2025, amount: 10000, paidDate: "2025-02-05", status: "paid", createdAt: now },
    { id: "con-6", chitGroupId: "group-1", memberId: "mem-2", month: 2, year: 2025, amount: 10000, status: "overdue", createdAt: now },
    { id: "con-7", chitGroupId: "group-2", memberId: "mem-5", month: 3, year: 2025, amount: 20000, paidDate: "2025-03-08", status: "paid", createdAt: now },
    { id: "con-8", chitGroupId: "group-2", memberId: "mem-6", month: 3, year: 2025, amount: 20000, status: "pending", createdAt: now },
  ];
  setToStorage(KEYS.contributions, contributions);

  const auctions: Auction[] = [
    { id: "auc-1", chitGroupId: "group-1", winnerId: "mem-1", month: 1, year: 2025, auctionDate: "2025-01-15", totalPot: 40000, winningBid: 5000, amountReceived: 35000, notes: "First auction completed smoothly", createdAt: now },
    { id: "auc-2", chitGroupId: "group-1", winnerId: "mem-3", month: 2, year: 2025, auctionDate: "2025-02-15", totalPot: 40000, winningBid: 4000, amountReceived: 36000, createdAt: now },
    { id: "auc-3", chitGroupId: "group-2", winnerId: "mem-5", month: 3, year: 2025, auctionDate: "2025-03-20", totalPot: 40000, winningBid: 8000, amountReceived: 32000, createdAt: now },
  ];
  setToStorage(KEYS.auctions, auctions);
}
