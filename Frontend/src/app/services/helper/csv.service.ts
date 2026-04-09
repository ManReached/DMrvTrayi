import { Injectable } from '@angular/core';
import { saveAs } from 'file-saver';
import { read, utils, writeFile } from 'xlsx';
// import * as utils from 'xlsx';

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

  handleExportXLSX(filename: any, data: any) {
    const header = Object.keys(data[0]);
    const headings = [header];
    const wb = utils.book_new();
    const ws: any = utils.json_to_sheet([]);
    utils.sheet_add_aoa(ws, headings);
    utils.sheet_add_json(ws, data, { origin: 'A2', skipHeader: true });
    utils.book_append_sheet(wb, ws, 'Report');
    writeFile(wb, filename + '.xlsx');
  }

  handleExportXLSXsss(filename: any, data: any) {
    const wb = utils.book_new();
    for (const sheetName of Object.keys(data?.data || {} )) {
      const sheetData = data.data[sheetName];
      console.log(sheetData);
      const ws: any = utils.json_to_sheet([]);
      if (sheetData.length > 0) {
        const headers = Object.keys(sheetData[0]);
        utils.sheet_add_aoa(ws, [headers]);
        sheetData.forEach((row: any) => {
          const values = headers.map((header) => row[header]);
          utils.sheet_add_json(ws, [values], { origin: 'A', skipHeader: true });
        });
      }
      utils?.book_append_sheet(wb, ws, sheetName);
    }
    writeFile(wb, filename + '.xlsx');
  }
}
