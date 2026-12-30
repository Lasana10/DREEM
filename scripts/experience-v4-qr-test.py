"""Independently decode the QR image via ZBar (optional local verification dependency)."""
import ctypes as c, json, subprocess
from PIL import Image, ImageDraw
payload='D4-6A27B9F1'
js="""const fs=require('node:fs'),vm=require('node:vm');vm.runInThisContext(fs.readFileSync('public/experience-v4/vendor/qr.js','utf8'));let q=new D4QRCode(0,D4QRError.M);q.addData(process.argv[1]);q.make();console.log(JSON.stringify(Array.from({length:q.getModuleCount()},(_,i)=>Array.from({length:q.getModuleCount()},(_,j)=>q.isDark(i,j)))));"""
m=json.loads(subprocess.check_output(['node','-e',js,payload],text=True))
s=8;n=len(m);im=Image.new('L',((n+8)*s,(n+8)*s),255);d=ImageDraw.Draw(im)
for y,row in enumerate(m):
    for x,bit in enumerate(row):
        if bit:d.rectangle(((x+4)*s,(y+4)*s,(x+5)*s-1,(y+5)*s-1),fill=0)
z=c.CDLL('libzbar.so.0')
def bind(name,types,result):
    f=getattr(z,name);f.argtypes=types;f.restype=result;return f
P=c.c_void_p;U=c.c_uint;I=c.c_int
scanner=bind('zbar_image_scanner_create',[],P)()
image=bind('zbar_image_create',[],P)()
bind('zbar_image_set_format',[P,c.c_ulong],None)(image,int.from_bytes(b'Y800','little'))
bind('zbar_image_set_size',[P,U,U],None)(image,*im.size)
buf=c.create_string_buffer(im.tobytes())
bind('zbar_image_set_data',[P,P,c.c_ulong,P],None)(image,buf,len(im.tobytes()),None)
assert bind('zbar_scan_image',[P,P],I)(scanner,image)>0
sym=bind('zbar_image_first_symbol',[P],P)(image)
decoded=bind('zbar_symbol_get_data',[P],c.c_char_p)(sym).decode()
assert decoded==payload,(decoded,payload)
bind('zbar_image_destroy',[P],None)(image);bind('zbar_image_scanner_destroy',[P],None)(scanner)
print('Independent ZBar decode matched opaque sample reference:', decoded)
