export interface CertificatePdfInput {
  certificateCode: string;
  recipientName: string;
  title: string;
  description: string;
  issuedAt: string;
  issuedByName: string;
  verifyUrl: string;
}

function escapePdfText(input: string): string {
  // Normalise non-ASCII characters safely for standard WinAnsi PDF fonts
  const ascii = input
    .replace(/[\u2013\u2014]/g, '-')
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/[^\x20-\x7E]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  return ascii.replace(/\\/g, '\\\\').replace(/\(/g, '\\(').replace(/\)/g, '\\)');
}

function wrapLines(text: string, maxChars: number): string[] {
  const words = text.replace(/\s+/g, ' ').trim().split(' ');
  const lines: string[] = [];
  let current = '';
  for (const w of words) {
    if (!w) continue;
    const candidate = current ? `${current} ${w}` : w;
    if (candidate.length > maxChars && current) {
      lines.push(current);
      current = w;
    } else {
      current = candidate;
    }
  }
  if (current) lines.push(current);
  return lines;
}

function centeredX(text: string, fontSize: number, pageWidth = 842): number {
  const approxWidth = text.length * fontSize * 0.50;
  return Math.max(60, Math.round((pageWidth - approxWidth) / 2));
}

export function buildCertificatePdf(input: CertificatePdfInput): Buffer {
  const pageWidth = 842; // A4 landscape
  const pageHeight = 595;

  const formattedDate = new Intl.DateTimeFormat('en-IN', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(new Date(input.issuedAt));

  const titleLines = wrapLines(input.title, 54).slice(0, 2);
  const descLines = wrapLines(input.description, 82).slice(0, 3);

  const ops: string[] = [];

  // Off-white card backdrop (#FAFAFA)
  ops.push('0.980 0.980 0.980 rg 0 0 842 595 re f');
  // White inner sheet (#FFFFFF)
  ops.push('1 1 1 rg 26 26 790 543 re f');

  // Outer Primary Black border (#09090B) & inner Border Grey trim (#E4E4E7)
  ops.push('0.035 0.035 0.043 RG 3 w 26 26 790 543 re S');
  ops.push('0.894 0.894 0.906 RG 1.5 w 38 38 766 519 re S');

  // Top Deep Black banner accent bar (#000000)
  ops.push('0 0 0 rg 38 492 766 65 re f');

  // Top Brand & Emblem inside banner
  const brandText = escapePdfText('LYCANOR');
  ops.push(`BT /F2 22 Tf 1 1 1 rg 72 522 Td (${brandText}) Tj ET`);
  const taglineText = escapePdfText('FREE LEARNING  |  VERIFIED SKILLS  |  REAL OPPORTUNITIES');
  ops.push(`BT /F1 9 Tf 0.631 0.631 0.667 rg 72 505 Td (${taglineText}) Tj ET`);

  const certIdLabel = escapePdfText(`CERTIFICATE ID: ${input.certificateCode}`);
  ops.push(`BT /F4 10 Tf 0.957 0.957 0.961 rg 545 520 Td (${certIdLabel}) Tj ET`);

  // Subtitle
  const sub = escapePdfText('OFFICIAL CERTIFICATE OF ACHIEVEMENT');
  ops.push(`BT /F2 13 Tf 0.443 0.443 0.478 rg ${centeredX(sub, 13, pageWidth)} 448 Td (${sub}) Tj ET`);

  // Awarded to line
  const pres = escapePdfText('THIS CERTIFIES THAT');
  ops.push(`BT /F1 11 Tf 0.443 0.443 0.478 rg ${centeredX(pres, 11, pageWidth)} 414 Td (${pres}) Tj ET`);

  // Recipient Name
  const recipient = escapePdfText(input.recipientName);
  ops.push(`BT /F3 30 Tf 0.035 0.035 0.043 rg ${centeredX(recipient, 30, pageWidth)} 372 Td (${recipient}) Tj ET`);

  // Subtle rule under name
  ops.push('0.631 0.631 0.667 RG 1 w 221 356 m 621 356 l S');

  // Achievement Headline
  const hasLine = escapePdfText('HAS SUCCESSFULLY ACHIEVED');
  ops.push(`BT /F1 10 Tf 0.443 0.443 0.478 rg ${centeredX(hasLine, 10, pageWidth)} 332 Td (${hasLine}) Tj ET`);

  // Certificate Title lines
  let y = 302;
  for (const line of titleLines) {
    const escaped = escapePdfText(line);
    ops.push(`BT /F2 18 Tf 0.035 0.035 0.043 rg ${centeredX(escaped, 18, pageWidth)} ${y} Td (${escaped}) Tj ET`);
    y -= 24;
  }

  // Description lines
  y = Math.min(y - 8, 250);
  for (const dLine of descLines) {
    const escaped = escapePdfText(dLine);
    ops.push(`BT /F1 11 Tf 0.094 0.094 0.106 rg ${centeredX(escaped, 11, pageWidth)} ${y} Td (${escaped}) Tj ET`);
    y -= 17;
  }

  // Footer Divider & Blocks
  ops.push('0.894 0.894 0.906 RG 0.8 w 72 152 m 770 152 l S');

  // Left footer: Completion Date
  ops.push(`BT /F1 9 Tf 0.443 0.443 0.478 rg 82 126 Td (${escapePdfText('DATE OF COMPLETION')}) Tj ET`);
  ops.push(`BT /F2 12 Tf 0.035 0.035 0.043 rg 82 108 Td (${escapePdfText(formattedDate)}) Tj ET`);

  // Center footer: Verification info
  ops.push(`BT /F1 9 Tf 0.443 0.443 0.478 rg 310 126 Td (${escapePdfText('VERIFY AUTHENTICITY')}) Tj ET`);
  ops.push(`BT /F4 9 Tf 0.035 0.035 0.043 rg 310 108 Td (${escapePdfText(input.verifyUrl)}) Tj ET`);

  // Right footer: Authorised Signature
  ops.push('0.035 0.035 0.043 RG 0.8 w 590 116 m 760 116 l S');
  ops.push(`BT /F3 13 Tf 0.035 0.035 0.043 rg 596 124 Td (${escapePdfText(input.issuedByName)}) Tj ET`);
  ops.push(`BT /F1 9 Tf 0.443 0.443 0.478 rg 596 98 Td (${escapePdfText('Authorised LYCANOR Administration')}) Tj ET`);

  const contentStream = ops.join('\n');
  const contentByteLen = Buffer.byteLength(contentStream, 'latin1');

  const objects: string[] = [
    '1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n',
    '2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n',
    `3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pageWidth} ${pageHeight}] /Resources << /Font << /F1 5 0 R /F2 6 0 R /F3 7 0 R /F4 8 0 R >> >> /Contents 4 0 R >>\nendobj\n`,
    `4 0 obj\n<< /Length ${contentByteLen} >>\nstream\n${contentStream}\nendstream\nendobj\n`,
    '5 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n',
    '6 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>\nendobj\n',
    '7 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Times-BoldItalic >>\nendobj\n',
    '8 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Courier-Bold >>\nendobj\n',
  ];

  const header = '%PDF-1.4\n';
  let body = header;
  const offsets: number[] = [0];

  for (const obj of objects) {
    offsets.push(Buffer.byteLength(body, 'latin1'));
    body += obj;
  }

  const xrefOffset = Buffer.byteLength(body, 'latin1');
  let xref = `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  for (let i = 1; i <= objects.length; i++) {
    xref += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`;
  }

  const trailer = `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF\n`;

  return Buffer.from(body + xref + trailer, 'latin1');
}
