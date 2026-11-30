import zlib,struct,json,re,sys,os
base=sys.argv[1]; log=sys.argv[2]
def png(p):
    b=open(p,'rb').read(); i=8; d=b''
    while i<len(b):
        n,t=struct.unpack('>I4s',b[i:i+8]); c=b[i+8:i+8+n]; i+=12+n
        if t==b'IHDR': w,h,bd,ct=struct.unpack('>IIBB',c[:10])
        if t==b'IDAT': d+=c
    bpp={2:3,6:4}[ct]; raw=zlib.decompress(d); st=w*bpp; prev=bytearray(st); rows=[]
    for y in range(h):
        f=raw[y*(st+1)]; r=bytearray(raw[y*(st+1)+1:(y+1)*(st+1)])
        for x in range(st):
            a=r[x-bpp] if x>=bpp else 0; u=prev[x]; c0=prev[x-bpp] if x>=bpp else 0
            if f==1: r[x]=(r[x]+a)&255
            elif f==2: r[x]=(r[x]+u)&255
            elif f==3: r[x]=(r[x]+((a+u)>>1))&255
            elif f==4:
                pa,pb,pc=abs(u-c0),abs(a-c0),abs(a+u-2*c0)
                r[x]=(r[x]+(a if pa<=pb and pa<=pc else u if pb<=pc else c0))&255
        rows.append(r); prev=r
        if y>300: break
    return rows,bpp
def L(c):
    v=[x/255 for x in c]; v=[x/12.92 if x<=.04045 else ((x+.055)/1.055)**2.4 for x in v]
    return .2126*v[0]+.7152*v[1]+.0722*v[2]
T=L((0xf7,0xfb,0xff)); worst=99
for name,rects in re.findall(r'rects (\S+) (\[\[.*\]\])',open(log,encoding='utf-8').read()):
    if name.startswith('A-'): continue
    rows,bpp=png(os.path.join(base,'bare',name+'.png')); out=[]
    for l,t,r,b in json.loads(rects):
        m=99
        for y in range(t,b,3):
            for x in range(l,r,3):
                m=min(m,(T+.05)/(L(rows[y][x*bpp:x*bpp+3])+.05))
        out.append(round(m,2)); worst=min(worst,m)
    print(name,'title',out[0],'line',out[1])
print('worst',round(worst,2))
