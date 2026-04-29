import { notFound } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { TenantPaymentHistoryTable } from "@/components/shared/tenant-payment-history-table";
import { formatCurrency } from "@/lib/utils";
import { getTenantById, listTenantPaymentsByTenantId } from "@/repositories/tenant-repository";

type Props = {
  params: Promise<{ tenantId: string }>;
};

export default async function AdminTenantDetailPage({ params }: Props) {
  const { tenantId } = await params;
  const [tenant, payments] = await Promise.all([getTenantById(tenantId), listTenantPaymentsByTenantId(tenantId)]).catch(() => [null, null]);

  if (!tenant || !payments) {
    notFound();
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>{tenant.displayName}</CardTitle>
        </CardHeader>
        <CardContent className="text-sm text-muted-foreground">
          Rent share: <span className="font-semibold text-foreground">{formatCurrency(tenant.rentShare)}</span>
        </CardContent>
      </Card>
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
    </div>
  );
}
