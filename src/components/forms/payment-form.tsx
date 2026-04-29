"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useOptimistic, useState, useTransition } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { FORTNIGHTS, PERIOD_MONTHS } from "@/configs/constants";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { FileUploader } from "@/components/shared/file-uploader";
import { createPaymentAction } from "@/repositories/payment-repository";

const schema = z.object({
  amount: z.number().positive(),
  paymentDate: z.string().min(1),
  periodMonth: z.number().min(1).max(12),
  periodYear: z.number().min(2000),
  fortnight: z.number().min(1).max(2),
  note: z.string().optional(),
});

type FormValues = z.infer<typeof schema>;

type OptimisticPayment = {
  amount: number;
  periodMonth: number;
  periodYear: number;
  optimistic: true;
};

export function PaymentForm({ defaultAmount }: { defaultAmount: number }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [serverMessage, setServerMessage] = useState<string | null>(null);
  const [optimisticRows, addOptimisticRow] = useOptimistic<OptimisticPayment[], OptimisticPayment>([], (state, row) => [
    row,
    ...state,
  ]);

  const now = new Date();
  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      amount: defaultAmount,
      paymentDate: now.toISOString().slice(0, 10),
      periodMonth: now.getMonth() + 1,
      periodYear: now.getFullYear(),
      fortnight: now.getDate() > 15 ? 2 : 1,
      note: "",
    },
  });

  const onSubmit = form.handleSubmit((values, event) => {
    const target = event?.target as HTMLFormElement | undefined;
    const receiptInput = target?.querySelector<HTMLInputElement>('input[name="receipt"]');
    const receiptFile = receiptInput?.files?.[0];

    if (!receiptFile) {
      setServerMessage("Please attach a payment receipt.");
      return;
    }

    const formData = new FormData();
    formData.set("amount", String(values.amount));
    formData.set("paymentDate", values.paymentDate);
    formData.set("periodMonth", String(values.periodMonth));
    formData.set("periodYear", String(values.periodYear));
    formData.set("fortnight", String(values.fortnight));
    formData.set("note", values.note ?? "");
    formData.set("receipt", receiptFile);

    startTransition(async () => {
      addOptimisticRow({
        amount: values.amount,
        periodMonth: values.periodMonth,
        periodYear: values.periodYear,
        optimistic: true,
      });

      const response = await createPaymentAction({ success: false, message: "" }, formData);
      setServerMessage(response.message);

      if (response.success) {
        form.reset({
          ...values,
          note: "",
        });
        router.refresh();
      }
    });
  });

  return (
    <Card>
      <CardHeader>
        <CardTitle>Submit Payment</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <form onSubmit={onSubmit} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="amount">Amount</Label>
              <Input id="amount" type="number" step="0.01" {...form.register("amount", { valueAsNumber: true })} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="paymentDate">Payment Date</Label>
              <Input id="paymentDate" type="date" {...form.register("paymentDate")} />
            </div>
            <div className="space-y-2">
              <Label>Period Month</Label>
              <Select value={String(form.watch("periodMonth"))} onValueChange={(value) => form.setValue("periodMonth", Number(value))}>
                <SelectTrigger>
                  <SelectValue placeholder="Month" />
                </SelectTrigger>
                <SelectContent>
                  {PERIOD_MONTHS.map((month) => (
                    <SelectItem key={month.value} value={String(month.value)}>
                      {month.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="periodYear">Period Year</Label>
              <Input id="periodYear" type="number" {...form.register("periodYear", { valueAsNumber: true })} />
            </div>
            <div className="space-y-2">
              <Label>Fortnight</Label>
              <Select value={String(form.watch("fortnight"))} onValueChange={(value) => form.setValue("fortnight", Number(value))}>
                <SelectTrigger>
                  <SelectValue placeholder="Fortnight" />
                </SelectTrigger>
                <SelectContent>
                  {FORTNIGHTS.map((fortnight) => (
                    <SelectItem key={fortnight.value} value={String(fortnight.value)}>
                      {fortnight.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="note">Note</Label>
            <Textarea id="note" rows={3} {...form.register("note")} />
          </div>
          <div className="space-y-2">
            <Label>Receipt</Label>
            <FileUploader id="receipt" name="receipt" accept=".png,.jpg,.jpeg,.pdf" required />
          </div>
          <div className="flex items-center justify-between">
            <Button type="submit" disabled={isPending}>
              {isPending ? "Submitting..." : "Submit payment"}
            </Button>
            {serverMessage ? <p className="text-sm text-muted-foreground">{serverMessage}</p> : null}
          </div>
        </form>
        {optimisticRows.length > 0 ? (
          <p className="text-xs text-muted-foreground">
            Pending sync: {optimisticRows.map((row) => `${row.periodMonth}/${row.periodYear}`).join(", ")}
          </p>
        ) : null}
      </CardContent>
    </Card>
  );
}
