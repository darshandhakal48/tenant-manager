"use client";

import { Download } from "lucide-react";
import { useTransition } from "react";
import { Button } from "@/components/ui/button";
import { generateBillsExcelExport, generateMonthlyPdfExport, generatePaymentsExcelExport } from "@/services/report-service";

function downloadBase64File(base64: string, fileName: string, mimeType: string) {
  const byteChars = atob(base64);
  const byteNumbers = Array.from(byteChars).map((char) => char.charCodeAt(0));
  const byteArray = new Uint8Array(byteNumbers);
  const blob = new Blob([byteArray], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = fileName;
  anchor.click();
  URL.revokeObjectURL(url);
}

export function ExportActions() {
  const [isPending, startTransition] = useTransition();

  return (
    <div className="flex flex-wrap gap-2">
      <Button
        variant="outline"
        onClick={() =>
          startTransition(async () => {
            const base64 = await generatePaymentsExcelExport();
            downloadBase64File(base64, "payments.xlsx", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
          })
        }
        disabled={isPending}
      >
        <Download className="mr-2 h-4 w-4" />
        Export payments (Excel)
      </Button>
      <Button
        variant="outline"
        onClick={() =>
          startTransition(async () => {
            const base64 = await generateBillsExcelExport();
            downloadBase64File(base64, "bills.xlsx", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
          })
        }
        disabled={isPending}
      >
        <Download className="mr-2 h-4 w-4" />
        Export bills (Excel)
      </Button>
      <Button
        onClick={() =>
          startTransition(async () => {
            const base64 = await generateMonthlyPdfExport();
            downloadBase64File(base64, "monthly-summary.pdf", "application/pdf");
          })
        }
        disabled={isPending}
      >
        <Download className="mr-2 h-4 w-4" />
        Export monthly summary (PDF)
      </Button>
    </div>
  );
}
