"use client";

import { type ColumnDef } from "@tanstack/react-table";
import { DataTable } from "@/components/shared/data-table";
import { Badge } from "@/components/ui/badge";
import { formatCurrency } from "@/lib/utils";

export type AdminPaymentRow = {
  id: string;
  tenantName: string;
  amount: number;
  paymentDate: string;
  periodMonth: number;
  periodYear: number;
  fortnight: number;
};

const columns: ColumnDef<AdminPaymentRow>[] = [
  { accessorKey: "tenantName", header: "Tenant" },
  { accessorKey: "paymentDate", header: "Date" },
  {
    accessorKey: "amount",
    header: "Amount",
    cell: ({ row }) => formatCurrency(row.original.amount),
  },
  {
    accessorKey: "periodMonth",
    header: "Period",
    cell: ({ row }) => `${row.original.periodMonth}/${row.original.periodYear}`,
  },
  {
    accessorKey: "fortnight",
    header: "Fortnight",
    cell: ({ row }) => <Badge variant="outline">F{row.original.fortnight}</Badge>,
  },
];

export function AdminPaymentsTable({ rows }: { rows: AdminPaymentRow[] }) {
  return <DataTable columns={columns} data={rows} searchKey="tenantName" searchPlaceholder="Search tenant..." />;
}
