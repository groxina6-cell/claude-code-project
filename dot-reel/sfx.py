# Percussion (maqsum) and sound design, synthesised. python3 sfx.py OUT_DIR -> perc.wav, sfx.wav
import sys,wave,numpy as np
O=sys.argv[1];SR=48000;N=30*SR;rng=np.random.default_rng(5);tt=lambda d:np.arange(int(d*SR))/SR
def filt(x,lo=0,hi=24000,s=3):
    X=np.fft.rfft(x);f=np.fft.rfftfreq(len(x),1/SR)+1e-6;return np.fft.irfft(X/(1+(f/hi)**s)/(1+(lo/f)**s if lo else 1),len(x))
nz=lambda d:rng.standard_normal(int(d*SR));B={k:np.zeros((N,2)) for k in("perc","sfx")}
def add(b,x,t,g=1,p=0):
    i=int(t*SR);x=x if x.ndim==2 else np.stack([x*np.cos((p+1)*np.pi/4),x*np.sin((p+1)*np.pi/4)],1)*1.41
    if i<0:x=x[-i:];i=0
    x=x[:N-i];B[b][i:i+len(x)]+=x*g
def sw(f0,f1,k,d,a):t=tt(d);f=f1+(f0-f1)*np.exp(-t*k);return np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-t*a)
kick=np.tanh(1.8*sw(170,46,34,.36,8));kick[:200]+=filt(nz(200/SR),2000)*.3
dum=sw(150,82,26,.4,9)+.3*filt(nz(.4),200,900)*np.exp(-tt(.4)*30)
def tek(f=1150):return (sw(f,f*.8,40,.13,42)+.7*filt(nz(.13),1800,9000)*np.exp(-tt(.13)*55))*.7
clap=filt(nz(.25),900,8000)*sum(np.where(tt(.25)>=o,np.exp(-(tt(.25)-o)*k),0) for o,k in((0,170),(.011,170),(.022,22)))*.5
hat=lambda d=.05:filt(nz(d),7500)*np.exp(-tt(d)*5/d)*.5
boom=np.tanh(2*sw(95,32,7,1.8,2.4))+filt(nz(1.8),60,1700)*np.exp(-tt(1.8)*8)*.5
crash=filt(nz(1.8),3000,13000)*np.exp(-tt(1.8)*2.8)*.45
def whoosh(d,pk=.7,hi=5000,pan=1):
    u=np.arange(int(d*SR))/int(d*SR);e=np.where(u<pk,(u/pk)**2.5,((1-u)/(1-pk))**1.6);x=nz(d);y=(filt(x,250,hi*.35)*(1-e)+filt(x,800,hi)*e)*e;p=np.linspace(-.7,.7,len(u))*pan
    return np.stack([y*np.cos((p+1)*np.pi/4),y*np.sin((p+1)*np.pi/4)],1)
def pop(f=600,d=.13):t=tt(d);return np.sin(2*np.pi*np.cumsum(f*(1+1.3*np.exp(-t*60)))/SR)*np.exp(-t*30)
def glassy(f=1900,d=1.1):t=tt(d);return sum(a*np.sin(2*np.pi*f*r*t)*np.exp(-t*k) for r,a,k in((1,1,6),(2.32,.5,9),(4.25,.3,14),(6.63,.15,20)))*.35
def riser(d):t=tt(d);u=t/d;return (np.sin(2*np.pi*np.cumsum(170*9**(u**1.5))/SR)*.22+filt(nz(d),900,9000)*.45*u)*u**2.2*np.minimum(1,(d-t)/.006)
def groove(t0,ln,full,hats=True):
    for b in range(int(np.ceil(ln/2))):
        for o,s in((0,"D"),(.25,"T"),(.75,"T"),(1,"D"),(1.5,"T"),(1.625,"t"),(1.875,"t")):
            t=t0+b*2+o
            if t<t0+ln-1e-6:
                if s=="D":add("perc",dum,t,.75);full and add("perc",kick,t,.8)
                else:add("perc",tek(1150 if s=="T" else 1400),t,.55 if s=="T" else .25,.35)
        if full:
            for o in(.5,1.5):
                if b*2+o<ln:add("perc",clap,t0+b*2+o,.55,-.1)
            for o in(.5,1.0,1.5):
                if b*2+o<ln:add("perc",kick,t0+b*2+o,.45)
    if hats:
        for i in range(int(ln*8)):add("perc",hat(.09 if i%4==2 else .035),t0+i/8,(.30 if i%2==0 else .16)*(1 if full else .6),-.35)
groove(3.5,4,False);groove(7.5,4,True);groove(11.5,4,True);groove(20.5,2,True)
for t in(17.0,18.0,19.0):add("perc",tek(900),t,.3,.4)
for t in(16,17.5,19):add("perc",dum,t,.8)
for i in range(4):add("perc",tek(1000+i*120),15.5+i*.0625,.3+.1*i,-.4+.25*i)
for i in range(6):add("perc",kick,22.5+i/3,.9);add("perc",clap,22.5+i/3,.55);add("perc",tek(),22.5+i/3+1/6,.45,.3)
s=lambda x,t,g=1,p=0:add("sfx",x,t,g,p)
s(whoosh(.45,.5,3000),.18,.5);s(whoosh(.4,.95,4500),.6,.7);s(boom,1.0,.75);s(pop(420),1.0,.7);s(pop(520),1.36,.4,.4);s(pop(600),1.54,.25,.4)
s(riser(.8),2.7,.6);s(boom,3.5,.6);s(pop(700),3.5,.5);s(whoosh(2.3,.55,3500),4.0,.35);s(glassy(1700,.9),5.35,.3,.3);s(whoosh(.95,.95,6000),6.5,.8)
s(crash,7.5,.5);s(boom,7.5,.5)
for i,t in enumerate((8,8.5,9,9.5)):s(pop(380+i*110,.18),t,.6);s(glassy(1300+i*220,.7),t+.02,.13,.3*(-1)**i)
s(whoosh(1.0,.5,4000),11.5,.5);s(crash,11.5,.45)
for i in range(10):s(pop(900+i*70,.05),11.62+i*.055,.16,np.sin(i))
for t in(12.05,13.0,16.35,17.6,21.4,26.5):s(whoosh(.3,.6,6500),t,.35);s(glassy(2100 if t<20 else 1750),t+.2,.34,.2)
for t in(12.8,13.8,17.2,18.4,21.75,27.4):s(filt(glassy(3200,.8),1500),t+.35,.13,-.3)
s(riser(.95),15.05,.7);s(boom,16,.95);s(crash,16,.5);s(whoosh(.9,.45,3000),17.5,.6,0);s(riser(1.3),19.2,.85);s(whoosh(1.2,.95,5500),19.3,.8)
s(boom,20.5,.9);s(crash,20.5,.55);s(boom,21.5,.5)
for i in range(6):s(whoosh(.22,.7,7000,(-1)**i),22.5+i/3-.12,.7)
s(whoosh(.5,.8,4000,-1),24.45,.8);s(boom,24.95,.7);s(pop(360,.2),24.95,.6);s(whoosh(.35,.95,4500),25.65,.6);s(boom,26,.5);s(pop(420),26,.6,-.4);s(pop(520),26.34,.35,-.4)
s(whoosh(.7,.7,3500),28.65,.55);s(pop(420),29.45,.4)
for k,b in B.items():
    b[-240:]*=np.linspace(1,0,240)[:,None];b=np.tanh(b*.7)*.85
    w=wave.open(f"{O}/{k}.wav","wb");w.setnchannels(2);w.setsampwidth(2);w.setframerate(SR);w.writeframes((b*32767).astype("<i2").tobytes());w.close()
