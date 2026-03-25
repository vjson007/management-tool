import { getChitGroups, getMembers, getContributions, getAuctions, saveChitGroup, saveMember, saveContribution, saveAuction } from "./store";
import type { InsertChitGroup, InsertMember, InsertContribution, InsertAuction } from "@shared/schema";

// ─── Helpers ─────────────────────────────────────────────────────────────────

function downloadFile(content: string, filename: string, mimeType: string) {
  const blob = new Blob(["\uFEFF" + content], { type: mimeType }); // BOM for Excel UTF-8
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

function toCSV(rows: string[][]): string {
  return rows
    .map(row =>
      row.map(cell => {
        const str = cell == null ? "" : String(cell);
        if (str.includes(",") || str.includes('"') || str.includes("\n")) {
          return `"${str.replace(/"/g, '""')}"`;
        }
        return str;
      }).join(",")
    )
    .join("\n");
}

function parseCSV(text: string): string[][] {
  const lines: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let inQuotes = false;

  // Normalize line endings and strip BOM
  const cleaned = text.replace(/^\uFEFF/, "").replace(/\r\n/g, "\n").replace(/\r/g, "\n");

  for (let i = 0; i < cleaned.length; i++) {
    const ch = cleaned[i];
    if (inQuotes) {
      if (ch === '"' && cleaned[i + 1] === '"') {
        cell += '"';
        i++;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        cell += ch;
      }
    } else {
      if (ch === '"') {
        inQuotes = true;
      } else if (ch === ",") {
        row.push(cell.trim());
        cell = "";
      } else if (ch === "\n") {
        row.push(cell.trim());
        if (row.some(c => c !== "")) lines.push(row);
        row = [];
        cell = "";
      } else {
        cell += ch;
      }
    }
  }
  row.push(cell.trim());
  if (row.some(c => c !== "")) lines.push(row);
  return lines;
}

function timestamp(): string {
  return new Date().toISOString().slice(0, 10);
}

const MONTHS = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];

function monthNameToNumber(name: string): number {
  const idx = MONTHS.findIndex(m => m.toLowerCase() === name.toLowerCase());
  return idx >= 0 ? idx + 1 : parseInt(name) || 1;
}

// ─── CSV EXPORTS ─────────────────────────────────────────────────────────────

export function exportGroupsCSV() {
  const groups = getChitGroups();
  const rows: string[][] = [
    ["Group Name", "Total Amount (INR)", "Monthly Contribution (INR)", "Duration (months)", "Start Date", "Status", "Description", "Created At"],
    ...groups.map(g => [
      g.name,
      String(g.totalAmount),
      String(g.monthlyContribution),
      String(g.duration),
      g.startDate,
      g.status,
      g.description || "",
      g.createdAt,
    ]),
  ];
  downloadFile(toCSV(rows), `chitfund-groups-${timestamp()}.csv`, "text/csv;charset=utf-8;");
}

export function exportMembersCSV() {
  const members = getMembers();
  const groups = getChitGroups();
  const groupMap = Object.fromEntries(groups.map(g => [g.id, g.name]));

  const rows: string[][] = [
    ["Member Name", "Chit Group", "Phone", "Email", "Address", "Status", "Join Date", "Created At"],
    ...members.map(m => [
      m.name,
      groupMap[m.chitGroupId] || m.chitGroupId,
      m.phone || "",
      m.email || "",
      m.address || "",
      m.status,
      m.joinDate || "",
      m.createdAt,
    ]),
  ];
  downloadFile(toCSV(rows), `chitfund-members-${timestamp()}.csv`, "text/csv;charset=utf-8;");
}

export function exportContributionsCSV() {
  const contributions = getContributions();
  const members = getMembers();
  const groups = getChitGroups();
  const memberMap = Object.fromEntries(members.map(m => [m.id, m.name]));
  const groupMap = Object.fromEntries(groups.map(g => [g.id, g.name]));

  const rows: string[][] = [
    ["Member Name", "Chit Group", "Month", "Year", "Amount (INR)", "Paid Date", "Status", "Notes", "Created At"],
    ...contributions.map(c => [
      memberMap[c.memberId] || c.memberId,
      groupMap[c.chitGroupId] || c.chitGroupId,
      MONTHS[(c.month - 1)] || String(c.month),
      String(c.year),
      String(c.amount),
      c.paidDate || "",
      c.status,
      c.notes || "",
      c.createdAt,
    ]),
  ];
  downloadFile(toCSV(rows), `chitfund-contributions-${timestamp()}.csv`, "text/csv;charset=utf-8;");
}

export function exportAuctionsCSV() {
  const auctions = getAuctions();
  const members = getMembers();
  const groups = getChitGroups();
  const memberMap = Object.fromEntries(members.map(m => [m.id, m.name]));
  const groupMap = Object.fromEntries(groups.map(g => [g.id, g.name]));

  const rows: string[][] = [
    ["Chit Group", "Winner Name", "Month", "Year", "Auction Date", "Total Pot (INR)", "Winning Bid (INR)", "Amount Received (INR)", "Notes", "Created At"],
    ...auctions.map(a => [
      groupMap[a.chitGroupId] || a.chitGroupId,
      memberMap[a.winnerId] || a.winnerId,
      MONTHS[(a.month - 1)] || String(a.month),
      String(a.year),
      a.auctionDate || "",
      String(a.totalPot),
      String(a.winningBid),
      String(a.amountReceived),
      a.notes || "",
      a.createdAt,
    ]),
  ];
  downloadFile(toCSV(rows), `chitfund-auctions-${timestamp()}.csv`, "text/csv;charset=utf-8;");
}

// ─── JSON BACKUP / RESTORE ───────────────────────────────────────────────────

export function exportAllDataJSON() {
  const data = {
    exportedAt: new Date().toISOString(),
    version: "1.0",
    chitGroups: getChitGroups(),
    members: getMembers(),
    contributions: getContributions(),
    auctions: getAuctions(),
  };
  downloadFile(
    JSON.stringify(data, null, 2),
    `chitfund-backup-${timestamp()}.json`,
    "application/json"
  );
}

export function importDataFromJSON(file: File): Promise<{ success: boolean; message: string }> {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = JSON.parse(e.target?.result as string);
        if (!data.chitGroups || !data.members || !data.contributions || !data.auctions) {
          resolve({ success: false, message: "Invalid backup file. Missing required sections." });
          return;
        }
        localStorage.setItem("chitfund_groups", JSON.stringify(data.chitGroups));
        localStorage.setItem("chitfund_members", JSON.stringify(data.members));
        localStorage.setItem("chitfund_contributions", JSON.stringify(data.contributions));
        localStorage.setItem("chitfund_auctions", JSON.stringify(data.auctions));
        resolve({
          success: true,
          message: `Restored ${data.chitGroups.length} groups, ${data.members.length} members, ${data.contributions.length} contributions, ${data.auctions.length} auctions.`,
        });
      } catch {
        resolve({ success: false, message: "Could not read the file. Make sure it is a valid JSON backup." });
      }
    };
    reader.readAsText(file);
  });
}

// ─── CSV IMPORTS ─────────────────────────────────────────────────────────────

export type ImportResult = { success: boolean; imported: number; skipped: number; errors: string[] };

export function importGroupsFromCSV(file: File): Promise<ImportResult> {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const rows = parseCSV(e.target?.result as string);
        if (rows.length < 2) {
          resolve({ success: false, imported: 0, skipped: 0, errors: ["File is empty or has no data rows."] });
          return;
        }
        const [, ...dataRows] = rows; // skip header
        let imported = 0;
        let skipped = 0;
        const errors: string[] = [];

        for (let i = 0; i < dataRows.length; i++) {
          const [name, totalAmount, monthlyContribution, duration, startDate, status, description] = dataRows[i];
          if (!name) { skipped++; continue; }
          try {
            const group: InsertChitGroup = {
              name: name.trim(),
              totalAmount: parseFloat(totalAmount) || 0,
              monthlyContribution: parseFloat(monthlyContribution) || 0,
              duration: parseInt(duration) || 12,
              startDate: startDate?.trim() || new Date().toISOString().slice(0, 10),
              status: (["active","completed","pending"].includes(status?.toLowerCase()) ? status.toLowerCase() : "active") as InsertChitGroup["status"],
              description: description?.trim() || "",
            };
            saveChitGroup(group);
            imported++;
          } catch (err) {
            errors.push(`Row ${i + 2}: ${String(err)}`);
            skipped++;
          }
        }
        resolve({ success: true, imported, skipped, errors });
      } catch (err) {
        resolve({ success: false, imported: 0, skipped: 0, errors: [String(err)] });
      }
    };
    reader.readAsText(file);
  });
}

export function importMembersFromCSV(file: File): Promise<ImportResult> {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const rows = parseCSV(e.target?.result as string);
        if (rows.length < 2) {
          resolve({ success: false, imported: 0, skipped: 0, errors: ["File is empty or has no data rows."] });
          return;
        }
        const [, ...dataRows] = rows;
        const groups = getChitGroups();
        let imported = 0;
        let skipped = 0;
        const errors: string[] = [];

        for (let i = 0; i < dataRows.length; i++) {
          const [name, groupName, phone, email, address, status, joinDate] = dataRows[i];
          if (!name) { skipped++; continue; }
          const group = groups.find(g => g.name.toLowerCase().trim() === groupName?.toLowerCase().trim());
          if (!group) {
            errors.push(`Row ${i + 2}: Chit group "${groupName}" not found. Create the group first.`);
            skipped++;
            continue;
          }
          try {
            const member: InsertMember = {
              chitGroupId: group.id,
              name: name.trim(),
              phone: phone?.trim() || "",
              email: email?.trim() || undefined,
              address: address?.trim() || undefined,
              status: (status?.toLowerCase() === "inactive" ? "inactive" : "active") as InsertMember["status"],
              joinDate: joinDate?.trim() || new Date().toISOString().slice(0, 10),
            };
            saveMember(member);
            imported++;
          } catch (err) {
            errors.push(`Row ${i + 2}: ${String(err)}`);
            skipped++;
          }
        }
        resolve({ success: true, imported, skipped, errors });
      } catch (err) {
        resolve({ success: false, imported: 0, skipped: 0, errors: [String(err)] });
      }
    };
    reader.readAsText(file);
  });
}

export function importContributionsFromCSV(file: File): Promise<ImportResult> {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const rows = parseCSV(e.target?.result as string);
        if (rows.length < 2) {
          resolve({ success: false, imported: 0, skipped: 0, errors: ["File is empty or has no data rows."] });
          return;
        }
        const [, ...dataRows] = rows;
        const groups = getChitGroups();
        const members = getMembers();
        let imported = 0;
        let skipped = 0;
        const errors: string[] = [];

        for (let i = 0; i < dataRows.length; i++) {
          const [memberName, groupName, monthStr, yearStr, amountStr, paidDate, status, notes] = dataRows[i];
          if (!memberName) { skipped++; continue; }

          const group = groups.find(g => g.name.toLowerCase().trim() === groupName?.toLowerCase().trim());
          if (!group) {
            errors.push(`Row ${i + 2}: Chit group "${groupName}" not found.`);
            skipped++;
            continue;
          }
          const member = members.find(m =>
            m.name.toLowerCase().trim() === memberName?.toLowerCase().trim() &&
            m.chitGroupId === group.id
          );
          if (!member) {
            errors.push(`Row ${i + 2}: Member "${memberName}" not found in group "${groupName}".`);
            skipped++;
            continue;
          }
          try {
            const contribution: InsertContribution = {
              chitGroupId: group.id,
              memberId: member.id,
              month: monthNameToNumber(monthStr?.trim() || "1"),
              year: parseInt(yearStr) || new Date().getFullYear(),
              amount: parseFloat(amountStr) || 0,
              paidDate: paidDate?.trim() || undefined,
              status: (["paid","pending","overdue"].includes(status?.toLowerCase()) ? status.toLowerCase() : "pending") as InsertContribution["status"],
              notes: notes?.trim() || undefined,
            };
            saveContribution(contribution);
            imported++;
          } catch (err) {
            errors.push(`Row ${i + 2}: ${String(err)}`);
            skipped++;
          }
        }
        resolve({ success: true, imported, skipped, errors });
      } catch (err) {
        resolve({ success: false, imported: 0, skipped: 0, errors: [String(err)] });
      }
    };
    reader.readAsText(file);
  });
}

export function importAuctionsFromCSV(file: File): Promise<ImportResult> {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const rows = parseCSV(e.target?.result as string);
        if (rows.length < 2) {
          resolve({ success: false, imported: 0, skipped: 0, errors: ["File is empty or has no data rows."] });
          return;
        }
        const [, ...dataRows] = rows;
        const groups = getChitGroups();
        const members = getMembers();
        let imported = 0;
        let skipped = 0;
        const errors: string[] = [];

        for (let i = 0; i < dataRows.length; i++) {
          const [groupName, winnerName, monthStr, yearStr, auctionDate, totalPot, winningBid, amountReceived, notes] = dataRows[i];
          if (!groupName) { skipped++; continue; }

          const group = groups.find(g => g.name.toLowerCase().trim() === groupName?.toLowerCase().trim());
          if (!group) {
            errors.push(`Row ${i + 2}: Chit group "${groupName}" not found.`);
            skipped++;
            continue;
          }
          const winner = members.find(m =>
            m.name.toLowerCase().trim() === winnerName?.toLowerCase().trim() &&
            m.chitGroupId === group.id
          );
          if (!winner) {
            errors.push(`Row ${i + 2}: Winner "${winnerName}" not found in group "${groupName}".`);
            skipped++;
            continue;
          }
          try {
            const auction: InsertAuction = {
              chitGroupId: group.id,
              winnerId: winner.id,
              month: monthNameToNumber(monthStr?.trim() || "1"),
              year: parseInt(yearStr) || new Date().getFullYear(),
              auctionDate: auctionDate?.trim() || new Date().toISOString().slice(0, 10),
              totalPot: parseFloat(totalPot) || 0,
              winningBid: parseFloat(winningBid) || 0,
              amountReceived: parseFloat(amountReceived) || 0,
              notes: notes?.trim() || undefined,
            };
            saveAuction(auction);
            imported++;
          } catch (err) {
            errors.push(`Row ${i + 2}: ${String(err)}`);
            skipped++;
          }
        }
        resolve({ success: true, imported, skipped, errors });
      } catch (err) {
        resolve({ success: false, imported: 0, skipped: 0, errors: [String(err)] });
      }
    };
    reader.readAsText(file);
  });
}
