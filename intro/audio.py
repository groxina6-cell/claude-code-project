# python3 intro/audio.py -> out/intro/track.wav : original music + effects synthesised from scratch, 100 BPM, locked to the slides
import os,numpy as np,wave
SR=48000;D=26.4;N=int(SR*D);B=.6;R=np.random.default_rng(5);mu=np.zeros((N+SR*3,2));dr=mu.copy();fx=mu.copy()
CUTS=[3.6,7.8,10.8,13.8,16.8,19.8,23.4]
def add(b,x,t,g=1,pan=0):
    i=int(t*SR);o=max(0,-i);i=max(0,i);x=x[o:][:max(0,len(b)-i)];a=(pan+1)*np.pi/4;b[i:i+len(x),0]+=x*g*np.cos(a)*1.41;b[i:i+len(x),1]+=x*g*np.sin(a)*1.41
u=lambda d:np.arange(int(d*SR))/SR
def band(n,lo,hi):
    F=np.fft.rfft(R.standard_normal(n));f=np.fft.rfftfreq(n,1/SR);F*=np.exp(-((np.log(np.maximum(f,1)/np.sqrt(lo*hi)))/(np.log(hi/lo)/2))**2);x=np.fft.irfft(F,n);return x/np.abs(x).max()
hz=lambda m:440*2**((m-69)/12)
def pluck(m,d=.9,br=1.):          # plucked string, additive
    q=u(d);f=hz(m);return sum(np.sin(2*np.pi*f*k*(1+.0004*k*k)*q)*np.sin(k*np.pi*.18)/k*np.exp(-q*(2.6+k*1.5/br)) for k in range(1,13))*np.minimum(1,q*700)
def bass(m,d=.5): q=u(d);f=hz(m);return np.tanh(1.4*(np.sin(2*np.pi*f*q)+.35*np.sin(4*np.pi*f*q)))*np.exp(-q*3.5)*np.minimum(1,q*200)*np.minimum(1,(d-q)*60)
def pad(ms,d):
    q=u(d);return sum(np.sin(2*np.pi*hz(m)*(1+e)*q+m)+.3*np.sin(4*np.pi*hz(m)*(1+e)*q) for m in ms for e in(-.002,.002))/len(ms)*np.minimum(1,q*3)*np.minimum(1,(d-q)*3)
def dum(): q=u(.4);return np.sin(2*np.pi*(62*q+3.2*(1-np.exp(-q*28))))*np.exp(-q*9)
def tek(): q=u(.12);return band(len(q),1800,6500)*np.exp(-q*42)+.4*np.sin(2*np.pi*420*q)*np.exp(-q*50)
def shk(): q=u(.06);return band(len(q),6000,14000)*np.exp(-q*70)
def whoosh(d=.55): n=int(d*SR);q=np.linspace(0,1,n);return band(n,300,1600)*np.sin(np.pi*q)**2+.6*band(n,2000,8000)*np.exp(-((q-.5)/.16)**2)
def pop(f=520): q=u(.1);return np.sin(2*np.pi*(f*q+f*4*q*q))*np.exp(-q*50)
def bell(f): q=u(1.6);return sum(a*np.sin(2*np.pi*f*k*q)*np.exp(-q*z) for k,a,z in[(1,1,3.5),(2.01,.5,6),(2.74,.3,9)])*np.minimum(1,q*900)
CH=[(50,[62,65,69,74]),(46,[62,65,70,74]),(53,[60,65,69,72]),(48,[60,64,67,72])]  # Dm Bb F C
bars=int(D/(4*B))
MEL=[(0,3),(.5,2),(1,1),(1.5,2),(2.25,3),(2.75,2),(3.25,1)]
for b in range(bars):
    t=b*4*B;r,c=CH[b%4];add(mu,pad([x-12 for x in c[:3]]+[c[1]],4*B+.2),t,.10)
    for o,k in MEL: add(mu,pluck(c[k]),t+o*B,.26,.25);add(mu,pluck(c[k],.7),t+(o+.75)*B,.07,-.6)
    for o,l in((0,.5),(1.5,.3),(2,.45),(3.25,.3)): add(mu,bass(r-12,l),t+o*B,.30)
    if b>=1:
        for o,v in((0,1),(1.5,.7),(2,.85)): add(dr,dum(),t+o*B,.55*v)
        for o,v in((.5,.5),(1,.9),(2.5,.5),(3,1),(3.5,.5),(3.75,.35)): add(dr,tek(),t+o*B,.20*v,.2)
        for i in range(16): add(dr,shk(),t+i*B/4,.05*(1.6 if i%4==2 else 1),-.35)
for t in CUTS: add(fx,whoosh(),t-.3,.22);add(fx,dum(),t,.4)
for t,f in((.12,480),(.35,620),(3.95,560),(4.85,760),(5.4,900),(8.6,620),(9.12,1050),(11.05,500),(11.3,600),(11.6,700),(12,820),(14.48,560),(15.0,620),(15.52,700),(16.04,780),(20.15,560),(20.55,640),(20.95,740),(23.65,620)): add(fx,pop(f),t,.16,R.uniform(-.4,.4))
for i in range(5): add(fx,bell(hz([74,77,81,84,86][i])),17.6+i*.16+.4,.045,(i-2)*.3)
for i,m in enumerate((62,69,74,77)): add(fx,bell(hz(m)),24.0+i*.07,.09,(i-1.5)*.3)
m=mu+dr+fx;L=int(.9*SR);e=np.exp(-u(.9)*6);n=1<<int(np.ceil(np.log2(len(m)+L)))
for c in(0,1):
    ir=R.standard_normal(L)*e;ir/=np.sqrt((ir**2).sum());w=np.fft.irfft(np.fft.rfft(mu[:,c]+fx[:,c]+.3*dr[:,c],n)*np.fft.rfft(ir,n),n)[:len(m)];m[:,c]+=w*.22
m=m[:N];m=np.tanh(m/np.percentile(np.abs(m),99.8)*.95);m*=.85/np.abs(m).max();t=np.arange(N)/SR;m*=np.interp(t,[0,.02,D-.9,D-.02],[0,1,1,0])[:,None]
os.makedirs('out/intro',exist_ok=True);w=wave.open('out/intro/track.wav','wb');w.setnchannels(2);w.setsampwidth(2);w.setframerate(SR);w.writeframes((m*32767).astype('<i2').tobytes());print('ok',round(float(20*np.log10(np.sqrt((m**2).mean()))),1),'dB rms')
