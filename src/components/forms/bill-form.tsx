"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useTransition } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { BILL_CATEGORIES } from "@/configs/constants";
import { FileUploader } from "@/components/shared/file-uploader";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { createBillAction } from "@/repositories/bill-repository";

const schema = z.object({
  category: z.enum(BILL_CATEGORIES),
  amount: z.number().positive(),
  dueDate: z.string().min(1),
  paid: z.boolean().optional(),
  note: z.string().optional(),
});

type BillFormValues = z.infer<typeof schema>;

export function BillForm() {
  const [isPending, startTransition] = useTransition();
  const form = useForm<BillFormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      category: "internet",
      amount: 0,
      dueDate: new Date().toISOString().slice(0, 10),
      paid: false,
      note: "",
    },
  });

  const onSubmit = form.handleSubmit((values, event) => {
    const target = event?.target as HTMLFormElement | undefined;
    const receiptInput = target?.querySelector<HTMLInputElement>('input[name="receipt"]');
    const receiptFile = receiptInput?.files?.[0];
    const formData = new FormData();

    formData.set("category", values.category);
    formData.set("amount", String(values.amount));
    formData.set("dueDate", values.dueDate);
    formData.set("note", values.note ?? "");

    if (values.paid) {
      formData.set("paid", "on");
    }

    if (receiptFile) {
      formData.set("receipt", receiptFile);
    }

    startTransition(async () => {
      const response = await createBillAction({ success: false, message: "" }, formData);

      if (response.success) {
        form.reset();
      }
    });
  });

  return (
    <Card>
      <CardHeader>
        <CardTitle>Add Bill</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={onSubmit} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label>Category</Label>
              <Select value={form.watch("category")} onValueChange={(value) => form.setValue("category", value as BillFormValues["category"])}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {BILL_CATEGORIES.map((category) => (
                    <SelectItem key={category} value={category}>
                      {category}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="amount">Amount</Label>
              <Input id="amount" type="number" step="0.01" {...form.register("amount", { valueAsNumber: true })} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="dueDate">Due date</Label>
              <Input id="dueDate" type="date" {...form.register("dueDate")} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="paid">Mark as paid</Label>
              <input id="paid" type="checkbox" {...form.register("paid")} className="h-4 w-4 rounded border-border" />
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="note">Note</Label>
            <Textarea id="note" rows={3} {...form.register("note")} />
          </div>
          <FileUploader id="receipt-bill" name="receipt" accept=".png,.jpg,.jpeg,.pdf" />
          <Button type="submit" disabled={isPending}>
            {isPending ? "Saving..." : "Save bill"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
