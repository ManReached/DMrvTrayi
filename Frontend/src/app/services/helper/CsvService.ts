import { Injectable } from '@angular/core';
import { saveAs } from 'file-saver';
import { utils, writeFile } from 'xlsx';
// import * as XLSX from 'xlsx';
import * as XLSX from 'xlsx';

@Injectable()
export class CsvService {
  constructor() {}

  downloadCsvFunction(filename: any, data: any) {
    const replacer = (key: any, value: any) => (value === null ? '' : value); // specify how you want to handle null values here
    const header = Object.keys(data[0]);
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
    const header = Object.keys(data[0]);
    const headings = [header];

    const wb: XLSX.WorkBook = XLSX.utils.book_new();
    const ws: any = XLSX.utils.json_to_sheet([]);

    // Add header with bold style
    XLSX.utils.sheet_add_aoa(ws, headings);
    XLSX.utils.sheet_add_json(ws, data, { origin: 'A2', skipHeader: true });

    // Apply bold style to header cells
    const range = XLSX.utils.decode_range(ws['!ref']);
    for (let C = range.s.c; C <= range.e.c; ++C) {
      const cell_address = XLSX.utils.encode_cell({ c: C, r: 0 });
      if (!ws[cell_address]) continue;
      ws[cell_address].s = {
        font: { bold: true },
      };
    }

    // Add worksheet to workbook
    XLSX.utils.book_append_sheet(wb, ws, 'Report');

    // Generate Excel file and trigger download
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
    const wb = utils.book_new();

    // Iterate over the sheets in the data
    for (const sheetName of Object.keys(data?.data || {})) {
        const sheetData = data.data[sheetName];

        if (sheetData.length > 0) {
            // Collect all unique headers from the data
            const headers = new Set();

            sheetData.forEach((row : any) => {
                Object.keys(row).forEach((key) => headers.add(key));
            });
            const headersArray = Array.from(headers);
            const ws : any = utils.json_to_sheet([]);

            // Add headers
            utils.sheet_add_aoa(ws, [headersArray], { origin: 'A1' });

            // Add the rows while maintaining alignment and skipping empty cells
            sheetData.forEach((row : any) => {
                const values = headersArray.map((header : any) => {
                    // Return null if the value is empty, keeping alignment
                    return row[header] !== null && row[header] !== undefined && row[header] !== "" ? row[header] : null;
                });

                // Add the row to the worksheet
                utils.sheet_add_json(ws, [values], { origin: -1, skipHeader: true });
            });

            // Apply styles to header row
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

            // Add the sheet to the workbook
            utils.book_append_sheet(wb, ws, sheetName);
        } // Closing brace for the if statement
    }

    // Write the file
    writeFile(wb, `${filename}.xlsx`);
}

}
