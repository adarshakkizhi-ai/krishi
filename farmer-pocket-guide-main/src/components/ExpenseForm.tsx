import { useState } from 'react';
import { Plus, Trash2, Save, Users, ShoppingBag, MoreHorizontal, X, List } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { PresetInput } from './PresetInput';
import { ExpenseEntry } from '@/types/farm';
import { saveExpense, generateId } from '@/lib/storage';
import { useToast } from '@/hooks/use-toast';
import { format } from 'date-fns';
import { ExpenseList } from './ExpenseList';
import { useLanguage } from '@/contexts/LanguageContext';

export const ExpenseForm = () => {
  const { toast } = useToast();
  const { t } = useLanguage();
  const [showList, setShowList] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [refreshTrigger, setRefreshTrigger] = useState(0);
  
  const [date, setDate] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [workersCount, setWorkersCount] = useState<number>(0);
  const [workersAmount, setWorkersAmount] = useState<number>(0);
  const [workSummary, setWorkSummary] = useState<string>('');
  const [items, setItems] = useState<{ name: string; amount: number }[]>([{ name: '', amount: 0 }]);
  const [other, setOther] = useState<{ description: string; amount: number }[]>([]);

  const resetForm = () => {
    setDate(format(new Date(), 'yyyy-MM-dd'));
    setWorkersCount(0);
    setWorkersAmount(0);
    setWorkSummary('');
    setItems([{ name: '', amount: 0 }]);
    setOther([]);
    setEditingId(null);
  };

  const handleEdit = (expense: ExpenseEntry) => {
    setEditingId(expense.id);
    setDate(expense.date);
    setWorkersCount(expense.workers.count);
    setWorkersAmount(expense.workers.amount);
    setWorkSummary(expense.workers.workSummary || '');
    setItems(expense.items.length > 0 ? expense.items : [{ name: '', amount: 0 }]);
    setOther(expense.other);
    setShowList(false);
  };

  const addItem = () => {
    setItems([...items, { name: '', amount: 0 }]);
  };

  const removeItem = (index: number) => {
    setItems(items.filter((_, i) => i !== index));
  };

  const updateItem = (index: number, field: 'name' | 'amount', value: string | number) => {
    const newItems = [...items];
    newItems[index] = { ...newItems[index], [field]: value };
    setItems(newItems);
  };

  const addOther = () => {
    setOther([...other, { description: '', amount: 0 }]);
  };

  const removeOther = (index: number) => {
    setOther(other.filter((_, i) => i !== index));
  };

  const updateOther = (index: number, field: 'description' | 'amount', value: string | number) => {
    const newOther = [...other];
    newOther[index] = { ...newOther[index], [field]: value };
    setOther(newOther);
  };

  const handleSubmit = () => {
    const expense: ExpenseEntry = {
      id: editingId || generateId(),
      date,
      workers: { count: workersCount, amount: workersAmount, workSummary },
      items: items.filter(i => i.name || i.amount > 0),
      other: other.filter(o => o.description || o.amount > 0),
    };

    saveExpense(expense);
    
    toast({
      title: editingId ? t('expenseUpdated') : t('expenseSaved'),
      description: `${format(new Date(date), 'dd MMM yyyy')} - ${editingId ? t('updatedSuccessfully') : t('savedSuccessfully')}`,
    });

    resetForm();
    setRefreshTrigger(prev => prev + 1);
  };

  const total = Math.round(workersAmount) + 
    items.reduce((sum, i) => sum + Math.round(i.amount || 0), 0) + 
    other.reduce((sum, o) => sum + Math.round(o.amount || 0), 0);

  if (showList) {
    return (
      <div className="p-4 space-y-4 animate-fade-in">
        <div className="gradient-expense text-primary-foreground p-6 rounded-2xl shadow-lg">
          <div className="flex justify-between items-start">
            <div>
              <h1 className="text-2xl font-bold mb-1">{t('expenseHistory')}</h1>
              <p className="opacity-90">{t('viewEditDelete')}</p>
            </div>
            <Button 
              variant="secondary" 
              size="sm"
              onClick={() => setShowList(false)}
            >
              <Plus className="w-4 h-4 mr-1" />
              {t('addNew')}
            </Button>
          </div>
        </div>
        <ExpenseList onEdit={handleEdit} refreshTrigger={refreshTrigger} />
      </div>
    );
  }

  return (
    <div className="p-4 space-y-4 animate-fade-in">
      <div className="gradient-expense text-primary-foreground p-6 rounded-2xl shadow-lg">
        <div className="flex justify-between items-start">
          <div>
            <h1 className="text-2xl font-bold mb-1">
              {editingId ? t('editExpense') : t('addExpense')}
            </h1>
            <p className="opacity-90">{t('recordExpense')}</p>
          </div>
          <div className="flex gap-2">
            {editingId && (
              <Button 
                variant="secondary" 
                size="sm"
                onClick={resetForm}
              >
                <X className="w-4 h-4 mr-1" />
                {t('cancel')}
              </Button>
            )}
            <Button 
              variant="secondary" 
              size="sm"
              onClick={() => setShowList(true)}
            >
              <List className="w-4 h-4 mr-1" />
              {t('history')}
            </Button>
          </div>
        </div>
      </div>

      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-lg flex items-center gap-2">
            📅 {t('date')}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="text-lg h-12"
          />
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-lg flex items-center gap-2">
            <Users className="w-5 h-5 text-primary" />
            {t('labourExpense')}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label className="text-muted-foreground text-sm">{t('workers')}</Label>
              <Input
                type="number"
                placeholder="0"
                value={workersCount || ''}
                onChange={(e) => setWorkersCount(Number(e.target.value))}
                className="text-lg h-12 mt-1"
              />
            </div>
            <div>
              <Label className="text-muted-foreground text-sm">{t('amount')} (₹)</Label>
              <Input
                type="number"
                placeholder="0"
                value={workersAmount || ''}
                onChange={(e) => setWorkersAmount(Number(e.target.value))}
                className="text-lg h-12 mt-1"
              />
            </div>
          </div>
          <div>
            <Label className="text-muted-foreground text-sm">{t('description')}</Label>
            <div className="mt-1">
              <PresetInput
                value={workSummary}
                onChange={setWorkSummary}
                presets={['One male and one female', 'Raman', 'Two males', 'Harvesting', 'Weeding', 'Planting']}
                placeholder="Or type custom description..."
                className="text-lg h-12"
              />
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-3">
          <div className="flex justify-between items-center">
            <CardTitle className="text-lg flex items-center gap-2">
              <ShoppingBag className="w-5 h-5 text-secondary" />
              {t('fertilizerExpense')}
            </CardTitle>
            <Button variant="ghost" size="sm" onClick={addItem}>
              <Plus className="w-4 h-4" /> {t('add')}
            </Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-3">
          {items.map((item, index) => (
            <div key={index} className="space-y-2 pb-3 border-b border-border last:border-0 last:pb-0">
              <PresetInput
                value={item.name}
                onChange={(val) => updateItem(index, 'name', val)}
                presets={['Petrol', 'Medicine', 'Fertilizer', 'Seeds', 'Electricity Bill']}
                placeholder="Or type item name..."
                className="flex-1 h-11"
              />
              <div className="flex gap-2 items-center">
                <Input
                  type="number"
                  placeholder="₹ Amount"
                  value={item.amount || ''}
                  onChange={(e) => updateItem(index, 'amount', Number(e.target.value))}
                  className="flex-1 h-11"
                />
                {items.length > 1 && (
                  <Button variant="ghost" size="icon" onClick={() => removeItem(index)} className="text-destructive">
                    <Trash2 className="w-4 h-4" />
                  </Button>
                )}
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-3">
          <div className="flex justify-between items-center">
            <CardTitle className="text-lg flex items-center gap-2">
              <MoreHorizontal className="w-5 h-5 text-accent" />
              {t('otherExpense')}
            </CardTitle>
            <Button variant="ghost" size="sm" onClick={addOther}>
              <Plus className="w-4 h-4" /> {t('add')}
            </Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-3">
          {other.length === 0 ? (
            <p className="text-muted-foreground text-sm text-center py-2">
              {t('noOtherExpense')}
            </p>
          ) : (
            other.map((item, index) => (
              <div key={index} className="flex gap-2 items-center">
                <Input
                  placeholder={t('description')}
                  value={item.description}
                  onChange={(e) => updateOther(index, 'description', e.target.value)}
                  className="flex-1 h-11"
                />
                <Input
                  type="number"
                  placeholder="₹"
                  value={item.amount || ''}
                  onChange={(e) => updateOther(index, 'amount', Number(e.target.value))}
                  className="w-24 h-11"
                />
                <Button variant="ghost" size="icon" onClick={() => removeOther(index)} className="text-destructive">
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
            ))
          )}
        </CardContent>
      </Card>

      <Card className="bg-expense/5 border-expense/20">
        <CardContent className="pt-5">
          <div className="flex justify-between items-center">
            <span className="text-lg font-semibold">{t('totalExpense')}</span>
            <span className="text-2xl font-bold text-expense">₹{total.toLocaleString('en-IN')}</span>
          </div>
        </CardContent>
      </Card>

      <Button variant="expense" size="lg" className="w-full" onClick={handleSubmit}>
        <Save className="w-5 h-5" />
        {editingId ? t('updateExpense') : t('saveExpense')}
      </Button>
    </div>
  );
};
