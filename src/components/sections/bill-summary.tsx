import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatCurrency } from "@/lib/utils";

type BillSummaryItem = {
  id: string;
  category: string;
  amount: number;
  dueDate: Date;
  paid: boolean;
};

export function BillSummary({ bills }: { bills: BillSummaryItem[] }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Upcoming Bills</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {bills.map((bill) => (
          <div key={bill.id} className="flex items-center justify-between rounded-md border p-3">
            <div className="space-y-1">
              <p className="font-medium capitalize">{bill.category}</p>
              <p className="text-xs text-muted-foreground">{bill.dueDate.toISOString().slice(0, 10)}</p>
            </div>
            <div className="text-right">
              <p className="font-semibold">{formatCurrency(bill.amount)}</p>
              <Badge variant={bill.paid ? "secondary" : "destructive"}>{bill.paid ? "Paid" : "Pending"}</Badge>
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
