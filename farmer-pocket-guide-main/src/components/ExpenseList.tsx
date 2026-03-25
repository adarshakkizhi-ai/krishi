import { useState, useEffect } from 'react';
import { Pencil, Trash2, ChevronDown, ChevronUp } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { ExpenseEntry } from '@/types/farm';
import { getExpenses, deleteExpense } from '@/lib/storage';
import { calculateExpenseTotal, formatCurrency } from '@/lib/calculations';
import { format, parseISO } from 'date-fns';
import { cn } from '@/lib/utils';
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

interface ExpenseListProps {
  onEdit: (expense: ExpenseEntry) => void;
  refreshTrigger?: number;
}

export const ExpenseList = ({ onEdit, refreshTrigger }: ExpenseListProps) => {
  const [expenses, setExpenses] = useState<ExpenseEntry[]>([]);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  useEffect(() => {
    loadExpenses();
  }, [refreshTrigger]);

  const loadExpenses = () => {
    const data = getExpenses();
    // Sort by date descending
    data.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    setExpenses(data);
  };

  const handleDelete = () => {
    if (deleteId) {
      deleteExpense(deleteId);
      loadExpenses();
      toast.success('Expense deleted successfully');
      setDeleteId(null);
    }
  };

  if (expenses.length === 0) {
    return (
      <Card>
        <CardContent className="py-8 text-center">
          <span className="text-4xl mb-3 block">📊</span>
          <p className="text-muted-foreground">No expenses recorded yet</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <>
      <div className="space-y-3">
        {expenses.map((expense) => {
          const isExpanded = expandedId === expense.id;
          const total = calculateExpenseTotal(expense);

          return (
            <Card key={expense.id} className="overflow-hidden">
              <button
                onClick={() => setExpandedId(isExpanded ? null : expense.id)}
                className="w-full p-4 flex items-center justify-between hover:bg-muted/50 transition-colors text-left"
              >
                <div>
                  <p className="font-semibold">{format(parseISO(expense.date), 'dd MMM yyyy')}</p>
                  <p className="text-sm text-muted-foreground">
                    {expense.workers.count > 0 && `${expense.workers.count} workers`}
                    {expense.items.filter(i => i.name).length > 0 && `, ${expense.items.filter(i => i.name).length} items`}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="font-bold text-expense">{formatCurrency(total)}</span>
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
                    {expense.workers.count > 0 && (
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">
                          👷 {expense.workers.count} workers
                          {expense.workers.workSummary && ` (${expense.workers.workSummary})`}
                        </span>
                        <span>{formatCurrency(expense.workers.amount)}</span>
                      </div>
                    )}
                    {expense.items.filter(i => i.name).map((item, idx) => (
                      <div key={idx} className="flex justify-between">
                        <span className="text-muted-foreground">🛒 {item.name}</span>
                        <span>{formatCurrency(item.amount)}</span>
                      </div>
                    ))}
                    {expense.other.filter(o => o.description).map((item, idx) => (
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
                        onEdit(expense);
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
                        setDeleteId(expense.id);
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
            <AlertDialogTitle>Delete Expense?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete this expense entry.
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
