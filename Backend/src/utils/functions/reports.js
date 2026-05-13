const ExcelJS = require('exceljs');

async function exportToExcelBuffer(data, resource = 'Mrv_Report') {
  try {
    const workbook = new ExcelJS.Workbook();

    for (const sheetName of Object.keys(data)) {
      const sheetData = data[sheetName];

      if (sheetData && sheetData.length > 0) {
        const worksheet = workbook.addWorksheet(sheetName);
        const headers = new Set();
        sheetData.forEach(row => {
          if (row) Object.keys(row).forEach(key => headers.add(key));
        });
        const headersArray = Array.from(headers);

        // Add headers
        worksheet.addRow(headersArray);

        // Add data
        sheetData.forEach((row) => {
          const values = headersArray.map((header) => {
            return row && row[header] !== null && row[header] !== undefined && row[header] !== "" ? row[header] : null;
          });
          worksheet.addRow(values);
        });

        // Style header
        if (worksheet.getRow(1)) {
          worksheet.getRow(1).font = { bold: true };
          worksheet.getRow(1).fill = {
            type: 'pattern',
            pattern: 'solid',
            fgColor: { argb: 'FFFF00' }
          };
        }
      }
    }

    // If no sheets have data, add a sheet with message
    if (workbook.worksheets.length === 0) {
      const worksheet = workbook.addWorksheet('Report');
      worksheet.addRow(['Message', 'No data available to export']);
    }

    const buffer = await workbook.xlsx.writeBuffer();
    return buffer;
  } catch (error) {
    console.error('Error:', error.message);
    throw error;
  }
}

module.exports = {
  exportToExcelBuffer
};
