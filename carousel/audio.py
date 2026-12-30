# python3 carousel/audio.py <source.mp4>   carousel/cues.json -> out/k/mix.wav : the speaker's own voice, dry, plus light effects. No music.
# voice = [[time,gain],...] keeps only the wanted words; fx = [name,time,pan?,gain?]
import json,subprocess,sys,wave,numpy as np
c=json.load(open('carousel/cues.json'));SR=48000;ST=c['start'];L=c['end']-ST;N=int(L*SR);t=np.arange(N)/SR+ST;v=np.zeros((N,2))
if True:
    raw=subprocess.run(['ffmpeg','-v','error','-ss',str(ST),'-t',str(L),'-i',sys.argv[1],'-vn','-ac','2','-ar',str(SR),'-f','f32le','-'],capture_output=True,check=True).stdout
    x=np.frombuffer(raw,np.float32).reshape(-1,2)[:N];v[:len(x)]=x
    if c['voice']: v*=np.interp(t,*zip(*c['voice']))[:,None]
    v*=10**(-19/20)/np.sqrt((v[np.abs(v).max(1)>.01]**2).mean())
R=np.random.default_rng(3);fx=np.zeros((N,2))
def add(x,at,g,pan=0):
    i=int((at-ST)*SR);x=x[max(0,-i):];i=max(0,i);n=min(len(x),N-i)
    if n>0: fx[i:i+n,0]+=x[:n]*g*min(1,1-pan);fx[i:i+n,1]+=x[:n]*g*min(1,1+pan)
def u(d): return np.arange(int(d*SR))/SR
def band(n,lo,hi):
    F=np.fft.rfft(R.standard_normal(n));f=np.fft.rfftfreq(n,1/SR);F*=np.exp(-((np.log(np.maximum(f,1)/np.sqrt(lo*hi)))/(np.log(hi/lo)/2))**2);x=np.fft.irfft(F,n);return x/np.abs(x).max()
def whoosh(d=.5): n=len(u(d));q=np.linspace(0,1,n);return band(n,250,1200)*np.sin(np.pi*q)**2+.6*band(n,1500,6000)*np.exp(-((q-.55)/.16)**2)
def slap(): q=u(.16);return band(len(q),700,5000)*np.exp(-q*48)+.7*np.sin(2*np.pi*(95*q+.55*(1-np.exp(-q*40))))*np.exp(-q*32)
def pop(f=520): q=u(.09);return np.sin(2*np.pi*(f*q+f*4*q*q))*np.exp(-q*55)
def thud(d=1.4): q=u(d);return np.sin(2*np.pi*(46*q+3.2*(1-np.exp(-q*22))))*np.exp(-q*4.2)*np.minimum(1,q*400)
def bell(d=.9,f=1180): q=u(d);return sum(a*np.sin(2*np.pi*f*k*q)*np.exp(-q*z) for k,a,z in[(1,1,5),(2.01,.6,8),(2.74,.4,10),(4.1,.25,16)])*np.minimum(1,q*900)
def sign(a):
    add(pop(420),a+.22,.14)
    for i in range(11): k=int(.03*SR);add(slap()[:k]*np.linspace(1,0,k)**2,a+.6+.95*(i+1)/11,.15+.03*(i%3))
    add(pop(300),a+1.75,.2);add(whoosh(.45),a+2,.13);add(bell(2.4,1560),a+2.25,.06);add(bell(2.4,2340),a+2.39,.045);add(thud(),a+2.3,.24)
for name,at,*p in c['fx']:
    k=p[1] if len(p)>1 else 1;p=p[0] if p else 0
    if name=='sign': sign(at)
    elif name=='whoosh': add(whoosh(),at-.27,.2*k,p)
    else:
        x,w,v0={'slap':(slap(),at-.04,.2),'pop':(pop(),at,.12),'thud':(thud(),at,.27),'bell':(bell(),at,.08)}[name];add(x,w,v0*k,p)
m=v+fx;m=np.where(np.abs(m)>.8,np.sign(m)*(.8+.12*np.tanh((np.abs(m)-.8)/.12)),m);m*=np.interp(t,[t[-1]-.6,t[-1]],[1,0])[:,None]
w=wave.open('out/k/mix.wav','wb');w.setnchannels(2);w.setsampwidth(2);w.setframerate(SR);w.writeframes((m*32767).astype('<i2').tobytes());print('mix',round(L,2),'s, peak',round(float(np.abs(m).max()),2))
