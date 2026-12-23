"""Optional documentation tool: requires reportlab; never reads application settings."""
from pathlib import Path
from xml.sax.saxutils import escape
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle, PageBreak
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib import colors
from reportlab.graphics.shapes import Drawing, Rect, Line, String, Polygon

root = Path(__file__).resolve().parents[1]
out = root / 'docs/BVDU_AWS_Final_Architecture_and_Adminer_Guide.pdf'
out.parent.mkdir(exist_ok=True)
styles = getSampleStyleSheet()
styles['BodyText'].fontName = 'Helvetica'
styles['BodyText'].fontSize = 10
styles['BodyText'].leading = 13.3
styles['BodyText'].spaceAfter = 6
for name in ['Title', 'Heading1', 'Heading2']:
    styles[name].fontName = 'Helvetica-Bold'
    styles[name].textColor = colors.HexColor('#14294B')
    styles[name].keepWithNext = True
styles.add(ParagraphStyle(name='Cell', fontName='Helvetica', fontSize=8.4, leading=11))
styles.add(ParagraphStyle(name='CodeWrap', fontName='Courier', fontSize=7.6, leading=10, spaceAfter=2))
styles.add(ParagraphStyle(name='Note', fontName='Helvetica', fontSize=8.2, leading=11, spaceAfter=6))
flow = []

def text(value, style='BodyText'):
    flow.append(Paragraph(escape(value.replace('`', '')), styles[style]))

def diagram(pipeline=False):
    d = Drawing(468, 190)
    labels = ([('Branch / PR', ['Reviewed BVDU changes']), ('CI checks', ['Node 22 + PostgreSQL 18.3']), ('Approved main', ['Immutable artifact']),
               ('S3 / SSM', ['Planned private promotion']), ('EC2 candidate', ['Health + worker off']), ('Release / rollback', ['Separate database gate'])]
              if pipeline else [('Browser / GTM', ['Public ISR + dynamic forms']), ('Apache / Next.js', ['HTTPS -> loopback :3000']), ('Private Node API', ['Session + campaign token']),
                                ('RDS PostgreSQL', ['TLS + pool + RLS']), ('LSQ / SMS', ['Unchanged provider mapping']), ('Worker / logs', ['One queue owner; redacted'])])
    positions = [(0, 105), (160, 105), (320, 105), (0, 10), (160, 10), (320, 10)]
    for (title, lines), (x, y) in zip(labels, positions):
        d.add(Rect(x, y, 148, 72, rx=8, fillColor=colors.HexColor('#EAF1FA'), strokeColor=colors.HexColor('#BCCBDE')))
        d.add(String(x+9, y+49, title, fontName='Helvetica-Bold', fontSize=9, fillColor=colors.HexColor('#14294B')))
        for i, line in enumerate(lines):
            d.add(String(x+9, y+29-i*11, line, fontName='Helvetica', fontSize=7.6))
    for x1, y1, x2, y2 in ([(148,141,160,141),(308,141,320,141),(394,105,394,92), (394,92,74,92),(74,92,74,82),(148,46,160,46),(308,46,320,46)]
                            if pipeline else [(148,141,160,141),(308,141,320,141),(394,105,394,92),(394,92,74,92),(74,92,74,82),(234,92,234,82),(394,92,394,82)]):
        d.add(Line(x1,y1,x2,y2,strokeColor=colors.HexColor('#167E86'),strokeWidth=1))
    flow.append(d)

def table(rows):
    if len(rows) < 2:
        return
    cells = [[Paragraph(escape(c.strip().replace('`','')), styles['Cell']) for c in row] for row in rows]
    widths = [150, 318] if len(cells[0]) == 2 else [468/len(cells[0])]*len(cells[0])
    t = Table(cells, colWidths=widths, repeatRows=1, hAlign='LEFT')
    t.setStyle(TableStyle([('BACKGROUND',(0,0),(-1,0),colors.HexColor('#E2EAF4')),('GRID',(0,0),(-1,-1),.4,colors.HexColor('#D7DFE9')),
                           ('VALIGN',(0,0),(-1,-1),'TOP'),('ROWBACKGROUNDS',(0,1),(-1,-1),[colors.white,colors.HexColor('#F7F9FC')]),
                           ('TOPPADDING',(0,0),(-1,-1),6),('BOTTOMPADDING',(0,0),(-1,-1),6)]))
    flow.extend([t, Spacer(1,8)])

for filename in ['ARCHITECTURE.md', 'DEPLOYMENT.md']:
    if flow:
        flow.append(PageBreak())
    lines = (root / filename).read_text(encoding='utf-8').splitlines()
    i = 0
    while i < len(lines):
        line = lines[i]
        if line.startswith('|'):
            rows = []
            while i < len(lines) and lines[i].startswith('|'):
                cols = lines[i].strip().strip('|').split('|')
                if not all(set(c.strip()) <= set('-: ') for c in cols):
                    rows.append(cols)
                i += 1
            table(rows)
            continue
        if line.startswith('```'):
            kind = line[3:].strip()
            block = []
            i += 1
            while i < len(lines) and not lines[i].startswith('```'):
                block.append(lines[i]); i += 1
            if kind == 'mermaid':
                diagram(any('Task branch' in b for b in block))
            else:
                text('Copy terminal commands from the companion DEPLOYMENT.md to preserve exact command line breaks.', 'Note')
                for b in block:
                    text(b, 'CodeWrap')
                flow.append(Spacer(1,8))
        elif line.startswith('# '):
            text(line[2:], 'Title')
            text('BVDU OTP | AWS staging | 17 December 2026', 'Note')
        elif line.startswith('## '):
            text(line[3:], 'Heading2')
        elif line.strip():
            text(line)
        i += 1

def footer(canvas, doc):
    canvas.saveState()
    canvas.setStrokeColor(colors.HexColor('#D7DFE9')); canvas.line(72,43,540,43)
    canvas.setFillColor(colors.HexColor('#566579')); canvas.setFont('Helvetica',8)
    canvas.drawString(72,30,'BVDU | AWS architecture, PostgreSQL and Adminer')
    canvas.drawRightString(540,30,str(doc.page)); canvas.restoreState()

SimpleDocTemplate(str(out), pagesize=(612,792), leftMargin=72, rightMargin=72, topMargin=54, bottomMargin=58,
                  title='BVDU AWS final architecture and Adminer guide', author='MBA University Pages').build(flow,onFirstPage=footer,onLaterPages=footer)
print(out)
