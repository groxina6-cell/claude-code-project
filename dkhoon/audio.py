# Sound for the Dkhoon film: a quiet score (made here), real wind and sand, the ElevenLabs voice placed line by line. One sound for each event, on one slow arc.
import numpy as np, wave, sys
R=48000;D=39.0;N=int(R*D);t=np.arange(N)/R;rng=np.random.default_rng(4);d='out/dkhoon/'
def rd(p):
    with wave.open(p) as w:
        if(w.getframerate(),w.getsampwidth())!=(R,2):raise SystemExit(f'{p}: needs 16-bit {R} Hz audio, got {8*w.getsampwidth()}-bit {w.getframerate()} Hz')
        x=np.frombuffer(w.readframes(w.getnframes()),'<i2')/32768;return x.reshape(-1,w.getnchannels()).mean(1)
def flt(x,lo=0,hi=20000):
    X=np.fft.rfft(x);f=np.fft.rfftfreq(len(x),1/R);return np.fft.irfft(X/(1+(f/hi)**6)*(1-1/(1+(f/max(lo,1e-3))**4) if lo else 1),len(x))
S=lambda a,x:np.clip((x-a[0])/(a[1]-a[0]),0,1)**2*(3-2*np.clip((x-a[0])/(a[1]-a[0]),0,1))
mus=np.zeros((N,2));fx=np.zeros((N,2));wet=np.zeros((N,2))
def put(b,x,at,g=1,pan=0):
    i=int(at*R)
    if i<0:x=x[-i:];i=0
    n=min(len(x),N-i)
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
def wav(n):
    x=rd(d+'sfx/'+n+'.wav');k=np.abs(x).max(initial=0)
    if k<.004:raise SystemExit(f'{d}sfx/{n}.wav is silent')
    return x/k
def slow(x,k):return np.interp(np.arange(int(len(x)*k))/k,np.arange(len(x)),x)   # slower and deeper
def hit(x,at,g,pan=0):put(fx,x,at-int(np.argmax(np.abs(x)))/R,g,pan)              # the loudest moment lands on `at`
# score: one chord a shot, changing on the cut, and one string note to mark it
for a,l,ns,g,hi in((0,3.6,(38,50,57),.024,500),(3.6,3.4,(38,50,57,62),.022,800),(7,3,(34,46,53,58),.022,1000),(10,3,(41,48,53,57),.022,1200),(13,3.2,(36,48,52,55,60),.024,1500),(16.2,4.2,(38,50,57,62,65),.026,2000),(20.4,3,(34,46,53,58),.020,1100),(23.4,4.85,(41,53,57,60,65),.024,2000),(28.25,2.5,(36,48,55,60,64),.022,1800),(30.75,4.2,(38,50,57,62,65),.024,1900),(34.95,3.0,(38,50,57,62,66,69,74),.028,2600)):pad(ns,a,l,g,hi)
for a,n in((.5,62),(3.6,65),(7,69),(10,65),(13,67),(16.2,74),(20.4,65),(23.4,69),(28.25,67),(32.2,62),(35.0,74)):pluck(n,a,.26,-.15)
for a,n in((2.05,57),(5.3,62),(8.5,65),(11.5,60),(18.3,69),(25.0,65),(26.6,60)):pluck(n,a,.13,.25)
# picture sounds: one for each event
wi=wav('wind');wv=wav('wave');tr=wav('trickle');bo=wav('boom');n=len(wi);f=int(3*R);w=wi.copy();w[:f]*=np.linspace(0,1,f)**.5;w[-f:]*=np.linspace(1,0,f)**.5
for i in range(3):put(fx,w,i*(n-f)/R,.16 if i else .17,(-1)**i*.2)   # the desert, under everything
put(fx,tr,.2,.20,.2)                                                          # grains run past the base
hit(wv,13.75,.62,-.35);hit(bo,13.75,.30)                                      # the wave breaks on the glass
hit(slow(wv,1.4),17.5,.70,.2)                                                 # the sand wraps the bottle
sp=rd(d+'spray.wav')
if np.abs(sp).max(initial=0)<=.02:raise SystemExit(d+'spray.wav is silent')
k=int(np.argmax(np.abs(sp)>.02));sp=sp[k:];put(fx,sp/np.abs(sp).max(),21.72,.42,.15);u=np.arange(int(1.4*R))/R;put(fx,flt(rng.standard_normal(len(u)),3500,14000)*S((0,.05),u)*(1-S((.7,1.4),u)),21.75,.09,.3)
put(fx,slow(tr,1.15),24.0,.20,-.2)                                            # the last swirl settles
for i in range(8):put(fx,flt(rng.standard_normal(1400),1400,6000)*np.exp(-np.arange(1400)/170),28.68+i*.088,.05)   # typing in the search bar
u=np.arange(int(.06*R))/R;put(fx,np.sin(2*np.pi*1250*u)*np.exp(-u*80),29.48,.07)
put(fx,slow(tr,1.0),30.7,.26,.2);put(fx,tr[int(.5*R):],32.3,.16,-.2);hit(slow(bo,1.2),32.15,.40)   # grains gather, the mark sets
# the camera: a whoosh on every rush, drums that land on each cut and are divided evenly in between
wh=wav('whoosh')
for at,g,p,k in((.35,.30,-.2,1.15),(3.65,.20,-.4,1),(7.12,.50,.45,1),(10.05,.34,-.3,1),(11.75,.36,.4,.85),(13.05,.36,.4,1),(16.35,.46,-.45,1.2),(20.5,.34,-.3,1),(23.55,.50,-.45,1.25)):hit(slow(wh,k),at,g,p)
def drum(at,g,f=52,pan=0):
    u=np.arange(int(1.1*R))/R;x=np.sin(2*np.pi*(f*u+f*1.5*.045*(1-np.exp(-u/.045))))*np.exp(-u*5.2)+.22*flt(rng.standard_normal(len(u)),120,1500)*np.exp(-u*38);put(wet,x*S((0,.003),u),at,g,pan)
C=(3.6,7.0,10.0,11.7,13.0,16.2,20.4)
for a,b,g in zip(C[:-1],C[1:],(.0,.10,.20,.22,.26,.26)):
    n=max(1,round((b-a)/.8));drum(a,.42)
    for i in range(1,n*2):
        if g:drum(a+(b-a)*i/(2*n),g*(1 if i%2==0 else .38),52 if i%2==0 else 84,.0 if i%2==0 else .3)
drum(20.4,.30);drum(23.4,.50)
for i in range(1,6):drum(23.4+.8*i,.20)
for a in(7.0,16.2,23.4):u=np.arange(int(1.0*R))/R;put(fx,flt(rng.standard_normal(len(u)),500,6000)*u**3,a-1.0,.10)   # a breath in before the big turns
# hall
L=int(2.8*R);e=np.exp(-np.arange(L)/R*2.3);F=lambda x,h:np.fft.irfft(np.fft.rfft(x,N+L)*np.fft.rfft(h,N+L),N+L)[:N]
ir=[flt(rng.standard_normal(L),200,5200)*e for _ in(0,1)];ir=[h/np.sqrt((h**2).sum()) for h in ir]
mus=wet+.55*np.c_[F(wet[:,0],ir[0]),F(wet[:,1],ir[1])]
# voice: [start,end in the recording, place in the film]
v=rd(d+'vo1.wav');v2=rd(d+'vo2.wav');vo=np.zeros(N)
for v,a,b,at in[(v,*p) for p in((.12,2.2,1.0),(3.02,5.55,4.15),(6.17,7.25,8.0),(7.76,11.75,10.25),(20.2,22.24,18.15),(12.46,13.3,20.75),(14.14,18.2,23.75))]+[(v2,0,1.8,33.0),(v2,3.06,5.42,35.05)]:
    x=v[int(a*R):int(b*R)].copy();n=int(.03*R);x[:n]*=np.linspace(0,1,n);n=int(.09*R);x[-n:]*=np.linspace(1,0,n)
    x*=.105/np.sqrt((x[np.abs(x)>.12*np.abs(x).max()]**2).mean());i=int(at*R);vo[i:i+len(x)]+=x   # every line at the same level
vo=flt(vo,85,15000)+.25*flt(vo,90,240);vs=np.c_[vo,vo]+.10*np.c_[F(vo,ir[0]),F(vo,ir[1])]
def avg(x,w):n=int(w*R/2);c=np.cumsum(np.pad(x,(n+1,n)));return ((c[2*n:]-c[:-2*n])/(2*n))[:N]
en=avg(np.abs(vo),.3);du=(1-.5*np.clip(en/.03,0,1))[:,None]
# the bed follows one slow arc: rises to the wave, eases, lifts for the logo, dies away
arc=np.interp(t,(0,2,7,12.3,13.75,18,20.4,23.4,28.2,30.8,32.2,34,37.2,39),(-34,-26,-22.5,-22,-18.5,-18.5,-24,-21,-25,-25,-21,-24.5,-24,-50));arc=avg(np.pad(arc,0,'edge'),.8);arc[:int(.4*R)]=-36;arc[-int(.4*R):]=-50
bed=mus*.30+fx;lv=10*np.log10(avg((bed**2).mean(1),2.4)+1e-9);bed*=(10**(avg(np.clip(arc-lv,-14,14),1.2)/20))[:,None]
m=bed*du+vs*1.5;m*=(S((0,.5),t)*(1-S((37.5,39.0),t)))[:,None];m=np.tanh(m*1.15);m*=.89/np.abs(m).max()
db=lambda x:round(20*np.log10(np.sqrt((x**2).mean())+1e-9),1);print('bed / voice / all, each second');sec=lambda x,i:db(x[i*R:(i+1)*R])
for i in range(39):print(i,sec(bed*du,i),sec(vs*1.5,i) if np.abs(vo[i*R:(i+1)*R]).max()>.01 else '-',sec(m,i),end=' | ' if i%4<3 else '\n')
with wave.open(d+'mix.wav','wb') as w:w.setnchannels(2);w.setsampwidth(2);w.setframerate(R);w.writeframes((m*32767).astype('<i2').tobytes())
