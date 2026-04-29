import { ExportActions } from "@/components/shared/export-actions";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { listMonthlyReceiptArchive } from "@/repositories/receipt-repository";

export default async function AdminReportsPage() {
  const archive = await listMonthlyReceiptArchive();
  const archiveKeys = Object.keys(archive).sort((a, b) => (a < b ? 1 : -1));

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Export Reports</CardTitle>
          <CardDescription>Download payments and bills with current filters as Excel or PDF.</CardDescription>
        </CardHeader>
        <CardContent>
          <ExportActions />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Receipt Archive</CardTitle>
          <CardDescription>Documents grouped monthly by upload period.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {archiveKeys.map((key) => (
            <div key={key} className="rounded-md border p-3">
              <p className="font-semibold">{key}</p>
              <ul className="mt-2 space-y-1 text-sm text-muted-foreground">
                {archive[key]?.map((entry) => (
                  <li key={entry.id}>
                    <a href={entry.filePath} target="_blank" rel="noreferrer" className="hover:text-primary hover:underline">
                      {entry.category} - {entry.filePath.split("/").pop()}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
