"use client";

import * as React from "react";
import { UploadCloud } from "lucide-react";
import { cn } from "@/lib/utils";

type FileUploaderProps = {
  id: string;
  name: string;
  accept?: string;
  required?: boolean;
  className?: string;
};

export function FileUploader({ id, name, accept, required, className }: FileUploaderProps) {
  const [fileName, setFileName] = React.useState("");
  const inputRef = React.useRef<HTMLInputElement | null>(null);

  const onDrop = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    const file = event.dataTransfer.files[0];

    if (!file || !inputRef.current) {
      return;
    }

    const transfer = new DataTransfer();
    transfer.items.add(file);
    inputRef.current.files = transfer.files;
    setFileName(file.name);
  };

  return (
    <div className={cn("space-y-2", className)}>
      <div
        role="button"
        tabIndex={0}
        onDragOver={(event) => event.preventDefault()}
        onDrop={onDrop}
        onClick={() => inputRef.current?.click()}
        className="flex cursor-pointer flex-col items-center justify-center rounded-lg border border-dashed border-primary/40 bg-primary/5 p-6 text-center transition hover:bg-primary/10"
      >
        <UploadCloud className="mb-2 h-6 w-6 text-primary" />
        <p className="text-sm font-medium">{fileName || "Drag & drop receipt or click to browse"}</p>
        <p className="text-xs text-muted-foreground">Images and PDFs are supported</p>
      </div>
      <input
        ref={inputRef}
        id={id}
        name={name}
        type="file"
        required={required}
        accept={accept}
        className="sr-only"
        onChange={(event) => setFileName(event.target.files?.[0]?.name ?? "")}
      />
    </div>
  );
}
