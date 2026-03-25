import { ExpenseEntry, IncomeEntry } from '@/types/farm';

const EXPENSES_KEY = 'farm_expenses';
const INCOMES_KEY = 'farm_incomes';

export const getExpenses = (): ExpenseEntry[] => {
  const data = localStorage.getItem(EXPENSES_KEY);
  return data ? JSON.parse(data) : [];
};

export const saveExpense = (expense: ExpenseEntry): void => {
  const expenses = getExpenses();
  const existingIndex = expenses.findIndex(e => e.id === expense.id);
  
  if (existingIndex >= 0) {
    expenses[existingIndex] = expense;
  } else {
    expenses.push(expense);
  }
  
  localStorage.setItem(EXPENSES_KEY, JSON.stringify(expenses));
};

export const deleteExpense = (id: string): void => {
  const expenses = getExpenses().filter(e => e.id !== id);
  localStorage.setItem(EXPENSES_KEY, JSON.stringify(expenses));
};

export const getIncomes = (): IncomeEntry[] => {
  const data = localStorage.getItem(INCOMES_KEY);
  return data ? JSON.parse(data) : [];
};

export const saveIncome = (income: IncomeEntry): void => {
  const incomes = getIncomes();
  const existingIndex = incomes.findIndex(i => i.id === income.id);
  
  if (existingIndex >= 0) {
    incomes[existingIndex] = income;
  } else {
    incomes.push(income);
  }
  
  localStorage.setItem(INCOMES_KEY, JSON.stringify(incomes));
};

export const deleteIncome = (id: string): void => {
  const incomes = getIncomes().filter(i => i.id !== id);
  localStorage.setItem(INCOMES_KEY, JSON.stringify(incomes));
};

export const generateId = (): string => {
  return Date.now().toString(36) + Math.random().toString(36).substr(2);
};
