import { BillForm } from "@/components/forms/bill-form";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { formatCurrency } from "@/lib/utils";
import { deleteBillAction, listBills } from "@/repositories/bill-repository";

export default async function AdminBillsPage() {
  const billRows = await listBills();

  return (
    <div className="space-y-6">
      <BillForm />
      <Card>
        <CardHeader>
          <CardTitle>Manage Bills</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Category</TableHead>
                <TableHead>Amount</TableHead>
                <TableHead>Due Date</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {billRows.map((bill) => (
                <TableRow key={bill.id}>
                  <TableCell className="capitalize">{bill.category}</TableCell>
                  <TableCell>{formatCurrency(bill.amount)}</TableCell>
                  <TableCell>{bill.dueDate.toISOString().slice(0, 10)}</TableCell>
                  <TableCell>{bill.paid ? "Paid" : "Pending"}</TableCell>
                  <TableCell>
                    <form
                      action={async () => {
                        "use server";
                        await deleteBillAction(bill.id);
                      }}
                    >
                      <Button type="submit" size="sm" variant="destructive">
                        Delete
                      </Button>
                    </form>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
