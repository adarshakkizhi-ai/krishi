export type Language = 'en' | 'ml';

export const translations = {
  en: {
    // App
    appName: 'Krishi Ledger',
    appTagline: 'Track your farm finances',
    
    // Navigation
    home: 'Home',
    expense: 'Expense',
    income: 'Income',
    report: 'Report',
    
    // Home page
    totalBalance: 'Total Balance',
    thisMonth: 'This Month',
    quickActions: 'Quick Actions',
    addExpense: 'Add Expense',
    addIncome: 'Add Income',
    viewReport: 'View Monthly Report & Download PDF',
    allTimeSummary: 'ALL TIME SUMMARY',
    totalExpense: 'Total Expense',
    totalIncome: 'Total Income',
    netBalance: 'Net Balance',
    
    // Forms
    date: 'Date',
    save: 'Save',
    update: 'Update',
    cancel: 'Cancel',
    history: 'History',
    addNew: 'Add New',
    
    // Expense form
    recordExpense: 'Record your farm expenses',
    editExpense: 'Edit Expense',
    labourExpense: 'Labour Expense',
    workers: 'Workers',
    wagesPerPerson: 'Wages/Person',
    fertilizerExpense: 'Fertilizer Expense',
    description: 'Description',
    amount: 'Amount',
    transportExpense: 'Transport Expense',
    otherExpense: 'Other Expenses',
    add: 'Add',
    noOtherExpense: 'No other expenses added',
    saveExpense: 'Save Expense',
    updateExpense: 'Update Expense',
    expenseHistory: 'Expense History',
    viewEditDelete: 'View, edit or delete expenses',
    
    // Income form
    recordIncome: 'Record your farm income',
    editIncome: 'Edit Income',
    salesIncome: 'Sales Income',
    coconutSale: 'Coconut Sale',
    arecanutSale: 'Arecanut Sale',
    quantity: 'Quantity (Kg)',
    paymentFromOwner: 'Payment from Owner',
    amountReceived: 'Amount Received',
    otherIncome: 'Other Income',
    noOtherIncome: 'No other income added',
    saveIncome: 'Save Income',
    updateIncome: 'Update Income',
    incomeHistory: 'Income History',
    viewEditDeleteIncome: 'View, edit or delete income',
    
    // List
    labour: 'Labour',
    fertilizer: 'Fertilizer',
    transport: 'Transport',
    other: 'Other',
    coconut: 'Coconut',
    arecanut: 'Arecanut',
    ownerPayment: 'Owner Payment',
    edit: 'Edit',
    delete: 'Delete',
    noExpenses: 'No expenses recorded yet',
    noIncome: 'No income recorded yet',
    
    // Delete dialog
    confirmDelete: 'Are you sure?',
    deleteWarning: 'This action cannot be undone. This will permanently delete this entry.',
    
    // Report
    monthlyReport: 'Monthly Report',
    selectMonth: 'Select month to view report',
    downloadPdf: 'Download PDF',
    downloading: 'Downloading...',
    expenseSummary: 'Expense Summary',
    incomeSummary: 'Income Summary',
    monthlyBalance: 'Monthly Balance',
    profit: 'Profit',
    loss: 'Loss',
    noData: 'No data for this month',
    includeDescriptions: 'Include Descriptions?',
    includeDescriptionsInfo: 'Do you want to include work summaries and descriptions for workers and other expenses in the PDF?',
    yes: 'Yes, include',
    no: 'No, skip',
    
    // Toast messages
    expenseSaved: 'Expense Saved!',
    expenseUpdated: 'Expense Updated!',
    expenseDeleted: 'Expense Deleted!',
    incomeSaved: 'Income Saved!',
    incomeUpdated: 'Income Updated!',
    incomeDeleted: 'Income Deleted!',
    pdfDownloaded: 'PDF Downloaded!',
    pdfError: 'Failed to generate PDF',
    savedSuccessfully: 'saved successfully',
    updatedSuccessfully: 'updated successfully',
    deletedSuccessfully: 'deleted successfully',
    pdfSavedTo: 'Report saved to downloads',
    
    // Language
    language: 'Language',
    english: 'English',
    malayalam: 'മലയാളം',
  },
  ml: {
    // App
    appName: 'കൃഷി ലെഡ്ജർ',
    appTagline: 'നിങ്ങളുടെ കൃഷി സാമ്പത്തികം ട്രാക്ക് ചെയ്യുക',
    
    // Navigation
    home: 'ഹോം',
    expense: 'ചെലവ്',
    income: 'വരുമാനം',
    report: 'റിപ്പോർട്ട്',
    
    // Home page
    totalBalance: 'മൊത്തം ബാലൻസ്',
    thisMonth: 'ഈ മാസം',
    quickActions: 'ദ്രുത പ്രവർത്തനങ്ങൾ',
    addExpense: 'ചെലവ് ചേർക്കുക',
    addIncome: 'വരുമാനം ചേർക്കുക',
    viewReport: 'മാസ റിപ്പോർട്ട് കാണുക & PDF ഡൗൺലോഡ്',
    allTimeSummary: 'എല്ലാ കാല സംഗ്രഹം',
    totalExpense: 'മൊത്തം ചെലവ്',
    totalIncome: 'മൊത്തം വരുമാനം',
    netBalance: 'അറ്റ ബാലൻസ്',
    
    // Forms
    date: 'തീയതി',
    save: 'സേവ്',
    update: 'അപ്ഡേറ്റ്',
    cancel: 'റദ്ദാക്കുക',
    history: 'ചരിത്രം',
    addNew: 'പുതിയത് ചേർക്കുക',
    
    // Expense form
    recordExpense: 'നിങ്ങളുടെ കൃഷി ചെലവുകൾ രേഖപ്പെടുത്തുക',
    editExpense: 'ചെലവ് എഡിറ്റ് ചെയ്യുക',
    labourExpense: 'തൊഴിൽ ചെലവ്',
    workers: 'തൊഴിലാളികൾ',
    wagesPerPerson: 'ഒരാൾക്ക് കൂലി',
    fertilizerExpense: 'വളം ചെലവ്',
    description: 'വിവരണം',
    amount: 'തുക',
    transportExpense: 'ഗതാഗത ചെലവ്',
    otherExpense: 'മറ്റ് ചെലവുകൾ',
    add: 'ചേർക്കുക',
    noOtherExpense: 'മറ്റ് ചെലവുകൾ ചേർത്തിട്ടില്ല',
    saveExpense: 'ചെലവ് സേവ് ചെയ്യുക',
    updateExpense: 'ചെലവ് അപ്ഡേറ്റ് ചെയ്യുക',
    expenseHistory: 'ചെലവ് ചരിത്രം',
    viewEditDelete: 'ചെലവുകൾ കാണുക, എഡിറ്റ് അല്ലെങ്കിൽ ഇല്ലാതാക്കുക',
    
    // Income form
    recordIncome: 'നിങ്ങളുടെ കൃഷി വരുമാനം രേഖപ്പെടുത്തുക',
    editIncome: 'വരുമാനം എഡിറ്റ് ചെയ്യുക',
    salesIncome: 'വിൽപ്പന വരുമാനം',
    coconutSale: 'തേങ്ങ വിൽപ്പന',
    arecanutSale: 'അടയ്ക്ക വിൽപ്പന',
    quantity: 'അളവ് (കി.ഗ്രാം)',
    paymentFromOwner: 'ഉടമയിൽ നിന്നുള്ള പേയ്മെന്റ്',
    amountReceived: 'ലഭിച്ച തുക',
    otherIncome: 'മറ്റ് വരുമാനം',
    noOtherIncome: 'മറ്റ് വരുമാനം ചേർത്തിട്ടില്ല',
    saveIncome: 'വരുമാനം സേവ് ചെയ്യുക',
    updateIncome: 'വരുമാനം അപ്ഡേറ്റ് ചെയ്യുക',
    incomeHistory: 'വരുമാന ചരിത്രം',
    viewEditDeleteIncome: 'വരുമാനം കാണുക, എഡിറ്റ് അല്ലെങ്കിൽ ഇല്ലാതാക്കുക',
    
    // List
    labour: 'തൊഴിൽ',
    fertilizer: 'വളം',
    transport: 'ഗതാഗതം',
    other: 'മറ്റുള്ളവ',
    coconut: 'തേങ്ങ',
    arecanut: 'അടയ്ക്ക',
    ownerPayment: 'ഉടമ പേയ്മെന്റ്',
    edit: 'എഡിറ്റ്',
    delete: 'ഇല്ലാതാക്കുക',
    noExpenses: 'ഇതുവരെ ചെലവുകൾ രേഖപ്പെടുത്തിയിട്ടില്ല',
    noIncome: 'ഇതുവരെ വരുമാനം രേഖപ്പെടുത്തിയിട്ടില്ല',
    
    // Delete dialog
    confirmDelete: 'നിങ്ങൾക്ക് ഉറപ്പാണോ?',
    deleteWarning: 'ഈ പ്രവർത്തനം പഴയപടിയാക്കാൻ കഴിയില്ല. ഇത് ഈ എൻട്രി ശാശ്വതമായി ഇല്ലാതാക്കും.',
    
    // Report
    monthlyReport: 'മാസ റിപ്പോർട്ട്',
    selectMonth: 'റിപ്പോർട്ട് കാണാൻ മാസം തിരഞ്ഞെടുക്കുക',
    downloadPdf: 'PDF ഡൗൺലോഡ്',
    downloading: 'ഡൗൺലോഡ് ചെയ്യുന്നു...',
    expenseSummary: 'ചെലവ് സംഗ്രഹം',
    incomeSummary: 'വരുമാന സംഗ്രഹം',
    monthlyBalance: 'മാസ ബാലൻസ്',
    profit: 'ലാഭം',
    loss: 'നഷ്ടം',
    noData: 'ഈ മാസത്തെ ഡാറ്റ ഇല്ല',
    includeDescriptions: 'വിവരണങ്ങൾ ഉൾപ്പെടുത്തണോ?',
    includeDescriptionsInfo: 'PDF-ൽ തൊഴിലാളികളുടെയും മറ്റ് ചെലവുകളുടെയും വിവരണങ്ങൾ ഉൾപ്പെടുത്തണോ?',
    yes: 'അതെ, ഉൾപ്പെടുത്തുക',
    no: 'വേണ്ട, ഒഴിവാക്കുക',
    
    // Toast messages
    expenseSaved: 'ചെലവ് സേവ് ചെയ്തു!',
    expenseUpdated: 'ചെലവ് അപ്ഡേറ്റ് ചെയ്തു!',
    expenseDeleted: 'ചെലവ് ഇല്ലാതാക്കി!',
    incomeSaved: 'വരുമാനം സേവ് ചെയ്തു!',
    incomeUpdated: 'വരുമാനം അപ്ഡേറ്റ് ചെയ്തു!',
    incomeDeleted: 'വരുമാനം ഇല്ലാതാക്കി!',
    pdfDownloaded: 'PDF ഡൗൺലോഡ് ചെയ്തു!',
    pdfError: 'PDF സൃഷ്ടിക്കുന്നതിൽ പരാജയപ്പെട്ടു',
    savedSuccessfully: 'വിജയകരമായി സേവ് ചെയ്തു',
    updatedSuccessfully: 'വിജയകരമായി അപ്ഡേറ്റ് ചെയ്തു',
    deletedSuccessfully: 'വിജയകരമായി ഇല്ലാതാക്കി',
    pdfSavedTo: 'റിപ്പോർട്ട് ഡൗൺലോഡുകളിൽ സേവ് ചെയ്തു',
    
    // Language
    language: 'ഭാഷ',
    english: 'English',
    malayalam: 'മലയാളം',
  },
};

export type TranslationKey = keyof typeof translations.en;
