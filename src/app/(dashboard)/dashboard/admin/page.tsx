import { BillSummary } from "@/components/sections/bill-summary";
import { RecentPayments } from "@/components/sections/recent-payments";
import { RentChart } from "@/components/sections/rent-chart";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatCurrency } from "@/lib/utils";
import { getAdminDashboardData } from "@/services/dashboard-service";

export default async function AdminPage() {
  const data = await getAdminDashboardData();

  return (
    <div className="space-y-6">
      <section className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle>Total collected this month</CardTitle>
          </CardHeader>
          <CardContent className="text-2xl font-semibold">
            {formatCurrency(data.totalCollectedThisMonth)}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Tenants with dues</CardTitle>
          </CardHeader>
          <CardContent className="text-2xl font-semibold">{data.tenantsWithDue.filter((tenant) => tenant.pending > 0).length}</CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Upcoming bills</CardTitle>
          </CardHeader>
          <CardContent className="text-2xl font-semibold">{data.upcomingBills.length}</CardContent>
        </Card>
      </section>

      <section className="grid gap-4 lg:grid-cols-2">
        <RentChart
          items={data.tenantsWithDue.map((tenant) => ({
            label: tenant.displayName,
            value: tenant.paid,
          }))}
        />
        <BillSummary bills={data.upcomingBills} />
      </section>

      <RecentPayments payments={data.recentPayments} />
    </div>
  );
}
