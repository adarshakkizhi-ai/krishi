import { useState } from 'react';
import { Plus, Trash2, Save, Palmtree, CircleDollarSign, MoreHorizontal, X, List } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { IncomeEntry } from '@/types/farm';
import { saveIncome, generateId } from '@/lib/storage';
import { useToast } from '@/hooks/use-toast';
import { format } from 'date-fns';
import { IncomeList } from './IncomeList';
import { useLanguage } from '@/contexts/LanguageContext';

export const IncomeForm = () => {
  const { toast } = useToast();
  const { t } = useLanguage();
  const [showList, setShowList] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  const [date, setDate] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [coconutKg, setCoconutKg] = useState<number>(0);
  const [coconutAmount, setCoconutAmount] = useState<number>(0);
  const [arecanutKg, setArecanutKg] = useState<number>(0);
  const [arecanutAmount, setArecanutAmount] = useState<number>(0);
  const [ownerPayment, setOwnerPayment] = useState<number>(0);
  const [other, setOther] = useState<{ description: string; amount: number }[]>([]);

  const resetForm = () => {
    setDate(format(new Date(), 'yyyy-MM-dd'));
    setCoconutKg(0);
    setCoconutAmount(0);
    setArecanutKg(0);
    setArecanutAmount(0);
    setOwnerPayment(0);
    setOther([]);
    setEditingId(null);
  };

  const handleEdit = (income: IncomeEntry) => {
    setEditingId(income.id);
    setDate(income.date);
    setCoconutKg(income.coconut?.kg || 0);
    setCoconutAmount(income.coconut?.amount || 0);
    setArecanutKg(income.arecanut?.kg || 0);
    setArecanutAmount(income.arecanut?.amount || 0);
    setOwnerPayment(income.ownerPayment || 0);
    setOther(income.other || []);
    setShowList(false);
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
    const income: IncomeEntry = {
      id: editingId || generateId(),
      date,
      coconut: { kg: coconutKg, amount: coconutAmount },
      arecanut: { kg: arecanutKg, amount: arecanutAmount },
      ownerPayment,
      other: other.filter(o => o.description || o.amount > 0),
    };

    saveIncome(income);
    
    toast({
      title: editingId ? t('incomeUpdated') : t('incomeSaved'),
      description: `${format(new Date(date), 'dd MMM yyyy')} - ${editingId ? t('updatedSuccessfully') : t('savedSuccessfully')}`,
    });

    resetForm();
    setRefreshTrigger(prev => prev + 1);
  };

  const total = coconutAmount + arecanutAmount + ownerPayment + 
    other.reduce((sum, o) => sum + (o.amount || 0), 0);

  if (showList) {
    return (
      <div className="p-4 space-y-4 animate-fade-in">
        <div className="gradient-income text-primary-foreground p-6 rounded-2xl shadow-lg">
          <div className="flex justify-between items-start">
            <div>
              <h1 className="text-2xl font-bold mb-1">{t('incomeHistory')}</h1>
              <p className="opacity-90">{t('viewEditDeleteIncome')}</p>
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
        <IncomeList onEdit={handleEdit} refreshTrigger={refreshTrigger} />
      </div>
    );
  }

  return (
    <div className="p-4 space-y-4 animate-fade-in">
      <div className="gradient-income text-primary-foreground p-6 rounded-2xl shadow-lg">
        <div className="flex justify-between items-start">
          <div>
            <h1 className="text-2xl font-bold mb-1">
              {editingId ? t('editIncome') : t('addIncome')}
            </h1>
            <p className="opacity-90">{t('recordIncome')}</p>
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
            <Palmtree className="w-5 h-5 text-primary" />
            {t('salesIncome')}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label className="text-muted-foreground text-sm mb-2 block">🥥 {t('coconutSale')}</Label>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label className="text-muted-foreground text-xs">{t('quantity')}</Label>
                <Input
                  type="number"
                  placeholder="0"
                  value={coconutKg || ''}
                  onChange={(e) => setCoconutKg(Number(e.target.value))}
                  className="text-lg h-12 mt-1"
                />
              </div>
              <div>
                <Label className="text-muted-foreground text-xs">{t('amount')} (₹)</Label>
                <Input
                  type="number"
                  placeholder="0"
                  value={coconutAmount || ''}
                  onChange={(e) => setCoconutAmount(Number(e.target.value))}
                  className="text-lg h-12 mt-1"
                />
              </div>
            </div>
          </div>
          <div>
            <Label className="text-muted-foreground text-sm mb-2 block">🌴 {t('arecanutSale')}</Label>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label className="text-muted-foreground text-xs">{t('quantity')}</Label>
                <Input
                  type="number"
                  placeholder="0"
                  value={arecanutKg || ''}
                  onChange={(e) => setArecanutKg(Number(e.target.value))}
                  className="text-lg h-12 mt-1"
                />
              </div>
              <div>
                <Label className="text-muted-foreground text-xs">{t('amount')} (₹)</Label>
                <Input
                  type="number"
                  placeholder="0"
                  value={arecanutAmount || ''}
                  onChange={(e) => setArecanutAmount(Number(e.target.value))}
                  className="text-lg h-12 mt-1"
                />
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-lg flex items-center gap-2">
            <CircleDollarSign className="w-5 h-5 text-secondary" />
            {t('paymentFromOwner')}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div>
            <Label className="text-muted-foreground text-sm">{t('amountReceived')} (₹)</Label>
            <Input
              type="number"
              placeholder="0"
              value={ownerPayment || ''}
              onChange={(e) => setOwnerPayment(Number(e.target.value))}
              className="text-lg h-12 mt-1"
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-3">
          <div className="flex justify-between items-center">
            <CardTitle className="text-lg flex items-center gap-2">
              <MoreHorizontal className="w-5 h-5 text-accent" />
              {t('otherIncome')}
            </CardTitle>
            <Button variant="ghost" size="sm" onClick={addOther}>
              <Plus className="w-4 h-4" /> {t('add')}
            </Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-3">
          {other.length === 0 ? (
            <p className="text-muted-foreground text-sm text-center py-2">
              {t('noOtherIncome')}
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

      <Card className="bg-income/5 border-income/20">
        <CardContent className="pt-5">
          <div className="flex justify-between items-center">
            <span className="text-lg font-semibold">{t('totalIncome')}</span>
            <span className="text-2xl font-bold text-income">₹{total.toLocaleString('en-IN')}</span>
          </div>
        </CardContent>
      </Card>

      <Button variant="income" size="lg" className="w-full" onClick={handleSubmit}>
        <Save className="w-5 h-5" />
        {editingId ? t('updateIncome') : t('saveIncome')}
      </Button>
    </div>
  );
};
