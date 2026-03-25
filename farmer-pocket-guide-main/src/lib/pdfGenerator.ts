import { MonthlyData } from '@/types/farm';
import { calculateExpenseTotal } from './calculations';
import { format, parseISO } from 'date-fns';
import jsPDF from 'jspdf';

// We'll load Roboto font to support ₹ symbol
const ROBOTO_URL = 'https://cdnjs.cloudflare.com/ajax/libs/pdfmake/0.2.7/fonts/Roboto/Roboto-Regular.ttf';
const ROBOTO_BOLD_URL = 'https://cdnjs.cloudflare.com/ajax/libs/pdfmake/0.2.7/fonts/Roboto/Roboto-Medium.ttf';

const loadFont = async (url: string): Promise<string> => {
  const response = await fetch(url);
  const buffer = await response.arrayBuffer();
  const bytes = new Uint8Array(buffer);
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
};

// Format currency with ₹ and Indian number formatting
const formatCurrency = (amount: number): string => {
  const rounded = Math.round(amount);
  const formatted = new Intl.NumberFormat('en-IN', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(Math.abs(rounded));
  const sign = rounded < 0 ? '-' : '';
  return `${sign}\u20B9${formatted}`;
};

export const generatePDF = async (monthlyData: MonthlyData[], startDate: string, endDate: string, includeDescriptions: boolean = false): Promise<{ blob: Blob; fileName: string }> => {
  const doc = new jsPDF('p', 'mm', 'a4');
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 15;
  const contentWidth = pageWidth - 2 * margin;
  let yPos = 20;

  // Load and embed Roboto font for ₹ support
  try {
    const [robotoBase64, robotoBoldBase64] = await Promise.all([
      loadFont(ROBOTO_URL),
      loadFont(ROBOTO_BOLD_URL),
    ]);
    doc.addFileToVFS('Roboto-Regular.ttf', robotoBase64);
    doc.addFont('Roboto-Regular.ttf', 'Roboto', 'normal');
    doc.addFileToVFS('Roboto-Medium.ttf', robotoBoldBase64);
    doc.addFont('Roboto-Medium.ttf', 'Roboto', 'bold');
  } catch {
    console.warn('Failed to load Roboto font, falling back to helvetica');
  }

  const fontFamily = doc.getFontList()['Roboto'] ? 'Roboto' : 'helvetica';

  const totalExpense = monthlyData.reduce((sum, m) => sum + m.totalExpense, 0);
  const totalIncome = monthlyData.reduce((sum, m) => sum + m.totalIncome, 0);
  const balance = totalIncome - totalExpense;

  // Color palette
  const colors: Record<string, [number, number, number]> = {
    primary: [22, 63, 45],
    secondary: [34, 94, 68],
    danger: [180, 30, 30],
    dangerLight: [254, 235, 235],
    success: [21, 128, 61],
    successLight: [230, 250, 237],
    gold: [150, 110, 30],
    goldLight: [255, 250, 220],
    blue: [30, 80, 160],
    blueLight: [230, 240, 255],
    dark: [25, 25, 25],
    medium: [80, 80, 80],
    light: [140, 140, 140],
    tableBorder: [190, 190, 190],
    tableHeader: [240, 240, 240],
    white: [255, 255, 255],
  };

  // Page break check
  const checkPageBreak = (neededHeight: number) => {
    if (yPos + neededHeight > pageHeight - 25) {
      doc.addPage();
      doc.setFillColor(...colors.primary);
      doc.rect(0, 0, pageWidth, 5, 'F');
      doc.setFillColor(180, 150, 50);
      doc.rect(0, 5, pageWidth, 0.8, 'F');
      yPos = 14;
    }
  };

  // Draw a bordered table row
  const drawTableRow = (
    y: number,
    cols: { text: string; x: number; width: number; align?: 'left' | 'center' | 'right' }[],
    rowHeight: number,
    isHeader: boolean = false,
    bgColor?: [number, number, number],
    textColor?: [number, number, number]
  ) => {
    if (bgColor) {
      doc.setFillColor(...bgColor);
      doc.rect(margin, y, contentWidth, rowHeight, 'F');
    }
    doc.setDrawColor(...colors.tableBorder);
    doc.setLineWidth(0.2);
    doc.rect(margin, y, contentWidth, rowHeight, 'S');
    let xOffset = margin;
    for (let i = 0; i < cols.length - 1; i++) {
      xOffset += cols[i].width;
      doc.line(xOffset, y, xOffset, y + rowHeight);
    }
    doc.setFontSize(isHeader ? 7.5 : 7);
    doc.setFont(fontFamily, isHeader ? 'bold' : 'normal');
    doc.setTextColor(...(textColor || colors.dark));
    const textY = y + rowHeight / 2 + 1.5;
    cols.forEach(col => {
      if (col.align === 'right') {
        doc.text(col.text, col.x + col.width - 2.5, textY, { align: 'right' });
      } else if (col.align === 'center') {
        doc.text(col.text, col.x + col.width / 2, textY, { align: 'center' });
      } else {
        doc.text(col.text, col.x + 2.5, textY);
      }
    });
  };

  // ==================== PAGE 1 HEADER (NO LOGO) ====================
  doc.setFillColor(...colors.primary);
  doc.rect(0, 0, pageWidth, 44, 'F');
  doc.setFillColor(180, 150, 50);
  doc.rect(0, 44, pageWidth, 1.2, 'F');

  doc.setTextColor(...colors.white);
  doc.setFontSize(22);
  doc.setFont(fontFamily, 'bold');
  doc.text('KRISHI LEDGER', pageWidth / 2, 16, { align: 'center' });

  doc.setFontSize(10);
  doc.setFont(fontFamily, 'normal');
  doc.setTextColor(200, 220, 210);
  doc.text('Financial Report', pageWidth / 2, 24, { align: 'center' });

  doc.setFontSize(8.5);
  doc.setTextColor(180, 200, 190);
  const periodText = `${format(parseISO(startDate), 'dd MMMM yyyy')}  to  ${format(parseISO(endDate), 'dd MMMM yyyy')}`;
  doc.text(periodText, pageWidth / 2, 34, { align: 'center' });

  doc.setFontSize(7);
  doc.setTextColor(160, 180, 170);
  doc.text('Farm Income & Expense Statement', pageWidth / 2, 40, { align: 'center' });

  yPos = 54;

  // ==================== FINANCIAL SUMMARY - COLORED CARDS ====================
  doc.setFontSize(10);
  doc.setFont(fontFamily, 'bold');
  doc.setTextColor(...colors.primary);
  doc.text('FINANCIAL SUMMARY', margin, yPos);
  doc.setDrawColor(...colors.primary);
  doc.setLineWidth(0.6);
  doc.line(margin, yPos + 2, margin + 50, yPos + 2);
  yPos += 8;

  const cardW = (contentWidth - 8) / 3;
  const cardH = 28;
  const cardGap = 4;

  const drawSummaryCard = (
    x: number, y: number, w: number, h: number,
    label: string, amount: number,
    bgColor: [number, number, number],
    accentColor: [number, number, number],
    textColor: [number, number, number]
  ) => {
    doc.setFillColor(...bgColor);
    doc.roundedRect(x, y, w, h, 3, 3, 'F');
    doc.setFillColor(...accentColor);
    doc.roundedRect(x, y, 3, h, 3, 0, 'F');
    doc.rect(x + 1.5, y, 1.5, h, 'F');
    doc.setDrawColor(...accentColor);
    doc.setLineWidth(0.3);
    doc.roundedRect(x, y, w, h, 3, 3, 'S');
    doc.setFontSize(7);
    doc.setFont(fontFamily, 'bold');
    doc.setTextColor(...colors.medium);
    doc.text(label, x + 10, y + 10);
    doc.setFontSize(16);
    doc.setFont(fontFamily, 'bold');
    doc.setTextColor(...textColor);
    doc.text(formatCurrency(amount), x + 10, y + 21);
  };

  drawSummaryCard(margin, yPos, cardW, cardH, 'TOTAL EXPENSE', totalExpense, colors.dangerLight, colors.danger, colors.danger);
  drawSummaryCard(margin + cardW + cardGap, yPos, cardW, cardH, 'TOTAL INCOME', totalIncome, colors.successLight, colors.success, colors.success);
  drawSummaryCard(margin + (cardW + cardGap) * 2, yPos, cardW, cardH, 'NET BALANCE', balance, colors.blueLight, colors.blue, balance >= 0 ? colors.success : colors.danger);

  yPos += cardH + 10;

  // ==================== MONTHLY DATA ====================
  for (const month of monthlyData) {
    checkPageBreak(65);

    // Month header bar
    yPos += 4;
    doc.setFillColor(...colors.primary);
    doc.roundedRect(margin, yPos, contentWidth, 13, 2, 2, 'F');
    doc.setTextColor(...colors.white);
    doc.setFontSize(13);
    doc.setFont(fontFamily, 'bold');
    doc.text(`${month.month.toUpperCase()} ${month.year}`, margin + 7, yPos + 9);
    yPos += 18;

    // ========== STEP-BY-STEP ACCOUNTING ==========
    const adjustedIncome = month.totalIncome + month.carryForward;
    const finalBalance = adjustedIncome - month.totalExpense;

    const calcX = margin + 6;
    const calcValX = pageWidth - margin - 6;

    // --- STEP 1: OPENING BALANCE ---
    if (month.carryForward !== 0) {
      checkPageBreak(16);
      const obColor = month.carryForward > 0 ? colors.success : colors.danger;
      const obBg: [number, number, number] = month.carryForward > 0 ? [230, 250, 237] : [254, 235, 235];
      doc.setFillColor(...obBg);
      doc.roundedRect(margin, yPos, contentWidth, 14, 2, 2, 'F');
      doc.setDrawColor(...obColor);
      doc.setLineWidth(0.3);
      doc.roundedRect(margin, yPos, contentWidth, 14, 2, 2, 'S');

      doc.setFontSize(7.5);
      doc.setFont(fontFamily, 'bold');
      doc.setTextColor(60, 60, 80);
      doc.text('OPENING BALANCE (From Previous Month)', calcX, yPos + 5.5);

      doc.setFontSize(12);
      doc.setFont(fontFamily, 'bold');
      doc.setTextColor(...obColor);
      const obSign = month.carryForward > 0 ? '+' : '';
      doc.text(`${obSign}${formatCurrency(month.carryForward)}`, calcValX, yPos + 5.5, { align: 'right' });

      doc.setFontSize(6.5);
      doc.setFont(fontFamily, 'normal');
      doc.setTextColor(...obColor);
      const obNote = month.carryForward > 0
        ? 'Profit carried forward - added to income'
        : 'Loss carried forward - deducted from income';
      doc.text(obNote, calcX, yPos + 11.5);
      yPos += 18;
    }

    // --- STEP 2: CURRENT MONTH INCOME ---
    checkPageBreak(12);
    doc.setFillColor(240, 250, 243);
    doc.roundedRect(margin, yPos, contentWidth, 10, 2, 2, 'F');
    doc.setDrawColor(180, 220, 190);
    doc.setLineWidth(0.2);
    doc.roundedRect(margin, yPos, contentWidth, 10, 2, 2, 'S');
    doc.setFontSize(7.5);
    doc.setFont(fontFamily, 'bold');
    doc.setTextColor(60, 60, 80);
    doc.text('CURRENT MONTH INCOME', calcX, yPos + 6.5);
    doc.setFontSize(10);
    doc.setFont(fontFamily, 'bold');
    doc.setTextColor(...colors.success);
    doc.text(formatCurrency(month.totalIncome), calcValX, yPos + 6.5, { align: 'right' });
    yPos += 14;

    // --- STEP 3: ADJUSTED INCOME (with carry forward breakdown) ---
    if (month.carryForward !== 0) {
      checkPageBreak(24);
      doc.setFillColor(248, 249, 255);
      doc.roundedRect(margin, yPos, contentWidth, 22, 3, 3, 'F');
      doc.setDrawColor(180, 185, 210);
      doc.setLineWidth(0.3);
      doc.roundedRect(margin, yPos, contentWidth, 22, 3, 3, 'S');

      let adjY = yPos + 5.5;
      doc.setFontSize(7.5);
      doc.setFont(fontFamily, 'bold');
      doc.setTextColor(60, 60, 80);
      doc.text('ADJUSTED INCOME:', calcX, adjY);
      adjY += 5.5;

      doc.setFont(fontFamily, 'normal');
      doc.setFontSize(7.5);
      doc.setTextColor(...colors.success);
      doc.text(formatCurrency(month.totalIncome), calcX + 4, adjY);

      const cfColor = month.carryForward > 0 ? colors.success : colors.danger;
      doc.setTextColor(...cfColor);
      const cfOp = month.carryForward > 0 ? '+' : '-';
      doc.text(`${cfOp} ${formatCurrency(Math.abs(month.carryForward))} (Previous ${month.carryForward > 0 ? 'Profit' : 'Loss'})`, calcX + 30, adjY);

      doc.setFont(fontFamily, 'bold');
      doc.setTextColor(40, 40, 60);
      doc.text(`= ${formatCurrency(adjustedIncome)}`, calcValX, adjY, { align: 'right' });
      adjY += 5;

      doc.setFontSize(6.5);
      doc.setFont(fontFamily, 'normal');
      doc.setTextColor(100, 100, 120);
      doc.text('Total Available Money after carry forward adjustment', calcX + 4, adjY);

      yPos += 26;
    }

    // --- STEP 4: CURRENT MONTH EXPENSE ---
    checkPageBreak(12);
    doc.setFillColor(254, 242, 242);
    doc.roundedRect(margin, yPos, contentWidth, 10, 2, 2, 'F');
    doc.setDrawColor(220, 180, 180);
    doc.setLineWidth(0.2);
    doc.roundedRect(margin, yPos, contentWidth, 10, 2, 2, 'S');
    doc.setFontSize(7.5);
    doc.setFont(fontFamily, 'bold');
    doc.setTextColor(60, 60, 80);
    doc.text('CURRENT MONTH EXPENSE', calcX, yPos + 6.5);
    doc.setFontSize(10);
    doc.setFont(fontFamily, 'bold');
    doc.setTextColor(...colors.danger);
    doc.text(formatCurrency(month.totalExpense), calcValX, yPos + 6.5, { align: 'right' });
    yPos += 14;

    // --- STEP 5: FINAL BALANCE ---
    checkPageBreak(22);
    const fbColor = finalBalance > 0 ? colors.success : finalBalance < 0 ? colors.danger : colors.blue;
    const fbBg: [number, number, number] = finalBalance > 0 ? [230, 250, 237] : finalBalance < 0 ? [254, 235, 235] : [230, 240, 255];
    doc.setFillColor(...fbBg);
    doc.roundedRect(margin, yPos, contentWidth, 20, 2, 2, 'F');
    doc.setDrawColor(...fbColor);
    doc.setLineWidth(0.5);
    doc.roundedRect(margin, yPos, contentWidth, 20, 2, 2, 'S');

    doc.setFontSize(7);
    doc.setFont(fontFamily, 'normal');
    doc.setTextColor(80, 80, 100);
    doc.text(`${formatCurrency(adjustedIncome)} - ${formatCurrency(month.totalExpense)} = ${formatCurrency(finalBalance)}`, calcX, yPos + 6);

    let statusLabel: string;
    if (finalBalance > 0) {
      statusLabel = 'NET PROFIT';
    } else if (finalBalance < 0) {
      statusLabel = 'NET LOSS';
    } else {
      statusLabel = 'BALANCE CLEARED';
    }

    doc.setFontSize(11);
    doc.setFont(fontFamily, 'bold');
    doc.setTextColor(...fbColor);
    doc.text(`FINAL BALANCE: ${formatCurrency(finalBalance)}`, calcX, yPos + 14);
    doc.setFontSize(9);
    doc.text(`STATUS: ${statusLabel}`, calcValX, yPos + 14, { align: 'right' });

    yPos += 26;




    // ========== EXPENSES TABLE ==========
    if (month.expenses.length > 0) {
      checkPageBreak(35);

      doc.setFillColor(...colors.dangerLight);
      doc.roundedRect(margin, yPos, contentWidth, 9, 2, 2, 'F');
      doc.setDrawColor(...colors.danger);
      doc.setLineWidth(0.3);
      doc.roundedRect(margin, yPos, contentWidth, 9, 2, 2, 'S');
      doc.setTextColor(...colors.danger);
      doc.setFontSize(9);
      doc.setFont(fontFamily, 'bold');
      doc.text('EXPENSES', margin + 5, yPos + 6);
      doc.text(formatCurrency(month.totalExpense), pageWidth - margin - 5, yPos + 6, { align: 'right' });
      yPos += 13;

      const expCols = [
        { width: 24 },
        { width: 35 },
        { width: 43 },
        { width: 38 },
        { width: contentWidth - 24 - 35 - 43 - 38 },
      ];
      let colX = margin;
      const expColDefs = expCols.map(c => {
        const def = { x: colX, width: c.width };
        colX += c.width;
        return def;
      });

      drawTableRow(yPos, [
        { text: 'DATE', x: expColDefs[0].x, width: expColDefs[0].width },
        { text: 'WORKERS', x: expColDefs[1].x, width: expColDefs[1].width },
        { text: 'ITEMS', x: expColDefs[2].x, width: expColDefs[2].width },
        { text: 'OTHER', x: expColDefs[3].x, width: expColDefs[3].width },
        { text: 'TOTAL', x: expColDefs[4].x, width: expColDefs[4].width, align: 'right' },
      ], 7.5, true, colors.tableHeader, colors.dark);
      yPos += 7.5;

      for (let i = 0; i < month.expenses.length; i++) {
        const exp = month.expenses[i];
        checkPageBreak(7.5);
        const rowBg: [number, number, number] | undefined = i % 2 === 0 ? [255, 252, 252] : undefined;

        const workerText = exp.workers.count > 0
          ? `${exp.workers.count} x ${formatCurrency(exp.workers.amount)}`
          : '--';
        const itemsText = exp.items.length > 0
          ? exp.items.map(it => `${it.name}: ${formatCurrency(it.amount)}`).join(', ')
          : '--';
        const otherText = exp.other.length > 0
          ? exp.other.map(o => `${o.description}: ${formatCurrency(o.amount)}`).join(', ')
          : '--';

        drawTableRow(yPos, [
          { text: format(parseISO(exp.date), 'dd MMM'), x: expColDefs[0].x, width: expColDefs[0].width },
          { text: workerText.substring(0, 20), x: expColDefs[1].x, width: expColDefs[1].width },
          { text: itemsText.substring(0, 25), x: expColDefs[2].x, width: expColDefs[2].width },
          { text: otherText.substring(0, 22), x: expColDefs[3].x, width: expColDefs[3].width },
          { text: formatCurrency(calculateExpenseTotal(exp)), x: expColDefs[4].x, width: expColDefs[4].width, align: 'right' },
        ], 7.5, false, rowBg, colors.dark);
        yPos += 7.5;

        // Show descriptions UNDER respective columns
        if (includeDescriptions) {
          const descRows: { text: string; colIndex: number }[] = [];
          if (exp.workers.count > 0 && exp.workers.workSummary) {
            descRows.push({ text: exp.workers.workSummary, colIndex: 1 });
          }
          if (exp.other.length > 0) {
            exp.other.forEach(o => {
              if (o.description) {
                descRows.push({ text: o.description, colIndex: 3 });
              }
            });
          }
          if (descRows.length > 0) {
            checkPageBreak(6 * descRows.length);
            for (const desc of descRows) {
              doc.setFillColor(250, 248, 245);
              doc.rect(margin, yPos, contentWidth, 5.5, 'F');
              doc.setDrawColor(...colors.tableBorder);
              doc.setLineWidth(0.1);
              doc.rect(margin, yPos, contentWidth, 5.5, 'S');
              doc.setFontSize(6);
              doc.setFont(fontFamily, 'normal');
              doc.setTextColor(...colors.medium);
              const colDef = expColDefs[desc.colIndex];
              const descText = `>> ${desc.text}`;
              doc.text(descText.substring(0, 40), colDef.x + 2.5, yPos + 3.8);
              yPos += 5.5;
            }
          }
        }
      }
      yPos += 8;
    }

    // ========== INCOME - SALES TABLE ==========
    if (month.incomes.length > 0) {
      checkPageBreak(45);

      doc.setFillColor(...colors.successLight);
      doc.roundedRect(margin, yPos, contentWidth, 9, 2, 2, 'F');
      doc.setDrawColor(...colors.success);
      doc.setLineWidth(0.3);
      doc.roundedRect(margin, yPos, contentWidth, 9, 2, 2, 'S');
      doc.setTextColor(...colors.success);
      doc.setFontSize(9);
      doc.setFont(fontFamily, 'bold');
      doc.text('PROFIT FROM SALES', margin + 5, yPos + 6);
      yPos += 13;

      const saleCols = [
        { width: 24 },
        { width: 40 },
        { width: 40 },
        { width: 38 },
        { width: contentWidth - 24 - 40 - 40 - 38 },
      ];
      let sColX = margin;
      const saleColDefs = saleCols.map(c => {
        const def = { x: sColX, width: c.width };
        sColX += c.width;
        return def;
      });

      drawTableRow(yPos, [
        { text: 'DATE', x: saleColDefs[0].x, width: saleColDefs[0].width },
        { text: 'COCONUT', x: saleColDefs[1].x, width: saleColDefs[1].width },
        { text: 'ARECANUT', x: saleColDefs[2].x, width: saleColDefs[2].width },
        { text: 'OTHER SALES', x: saleColDefs[3].x, width: saleColDefs[3].width },
        { text: 'TOTAL', x: saleColDefs[4].x, width: saleColDefs[4].width, align: 'right' },
      ], 7.5, true, colors.tableHeader, colors.dark);
      yPos += 7.5;

      let totalSales = 0;
      for (let i = 0; i < month.incomes.length; i++) {
        const inc = month.incomes[i];
        checkPageBreak(7.5);
        const rowBg: [number, number, number] | undefined = i % 2 === 0 ? [248, 255, 250] : undefined;

        const coconutText = inc.coconut?.kg > 0
          ? `${inc.coconut.kg}kg x ${formatCurrency(inc.coconut.amount)}`
          : '--';
        const arecanutText = inc.arecanut?.kg > 0
          ? `${inc.arecanut.kg}kg x ${formatCurrency(inc.arecanut.amount)}`
          : '--';
        const otherText = inc.other.length > 0
          ? inc.other.map(o => `${o.description}: ${formatCurrency(o.amount)}`).join(', ')
          : '--';
        const salesTotal = (inc.coconut?.amount || 0) + (inc.arecanut?.amount || 0) + inc.other.reduce((sum, o) => sum + o.amount, 0);
        totalSales += salesTotal;

        drawTableRow(yPos, [
          { text: format(parseISO(inc.date), 'dd MMM'), x: saleColDefs[0].x, width: saleColDefs[0].width },
          { text: coconutText.substring(0, 22), x: saleColDefs[1].x, width: saleColDefs[1].width },
          { text: arecanutText.substring(0, 22), x: saleColDefs[2].x, width: saleColDefs[2].width },
          { text: otherText.substring(0, 22), x: saleColDefs[3].x, width: saleColDefs[3].width },
          { text: salesTotal > 0 ? formatCurrency(salesTotal) : '--', x: saleColDefs[4].x, width: saleColDefs[4].width, align: 'right' },
        ], 7.5, false, rowBg, colors.dark);
        yPos += 7.5;
      }

      // Sales subtotal
      doc.setFillColor(200, 245, 215);
      doc.roundedRect(margin, yPos, contentWidth, 7.5, 1, 1, 'F');
      doc.setDrawColor(...colors.tableBorder);
      doc.roundedRect(margin, yPos, contentWidth, 7.5, 1, 1, 'S');
      doc.setFontSize(8);
      doc.setFont(fontFamily, 'bold');
      doc.setTextColor(...colors.success);
      doc.text('Total Sales:', margin + 5, yPos + 5.5);
      doc.text(formatCurrency(totalSales), pageWidth - margin - 5, yPos + 5.5, { align: 'right' });
      yPos += 13;

      // ========== OWNER PAYMENT TABLE ==========
      checkPageBreak(28);
      doc.setFillColor(...colors.goldLight);
      doc.roundedRect(margin, yPos, contentWidth, 9, 2, 2, 'F');
      doc.setDrawColor(...colors.gold);
      doc.setLineWidth(0.3);
      doc.roundedRect(margin, yPos, contentWidth, 9, 2, 2, 'S');
      doc.setTextColor(...colors.gold);
      doc.setFontSize(9);
      doc.setFont(fontFamily, 'bold');
      doc.text('MONEY FROM OWNER', margin + 5, yPos + 6);
      yPos += 13;

      const ownerPayments = month.incomes.filter(inc => inc.ownerPayment > 0);

      if (ownerPayments.length > 0) {
        const ownerColDefs = [
          { x: margin, width: contentWidth * 0.4 },
          { x: margin + contentWidth * 0.4, width: contentWidth * 0.6 },
        ];

        drawTableRow(yPos, [
          { text: 'DATE', x: ownerColDefs[0].x, width: ownerColDefs[0].width },
          { text: 'AMOUNT', x: ownerColDefs[1].x, width: ownerColDefs[1].width, align: 'right' },
        ], 7.5, true, colors.tableHeader, colors.dark);
        yPos += 7.5;

        for (let i = 0; i < ownerPayments.length; i++) {
          const inc = ownerPayments[i];
          checkPageBreak(7.5);
          const rowBg: [number, number, number] | undefined = i % 2 === 0 ? [255, 253, 240] : undefined;

          drawTableRow(yPos, [
            { text: format(parseISO(inc.date), 'dd MMM'), x: ownerColDefs[0].x, width: ownerColDefs[0].width },
            { text: formatCurrency(inc.ownerPayment), x: ownerColDefs[1].x, width: ownerColDefs[1].width, align: 'right' },
          ], 7.5, false, rowBg, colors.dark);
          yPos += 7.5;
        }
      } else {
        doc.setFontSize(8);
        doc.setFont(fontFamily, 'normal');
        doc.setTextColor(...colors.light);
        doc.text('No owner payment this month', margin + 5, yPos + 4);
        yPos += 10;
      }

      const totalOwnerPayment = month.incomes.reduce((sum, inc) => sum + (inc.ownerPayment || 0), 0);

      doc.setFillColor(253, 235, 150);
      doc.roundedRect(margin, yPos, contentWidth, 7.5, 1, 1, 'F');
      doc.setDrawColor(...colors.tableBorder);
      doc.roundedRect(margin, yPos, contentWidth, 7.5, 1, 1, 'S');
      doc.setFontSize(8);
      doc.setFont(fontFamily, 'bold');
      doc.setTextColor(...colors.gold);
      doc.text('Total from Owner:', margin + 5, yPos + 5.5);
      doc.text(formatCurrency(totalOwnerPayment), pageWidth - margin - 5, yPos + 5.5, { align: 'right' });
      yPos += 13;

      // Month income total
      checkPageBreak(14);
      doc.setFillColor(...colors.successLight);
      doc.roundedRect(margin, yPos, contentWidth, 11, 2, 2, 'F');
      doc.setDrawColor(...colors.success);
      doc.setLineWidth(0.5);
      doc.roundedRect(margin, yPos, contentWidth, 11, 2, 2, 'S');
      doc.setFontSize(9.5);
      doc.setFont(fontFamily, 'bold');
      doc.setTextColor(...colors.success);
      doc.text(`MONTH TOTAL INCOME: ${formatCurrency(month.totalIncome)}`, pageWidth / 2, yPos + 7.5, { align: 'center' });
      yPos += 16;
    }

    // Final balance card removed - already shown in FINAL CALCULATION section above
    yPos += 4;
  }

  // ==================== FOOTER ON ALL PAGES ====================
  const pageCount = doc.getNumberOfPages();
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i);
    doc.setDrawColor(180, 150, 50);
    doc.setLineWidth(0.4);
    doc.line(margin, pageHeight - 15, pageWidth - margin, pageHeight - 15);
    doc.setFontSize(7);
    doc.setFont(fontFamily, 'normal');
    doc.setTextColor(...colors.light);
    doc.text('Generated by Krishi Ledger', margin, pageHeight - 9);
    doc.text(`Page ${i} of ${pageCount}`, pageWidth - margin, pageHeight - 9, { align: 'right' });
  }

  // Download
  const fileName = `Krishi_Ledger_${format(parseISO(startDate), 'MMM_yyyy')}_to_${format(parseISO(endDate), 'MMM_yyyy')}.pdf`;
  const pdfBlob = doc.output('blob');
  return { blob: pdfBlob, fileName };
};
