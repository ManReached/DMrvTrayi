import { Injectable } from '@angular/core';
import { saveAs } from 'file-saver';
import { utils, writeFile } from 'xlsx';
// import * as XLSX from 'xlsx';
import * as XLSX from 'xlsx';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

@Injectable()
export class CsvService {
  constructor() {}

  downloadCsvFunction(filename: any, data: any) {
    if (!data || !Array.isArray(data) || data.length === 0) {
      var blob = new Blob(['Message,No data available to export'], { type: 'text/csv' });
      saveAs(blob, filename + '.csv');
      return;
    }

    const replacer = (key: any, value: any) => (value === null ? '' : value);
    const header = Object.keys(data[0] || {});
    let csv = data.map((row: any) =>
      header
        .map((fieldName) => JSON.stringify(row[fieldName], replacer))
        .join(',')
    );
    csv.unshift(header.join(','));
    let csvArray = csv.join('\r\n');
    var blob = new Blob([csvArray], { type: 'text/csv' });
    saveAs(blob, filename + '.csv');
  }

  // handleExportXLSX(filename: any, data: any) {
  //   const header = Object.keys(data[0]);
  //   const headings = [header];
  //   const wb = utils.book_new();
  //   const ws: any = utils.json_to_sheet([]);
  //   utils.sheet_add_aoa(ws, headings);
  //   utils.sheet_add_json(ws, data, { origin: 'A2', skipHeader: true});
  //   utils.book_append_sheet(wb, ws, 'Report');
  //   writeFile(wb, filename + '.xlsx');
  // }
  // handleExportXLSX(filename: any, data: any) {
  //   const header = Object.keys(data[0]);
  //   const headings = [header];
  //   const wb = utils.book_new();
  //   const ws: any = utils.json_to_sheet([]);
  //   utils.sheet_add_aoa(ws, headings);
  //   utils.sheet_add_json(ws, data, { origin: 'A2', skipHeader: true });
  //   const headerStyle = {
  //     font: { bold: true },
  //     fill: { fgColor: { rgb: '3366FF' } },
  //     alignment: { horizontal: 'center' },
  //   };
  //   const range = XLSX.utils.decode_range(ws['!ref']);
  //   for (let col = range.s.c; col <= range.e.c; col++) {
  //     const cellAddress = XLSX.utils.encode_cell({ r: range.s.r + 1, c: col }); // Offset by 1 to skip the title cell
  //     ws[cellAddress].s = headerStyle;
  //   }
  //   utils.book_append_sheet(wb, ws, 'Report');
  //   writeFile(wb, filename + '.xlsx');
  // }
  handleExportXLSX(filename: any, data: any) {
    if (!data || !Array.isArray(data) || data.length === 0) {
      const wb: XLSX.WorkBook = XLSX.utils.book_new();
      const ws: any = XLSX.utils.json_to_sheet([{ 'Message': 'No data available to export' }]);
      XLSX.utils.book_append_sheet(wb, ws, 'Report');
      XLSX.writeFile(wb, filename + '.xlsx');
      return;
    }

    const header = Object.keys(data[0] || {});
    const headings = [header];

    const wb: XLSX.WorkBook = XLSX.utils.book_new();
    const ws: any = XLSX.utils.json_to_sheet([]);

    XLSX.utils.sheet_add_aoa(ws, headings);
    XLSX.utils.sheet_add_json(ws, data, { origin: 'A2', skipHeader: true });

    if (ws['!ref']) {
      const range = XLSX.utils.decode_range(ws['!ref']);
      for (let C = range.s.c; C <= range.e.c; ++C) {
        const cell_address = XLSX.utils.encode_cell({ c: C, r: 0 });
        if (!ws[cell_address]) continue;
        ws[cell_address].s = {
          font: { bold: true },
        };
      }
    }

    XLSX.utils.book_append_sheet(wb, ws, 'Report');
    XLSX.writeFile(wb, filename + '.xlsx');
  }
//   handleExportXLSXsss(filename : any, data : any) {
//     const wb = utils.book_new();

//     // Iterate over the sheets in the data
//     for (const sheetName of Object.keys(data?.data || {})) {
//         const sheetData = data.data[sheetName];

//         if (sheetData.length > 0) {
//             // Ensure all keys from the data are captured in the headers
//             const headers = new Set();

//             sheetData.forEach((row : any) => {
//                 Object.keys(row).forEach((key) => headers.add(key));
//             });

//             const headersArray = Array.from(headers);
//             const ws : any = utils.json_to_sheet([]);
            
//             // Add headers with style
//             utils.sheet_add_aoa(ws, [headersArray], { origin: 'A1' });

//             // Add the rows
//             sheetData.forEach((row : any) => {
//                 const values = headersArray.map((header : any) => row[header] || "");
//                 utils.sheet_add_json(ws, [values], { origin: -1, skipHeader: true });
//             });

//             // Apply styles to the header row
//             // const range = utils.decode_range(ws['!ref']);
//             // for (let C = range.s.c; C <= range.e.c; ++C) {
//             //     const cellAddress = utils.encode_cell({ c: C, r: 0 });
//             //     if (!ws[cellAddress]) continue;

//             //     ws[cellAddress].s = {
//             //         cellStylesfont: {
//             //             bold: true,
//             //             color: { rgb: "FFFFFF" }, // Text color: White
//             //         },
//             //         fill: {
//             //             fgColor: { rgb: "4F81BD" } // Background color: Light blue
//             //         },
//             //         alignment: {
//             //             horizontal: 'center',
//             //             vertical: 'center'
//             //         }
//             //     };
//             // }

//             // Add the sheet to the workbook
//             utils.book_append_sheet(wb, ws, sheetName);
//         }
//     }

//     // Write the file
//     writeFile(wb, filename + '.xlsx');
// }

// handleExportXLSXsss(filename: any, data: any) {
//   const wb = utils.book_new();

//   // Iterate over the sheets in the data
//   for (const sheetName of Object.keys(data?.data || {})) {
//       const sheetData = data.data[sheetName];

//       if (sheetData.length > 0) {
//           // Collect all unique headers from the data
//           const headers = new Set();

//           sheetData.forEach((row: any) => {
//               Object.keys(row).forEach((key) => headers.add(key));
//           });

//           const headersArray: any = Array.from(headers);
//           const ws: any = utils.json_to_sheet([], { header: headersArray });

//           // Add headers
//           utils.sheet_add_aoa(ws, [headersArray], { origin: 'A1' });

//           // Add the rows while skipping empty cells
//           sheetData.forEach((row: any) => {
//               const values : any = headersArray.map((header: any) => {
//                   const value = row[header];
//                   // Only include non-empty values
//                   return value !== null && value !== undefined && value !== "" ? value : undefined;
//               }).filter((value: any) => value !== undefined); // Remove undefined values (empty cells)

//               // Add the row only if it has non-empty values
//               if (values.length > 0) {
//                   utils.sheet_add_json(ws, [values], { origin: -1, skipHeader: true });
//               }
//           });

//           // Apply styles to header row
//           const range = utils.decode_range(ws['!ref']);
//           for (let C = range.s.c; C <= range.e.c; ++C) {
//               const cellAddress = utils.encode_cell({ c: C, r: 0 }); // Cell in the header row
//               if (ws[cellAddress]) {
//                   if (!ws[cellAddress].s) ws[cellAddress].s = {}; // Ensure the style object exists
//                   ws[cellAddress].s = {
//                       font: {
//                           bold: true, // Apply bold font to header cells
//                       },
//                       fill: {
//                           patternType: "solid",
//                           fgColor: { rgb: "FFFF00" }, // Yellow background color
//                       },
//                   };
//               }
//           }

//           // Add the sheet to the workbook
//           utils.book_append_sheet(wb, ws, sheetName);
//       }
//   }

//   // Write the file
//   writeFile(wb, `${filename}.xlsx`);
// }



 handleExportXLSXsss(filename : any, data : any) {
    if (!data || !data.data || Object.keys(data.data || {}).length === 0) {
      const wb = utils.book_new();
      const ws: any = utils.json_to_sheet([{ 'Message': 'No data available to export' }]);
      utils.book_append_sheet(wb, ws, 'Report');
      writeFile(wb, `${filename}.xlsx`);
      return;
    }

    const wb = utils.book_new();

    // Iterate over the sheets in the data
    for (const sheetName of Object.keys(data.data)) {
        const sheetData = data.data[sheetName];

        if (sheetData && sheetData.length > 0) {
            // Collect all unique headers from the data
            const headers = new Set();

            sheetData.forEach((row : any) => {
                if (row) {
                    Object.keys(row).forEach((key) => headers.add(key));
                }
            });
            const headersArray = Array.from(headers);
            const ws : any = utils.json_to_sheet([]);

            // Add headers
            utils.sheet_add_aoa(ws, [headersArray], { origin: 'A1' });

            // Add the rows while maintaining alignment and skipping empty cells
            sheetData.forEach((row : any) => {
                const values = headersArray.map((header : any) => {
                    // Return null if the value is empty, keeping alignment
                    return row && row[header] !== null && row[header] !== undefined && row[header] !== "" ? row[header] : null;
                });

                // Add the row to the worksheet
                utils.sheet_add_json(ws, [values], { origin: -1, skipHeader: true });
            });

            // Apply styles to header row
            if (ws['!ref']) {
                const range = utils.decode_range(ws['!ref']);
                for (let C = range.s.c; C <= range.e.c; ++C) {
                    const cellAddress = utils.encode_cell({ c: C, r: 0 }); // Cell in the header row
                    if (ws[cellAddress]) {
                        if (!ws[cellAddress].s) ws[cellAddress].s = {}; // Ensure the style object exists
                        ws[cellAddress].s = {
                            font: {
                                bold: true, // Apply bold font to header cells
                            },
                            fill: {
                                patternType: "solid",
                                fgColor: { rgb: "FFFF00" }, // Yellow background color
                            },
                        };
                    }
                }
            }

            // Add the sheet to the workbook
            utils.book_append_sheet(wb, ws, sheetName);
        } // Closing brace for the if statement
    }

    // Write the file
    writeFile(wb, `${filename}.xlsx`);
}

  handleExportPDF(filename: any, data: any, columns: any[]) {
    if (!data || !Array.isArray(data) || data.length === 0) {
      const doc = new jsPDF();
      doc.text('No data available to export', 14, 20);
      doc.save(filename + '.pdf');
      return;
    }

    const doc = new jsPDF();
    
    // Add title
    doc.setFontSize(16);
    doc.text(filename.charAt(0).toUpperCase() + filename.slice(1) + ' Report', 14, 15);
    
    // Add table
    autoTable(doc, {
      head: [columns],
      body: data.map((row: any) => columns.map(col => row[col])),
      startY: 25,
      theme: 'grid',
      headStyles: {
        fillColor: [66, 133, 244],
        textColor: 255,
        fontStyle: 'bold'
      }
    });
    
    doc.save(filename + '.pdf');
  }

}
