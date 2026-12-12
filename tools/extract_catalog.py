"""Generate the task catalogue from pdftotext -layout output of the GA PDF."""
import json
import re
import sys
from pathlib import Path

catalog = []
for number, page in enumerate(Path(sys.argv[1]).read_text().split('\f'), 1):
    if 'Materialbedarf:' not in page:
        continue
    page = '\n'.join(re.sub(r'^ {40,}', '', line) for line in page.splitlines())
    heading = page.partition('Bewertungsvorgaben')[0]
    match = re.search(r'^\s*P\s+(\d+(?:\.\d+)+)\s+([^©]+)', heading, re.M)
    code, title = match.groups()
    title = ' '.join(title.replace('\xad', '').replace('\x07', '').split())
    material = page.split('Materialbedarf:')[-1].split('©')[0]
    material = re.sub(r'^Prüfungsaufgaben Praxis.*$', '', material, flags=re.M)
    material = re.sub(r'\n\s*\n', '\n', material)
    material = re.sub(r'\n\s*(\(betriebsbereit|Schutzhaube|zueinander passend|­ ationshelfer)[^\n]*', '', material)
    catalog.append(dict(code=code, title=title, page=number, material=material.strip().splitlines()))
Path(sys.argv[2]).write_text(json.dumps(catalog, ensure_ascii=False, indent=2)+'\n')
