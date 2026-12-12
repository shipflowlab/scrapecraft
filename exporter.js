(function (global) {
  'use strict';

  function escapeCsvCell(val) {
    const str = val == null ? '' : String(val);
    if (/[",\r\n]/.test(str)) {
      return '"' + str.replace(/"/g, '""') + '"';
    }
    return str;
  }

  function escapeXml(val) {
    return String(val == null ? '' : val)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function toCSV(rows, columns) {
    if (!rows.length || !columns.length) return '';
    const header = columns.map(escapeCsvCell).join(',');
    const body = rows.map((r) => columns.map((c) => escapeCsvCell(r[c])).join(',')).join('\r\n');
    return '\uFEFF' + header + '\r\n' + body;
  }

  function toTSV(rows, columns) {
    if (!rows.length || !columns.length) return '';
    const header = columns.join('\t');
    const body = rows.map((r) => columns.map((c) => String(r[c] == null ? '' : r[c]).replace(/[\t\r\n]+/g, ' ')).join('\t')).join('\n');
    return header + '\n' + body;
  }

  function toJSON(rows, columns) {
    const projected = rows.map((r) => {
      const out = {};
      columns.forEach((c) => { out[c] = r[c] == null ? '' : r[c]; });
      return out;
    });
    return JSON.stringify(projected, null, 2);
  }

  function toExcelXML(rows, columns) {
    const headerCells = columns.map((c) => `<Cell ss:StyleID="hdr"><Data ss:Type="String">${escapeXml(c)}</Data></Cell>`).join('');
    const dataRows = rows.map((r) => {
      const cells = columns.map((c) => {
        const raw = r[c] == null ? '' : String(r[c]);
        const isNum = /^-?\d+(\.\d+)?$/.test(raw.trim());
        const type = isNum ? 'Number' : 'String';
        return `<Cell><Data ss:Type="${type}">${escapeXml(raw)}</Data></Cell>`;
      }).join('');
      return `<Row>${cells}</Row>`;
    }).join('\n');

    return `<?xml version="1.0"?>
<?mso-application progid="Excel.Sheet"?>
<Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet"
 xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet">
 <Styles>
  <Style ss:ID="hdr">
   <Font ss:Bold="1" ss:Color="#FFFFFF"/>
   <Interior ss:Color="#4F46E5" ss:Pattern="Solid"/>
  </Style>
 </Styles>
 <Worksheet ss:Name="ScrapeCraft Export">
  <Table>
   <Row>${headerCells}</Row>
   ${dataRows}
  </Table>
 </Worksheet>
</Workbook>`;
  }

  function toMarkdown(rows, columns) {
    if (!rows.length || !columns.length) return '';
    const escMd = (v) => String(v == null ? '' : v).replace(/\|/g, '\\|').replace(/[\r\n]+/g, ' ');
    const header = '| ' + columns.map(escMd).join(' | ') + ' |';
    const sep = '| ' + columns.map(() => '---').join(' | ') + ' |';
    const body = rows.map((r) => '| ' + columns.map((c) => escMd(r[c])).join(' | ') + ' |').join('\n');
    return header + '\n' + sep + '\n' + body;
  }

  function downloadFile(content, filename, mimeType) {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    setTimeout(() => {
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    }, 200);
  }

  global.ScrapeCraftExporter = {
    toCSV,
    toTSV,
    toJSON,
    toMarkdown,
    toExcelXML,
    downloadFile
  };
})(window);
