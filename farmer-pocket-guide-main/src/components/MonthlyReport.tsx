import { useState, useEffect, useRef } from 'react';
import { FileDown, Calendar, TrendingUp, TrendingDown, ChevronDown, ChevronUp, Loader2, FileText, Share2, Languages } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { getExpenses, getIncomes } from '@/lib/storage';
import { getMonthlyReport, formatCurrency, calculateExpenseTotal, calculateIncomeTotal } from '@/lib/calculations';
import { generatePDF } from '@/lib/pdfGenerator';
import { MonthlyData } from '@/types/farm';
import { format, parseISO } from 'date-fns';
import { cn } from '@/lib/utils';
import { useLanguage } from '@/contexts/LanguageContext';
import { LanguageSwitcher } from '@/components/LanguageSwitcher';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

export const MonthlyReport = () => {
  const { t } = useLanguage();
  const [startDate, setStartDate] = useState('2025-01-01');
  const [endDate, setEndDate] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [monthlyData, setMonthlyData] = useState<MonthlyData[]>([]);
  const [isDownloading, setIsDownloading] = useState(false);
  const [expandedMonths, setExpandedMonths] = useState<Set<string>>(new Set());
  const [showDescDialog, setShowDescDialog] = useState(false);
  const lastPdfRef = useRef<{ blob: Blob; fileName: string } | null>(null);

  useEffect(() => {
    const expenses = getExpenses();
    const incomes = getIncomes();
    const report = getMonthlyReport(
      expenses,
      incomes,
      new Date(startDate),
      new Date(endDate)
    );
    setMonthlyData(report);
  }, [startDate, endDate]);

  const toggleMonth = (monthKey: string) => {
    const newExpanded = new Set(expandedMonths);
    if (newExpanded.has(monthKey)) {
      newExpanded.delete(monthKey);
    } else {
      newExpanded.add(monthKey);
    }
    setExpandedMonths(newExpanded);
  };

  const handleDownloadClick = () => {
    setShowDescDialog(true);
  };

  const downloadBlob = (blob: Blob, fileName: string) => {
    const blobUrl = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = blobUrl;
    link.download = fileName;
    link.style.display = 'none';
    document.body.appendChild(link);
    link.click();
    setTimeout(() => {
      document.body.removeChild(link);
      URL.revokeObjectURL(blobUrl);
    }, 100);
  };

  const handleDownloadPDF = async (includeDescriptions: boolean) => {
    setShowDescDialog(false);
    setIsDownloading(true);
    try {
      const result = await generatePDF(monthlyData, startDate, endDate, includeDescriptions);
      lastPdfRef.current = result;
      downloadBlob(result.blob, result.fileName);
      toast.success(t('pdfDownloaded'));
    } catch (error) {
      toast.error(t('pdfError'));
      console.error('PDF download error:', error);
    } finally {
      setIsDownloading(false);
    }
  };

  const handleShareWhatsApp = async () => {
    if (!lastPdfRef.current) {
      // Generate PDF first without descriptions
      setIsDownloading(true);
      try {
        const result = await generatePDF(monthlyData, startDate, endDate, false);
        lastPdfRef.current = result;
      } catch (error) {
        toast.error(t('pdfError'));
        setIsDownloading(false);
        return;
      }
      setIsDownloading(false);
    }

    const { blob, fileName } = lastPdfRef.current;
    const file = new File([blob], fileName, { type: 'application/pdf' });

    const summaryText = `📒 *Krishi Ledger Report*\n📅 ${format(parseISO(startDate), 'dd MMM yyyy')} to ${format(parseISO(endDate), 'dd MMM yyyy')}\n\n📥 *Opening Balance:* ${formatCurrency(openingBalance)}\n💰 *Current Income:* ${formatCurrency(totalIncome)}\n📊 *Adjusted Income:* ${formatCurrency(totalIncome)} ${openingBalance >= 0 ? '+' : '-'} ${formatCurrency(Math.abs(openingBalance))} = ${formatCurrency(adjustedIncome)}\n💸 *Total Expense:* ${formatCurrency(totalExpense)}\n\n🏦 *Final Balance:* ${formatCurrency(balance)}\n${balance > 0 ? '🟢 NET PROFIT' : balance < 0 ? '🔴 NET LOSS' : '🔵 BALANCE CLEARED'}`;

    if (navigator.share && navigator.canShare({ files: [file] })) {
      try {
        await navigator.share({
          title: 'Krishi Ledger Report',
          text: summaryText,
          files: [file],
        });
        toast.success('Shared successfully!');
      } catch (err: any) {
        if (err.name !== 'AbortError') {
          toast.error('Sharing failed');
        }
      }
    } else {
      const text = encodeURIComponent(summaryText);
      window.open(`https://wa.me/?text=${text}`, '_blank');
      toast.info('PDF downloaded. Please attach it manually in WhatsApp.');
      downloadBlob(blob, fileName);
    }
  };

  const totalExpense = monthlyData.reduce((sum, m) => sum + m.totalExpense, 0);
  const totalIncome = monthlyData.reduce((sum, m) => sum + m.totalIncome, 0);
  const openingBalance = monthlyData.length > 0 ? monthlyData[0].carryForward : 0;
  const adjustedIncome = totalIncome + openingBalance;
  const balance = adjustedIncome - totalExpense;

  // Chart data
  const chartData = monthlyData.map(m => ({
    name: `${m.month.substring(0, 3)} ${m.year}`,
    Expense: m.totalExpense,
    Income: m.totalIncome,
    Balance: m.netBalance,
  }));

  return (
    <div className="p-4 space-y-4 animate-fade-in">
      <div className="gradient-hero text-primary-foreground p-6 rounded-2xl shadow-lg relative">
        <div className="absolute top-3 right-3">
          <LanguageSwitcher iconOnly />
        </div>
        <h1 className="text-2xl font-bold mb-1">{t('monthlyReport')}</h1>
        <p className="opacity-90">{t('selectMonth')}</p>
      </div>

      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-lg flex items-center gap-2">
            <Calendar className="w-5 h-5 text-primary" />
            {t('date')}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label className="text-muted-foreground text-sm">{t('date')}</Label>
              <Input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="h-11 mt-1"
              />
            </div>
            <div>
              <Label className="text-muted-foreground text-sm">{t('date')}</Label>
              <Input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="h-11 mt-1"
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {monthlyData.length > 0 && (
        <>
          <div className="grid grid-cols-3 gap-3">
            <Card className="bg-expense/5 border-expense/20">
              <CardContent className="pt-4 pb-4 text-center">
                <TrendingDown className="w-5 h-5 text-expense mx-auto mb-1" />
                <p className="text-xs text-muted-foreground">{t('expense')}</p>
                <p className="text-lg font-bold text-expense">{formatCurrency(totalExpense)}</p>
              </CardContent>
            </Card>
            <Card className="bg-income/5 border-income/20">
              <CardContent className="pt-4 pb-4 text-center">
                <TrendingUp className="w-5 h-5 text-income mx-auto mb-1" />
                <p className="text-xs text-muted-foreground">Adjusted Income</p>
                <p className="text-lg font-bold text-income">{formatCurrency(adjustedIncome)}</p>
                <p className="text-[10px] text-muted-foreground mt-0.5">
                  {formatCurrency(totalIncome)} {openingBalance >= 0 ? '+' : '-'} {formatCurrency(Math.abs(openingBalance))}
                </p>
              </CardContent>
            </Card>
            <Card className={cn(
              "border",
              balance >= 0 ? "bg-income/5 border-income/20" : "bg-expense/5 border-expense/20"
            )}>
              <CardContent className="pt-4 pb-4 text-center">
                <span className="text-lg mx-auto mb-1 block">💰</span>
                <p className="text-xs text-muted-foreground">{t('netBalance')}</p>
                <p className={cn(
                  "text-lg font-bold",
                  balance >= 0 ? "text-income" : "text-expense"
                )}>{formatCurrency(balance)}</p>
              </CardContent>
            </Card>
          </div>

          <div className="flex gap-3">
            <Button 
              variant="default" 
              size="lg" 
              className="flex-1" 
              onClick={handleDownloadClick}
              disabled={isDownloading}
            >
              {isDownloading ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : (
                <FileDown className="w-5 h-5" />
              )}
              {isDownloading ? t('downloading') : t('downloadPdf')}
            </Button>
            <Button
              variant="income"
              size="lg"
              onClick={handleShareWhatsApp}
              disabled={isDownloading || monthlyData.length === 0}
            >
              <Share2 className="w-5 h-5" />
              WhatsApp
            </Button>
          </div>

          {/* Month-wise Histogram Chart */}
          {chartData.length > 0 && (
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-lg flex items-center gap-2">
                  📊 Month-wise Summary
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="w-full h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={chartData} margin={{ top: 5, right: 10, left: -10, bottom: 5 }}>
                      <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
                      <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                      <YAxis tick={{ fontSize: 11 }} />
                      <Tooltip 
                        formatter={(value: number) => formatCurrency(value)}
                        contentStyle={{ borderRadius: '8px', fontSize: '12px' }}
                      />
                      <Legend wrapperStyle={{ fontSize: '12px' }} />
                      <Bar dataKey="Expense" fill="hsl(0, 72%, 51%)" radius={[4, 4, 0, 0]} />
                      <Bar dataKey="Income" fill="hsl(142, 71%, 45%)" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
          )}

          <div className="space-y-3">
          {monthlyData.map((month) => {
              const monthKey = `${month.month}-${month.year}`;
              const isExpanded = expandedMonths.has(monthKey);

              return (
                <Card key={monthKey} className="overflow-hidden">
                  <button
                    onClick={() => toggleMonth(monthKey)}
                    className="w-full p-4 flex items-center justify-between hover:bg-muted/50 transition-colors"
                  >
                    <div className="text-left">
                      <h3 className="font-bold text-lg">{month.month} {month.year}</h3>
                      <div className="flex gap-4 text-sm mt-1">
                        <span className="text-expense">↓ {formatCurrency(month.totalExpense)}</span>
                        <span className="text-income">↑ {formatCurrency(month.totalIncome)}</span>
                      </div>
                      {month.carryForward !== 0 && (
                        <div className={cn(
                          "text-xs mt-1",
                          month.carryForward >= 0 ? "text-income" : "text-expense"
                        )}>
                          {month.carryForward >= 0 ? "➕" : "➖"} Carry Forward: {formatCurrency(Math.abs(month.carryForward))}
                        </div>
                      )}
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="text-right">
                        <span className={cn(
                          "font-bold block",
                          month.netBalance > 0 ? "text-income" : month.netBalance < 0 ? "text-expense" : "text-blue-500"
                        )}>
                          {formatCurrency(month.netBalance)}
                        </span>
                        <span className="text-xs text-muted-foreground">
                          {month.netBalance > 0 ? t('profit') : month.netBalance < 0 ? t('loss') : '✅ Cleared'}
                        </span>
                      </div>
                      {isExpanded ? (
                        <ChevronUp className="w-5 h-5 text-muted-foreground" />
                      ) : (
                        <ChevronDown className="w-5 h-5 text-muted-foreground" />
                      )}
                    </div>
                  </button>

                  {isExpanded && (
                    <CardContent className="pt-0 border-t animate-fade-in">
                      {month.expenses.length > 0 && (
                        <div className="mt-4">
                          <h4 className="font-semibold text-sm text-muted-foreground mb-2">📊 {t('expenseSummary')}</h4>
                          <div className="space-y-2">
                            {month.expenses.map((exp) => (
                              <div key={exp.id} className="bg-muted/30 rounded-lg p-3 text-sm">
                                <div className="flex justify-between items-center mb-1">
                                  <span className="font-medium">{format(parseISO(exp.date), 'dd MMM')}</span>
                                  <span className="font-bold text-expense">{formatCurrency(calculateExpenseTotal(exp))}</span>
                                </div>
                                <div className="text-muted-foreground text-xs space-y-0.5">
                                  {exp.workers.count > 0 && (
                                    <p>👷 {exp.workers.count} {t('workers').toLowerCase()} - {formatCurrency(exp.workers.amount)}{exp.workers.workSummary && ` (${exp.workers.workSummary})`}</p>
                                  )}
                                  {exp.items.map((item, i) => item.name && (
                                    <p key={i}>🛒 {item.name} - {formatCurrency(item.amount)}</p>
                                  ))}
                                  {exp.other.map((o, i) => o.description && (
                                    <p key={i}>📝 {o.description} - {formatCurrency(o.amount)}</p>
                                  ))}
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {month.incomes.length > 0 && (
                        <div className="mt-4">
                          <h4 className="font-semibold text-sm text-muted-foreground mb-2">💰 {t('incomeSummary')}</h4>
                          <div className="space-y-2">
                            {month.incomes.map((inc) => (
                              <div key={inc.id} className="bg-muted/30 rounded-lg p-3 text-sm">
                                <div className="flex justify-between items-center mb-1">
                                  <span className="font-medium">{format(parseISO(inc.date), 'dd MMM')}</span>
                                  <span className="font-bold text-income">{formatCurrency(calculateIncomeTotal(inc))}</span>
                                </div>
                                <div className="text-muted-foreground text-xs space-y-0.5">
                                  {inc.coconut?.amount > 0 && <p>🥥 {t('coconut')} - {inc.coconut.kg}kg - {formatCurrency(inc.coconut.amount)}</p>}
                                  {inc.arecanut?.amount > 0 && <p>🌴 {t('arecanut')} - {inc.arecanut.kg}kg - {formatCurrency(inc.arecanut.amount)}</p>}
                                  {inc.ownerPayment > 0 && <p>💵 {t('ownerPayment')} - {formatCurrency(inc.ownerPayment)}</p>}
                                  {inc.other.map((o, i) => o.description && (
                                    <p key={i}>📝 {o.description} - {formatCurrency(o.amount)}</p>
                                  ))}
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </CardContent>
                  )}
                </Card>
              );
            })}
          </div>
        </>
      )}

      {monthlyData.length === 0 && (
        <Card>
          <CardContent className="py-12 text-center">
            <span className="text-5xl mb-4 block">📊</span>
            <h3 className="font-semibold text-lg mb-2">{t('noData')}</h3>
            <p className="text-muted-foreground text-sm">
              {t('noData')}
            </p>
          </CardContent>
        </Card>
      )}

      {/* Description option dialog */}
      <Dialog open={showDescDialog} onOpenChange={setShowDescDialog}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <FileText className="w-5 h-5 text-primary" />
              {t('includeDescriptions')}
            </DialogTitle>
            <DialogDescription>
              {t('includeDescriptionsInfo')}
            </DialogDescription>
          </DialogHeader>
          <div className="flex gap-3 mt-4">
            <Button
              variant="outline"
              className="flex-1"
              onClick={() => handleDownloadPDF(false)}
            >
              {t('no')}
            </Button>
            <Button
              className="flex-1"
              onClick={() => handleDownloadPDF(true)}
            >
              {t('yes')}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};
