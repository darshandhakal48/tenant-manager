import Link from "next/link";
import type { Route } from "next";
import { AdminPaymentsTable } from "@/components/shared/admin-payments-table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatCurrency } from "@/lib/utils";
import { listAllPayments } from "@/repositories/payment-repository";
import { listTenantsWithCurrentDue } from "@/repositories/tenant-repository";

export default async function AdminTenantsPage() {
  const [tenants, payments] = await Promise.all([listTenantsWithCurrentDue(), listAllPayments()]);

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Tenants Overview</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {tenants.map((tenant) => (
            <div key={tenant.id} className="flex items-center justify-between rounded-lg border p-3">
              <div>
                <p className="font-medium">{tenant.displayName}</p>
                <p className="text-xs text-muted-foreground">
                  Rent share {formatCurrency(tenant.rentShare)} / Paid {formatCurrency(tenant.paid)}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <Badge variant={tenant.flaggedMissingPayment ? "destructive" : "secondary"}>
                  {tenant.flaggedMissingPayment ? "Missing Payment" : "Up to date"}
                </Badge>
                <Button asChild variant="outline" size="sm">
                  <Link href={`/dashboard/admin/tenants/${tenant.id}` as Route}>History</Link>
                </Button>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      <section className="space-y-2">
        <h2 className="font-heading text-2xl font-semibold">All tenant payments</h2>
        <AdminPaymentsTable
          rows={payments.map((payment) => ({
            id: payment.id,
            tenantName: payment.tenantName,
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
