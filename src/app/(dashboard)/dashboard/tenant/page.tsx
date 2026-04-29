import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PaymentForm } from "@/components/forms/payment-form";
import { TenantPaymentHistoryTable } from "@/components/shared/tenant-payment-history-table";
import { formatCurrency } from "@/lib/utils";
import { getTenantDashboardData } from "@/services/tenant-service";

export default async function TenantPage() {
  const { tenant, payments, pendingDue } = await getTenantDashboardData();

  return (
    <div className="space-y-6">
      <section className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle>Tenant</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="font-medium">{tenant.displayName}</p>
            <p className="text-sm text-muted-foreground">Rent share: {formatCurrency(tenant.rentShare)}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Paid this month</CardTitle>
          </CardHeader>
          <CardContent className="text-xl font-semibold">{formatCurrency(pendingDue.paid)}</CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Pending dues</CardTitle>
          </CardHeader>
          <CardContent className="text-xl font-semibold text-destructive">{formatCurrency(pendingDue.pending)}</CardContent>
        </Card>
      </section>

      <PaymentForm defaultAmount={tenant.rentShare} />

      <section id="history" className="space-y-4">
        <h2 className="font-heading text-2xl font-semibold">Payment History</h2>
        <TenantPaymentHistoryTable
          rows={payments.map((payment) => ({
            id: payment.id,
            amount: payment.amount,
            paymentDate: payment.paymentDate.toISOString().slice(0, 10),
            periodMonth: payment.periodMonth,
            periodYear: payment.periodYear,
            fortnight: payment.fortnight,
          }))}
        />
      </section>
    </div>
  );
}
