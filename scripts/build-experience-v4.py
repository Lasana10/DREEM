"""Reproduce V4 from the preserved V3 preview and scoped local modules."""
from pathlib import Path
root=Path(__file__).resolve().parent.parent
v=root/'public/experience-v4'
b=(root/'public/experience-v3/index.html').read_text()
for a,c in [('dreem_workbench_v3','dreem_workbench_v4'),('dreem-experience-v3-shell-1','dreem-experience-v4-shell-1'),('dreem-experience-v3-fictional','dreem-experience-v4-fictional'),('/experience-v3/','/experience-v4/'),('../experience-v2/','../experience-v3/'),('DREEM — Institutional Workbench','DREEM — Institutional Workbench V4')]:
    b=b.replace(a,c)
assert b.count('persist3();render();initOffline3();')==1
b=b.replace('persist3();render();initOffline3();','')
b=b.replace("connectionReady=!!(await c.match(new URL('./index.html',location.href).href))","connectionReady=(await Promise.all(['index.html','workbench.css','workbench.js','vendor/qr.js'].map(f=>c.match(new URL('./'+f,location.href).href)))).every(Boolean)")
b=b.replace('</head>','<link rel="stylesheet" href="./workbench.css"></head>')
b=b.replace('</body>','<script>\n'+(v/'engine.cjs').read_text()+'\n</script><script src="./vendor/qr.js"></script><script src="./workbench.js"></script></body>')
(v/'index.html').write_text(b)
