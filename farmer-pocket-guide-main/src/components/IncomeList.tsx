import { useState, useEffect } from 'react';
import { Pencil, Trash2, ChevronDown, ChevronUp } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { IncomeEntry } from '@/types/farm';
import { getIncomes, deleteIncome } from '@/lib/storage';
import { calculateIncomeTotal, formatCurrency } from '@/lib/calculations';
import { format, parseISO } from 'date-fns';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { toast } from 'sonner';

interface IncomeListProps {
  onEdit: (income: IncomeEntry) => void;
  refreshTrigger?: number;
}

export const IncomeList = ({ onEdit, refreshTrigger }: IncomeListProps) => {
  const [incomes, setIncomes] = useState<IncomeEntry[]>([]);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  useEffect(() => {
    loadIncomes();
  }, [refreshTrigger]);

  const loadIncomes = () => {
    const data = getIncomes();
    // Sort by date descending
    data.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    setIncomes(data);
  };

  const handleDelete = () => {
    if (deleteId) {
      deleteIncome(deleteId);
      loadIncomes();
      toast.success('Income deleted successfully');
      setDeleteId(null);
    }
  };

  if (incomes.length === 0) {
    return (
      <Card>
        <CardContent className="py-8 text-center">
          <span className="text-4xl mb-3 block">💰</span>
          <p className="text-muted-foreground">No income recorded yet</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <>
      <div className="space-y-3">
        {incomes.map((income) => {
          const isExpanded = expandedId === income.id;
          const total = calculateIncomeTotal(income);

          return (
            <Card key={income.id} className="overflow-hidden">
              <button
                onClick={() => setExpandedId(isExpanded ? null : income.id)}
                className="w-full p-4 flex items-center justify-between hover:bg-muted/50 transition-colors text-left"
              >
                <div>
                  <p className="font-semibold">{format(parseISO(income.date), 'dd MMM yyyy')}</p>
                  <p className="text-sm text-muted-foreground">
                    {income.coconut?.kg > 0 && `Coconut: ${income.coconut.kg}kg`}
                    {income.arecanut?.kg > 0 && `, Arecanut: ${income.arecanut.kg}kg`}
                    {income.ownerPayment > 0 && `, Owner Payment`}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="font-bold text-income">{formatCurrency(total)}</span>
                  {isExpanded ? (
                    <ChevronUp className="w-5 h-5 text-muted-foreground" />
                  ) : (
                    <ChevronDown className="w-5 h-5 text-muted-foreground" />
                  )}
                </div>
              </button>

              {isExpanded && (
                <CardContent className="pt-0 border-t animate-fade-in">
                  <div className="py-3 space-y-2 text-sm">
                    {income.coconut?.amount > 0 && (
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">🥥 Coconut ({income.coconut.kg}kg)</span>
                        <span>{formatCurrency(income.coconut.amount)}</span>
                      </div>
                    )}
                    {income.arecanut?.amount > 0 && (
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">🌴 Arecanut ({income.arecanut.kg}kg)</span>
                        <span>{formatCurrency(income.arecanut.amount)}</span>
                      </div>
                    )}
                    {income.ownerPayment > 0 && (
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">💵 Owner Payment</span>
                        <span>{formatCurrency(income.ownerPayment)}</span>
                      </div>
                    )}
                    {income.other.filter(o => o.description).map((item, idx) => (
                      <div key={idx} className="flex justify-between">
                        <span className="text-muted-foreground">📝 {item.description}</span>
                        <span>{formatCurrency(item.amount)}</span>
                      </div>
                    ))}
                  </div>
                  <div className="flex gap-2 pt-3 border-t">
                    <Button
                      variant="outline"
                      size="sm"
                      className="flex-1"
                      onClick={(e) => {
                        e.stopPropagation();
                        onEdit(income);
                      }}
                    >
                      <Pencil className="w-4 h-4 mr-1" />
                      Edit
                    </Button>
                    <Button
                      variant="destructive"
                      size="sm"
                      className="flex-1"
                      onClick={(e) => {
                        e.stopPropagation();
                        setDeleteId(income.id);
                      }}
                    >
                      <Trash2 className="w-4 h-4 mr-1" />
                      Delete
                    </Button>
                  </div>
                </CardContent>
              )}
            </Card>
          );
        })}
      </div>

      <AlertDialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Income?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete this income entry.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} className="bg-destructive text-destructive-foreground">
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
};
