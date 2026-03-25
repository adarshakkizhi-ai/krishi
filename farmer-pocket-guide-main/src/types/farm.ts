export interface ExpenseEntry {
  id: string;
  date: string;
  workers: {
    count: number;
    amount: number;
    workSummary: string;
  };
  items: {
    name: string;
    amount: number;
  }[];
  other: {
    description: string;
    amount: number;
  }[];
}

export interface IncomeEntry {
  id: string;
  date: string;
  coconut: {
    kg: number;
    amount: number;
  };
  arecanut: {
    kg: number;
    amount: number;
  };
  ownerPayment: number;
  other: {
    description: string;
    amount: number;
  }[];
}

export interface MonthlyData {
  month: string;
  year: number;
  totalExpense: number;
  totalIncome: number;
  expenses: ExpenseEntry[];
  incomes: IncomeEntry[];
  carryForward: number; // Previous month's balance carried forward
  netBalance: number; // This month's net (income - expense + carryForward)
}
