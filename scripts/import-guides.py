"""Convert the supplied editorial briefs to structured, editable JSON.

This reads the originals without modifying them. Re-running it replaces the
generated JSON, so back up any subsequent editorial changes first.
"""
import json
import re
import zipfile
from pathlib import Path
from xml.etree import ElementTree as ET

ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT.parent / 'CompressImageHere-100-SEO-Articles'
OUTPUT = ROOT / 'content' / 'guides.json'
W = '{http://schemas.openxmlformats.org/wordprocessingml/2006/main}'
R = '{http://schemas.openxmlformats.org/officeDocument/2006/relationships}'
INITIAL = {1, 2, 7, 11, 14, 21, 32, 33, 73, 74, 76, 93}


def text(node):
    return ''.join(part.text or '' for part in node.iter(W + 't'))


guides = []
for file in sorted(SOURCE.glob('*.docx')):
    with zipfile.ZipFile(file) as archive:
        document = ET.fromstring(archive.read('word/document.xml'))
        rels_path = 'word/_rels/document.xml.rels'
        rels = {}
        if rels_path in archive.namelist():
            rels = {node.get('Id'): node.get('Target') for node in ET.fromstring(archive.read(rels_path))}
        paragraphs = document.findall('.//' + W + 'body/' + W + 'p')
        plain = [text(p).strip() for p in paragraphs]
        metadata = {}
        for line in plain:
            if ': ' in line:
                key, value = line.split(': ', 1)
                metadata[key] = value
        start = next((i + 1 for i, line in enumerate(plain) if line.startswith('URL status:')), None)
        if start is None:
            raise ValueError(f'Missing editorial metadata in {file.name}')
        blocks = []
        for paragraph in paragraphs[start:]:
            value = text(paragraph).strip()
            if not value:
                continue
            parts = []
            for child in paragraph:
                if child.tag == W + 'hyperlink':
                    parts.append({'text': text(child), 'href': rels.get(child.get(R + 'id'), '')})
                elif child.tag == W + 'r':
                    parts.append({'text': text(child)})
            style = paragraph.find('./' + W + 'pPr/' + W + 'pStyle')
            style_name = style.get(W + 'val', '') if style is not None else ''
            heading = value in {'A practical way to approach this', 'What to check before using the result', 'Choosing the next step', 'Further reading'} or style_name.lower().startswith('heading')
            blocks.append({'type': 'heading' if heading else 'paragraph', 'parts': parts or [{'text': value}]})
        if blocks and ''.join(part['text'] for part in blocks[0]['parts']).strip() == metadata.get('SEO title'):
            blocks.pop(0)
        number = int(file.name[:3])
        guides.append({
            'id': number,
            'slug': re.sub(r'^\d+-', '', file.stem),
            'title': metadata.get('SEO title', file.stem),
            'description': metadata.get('Meta description', ''),
            'category': metadata.get('Category', 'Guides'),
            'status': 'published' if number in INITIAL else 'draft',
            'blocks': blocks,
        })

OUTPUT.parent.mkdir(parents=True, exist_ok=True)
OUTPUT.write_text(json.dumps(guides, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
print(f'Imported {len(guides)} guides; {sum(g["status"] == "published" for g in guides)} selected for the initial release.')
