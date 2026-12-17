const utf8Decoder = new TextDecoder('utf-8', { fatal: false });
const big5Decoder = new TextDecoder('big5', { fatal: false });

export function decodeCsvBuffer(buffer: Uint8Array): string {
  const utf8Text = utf8Decoder.decode(buffer).replace(/^\uFEFF/, '');
  if (!utf8Text.includes('\uFFFD')) return utf8Text;
  return big5Decoder.decode(buffer).replace(/^\uFEFF/, '');
}

export function parseCsv(csv: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let value = '';
  let quoted = false;

  for (let index = 0; index < csv.length; index += 1) {
    const char = csv[index];
    const next = csv[index + 1];

    if (char === '"' && quoted && next === '"') {
      value += '"';
      index += 1;
      continue;
    }

    if (char === '"') {
      quoted = !quoted;
      continue;
    }

    if (char === ',' && !quoted) {
      row.push(value);
      value = '';
      continue;
    }

    if ((char === '\n' || char === '\r') && !quoted) {
      if (char === '\r' && next === '\n') index += 1;
      row.push(value);
      rows.push(row);
      row = [];
      value = '';
      continue;
    }

    value += char;
  }

  if (value || row.length) {
    row.push(value);
    rows.push(row);
  }

  return rows;
}

/** Strict admission for new sources; legacy parser retained for known historical editions. */
export function strictCsv(text: string, expected?: readonly string[]): string[][] {
  let state: 'start'|'plain'|'quoted'|'closed' = 'start';
  for (let i=0;i<text.length;i++) {
    const ch=text[i];
    if (state==='quoted') {
      if (ch==='"'&&text[i+1]==='"') i++;
      else if(ch==='"') state='closed';
    } else if(ch===','||ch==='\r'||ch==='\n') state='start';
    else if(ch==='"') { if(state!=='start') throw Error('Invalid CSV quote placement'); state='quoted'; }
    else { if(state==='closed') throw Error('Invalid CSV quoted suffix'); state='plain'; }
  }
  if(state==='quoted') throw Error('Unclosed CSV quoted field');
  const rows=parseCsv(text.replace(/^\uFEFF/,''));
  const [header,...body]=rows;
  if(!header||!header.length||header.some(h=>!h.trim())||new Set(header).size!==header.length)throw Error('Invalid CSV header');
  if(expected&&JSON.stringify(header)!==JSON.stringify(expected))throw Error('Official source schema changed');
  const data=body.filter(row=>row.some(value=>value.trim()));
  if(data.some(row=>row.length!==header.length))throw Error('CSV width mismatch');
  return [header,...data];
}
