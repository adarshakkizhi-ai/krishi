import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { MinusCircle, PlusCircle, FileText, TrendingUp, TrendingDown, Palmtree, Languages } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Layout } from '@/components/Layout';
import { getExpenses, getIncomes } from '@/lib/storage';
import { calculateExpenseTotal, calculateIncomeTotal, formatCurrency } from '@/lib/calculations';
import { format, startOfMonth, endOfMonth } from 'date-fns';
import { useLanguage } from '@/contexts/LanguageContext';
import { LanguageSwitcher } from '@/components/LanguageSwitcher';

const Index = () => {
  const navigate = useNavigate();
  const { t } = useLanguage();
  const [stats, setStats] = useState({
    totalExpense: 0,
    totalIncome: 0,
    thisMonthExpense: 0,
    thisMonthIncome: 0,
  });

  useEffect(() => {
    const expenses = getExpenses();
    const incomes = getIncomes();
    
    const now = new Date();
    const monthStart = startOfMonth(now);
    const monthEnd = endOfMonth(now);

    const totalExpense = expenses.reduce((sum, e) => sum + calculateExpenseTotal(e), 0);
    const totalIncome = incomes.reduce((sum, i) => sum + calculateIncomeTotal(i), 0);

    const thisMonthExpense = expenses
      .filter(e => {
        const date = new Date(e.date);
        return date >= monthStart && date <= monthEnd;
      })
      .reduce((sum, e) => sum + calculateExpenseTotal(e), 0);

    const thisMonthIncome = incomes
      .filter(i => {
        const date = new Date(i.date);
        return date >= monthStart && date <= monthEnd;
      })
      .reduce((sum, i) => sum + calculateIncomeTotal(i), 0);

    setStats({ totalExpense, totalIncome, thisMonthExpense, thisMonthIncome });
  }, []);

  const balance = stats.totalIncome - stats.totalExpense;

  return (
    <Layout>
      <div className="p-4 space-y-6">
        {/* Header */}
        <div className="gradient-hero text-primary-foreground p-6 rounded-2xl shadow-lg animate-fade-in relative">
          <div className="absolute top-3 right-3">
            <LanguageSwitcher iconOnly />
          </div>
          <div className="flex items-center gap-3 mb-3">
            <div className="w-12 h-12 bg-primary-foreground/20 rounded-full flex items-center justify-center">
              <Palmtree className="w-7 h-7" />
            </div>
            <div>
              <h1 className="text-2xl font-bold">{t('appName')}</h1>
              <p className="opacity-90 text-sm">{t('appTagline')}</p>
            </div>
          </div>
          <div className="mt-4 pt-4 border-t border-primary-foreground/20">
            <p className="text-sm opacity-80 mb-1">{t('totalBalance')}</p>
            <p className="text-3xl font-bold">{formatCurrency(balance)}</p>
          </div>
        </div>

        {/* This Month Stats */}
        <div className="animate-slide-up" style={{ animationDelay: '0.1s' }}>
          <h2 className="text-lg font-bold mb-3 flex items-center gap-2">
            📅 {format(new Date(), 'MMMM yyyy')}
          </h2>
          <div className="grid grid-cols-2 gap-3">
            <Card className="bg-expense/5 border-expense/20">
              <CardContent className="pt-4 pb-4">
                <div className="flex items-center gap-2 mb-1">
                  <TrendingDown className="w-4 h-4 text-expense" />
                  <span className="text-sm text-muted-foreground">{t('expense')}</span>
                </div>
                <p className="text-xl font-bold text-expense">{formatCurrency(stats.thisMonthExpense)}</p>
              </CardContent>
            </Card>
            <Card className="bg-income/5 border-income/20">
              <CardContent className="pt-4 pb-4">
                <div className="flex items-center gap-2 mb-1">
                  <TrendingUp className="w-4 h-4 text-income" />
                  <span className="text-sm text-muted-foreground">{t('income')}</span>
                </div>
                <p className="text-xl font-bold text-income">{formatCurrency(stats.thisMonthIncome)}</p>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="animate-slide-up" style={{ animationDelay: '0.2s' }}>
          <h2 className="text-lg font-bold mb-3">{t('quickActions')}</h2>
          <div className="grid grid-cols-2 gap-3">
            <Button
              variant="action"
              size="xl"
              className="flex-col h-28 gap-2"
              onClick={() => navigate('/expense')}
            >
              <div className="w-12 h-12 gradient-expense rounded-full flex items-center justify-center">
                <MinusCircle className="w-6 h-6 text-primary-foreground" />
              </div>
              <span className="font-semibold">{t('addExpense')}</span>
            </Button>
            <Button
              variant="action"
              size="xl"
              className="flex-col h-28 gap-2"
              onClick={() => navigate('/income')}
            >
              <div className="w-12 h-12 gradient-income rounded-full flex items-center justify-center">
                <PlusCircle className="w-6 h-6 text-primary-foreground" />
              </div>
              <span className="font-semibold">{t('addIncome')}</span>
            </Button>
          </div>
        </div>

        {/* Report Button */}
        <div className="animate-slide-up" style={{ animationDelay: '0.3s' }}>
          <Button
            variant="default"
            size="lg"
            className="w-full"
            onClick={() => navigate('/report')}
          >
            <FileText className="w-5 h-5" />
            {t('viewReport')}
          </Button>
        </div>

        {/* All Time Stats */}
        <div className="animate-slide-up" style={{ animationDelay: '0.4s' }}>
          <Card>
            <CardContent className="pt-5">
              <h3 className="font-bold text-muted-foreground text-sm mb-4">{t('allTimeSummary')}</h3>
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-muted-foreground">{t('totalExpense')}</span>
                  <span className="font-semibold text-expense">{formatCurrency(stats.totalExpense)}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-muted-foreground">{t('totalIncome')}</span>
                  <span className="font-semibold text-income">{formatCurrency(stats.totalIncome)}</span>
                </div>
                <div className="border-t pt-3">
                  <div className="flex justify-between items-center">
                    <span className="font-bold">{t('netBalance')}</span>
                    <span className={`font-bold text-lg ${balance >= 0 ? 'text-income' : 'text-expense'}`}>
                      {formatCurrency(balance)}
                    </span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </Layout>
  );
};

export default Index;
