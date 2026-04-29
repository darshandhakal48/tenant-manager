import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn, formatCurrency } from "@/lib/utils";

type RentChartItem = {
  label: string;
  value: number;
};

export function RentChart({ items }: { items: RentChartItem[] }) {
  const maxValue = Math.max(...items.map((item) => item.value), 1);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Rent Collections</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {items.map((item) => {
          const width = Math.max((item.value / maxValue) * 100, 4);

          return (
            <div key={item.label} className="space-y-1">
              <div className="flex items-center justify-between text-sm">
                <span>{item.label}</span>
                <span className="font-semibold">{formatCurrency(item.value)}</span>
              </div>
              <div className="h-2 rounded-full bg-muted">
                <div className={cn("h-2 rounded-full bg-primary transition-all")} style={{ width: `${width}%` }} />
              </div>
            </div>
          );
        })}
      </CardContent>
    </Card>
  );
}
