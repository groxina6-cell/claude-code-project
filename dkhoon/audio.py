# Sound for the Dkhoon film: a quiet warm score (made here), wind and sand, the ElevenLabs voice placed sentence by sentence, and the spray.
import numpy as np, wave, sys
R=48000;D=36.0;N=int(R*D);t=np.arange(N)/R;rng=np.random.default_rng(4);d='out/dkhoon/'
def rd(p):
    with wave.open(p) as w:
        if(w.getframerate(),w.getsampwidth())!=(R,2):raise SystemExit(f'{p}: needs 16-bit {R} Hz audio, got {8*w.getsampwidth()}-bit {w.getframerate()} Hz')
        x=np.frombuffer(w.readframes(w.getnframes()),'<i2')/32768;return x.reshape(-1,w.getnchannels()).mean(1)
def flt(x,lo=0,hi=20000):
    X=np.fft.rfft(x);f=np.fft.rfftfreq(len(x),1/R);return np.fft.irfft(X/(1+(f/hi)**6)*(1-1/(1+(f/max(lo,1e-3))**4) if lo else 1),len(x))
S=lambda a,x:np.clip((x-a[0])/(a[1]-a[0]),0,1)**2*(3-2*np.clip((x-a[0])/(a[1]-a[0]),0,1))
mus=np.zeros((N,2));fx=np.zeros((N,2));wet=np.zeros((N,2))
def put(b,x,at,g=1,pan=0):
    i=int(at*R);n=min(len(x),N-i)
    if n>0:b[i:i+n,0]+=x[:n]*g*np.cos((pan+1)*np.pi/4)*1.4;b[i:i+n,1]+=x[:n]*g*np.sin((pan+1)*np.pi/4)*1.4
hz=lambda m:440*2**((m-69)/12)
def pad(ns,a,l,g,hi):
    m=int((l+2.5)*R);u=np.arange(m)/R;e=S((0,1.6),u)*(1-S((l,l+2.4),u))
    for k,n in enumerate(ns):
        for s in(-1,1):
            f=hz(n)*(1+s*.0018);x=sum(np.sin(2*np.pi*f*h*u+rng.random()*6+.25*np.sin(2*np.pi*.17*u+k))/h**1.7 for h in range(1,9));put(wet,flt(x*e,40,hi),a,g,s*.55)
def pluck(n,a,g,pan=0):   # oud-like string
    m=int(2.6*R);p=max(2,int(R/hz(n)));b=rng.uniform(-1,1,p);b=np.convolve(b,np.ones(9)/9,'same');o=np.empty(m)
    for i in range(0,m,p):
        k=min(p,m-i);o[i:i+k]=b[:k];b=.996*(.5*b+.5*np.roll(b,1))
    put(wet,flt(o,70,4200)*np.exp(-np.arange(m)/R*1.1),a,g*2.2,pan)
def bell(n,a,g,pan=0):
    u=np.arange(int(3.5*R))/R;put(wet,sum(np.sin(2*np.pi*hz(n)*r*u)*np.exp(-u*k)*q for r,k,q in((1,1.4,1),(2.01,2.4,.4),(3.9,4,.16)))*S((0,.004),u),a,g,pan)
def boom(a,g):
    u=np.arange(int(2.6*R))/R;put(fx,np.sin(2*np.pi*(36*u+22*(1-np.exp(-u*9))/9*2))*np.exp(-u*2)*S((0,.006),u),a,g*.42)
def whoosh(a,l,g,hi=3000,pan=0):
    u=np.arange(int(l*R))/R;put(fx,flt(rng.standard_normal(len(u)),180,hi)*np.sin(np.pi*u/l)**2.2,a,g,pan)
def drum(a,g,lo=True):
    u=np.arange(int(.5*R))/R;put(fx,(np.sin(2*np.pi*(78*u+3*(1-np.exp(-u*30))))*np.exp(-u*11) if lo else flt(rng.standard_normal(len(u)),900,5200)*np.exp(-u*42)),a,g,.0 if lo else .25)
# D minor, dark in the studio, opening to major light in the desert
pad([38,50,57],0,4,.020,500);pad([38,50,57,62,65],4,3.2,.022,1100);pad([34,46,53,58,62],7.2,3,.022,1200);pad([41,48,53,57,60],10.2,2.2,.022,1500);pad([36,48,52,55,64],12.4,2.2,.022,1700)
pad([38,50,57],14.8,4.6,.017,700);pad([34,46,53,58,62,65],19.4,3,.027,2400);pad([41,53,57,60,65,69],22.4,2.9,.027,2700);pad([38,50,57,62,66,69],25.2,5.2,.027,2600);pad([34,46,53,58,62,65],30.6,2.0,.024,2200);pad([38,50,57,62,66,69,74],32.7,1.6,.030,3000)
for n,a in[(62,.25),(57,1.9),(65,2.7),(62,3.3)]:pluck(n,a,.30,-.2)
q=.48
for i in range(22):   # string line walks through both orbits, one note a beat
    a=4.02+i*q
    if a<14.4:pluck([62,65,69,65,62,64,65,57][i%8]-(0 if i<14 else 0)+(12 if i%8==2 and i>8 else 0),a,.22,(-1)**i*.35)
    if a<14.4 and i%4==0:drum(a,.42)
    if a<14.4 and i%4 in(2,3):drum(a+.24*(i%4==3),.07,False)
for a in(4.02,4.5,4.98,5.46):boom(a,.24 if a>4.1 else .5);bell(74,a,.03)   # each studio light clacks on
boom(8.3,.5);bell(81,8.3,.05,.3);whoosh(9.6,1.2,.09,5000,-.4);whoosh(13.9,1.0,.08,4000,.4)
bell(86,15.1,.035,.2)
whoosh(17.9,2.6,.42,2600);boom(19.6,.55)
for i,n in enumerate([69,65,70,74,72,69,77,74,72,69,74]):pluck(n,20.0+i*q,.19,(-1)**i*.35)
for i,n in enumerate([81,86,89,93]):bell(n,19.7+i*.13,.028,i*.3-.45)
for i in range(11):
    if i%4==0:drum(20+i*q,.45)
wind=flt(rng.standard_normal(N),150,900)*(.5+.5*np.sin(2*np.pi*.21*t+1));fx+=np.c_[wind,np.roll(wind,900)]*.075
u=np.arange(int(.06*R))/R;put(fx,np.sin(2*np.pi*1900*u)*np.exp(-u*90)+np.sin(2*np.pi*620*u)*np.exp(-u*70),25.33,.16);boom(25.33,.42);bell(74,25.35,.05)   # the cap lands
for i in range(8):put(fx,flt(rng.standard_normal(1400),1400,7000)*np.exp(-np.arange(1400)/170),28.68+i*.088,.11)   # typing in the search bar
put(fx,np.sin(2*np.pi*1250*u)*np.exp(-u*80),29.48,.14)
for i,n in enumerate([74,78,81,86]):bell(n,33.0+i*.1,.05,i*.3-.45)
boom(32.95,.6);whoosh(30.4,2.8,.30,4200,.3);whoosh(4.0,.9,.10);whoosh(10.0,1.0,.10,4000,.3)
sp=rd(d+'spray.wav')
if np.abs(sp).max(initial=0)<=.02:raise SystemExit(d+'spray.wav is silent')
k=int(np.argmax(np.abs(sp)>.02));sp=sp[k:];put(fx,sp/np.abs(sp).max(),16.22,.62,.15);put(fx,flt(rng.standard_normal(int(1.5*R)),3500,14000)*(S((0,.05),np.arange(int(1.5*R))/R)*(1-S((.9,1.5),np.arange(int(1.5*R))/R))),16.27,.13,.3)
for a0,b0,g0 in((0,4.6,.16),(30.8,33.2,.14)):
    n=int((b0-a0)*R);x=np.zeros(n);k=rng.integers(0,n-400,int((b0-a0)*900));x[k]=rng.uniform(-1,1,len(k));x=flt(x,2200,12000);u=np.arange(n)/R;put(fx,x*S((0,.8),u)*(1-S((b0-a0-1.0,b0-a0),u)),a0,g0,.25)
# hall
L=int(2.8*R);e=np.exp(-np.arange(L)/R*2.3);F=lambda x,h:np.fft.irfft(np.fft.rfft(x,N+L)*np.fft.rfft(h,N+L),N+L)[:N]
ir=[flt(rng.standard_normal(L),200,5200)*e for _ in(0,1)];ir=[h/np.sqrt((h**2).sum()) for h in ir]
mus=wet+.55*np.c_[F(wet[:,0],ir[0]),F(wet[:,1],ir[1])]
# voice: [start,end in the recording, place in the film]
v=rd(d+'vo1.wav');vo=np.zeros(N)
for a,b,at in((.12,2.2,1.11),(3.02,5.55,5.0),(6.17,7.25,8.3),(7.76,11.75,10.75),(12.46,13.3,15.05),(14.14,18.2,20.5),(18.88,19.85,25.2),(20.2,22.24,26.35)):
    x=v[int(a*R):int(b*R)].copy();n=int(.03*R);x[:n]*=np.linspace(0,1,n);n=int(.09*R);x[-n:]*=np.linspace(1,0,n)
    x*={12.46:1.5,6.17:1.35,18.88:1.2}.get(a,1)
    i=int(at*R);vo[i:i+len(x)]+=x
vo=flt(vo,85,15000)+.25*flt(vo,90,240);vs=np.c_[vo,vo]+.10*np.c_[F(vo,ir[0]),F(vo,ir[1])]
c=np.cumsum(np.pad(np.abs(vo),(4801,4799)));en=(c[9600:]-c[:-9600])/9600 # 0.2 s moving average
dk=(1-.55*np.clip(en/.035,0,1))[:,None]
m=mus*dk*.30+fx*(1-.25*np.clip(en/.035,0,1))[:,None]+vs*1.6
m*=(1-S((34.9,36.0),t))[:,None];m=np.tanh(m*1.1);m*=.93/np.abs(m).max()
db=lambda x:round(20*np.log10(np.sqrt((x**2).mean())+1e-9),1);act=en>.02;print('while speaking: voice',db(vs[act]*1.6),'music',db((mus*dk)[act]*.30),'effects',db(fx[act]),'| all',db(m))
for a,b,n in((1.1,3.2,'line 1'),(8.3,9.4,'name'),(10.8,14.7,'line 3'),(16.3,17.6,'spray'),(20.5,24.6,'line 4'),(26.4,28.3,'line 5'),(31,35,'logo')):
    k=slice(int(a*R),int(b*R));print(n,'voice',db(vs[k]*1.6),'music',db((mus*dk)[k]*.30),'effects',db(fx[k]))
with wave.open(d+'mix.wav','wb') as w:w.setnchannels(2);w.setsampwidth(2);w.setframerate(R);w.writeframes((m*32767).astype('<i2').tobytes())
