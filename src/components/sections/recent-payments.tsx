import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatCurrency } from "@/lib/utils";

type RecentPayment = {
  id: string;
  tenantName: string;
  amount: number;
  paymentDate: Date;
};

export function RecentPayments({ payments }: { payments: RecentPayment[] }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Recent Payments</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {payments.map((payment) => (
          <div key={payment.id} className="flex items-center justify-between rounded-md border p-3">
            <div>
              <p className="font-medium">{payment.tenantName}</p>
              <p className="text-xs text-muted-foreground">{payment.paymentDate.toISOString().slice(0, 10)}</p>
            </div>
            <p className="font-semibold">{formatCurrency(payment.amount)}</p>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
