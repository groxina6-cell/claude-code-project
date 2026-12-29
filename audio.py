# Original soundtrack + sound design, 125 BPM, synthesised from scratch
# python3 audio.py            -> out/track.wav (music + effects)
# python3 audio.py --no-music -> out/track-sfx.wav (effects only, same level)
import sys, numpy as np, wave
SFX='--no-music' in sys.argv
SR=48000;DUR=773/30;N=int(SR*DUR);B=.48;rng=np.random.default_rng(7)
buses={k:np.zeros((N+SR*3,2)) for k in('drum','bass','mus','fx','wet','wetfx')}
def add(bus,s,t,g=1,pan=0,wet=0):
    i=int(t*SR);
    if i<0: s=s[-i:];i=0
    s=s[:max(0,N+SR*3-i)]
    if s.ndim==1:s=np.stack([s*np.cos((pan+1)*np.pi/4),s*np.sin((pan+1)*np.pi/4)],1)*1.414
    buses[bus][i:i+len(s)]+=s*g
    if wet:
        buses['wet'][i:i+len(s)]+=s*g*wet
        if bus=='fx':buses['wetfx'][i:i+len(s)]+=s*g*wet
tt=lambda d:np.arange(int(d*SR))/SR
def filt(x,lo=0,hi=24000,sl=1.5):
    X=np.fft.rfft(x);f=np.fft.rfftfreq(len(x),1/SR)+1e-6
    return np.fft.irfft(X*(1/(1+(f/hi)**(2*sl)))*(1/(1+(lo/f)**(2*sl)) if lo else 1),len(x))
nz=lambda d:rng.standard_normal(int(d*SR))
def fade(s,a=.003,r=.01):
    s=s.copy();n=min(int(a*SR),len(s));m=min(int(r*SR),len(s))
    if n:s[:n]*=np.linspace(0,1,n)
    if m:s[-m:]*=np.linspace(1,0,m)
    return s
def kick(d=.34,top=165,lo=47):
    t=tt(d);f=lo+(top-lo)*np.exp(-t*34);return fade(np.tanh(1.7*np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-t*8.5)))+np.pad(filt(nz(.006),2500)*.35,(0,len(t)-int(.006*SR)))
def clap():
    t=tt(.24);e=sum(np.where(t>=o,np.exp(-(t-o)*k),0) for o,k in((0,180),(.011,180),(.022,24)));return filt(nz(.24),900,7500)*e*.55
def hat(d=.05):return filt(nz(d),7500)*np.exp(-tt(d)*(5/d))
def pluck(f,d=.42,br=7,det=.004,cut=26):
    t=tt(d);o=np.zeros((len(t),2))
    for c,(dt) in enumerate((-det,det)):
        for k in range(1,int(min(cut,15000/f))+1):o[:,c]+=np.sin(2*np.pi*k*f*(1+dt)*t+k*c*.7)/k*np.exp(-t*(3.2+k*br*.55))
    return np.stack([fade(o[:,0]),fade(o[:,1])],1)
def pad(fs,d,hi=1500):
    t=tt(d);o=np.zeros((len(t),2))
    for f in fs:
        for c,dt in((0,-.003),(1,.003),(0,.0055),(1,-.0055)):
            ph=(f*(1+dt)*t+rng.random())%1;o[:,c]+=2*ph-1
    return np.stack([fade(filt(o[:,c],120,hi),.05,.12) for c in(0,1)],1)*.12
def bass(f,d=.2):
    t=tt(d);s=np.sin(2*np.pi*f*t)+.5*filt(2*((f*t)%1)-1,0,520)+.22*np.sin(4*np.pi*f*t);return fade(np.tanh(1.3*s)*np.exp(-t*2.2),.004,.03)*.7
def whoosh(d,peak=.6,lo=250,hi=5200,g=1):
    n=int(d*SR);u=np.arange(n)/n;x=nz(d);e=np.where(u<peak,(u/peak)**2.4,((1-u)/(1-peak))**1.6)
    a=filt(x,lo,hi*.35);b=filt(x,lo*3,hi);s=(a*(1-e)+b*e)*e*g;p=np.linspace(-.7,.7,n);return np.stack([s*np.cos((p+1)*np.pi/4),s*np.sin((p+1)*np.pi/4)],1)
def boom(d=1.6,f0=92,f1=33):
    t=tt(d);f=f1+(f0-f1)*np.exp(-t*7);return fade(np.tanh(2.1*np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-t*2.6)),.002,.2)+filt(nz(d),60,1900)*np.exp(-t*9)*.55
def crash(d=1.6):return filt(nz(d),3200,13000)*np.exp(-tt(d)*3)*.5
def riser(d,f0=180,f1=1500):
    t=tt(d);u=t/d;f=f0*(f1/f0)**(u**1.6);s=np.sin(2*np.pi*np.cumsum(f)/SR)*.25+filt(nz(d),900,9000)*.5*u;return fade(s*u**2.2,.01,.004)
def click(f=2600,d=.035):t=tt(d);return filt(nz(d),1200,9500)*np.exp(-t*190)*.8+np.sin(2*np.pi*f*t)*np.exp(-t*130)*.25+np.sin(2*np.pi*190*t)*np.exp(-t*90)*.5
def pop(f=620,d=.11):t=tt(d);return fade(np.sin(2*np.pi*np.cumsum(f*(1+1.4*np.exp(-t*70)))/SR)*np.exp(-t*34),.001)
def bell(f,d=1.8):t=tt(d);return fade(sum(a*np.sin(2*np.pi*f*r*t)*np.exp(-t*k) for r,a,k in((1,1,2.6),(2,.45,4),(3.01,.22,6),(4.17,.12,9))),.002,.3)*.5
mid=lambda n:440*2**((n-69)/12)
CH=[(50,[62,65,69,74]),(46,[62,65,70,74]),(41,[60,65,69,72]),(48,[60,64,67,74])]   # Dm Bb F C
# --- cold open: tail of the end card, cut to black
for i,n in enumerate((62,69,74)):add('mus',bell(mid(n),.7),.02,.20,(i-1)*.4,.5)
add('fx',click(),.58,.9);add('fx',boom(.8,70,36),.6,.5);add('fx',whoosh(.9,.85,g=.5),.62,.8)
# --- part 1: the edit is built (grid from 1.5s)
for b in range(16):
    t=1.5+b*B;r,ch=CH[(b//4)%4];k=b/16
    add('drum',kick(),t,.62+.3*k)
    if b>=4 and b%2:add('drum',clap(),t,.55,0,.25)
    for h in range(4):add('drum',hat(.035 if h!=2 else .09),t+h*B/4,(.10+.13*k)*(1.4 if h==2 else 1),.3*(-1)**h)
    for h in(.5,.75) if b%2 else (.5,):add('bass',bass(mid(r-12)),t+h*B,.62+.25*k)
    for h in range(4):add('mus',pluck(mid(ch[(b*4+h*3)%4]+12*((h+b)%3==0)),.32,15-10*k),t+h*B/4,.13+.10*k,(-.5,.5,-.2,.2)[h],.25)
    if b%4==0:add('mus',pad([mid(x) for x in ch],4*B+.05,700+1700*k),t,.55+.4*k,0,.3)
    if b in(5,8,12):add('fx',whoosh(.42,.5,g=.55),t-.16,.6)       # shots flying in
    add('fx',whoosh(.2,.75,500,7000,.4),t-.10,.55)
for i in range(120):                                              # the cursors clicking away
    t=.75+8.5*np.sqrt(rng.random());add('fx',click(1700+rng.random()*2600,.02),t,.10+.10*rng.random(),rng.uniform(-.9,.9))
for t,f in((2.6,700),(4.55,840),(5.75,620),(7.15,980),(8.3,780)):add('fx',pop(f,.16),t,.30,rng.uniform(-.5,.5),.5)
add('fx',riser(2.0,150,1100),7.42,.42,0,.2)
rev=pad([mid(x) for x in(62,65,69,74)],.56,5200)[::-1];add('mus',rev*np.linspace(.2,1,len(rev))[:,None]**2,9.42,1.3,0,.2)
add('fx',whoosh(.57,.94,300,9000,1.1),9.42,1);t=tt(.5);add('fx',fade(np.sin(2*np.pi*np.cumsum(1700*np.exp(-t*4.5))/SR)*.2,.01,.01),9.44,.7)
# --- burst into the ad
add('fx',boom(2.2,120,31),9.985,1.05,0,.25);add('fx',crash(1.9),9.985,.75,0,.3)
for i in range(9):add('fx',pop(480+rng.random()*900,.09),10.03+i*.028,.16,rng.uniform(-.8,.8),.4)
add('fx',whoosh(.7,.3,400,6500,.6),10.05,.7)
G=10.0
def beat(b):return G+b*B
for b in range(0,6,1):                                            # typing: sparse
    t=beat(b);add('bass',bass(mid(38),.42),t,.55) if b%2==0 else None
    if b>=2:add('drum',hat(.03),t+B/2,.14,.2)
    if b%4==0:add('mus',pad([mid(x) for x in CH[0][1]],4*B,520+b*120),t,.62,0,.35)
for i in range(15):add('fx',click(2100+300*(i%4),.04),10.95+(i+.5)/15*1.15,.55+.12*(i%2),(-.25,.2,0)[i%3],.08)
add('fx',pop(900,.09),12.16,.35,0,.3);add('fx',whoosh(.62,.75,250,6000,.9),12.3,.9);add('fx',boom(.9,90,40),12.98,.6,0,.2)
for b in range(6,13):                                             # phone: groove comes back
    t=beat(b);r,ch=CH[((b-6)//4)%4]
    add('drum',kick(),t,.72);add('drum',hat(.07),t+B/2,.2,.2)
    if b%2:add('drum',clap(),t,.42,0,.3)
    add('bass',bass(mid(r-12),.2),t+B/2,.62)
    for h in range(4):add('mus',pluck(mid(ch[(h+b)%4]),.3,11),t+h*B/4,.15,(-.4,.4)[h%2],.3)
    if (b-6)%4==0:add('mus',pad([mid(x) for x in ch],4*B,1000),t,.6,0,.3)
add('fx',click(1500,.05),14.18,1.1);add('fx',pop(520,.14),14.2,.6,0,.4);add('fx',whoosh(.5,.25,300,3000,.4),14.46,.7)
t=tt(.42);add('fx',fade(np.sin(2*np.pi*np.cumsum(420+900*(t/.42)**2)/SR)*.16*np.sin(np.pi*t/.42)),14.98,1,.1,.4)
add('fx',pop(1050,.1),15.3,.42,.3,.4)
for i in range(3):add('fx',pop(700+i*130,.07),15.45+i*.12,.2,0,.4)
add('fx',riser(.86,220,1900),15.5,.75,0,.15);add('fx',whoosh(.95,.86,250,9000,1.2),15.5,1.05)
add('fx',boom(2.0,115,32),16.33,1.0,0,.25);add('fx',crash(1.7),16.33,.6,0,.3)
for b in range(13,26):                                            # the city run: full groove
    t=beat(b);r,ch=CH[((b-13)//4)%4]
    add('drum',kick(),t,1.0)
    if (b-13)%2:add('drum',clap(),t,.72,0,.25)
    for h in range(4):add('drum',hat(.03 if h!=2 else .1),t+h*B/4,(.15,.12,.3,.12)[h],.3*(-1)**h)
    for h in(.25,.5,.75):add('bass',bass(mid(r-12+(12 if h==.75 and b%2 else 0)),.15),t+h*B,.85)
    for h in range(4):add('mus',pluck(mid(ch[(h*3+b)%4]+(12 if h%2 else 0)),.34,5),t+h*B/4,.23,(-.55,.55,-.25,.25)[h],.3)
    if (b-13)%4==0:add('mus',pad([mid(x) for x in ch],4*B,2500),t,.8,0,.3)
add('fx',pop(880,.12),16.5,.4,0,.4)
for i in range(4):add('fx',pop(560+i*90,.07),17.2+i*.1,.24,-.2+.13*i,.4)
for i in range(7):add('fx',click(1250 if i%2 else 1650,.03),18.96+i*.18,.42,.2)   # indicator ticks
add('fx',whoosh(.85,.5,250,6500,1.15),20.12,1.0);add('fx',pop(1000,.1),21.06,.4,0,.4)
add('fx',whoosh(1.5,.62,150,4200,.9),20.85,.95);add('fx',riser(1.2,160,1300),21.3,.6,0,.2)
for i in range(7):add('fx',pop(640+i*85,.08),21.3+i*.085,.2,(-.7,.5,-.3,.7,0,-.5,.3)[i],.5)
add('fx',boom(2.2,125,30),22.5,1.1,0,.3);add('fx',crash(2.0),22.5,.85,0,.4)
for i,n in enumerate((74,81,86)):add('mus',bell(mid(n),1.6),22.52+i*.07,.32,(-.3,.3,0)[i],.6)   # subscribed
add('fx',whoosh(1.3,.35,300,7500,.8),22.55,.8)
for b in range(26,30):
    t=beat(b);r,ch=CH[1 if b<28 else 3];add('drum',kick(),t,.9);add('bass',bass(mid(r-12),.2),t+B/2,.75)
    if b%2:add('drum',clap(),t,.6,0,.3)
    if b in(26,28):add('mus',pad([mid(x) for x in ch],2*B,2800),t,.85,0,.35)
    for h in range(4):add('mus',pluck(mid(ch[(h*3+b)%4]+12),.34,6),t+h*B/4,.2,(-.5,.5)[h%2],.35)
for i in range(3):add('fx',pop(620+i*120,.08),22.95+i*.16,.24,0,.4)
add('fx',whoosh(.5,.9,300,8000,.9),23.72,.9);add('fx',boom(.9,80,36),24.2,.62,0,.2)
add('fx',whoosh(.34,.5,500,5000,.6),24.36,.8);add('fx',pop(420,.16),24.5,.55,0,.4)
for i,n in enumerate((62,69,74,77,81)):add('mus',bell(mid(n),1.5),24.64+i*.055,.30,(i-2)*.25,.7)   # own end chime
add('mus',pad([mid(x) for x in(50,57,62,65,69)],1.3,1700),24.62,.75,0,.4);add('bass',bass(mid(26),1.0),24.62,.8)
for i in range(7):add('fx',click(2300+i*90,.03),24.68+i*.05,.26,-.3+.1*i)
# --- mix: duck music under kicks and hits, one shared room
L=N+SR*3;duck=np.ones(L)
def dk(t,depth,rel):
    i=int(t*SR);n=int(rel*SR);duck[i:i+n]=np.minimum(duck[i:i+n],(1-depth)+depth*np.linspace(0,1,n)[:len(duck[i:i+n])]**1.4)
for b in range(16):dk(1.5+b*B,.5,.26)
for b in range(6,30):dk(beat(b),.6 if b>=13 else .45,.28)
for t in(9.985,16.33,22.5):dk(t,.85,.6)
L2=int(1.7*SR);e=np.exp(-np.arange(L2)/SR*3.6);ir=np.stack([filt(rng.standard_normal(L2),250,6500)*e for _ in(0,1)],1);ir/=np.sqrt((ir**2).sum(0))
n=1<<int(np.ceil(np.log2(L+L2)));room=lambda k:np.stack([np.fft.irfft(np.fft.rfft(buses[k][:,c],n)*np.fft.rfft(ir[:,c],n),n)[:L] for c in(0,1)],1);wet=room('wet')
mix=buses['drum']*.62+(buses['bass']*.62+buses['mus']*.9)*duck[:,None]+buses['fx']*.55+wet*.42
ref=np.percentile(np.abs(mix[:N]),99.7)   # both versions share one gain
if SFX:mix=buses['fx']*.55+room('wetfx')*.42
mix=mix[:N];mix[:,0]=filt(mix[:,0],26);mix[:,1]=filt(mix[:,1],26)
mix=np.tanh(mix/ref*.95);n=int(.12*SR);mix[-n:]*=np.linspace(1,0,n)[:,None];mix*=.89/max(.95,np.abs(mix).max())
with wave.open('out/track-sfx.wav' if SFX else 'out/track.wav','wb') as w:w.setnchannels(2);w.setsampwidth(2);w.setframerate(SR);w.writeframes((mix*32767).astype('<i2').tobytes())
r=np.sqrt((mix[:N//SR*SR].reshape(-1,SR,2)**2).mean((1,2)));print('rms/s',np.round(20*np.log10(r+1e-9),1))
