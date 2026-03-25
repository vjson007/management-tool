import { getChitGroups, getMembers, getContributions, getAuctions } from "./store";

function downloadFile(content: string, filename: string, mimeType: string) {
  const blob = new Blob([content], { type: mimeType });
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

function timestamp(): string {
  return new Date().toISOString().slice(0, 10);
}

export function exportGroupsCSV() {
  const groups = getChitGroups();
  const rows: string[][] = [
    ["Group Name", "Total Amount (₹)", "Monthly Contribution (₹)", "Duration (months)", "Start Date", "Status", "Description", "Created At"],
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

  const MONTHS = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];

  const rows: string[][] = [
    ["Member Name", "Chit Group", "Month", "Year", "Amount (₹)", "Paid Date", "Status", "Notes", "Created At"],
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

  const MONTHS = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];

  const rows: string[][] = [
    ["Chit Group", "Winner Name", "Month", "Year", "Auction Date", "Total Pot (₹)", "Winning Bid (₹)", "Amount Received (₹)", "Notes", "Created At"],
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
          resolve({ success: false, message: "Invalid backup file format." });
          return;
        }
        localStorage.setItem("chitfund_groups", JSON.stringify(data.chitGroups));
        localStorage.setItem("chitfund_members", JSON.stringify(data.members));
        localStorage.setItem("chitfund_contributions", JSON.stringify(data.contributions));
        localStorage.setItem("chitfund_auctions", JSON.stringify(data.auctions));
        resolve({ success: true, message: `Restored ${data.chitGroups.length} groups, ${data.members.length} members, ${data.contributions.length} contributions, ${data.auctions.length} auctions.` });
      } catch {
        resolve({ success: false, message: "Failed to parse backup file." });
      }
    };
    reader.readAsText(file);
  });
}
