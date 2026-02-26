const { PDFParse } = require('pdf-parse');
const path = require('path');
const { pathToFileURL } = require('url');

const PDF_PATH = path.resolve(__dirname, 'Notif-ESEP-25-Engl-18092024.pdf');
const PDF_URL  = pathToFileURL(PDF_PATH).href;

const parser = new PDFParse({ url: PDF_URL });

parser.getText().then(result => {
  const txt   = result.text || '';
  const keys  = Object.keys(result).join(',');
  const found = txt.includes('CANDIDATES TO ENSURE THEIR ELIGIBILITY FOR THE EXAMINATION:');
  process.stdout.write('KEYS:' + keys + '\n');
  process.stdout.write('CHARS:' + txt.length + '\n');
  process.stdout.write('HAS_TEXT:' + found + '\n');
  process.stdout.write('SAMPLE:' + txt.substring(0, 300).replace(/\n/g, ' ') + '\n');
}).catch(e => {
  process.stderr.write('ERR:' + e.message + '\n');
  process.stderr.write(e.stack + '\n');
});
