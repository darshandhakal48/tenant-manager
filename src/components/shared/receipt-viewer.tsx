"use client";

import Image from "next/image";
import { Download } from "lucide-react";
import { Document, Page, pdfjs } from "react-pdf";
import { Button } from "@/components/ui/button";

pdfjs.GlobalWorkerOptions.workerSrc = `//unpkg.com/pdfjs-dist@${pdfjs.version}/build/pdf.worker.min.mjs`;

type ReceiptViewerProps = {
  filePath: string;
  mimeType?: string;
};

export function ReceiptViewer({ filePath, mimeType }: ReceiptViewerProps) {
  const isPdf = mimeType === "application/pdf" || filePath.toLowerCase().endsWith(".pdf");

  return (
    <div className="space-y-3">
      {isPdf ? (
        <div className="overflow-hidden rounded-md border bg-white p-2">
          <Document file={filePath}>
            <Page pageNumber={1} width={340} />
          </Document>
        </div>
      ) : (
        <Image src={filePath} alt="Receipt preview" width={640} height={380} className="max-h-80 w-full rounded-md border object-contain" />
      )}
      <Button asChild variant="secondary">
        <a href={filePath} download target="_blank" rel="noreferrer">
          <Download className="mr-2 h-4 w-4" /> Download receipt
        </a>
      </Button>
    </div>
  );
}
