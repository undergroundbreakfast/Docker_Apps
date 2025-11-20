import ExcelJS from 'exceljs';
import PDFDocument from 'pdfkit';

interface BudgetLine {
  id?: string;
  category: string;
  subcategory?: string;
  description: string;
  amount: number;
  year1Amount?: number;
  year2Amount?: number;
  year3Amount?: number;
  year4Amount?: number;
  year5Amount?: number;
  quantity?: number;
  rate?: number;
  basis?: string;
  notes?: string;
}

interface BudgetData {
  projectTitle?: string;
  projectId?: string;
  budgetLines: BudgetLine[];
  totalBudget?: number;
}

// Generate Excel workbook for NIH R&R-style budget
export async function generateBudgetExcel(budgetData: BudgetData): Promise<ExcelJS.Workbook> {
  const workbook = new ExcelJS.Workbook();
  
  // Metadata
  workbook.creator = 'UCSF Research Assistant';
  workbook.created = new Date();
  workbook.modified = new Date();
  
  // Summary sheet
  const summarySheet = workbook.addWorksheet('5-Year Summary');
  addSummarySheet(summarySheet, budgetData);
  
  // Line-item budget sheet
  const lineItemSheet = workbook.addWorksheet('Line-Item Budget');
  addLineItemSheet(lineItemSheet, budgetData);
  
  return workbook;
}

function addSummarySheet(sheet: ExcelJS.Worksheet, budgetData: BudgetData) {
  // Title
  sheet.mergeCells('A1:G1');
  const titleCell = sheet.getCell('A1');
  titleCell.value = budgetData.projectTitle || 'Project Budget Summary';
  titleCell.font = { size: 16, bold: true };
  titleCell.alignment = { horizontal: 'center' };
  
  sheet.addRow([]);
  
  // Subtitle
  sheet.mergeCells('A3:G3');
  const subtitleCell = sheet.getCell('A3');
  subtitleCell.value = '5-Year Budget Summary';
  subtitleCell.font = { size: 14, bold: true };
  subtitleCell.alignment = { horizontal: 'center' };
  
  sheet.addRow([]);
  
  // Headers
  const headers = ['Category', 'Year 1', 'Year 2', 'Year 3', 'Year 4', 'Year 5', '5-Year Total'];
  const headerRow = sheet.addRow(headers);
  headerRow.font = { bold: true };
  headerRow.fill = {
    type: 'pattern',
    pattern: 'solid',
    fgColor: { argb: 'FFD3D3D3' }
  };
  headerRow.alignment = { horizontal: 'center' };
  
  // Dynamically derive categories from budget lines
  const categories = [...new Set(budgetData.budgetLines.map(line => line.category || 'Other'))];
  // Sort to ensure consistent ordering: common categories first, then custom ones
  const commonCategories = ['Personnel', 'ARS Services', 'Other Direct Costs'];
  const sortedCategories = [
    ...commonCategories.filter(c => categories.includes(c)),
    ...categories.filter(c => !commonCategories.includes(c)).sort()
  ];
  
  const categoryTotals: Record<string, number[]> = {};
  
  // Initialize totals for all categories
  sortedCategories.forEach(cat => {
    categoryTotals[cat] = [0, 0, 0, 0, 0, 0]; // Y1-Y5 + Total
  });
  
  budgetData.budgetLines.forEach(line => {
    const cat = line.category || 'Other';
    if (!categoryTotals[cat]) {
      categoryTotals[cat] = [0, 0, 0, 0, 0, 0];
    }
    
    categoryTotals[cat][0] += parseFloat(line.year1Amount?.toString() || '0') || 0;
    categoryTotals[cat][1] += parseFloat(line.year2Amount?.toString() || '0') || 0;
    categoryTotals[cat][2] += parseFloat(line.year3Amount?.toString() || '0') || 0;
    categoryTotals[cat][3] += parseFloat(line.year4Amount?.toString() || '0') || 0;
    categoryTotals[cat][4] += parseFloat(line.year5Amount?.toString() || '0') || 0;
    categoryTotals[cat][5] += parseFloat(line.amount?.toString() || '0') || 0;
  });
  
  // Add category rows
  sortedCategories.forEach(category => {
    const totals = categoryTotals[category];
    const row = sheet.addRow([
      category,
      { formula: `=${totals[0]}`, result: totals[0] },
      { formula: `=${totals[1]}`, result: totals[1] },
      { formula: `=${totals[2]}`, result: totals[2] },
      { formula: `=${totals[3]}`, result: totals[3] },
      { formula: `=${totals[4]}`, result: totals[4] },
      { formula: `=${totals[5]}`, result: totals[5] }
    ]);
    
    // Format as currency
    for (let i = 2; i <= 7; i++) {
      row.getCell(i).numFmt = '$#,##0';
      row.getCell(i).alignment = { horizontal: 'right' };
    }
  });
  
  // Total row
  sheet.addRow([]);
  const totalRow = sheet.addRow([
    '5-Year Total',
    { formula: `=SUM(B6:B${5 + sortedCategories.length})` },
    { formula: `=SUM(C6:C${5 + sortedCategories.length})` },
    { formula: `=SUM(D6:D${5 + sortedCategories.length})` },
    { formula: `=SUM(E6:E${5 + sortedCategories.length})` },
    { formula: `=SUM(F6:F${5 + sortedCategories.length})` },
    { formula: `=SUM(G6:G${5 + sortedCategories.length})` }
  ]);
  totalRow.font = { bold: true };
  totalRow.fill = {
    type: 'pattern',
    pattern: 'solid',
    fgColor: { argb: 'FFFFEB3B' }
  };
  
  for (let i = 2; i <= 7; i++) {
    totalRow.getCell(i).numFmt = '$#,##0';
    totalRow.getCell(i).alignment = { horizontal: 'right' };
  }
  
  // Column widths
  sheet.getColumn(1).width = 30;
  for (let i = 2; i <= 7; i++) {
    sheet.getColumn(i).width = 15;
  }
}

function addLineItemSheet(sheet: ExcelJS.Worksheet, budgetData: BudgetData) {
  // Title
  sheet.mergeCells('A1:J1');
  const titleCell = sheet.getCell('A1');
  titleCell.value = 'Line-Item Budget Detail';
  titleCell.font = { size: 14, bold: true };
  titleCell.alignment = { horizontal: 'center' };
  
  sheet.addRow([]);
  
  // Headers
  const headers = ['Category', 'Description', 'Year 1', 'Year 2', 'Year 3', 'Year 4', 'Year 5', '5-Year Total', 'Rate/Basis', 'Notes'];
  const headerRow = sheet.addRow(headers);
  headerRow.font = { bold: true };
  headerRow.fill = {
    type: 'pattern',
    pattern: 'solid',
    fgColor: { argb: 'FFD3D3D3' }
  };
  
  // Dynamically derive categories from budget lines
  const categories = [...new Set(budgetData.budgetLines.map(line => line.category || 'Other'))];
  const commonCategories = ['Personnel', 'ARS Services', 'Other Direct Costs'];
  const sortedCategories = [
    ...commonCategories.filter(c => categories.includes(c)),
    ...categories.filter(c => !commonCategories.includes(c)).sort()
  ];
  
  sortedCategories.forEach(category => {
    const categoryLines = budgetData.budgetLines.filter(line => line.category === category);
    
    if (categoryLines.length > 0) {
      // Category header
      sheet.addRow([]);
      const catHeaderRow = sheet.addRow([category]);
      catHeaderRow.font = { bold: true, size: 12 };
      catHeaderRow.fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: 'FFEEF2F5' }
      };
      
      // Line items
      categoryLines.forEach(line => {
        const rateInfo = line.rate 
          ? `$${line.rate.toLocaleString()} ${line.basis || ''}`
          : line.basis || '';
        
        const row = sheet.addRow([
          line.subcategory || '',
          line.description || '',
          parseFloat(line.year1Amount?.toString() || '0') || 0,
          parseFloat(line.year2Amount?.toString() || '0') || 0,
          parseFloat(line.year3Amount?.toString() || '0') || 0,
          parseFloat(line.year4Amount?.toString() || '0') || 0,
          parseFloat(line.year5Amount?.toString() || '0') || 0,
          parseFloat(line.amount?.toString() || '0') || 0,
          rateInfo,
          line.notes || ''
        ]);
        
        // Format currency columns
        for (let i = 3; i <= 8; i++) {
          row.getCell(i).numFmt = '$#,##0';
          row.getCell(i).alignment = { horizontal: 'right' };
        }
      });
      
      // Category subtotal
      const lastRow = sheet.lastRow?.number || 0;
      const firstDataRow = lastRow - categoryLines.length + 1;
      const subtotalRow = sheet.addRow([
        '',
        `${category} Subtotal`,
        { formula: `=SUM(C${firstDataRow}:C${lastRow})` },
        { formula: `=SUM(D${firstDataRow}:D${lastRow})` },
        { formula: `=SUM(E${firstDataRow}:E${lastRow})` },
        { formula: `=SUM(F${firstDataRow}:F${lastRow})` },
        { formula: `=SUM(G${firstDataRow}:G${lastRow})` },
        { formula: `=SUM(H${firstDataRow}:H${lastRow})` },
        '',
        ''
      ]);
      subtotalRow.font = { bold: true };
      
      for (let i = 3; i <= 8; i++) {
        subtotalRow.getCell(i).numFmt = '$#,##0';
        subtotalRow.getCell(i).alignment = { horizontal: 'right' };
      }
    }
  });
  
  // Column widths
  sheet.getColumn(1).width = 20; // Category
  sheet.getColumn(2).width = 35; // Description
  sheet.getColumn(3).width = 12; // Year 1
  sheet.getColumn(4).width = 12; // Year 2
  sheet.getColumn(5).width = 12; // Year 3
  sheet.getColumn(6).width = 12; // Year 4
  sheet.getColumn(7).width = 12; // Year 5
  sheet.getColumn(8).width = 15; // Total
  sheet.getColumn(9).width = 20; // Rate/Basis
  sheet.getColumn(10).width = 30; // Notes
}

// Generate PDF budget document
export function generateBudgetPDF(budgetData: BudgetData): PDFKit.PDFDocument {
  const doc = new PDFDocument({ size: 'LETTER', margin: 50 });
  
  // Title
  doc.fontSize(18).font('Helvetica-Bold');
  doc.text(budgetData.projectTitle || 'Project Budget', { align: 'center' });
  doc.moveDown(0.5);
  
  doc.fontSize(14).font('Helvetica-Bold');
  doc.text('5-Year Budget Summary', { align: 'center' });
  doc.moveDown(1);
  
  // Dynamically derive categories from budget lines
  const allCategories = [...new Set(budgetData.budgetLines.map(line => line.category || 'Other'))];
  const commonCategories = ['Personnel', 'ARS Services', 'Other Direct Costs'];
  const categories = [
    ...commonCategories.filter(c => allCategories.includes(c)),
    ...allCategories.filter(c => !commonCategories.includes(c)).sort()
  ];
  
  const categoryTotals: Record<string, number[]> = {};
  
  categories.forEach(cat => {
    categoryTotals[cat] = [0, 0, 0, 0, 0, 0];
  });
  
  budgetData.budgetLines.forEach(line => {
    const cat = line.category || 'Other';
    if (!categoryTotals[cat]) {
      categoryTotals[cat] = [0, 0, 0, 0, 0, 0];
    }
    
    categoryTotals[cat][0] += parseFloat(line.year1Amount?.toString() || '0') || 0;
    categoryTotals[cat][1] += parseFloat(line.year2Amount?.toString() || '0') || 0;
    categoryTotals[cat][2] += parseFloat(line.year3Amount?.toString() || '0') || 0;
    categoryTotals[cat][3] += parseFloat(line.year4Amount?.toString() || '0') || 0;
    categoryTotals[cat][4] += parseFloat(line.year5Amount?.toString() || '0') || 0;
    categoryTotals[cat][5] += parseFloat(line.amount?.toString() || '0') || 0;
  });
  
  // Table header
  doc.fontSize(10).font('Helvetica-Bold');
  const startX = 50;
  let currentY = doc.y;
  
  doc.text('Category', startX, currentY, { width: 120 });
  doc.text('Year 1', startX + 130, currentY, { width: 60, align: 'right' });
  doc.text('Year 2', startX + 200, currentY, { width: 60, align: 'right' });
  doc.text('Year 3', startX + 270, currentY, { width: 60, align: 'right' });
  doc.text('Year 4', startX + 340, currentY, { width: 60, align: 'right' });
  doc.text('Year 5', startX + 410, currentY, { width: 60, align: 'right' });
  doc.text('Total', startX + 480, currentY, { width: 70, align: 'right' });
  
  doc.moveTo(startX, doc.y + 5).lineTo(550, doc.y + 5).stroke();
  doc.moveDown(0.5);
  
  // Category rows
  doc.fontSize(10).font('Helvetica');
  categories.forEach(category => {
    const totals = categoryTotals[category];
    currentY = doc.y;
    
    doc.text(category, startX, currentY, { width: 120 });
    doc.text(`$${totals[0].toLocaleString()}`, startX + 130, currentY, { width: 60, align: 'right' });
    doc.text(`$${totals[1].toLocaleString()}`, startX + 200, currentY, { width: 60, align: 'right' });
    doc.text(`$${totals[2].toLocaleString()}`, startX + 270, currentY, { width: 60, align: 'right' });
    doc.text(`$${totals[3].toLocaleString()}`, startX + 340, currentY, { width: 60, align: 'right' });
    doc.text(`$${totals[4].toLocaleString()}`, startX + 410, currentY, { width: 60, align: 'right' });
    doc.text(`$${totals[5].toLocaleString()}`, startX + 480, currentY, { width: 70, align: 'right' });
    
    doc.moveDown(0.7);
  });
  
  // Total row
  doc.moveTo(startX, doc.y).lineTo(550, doc.y).stroke();
  doc.moveDown(0.3);
  
  const grandTotals = [0, 0, 0, 0, 0, 0];
  categories.forEach(cat => {
    categoryTotals[cat].forEach((amount, idx) => {
      grandTotals[idx] += amount;
    });
  });
  
  currentY = doc.y;
  doc.fontSize(11).font('Helvetica-Bold');
  doc.text('Total Direct Costs', startX, currentY, { width: 120 });
  doc.text(`$${grandTotals[0].toLocaleString()}`, startX + 130, currentY, { width: 60, align: 'right' });
  doc.text(`$${grandTotals[1].toLocaleString()}`, startX + 200, currentY, { width: 60, align: 'right' });
  doc.text(`$${grandTotals[2].toLocaleString()}`, startX + 270, currentY, { width: 60, align: 'right' });
  doc.text(`$${grandTotals[3].toLocaleString()}`, startX + 340, currentY, { width: 60, align: 'right' });
  doc.text(`$${grandTotals[4].toLocaleString()}`, startX + 410, currentY, { width: 60, align: 'right' });
  doc.text(`$${grandTotals[5].toLocaleString()}`, startX + 480, currentY, { width: 70, align: 'right' });
  
  doc.moveDown(2);
  
  // Line-item details
  doc.addPage();
  doc.fontSize(14).font('Helvetica-Bold');
  doc.text('Line-Item Budget Detail', { align: 'center' });
  doc.moveDown(1);
  
  categories.forEach(category => {
    const categoryLines = budgetData.budgetLines.filter(line => line.category === category);
    
    if (categoryLines.length > 0) {
      doc.fontSize(12).font('Helvetica-Bold');
      doc.text(category, { underline: true });
      doc.moveDown(0.5);
      
      doc.fontSize(10).font('Helvetica');
      categoryLines.forEach(line => {
        doc.text(`• ${line.description}`, { indent: 10 });
        if (line.year1Amount || line.year2Amount || line.year3Amount || line.year4Amount || line.year5Amount) {
          doc.fontSize(9);
          doc.text(`  Y1: $${parseFloat(line.year1Amount?.toString() || '0').toLocaleString()}  |  ` +
                   `Y2: $${parseFloat(line.year2Amount?.toString() || '0').toLocaleString()}  |  ` +
                   `Y3: $${parseFloat(line.year3Amount?.toString() || '0').toLocaleString()}  |  ` +
                   `Y4: $${parseFloat(line.year4Amount?.toString() || '0').toLocaleString()}  |  ` +
                   `Y5: $${parseFloat(line.year5Amount?.toString() || '0').toLocaleString()}`, 
                   { indent: 15 });
          doc.fontSize(10);
        }
        if (line.rate && line.basis) {
          doc.fontSize(9);
          doc.text(`  Rate: $${parseFloat(line.rate?.toString() || '0').toLocaleString()} ${line.basis}`, 
                   { indent: 15 });
          doc.fontSize(10);
        }
        if (line.notes) {
          doc.fontSize(9).fillColor('#666').text(`  Note: ${line.notes}`, { indent: 15 });
          doc.fillColor('#000').fontSize(10);
        }
        doc.moveDown(0.5);
      });
      
      doc.moveDown(0.5);
    }
  });
  
  // Footer
  doc.fontSize(8).fillColor('#666');
  const timestamp = new Date().toLocaleDateString();
  doc.text(`Generated on ${timestamp} by UCSF Research Assistant`, 50, doc.page.height - 50, {
    align: 'center'
  });
  
  doc.end();
  return doc;
}
