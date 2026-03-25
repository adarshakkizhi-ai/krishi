import { ExpenseEntry, IncomeEntry, MonthlyData } from '@/types/farm';
import { format, parseISO } from 'date-fns';

export const calculateExpenseTotal = (expense: ExpenseEntry): number => {
  const workersTotal = Math.round(expense.workers.amount || 0);
  const itemsTotal = expense.items.reduce((sum, item) => sum + Math.round(item.amount || 0), 0);
  const otherTotal = expense.other.reduce((sum, item) => sum + Math.round(item.amount || 0), 0);
  return Math.round(workersTotal + itemsTotal + otherTotal);
};

export const calculateIncomeTotal = (income: IncomeEntry): number => {
  const coconutTotal = Math.round(income.coconut?.amount || 0);
  const arecanutTotal = Math.round(income.arecanut?.amount || 0);
  const ownerPayment = Math.round(income.ownerPayment || 0);
  const otherTotal = income.other.reduce((sum, item) => sum + Math.round(item.amount || 0), 0);
  return Math.round(coconutTotal + arecanutTotal + ownerPayment + otherTotal);
};

export const getMonthlyReport = (
  expenses: ExpenseEntry[],
  incomes: IncomeEntry[],
  startDate: Date,
  endDate: Date
): MonthlyData[] => {
  const allMonthlyMap = new Map<string, MonthlyData>();

  // Process ALL expenses (not just selected range) to build full history
  expenses.forEach(expense => {
    const expenseDate = parseISO(expense.date);
    const monthKey = format(expenseDate, 'yyyy-MM');
    const monthName = format(expenseDate, 'MMMM');
    const year = expenseDate.getFullYear();

    if (!allMonthlyMap.has(monthKey)) {
      allMonthlyMap.set(monthKey, {
        month: monthName,
        year,
        totalExpense: 0,
        totalIncome: 0,
        expenses: [],
        incomes: [],
        carryForward: 0,
        netBalance: 0,
      });
    }

    const monthData = allMonthlyMap.get(monthKey)!;
    monthData.expenses.push(expense);
    monthData.totalExpense += calculateExpenseTotal(expense);
  });

  // Process ALL incomes
  incomes.forEach(income => {
    const incomeDate = parseISO(income.date);
    const monthKey = format(incomeDate, 'yyyy-MM');
    const monthName = format(incomeDate, 'MMMM');
    const year = incomeDate.getFullYear();

    if (!allMonthlyMap.has(monthKey)) {
      allMonthlyMap.set(monthKey, {
        month: monthName,
        year,
        totalExpense: 0,
        totalIncome: 0,
        expenses: [],
        incomes: [],
        carryForward: 0,
        netBalance: 0,
      });
    }

    const monthData = allMonthlyMap.get(monthKey)!;
    monthData.incomes.push(income);
    monthData.totalIncome += calculateIncomeTotal(income);
  });

  // Sort ALL months chronologically
  const allSorted = Array.from(allMonthlyMap.entries()).sort(([a], [b]) => a.localeCompare(b));

  // Calculate carry forward across ALL months (linked chain)
  let carryForward = 0;
  for (const [, month] of allSorted) {
    month.carryForward = carryForward;
    const effectiveIncome = month.totalIncome + carryForward;
    month.netBalance = effectiveIncome - month.totalExpense;
    carryForward = month.netBalance; // This month's final balance becomes next month's carry forward
  }

  // Now filter to only return months within the selected date range
  const startKey = format(startDate, 'yyyy-MM');
  const endKey = format(endDate, 'yyyy-MM');

  const filteredData = allSorted
    .filter(([key]) => key >= startKey && key <= endKey)
    .map(([, month]) => month);

  return filteredData;
};

export const formatCurrency = (amount: number): string => {
  const rounded = Math.round(amount);
  const formatted = new Intl.NumberFormat('en-IN', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(Math.abs(rounded));
  const sign = rounded < 0 ? '-' : '';
  return `${sign}\u20B9${formatted}`;
};
