import { useRef, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import {
  Download, Upload, FileSpreadsheet, Database, CheckCircle2, AlertCircle, Info,
  Users, Wallet, CreditCard, Gavel, RefreshCcw,
} from "lucide-react";
import {
  exportGroupsCSV, exportMembersCSV, exportContributionsCSV, exportAuctionsCSV, exportAllDataJSON,
  importDataFromJSON, importGroupsFromCSV, importMembersFromCSV, importContributionsFromCSV, importAuctionsFromCSV,
  type ImportResult,
} from "@/lib/export";
import { getChitGroups, getMembers, getContributions, getAuctions } from "@/lib/store";

type ResultState = (ImportResult & { label: string }) | null;

function ResultPanel({ result, onClose }: { result: ResultState; onClose: () => void }) {
  if (!result) return null;
  return (
    <div className={`rounded-lg border p-4 space-y-2 ${result.success ? "bg-green-50 dark:bg-green-950/30 border-green-200 dark:border-green-800" : "bg-red-50 dark:bg-red-950/30 border-red-200 dark:border-red-800"}`}>
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          {result.success
            ? <CheckCircle2 className="w-4 h-4 text-green-600 dark:text-green-400 flex-shrink-0" />
            : <AlertCircle className="w-4 h-4 text-red-600 dark:text-red-400 flex-shrink-0" />
          }
          <span className="text-sm font-medium text-foreground">{result.label}</span>
        </div>
        <Button variant="ghost" size="sm" onClick={onClose} className="h-6 px-2 text-xs text-muted-foreground">Dismiss</Button>
      </div>
      {result.imported > 0 && (
        <p className="text-sm text-green-700 dark:text-green-300">
          {result.imported} record{result.imported !== 1 ? "s" : ""} imported successfully.
          {result.skipped > 0 && ` ${result.skipped} skipped.`}
        </p>
      )}
      {!result.success && result.errors.length > 0 && (
        <p className="text-sm text-red-700 dark:text-red-300">{result.errors[0]}</p>
      )}
      {result.errors.length > 0 && result.success && (
        <details className="text-xs text-muted-foreground cursor-pointer">
          <summary>{result.errors.length} warning{result.errors.length !== 1 ? "s" : ""}</summary>
          <ul className="mt-1 space-y-0.5 pl-2">
            {result.errors.map((e, i) => <li key={i}>{e}</li>)}
          </ul>
        </details>
      )}
    </div>
  );
}

interface ExportCardProps {
  icon: React.ElementType;
  iconColor: string;
  title: string;
  description: string;
  count: number;
  countLabel: string;
  onExport: () => void;
  onImport: (file: File) => Promise<ImportResult>;
  accept?: string;
  testIdExport: string;
  testIdImport: string;
  importNote?: string;
}

function DataCard({
  icon: Icon, iconColor, title, description, count, countLabel,
  onExport, onImport, accept = ".csv", testIdExport, testIdImport, importNote,
}: ExportCardProps) {
  const { toast } = useToast();
  const inputRef = useRef<HTMLInputElement>(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<ResultState>(null);

  const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setLoading(true);
    setResult(null);
    const res = await onImport(file);
    setLoading(false);
    const label = res.success
      ? res.imported > 0 ? `${title} imported` : `No records imported`
      : `Import failed`;
    setResult({ ...res, label });
    if (res.success && res.imported > 0) {
      toast({ title: `${res.imported} ${title.toLowerCase()} imported`, description: `${res.skipped} skipped.` });
      setTimeout(() => window.location.reload(), 1200);
    } else if (!res.success) {
      toast({ title: "Import failed", description: res.errors[0], variant: "destructive" });
    }
    if (inputRef.current) inputRef.current.value = "";
  };

  return (
    <Card className="border-card-border shadow-sm">
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className={`w-8 h-8 rounded-md flex items-center justify-center bg-muted`}>
              <Icon className={`w-4 h-4 ${iconColor}`} />
            </div>
            <div>
              <CardTitle className="text-sm font-semibold">{title}</CardTitle>
              <CardDescription className="text-xs mt-0">{description}</CardDescription>
            </div>
          </div>
          <Badge variant="secondary" className="text-xs" data-testid={`count-${testIdExport}`}>
            {count} {countLabel}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            className="flex-1 gap-2"
            onClick={onExport}
            data-testid={`btn-export-${testIdExport}`}
          >
            <Download className="w-3.5 h-3.5" />
            Export CSV
          </Button>
          <Button
            variant="outline"
            size="sm"
            className="flex-1 gap-2"
            onClick={() => inputRef.current?.click()}
            disabled={loading}
            data-testid={`btn-import-${testIdImport}`}
          >
            <Upload className="w-3.5 h-3.5" />
            {loading ? "Importing…" : "Import CSV"}
          </Button>
        </div>

        {importNote && (
          <div className="flex items-start gap-1.5 text-[11px] text-muted-foreground">
            <Info className="w-3 h-3 flex-shrink-0 mt-0.5" />
            <span>{importNote}</span>
          </div>
        )}

        <ResultPanel result={result} onClose={() => setResult(null)} />

        <input
          ref={inputRef}
          type="file"
          accept={accept}
          className="hidden"
          onChange={handleImport}
          data-testid={`input-file-${testIdImport}`}
        />
      </CardContent>
    </Card>
  );
}

export default function DataManagement() {
  const { toast } = useToast();
  const jsonBackupRef = useRef<HTMLInputElement>(null);
  const [restoring, setRestoring] = useState(false);
  const [restoreResult, setRestoreResult] = useState<ResultState>(null);

  const groups = getChitGroups();
  const members = getMembers();
  const contributions = getContributions();
  const auctions = getAuctions();

  const handleJSONRestore = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setRestoring(true);
    setRestoreResult(null);
    const res = await importDataFromJSON(file);
    setRestoring(false);
    setRestoreResult({
      success: res.success,
      imported: 0,
      skipped: 0,
      errors: res.success ? [] : [res.message],
      label: res.success ? "Backup restored successfully" : "Restore failed",
    });
    if (res.success) {
      toast({ title: "Backup restored", description: res.message });
      setTimeout(() => window.location.reload(), 1200);
    } else {
      toast({ title: "Restore failed", description: res.message, variant: "destructive" });
    }
    if (jsonBackupRef.current) jsonBackupRef.current.value = "";
  };

  return (
    <div className="p-6 space-y-6 h-full overflow-auto">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Data Management</h1>
        <p className="text-muted-foreground text-sm mt-1">Export data to spreadsheets or import from CSV files</p>
      </div>

      {/* Quick stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: "Chit Groups", value: groups.length, icon: Wallet, color: "text-purple-600 dark:text-purple-400" },
          { label: "Members", value: members.length, icon: Users, color: "text-blue-600 dark:text-blue-400" },
          { label: "Contributions", value: contributions.length, icon: CreditCard, color: "text-green-600 dark:text-green-400" },
          { label: "Auctions", value: auctions.length, icon: Gavel, color: "text-orange-600 dark:text-orange-400" },
        ].map(stat => (
          <Card key={stat.label} className="border-card-border shadow-sm">
            <CardContent className="p-3 flex items-center gap-3">
              <stat.icon className={`w-5 h-5 ${stat.color}`} />
              <div>
                <p className="text-lg font-bold text-foreground leading-none">{stat.value}</p>
                <p className="text-xs text-muted-foreground mt-0.5">{stat.label}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Per-type export / import */}
      <div>
        <h2 className="text-sm font-semibold text-foreground mb-3">Export &amp; Import by Type</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <DataCard
            icon={Wallet}
            iconColor="text-purple-600 dark:text-purple-400"
            title="Chit Groups"
            description="Group names, amounts, duration, status"
            count={groups.length}
            countLabel="groups"
            onExport={exportGroupsCSV}
            onImport={importGroupsFromCSV}
            testIdExport="groups"
            testIdImport="groups"
            importNote="CSV columns: Group Name, Total Amount, Monthly Contribution, Duration, Start Date, Status, Description"
          />

          <DataCard
            icon={Users}
            iconColor="text-blue-600 dark:text-blue-400"
            title="Members"
            description="Member profiles linked to groups"
            count={members.length}
            countLabel="members"
            onExport={exportMembersCSV}
            onImport={importMembersFromCSV}
            testIdExport="members"
            testIdImport="members"
            importNote="CSV columns: Member Name, Chit Group, Phone, Email, Address, Status, Join Date — group must exist first"
          />

          <DataCard
            icon={CreditCard}
            iconColor="text-green-600 dark:text-green-400"
            title="Contributions"
            description="Monthly payment records"
            count={contributions.length}
            countLabel="records"
            onExport={exportContributionsCSV}
            onImport={importContributionsFromCSV}
            testIdExport="contributions"
            testIdImport="contributions"
            importNote="CSV columns: Member Name, Chit Group, Month, Year, Amount, Paid Date, Status, Notes — member and group must exist"
          />

          <DataCard
            icon={Gavel}
            iconColor="text-orange-600 dark:text-orange-400"
            title="Auctions"
            description="Auction results and winners"
            count={auctions.length}
            countLabel="auctions"
            onExport={exportAuctionsCSV}
            onImport={importAuctionsFromCSV}
            testIdExport="auctions"
            testIdImport="auctions"
            importNote="CSV columns: Chit Group, Winner Name, Month, Year, Auction Date, Total Pot, Winning Bid, Amount Received, Notes"
          />
        </div>
      </div>

      {/* Full backup / restore */}
      <div>
        <h2 className="text-sm font-semibold text-foreground mb-3">Full Backup &amp; Restore</h2>
        <Card className="border-card-border shadow-sm">
          <CardContent className="p-4 space-y-4">
            <div className="flex items-start gap-3">
              <div className="w-9 h-9 rounded-md bg-primary/10 flex items-center justify-center flex-shrink-0">
                <Database className="w-4 h-4 text-primary" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-foreground">JSON Backup</p>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Saves all groups, members, contributions, and auctions into a single file.
                  Use this to back up your data and restore it on any device.
                </p>
              </div>
            </div>

            <div className="flex gap-3 flex-wrap">
              <Button
                size="sm"
                className="gap-2"
                onClick={exportAllDataJSON}
                data-testid="btn-export-full-backup"
              >
                <Download className="w-3.5 h-3.5" />
                Download Full Backup
              </Button>
              <Button
                variant="outline"
                size="sm"
                className="gap-2"
                onClick={() => jsonBackupRef.current?.click()}
                disabled={restoring}
                data-testid="btn-restore-backup"
              >
                <RefreshCcw className="w-3.5 h-3.5" />
                {restoring ? "Restoring…" : "Restore from Backup"}
              </Button>
            </div>

            <div className="rounded-md bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 px-3 py-2">
              <p className="text-xs text-amber-800 dark:text-amber-300 flex items-start gap-1.5">
                <AlertCircle className="w-3.5 h-3.5 flex-shrink-0 mt-0.5" />
                Restoring a backup will replace ALL current data. Download a fresh backup first if you want to keep existing data.
              </p>
            </div>

            <ResultPanel result={restoreResult} onClose={() => setRestoreResult(null)} />

            <input
              ref={jsonBackupRef}
              type="file"
              accept=".json"
              className="hidden"
              onChange={handleJSONRestore}
              data-testid="input-restore-file"
            />
          </CardContent>
        </Card>
      </div>

      {/* How to import guide */}
      <div>
        <h2 className="text-sm font-semibold text-foreground mb-3">How to Import from Excel / Google Sheets</h2>
        <Card className="border-card-border shadow-sm">
          <CardContent className="p-4">
            <ol className="space-y-2 text-sm text-muted-foreground list-decimal list-inside">
              <li>Click <strong className="text-foreground">Export CSV</strong> on any type above to download a sample file with the correct columns.</li>
              <li>Open the file in <strong className="text-foreground">Excel</strong> or <strong className="text-foreground">Google Sheets</strong> and add or edit rows.</li>
              <li>Do not remove or rename the header row (first row).</li>
              <li>Save / download the file as <strong className="text-foreground">.csv</strong> (File → Download → CSV in Google Sheets).</li>
              <li>Click <strong className="text-foreground">Import CSV</strong> and select the saved file.</li>
              <li>Import <strong className="text-foreground">Chit Groups first</strong>, then Members, then Contributions / Auctions — because each depends on the previous.</li>
            </ol>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
