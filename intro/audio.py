# python3 intro/audio.py -> out/intro/track.wav : nature sounds (birds, stream, breeze) and light effects, synthesised. No music.
# out/intro/voice.mp3, when present, is cut into the `voice` pieces of cues.json ([from, to, place at] in seconds) and the nature bed stays low under it for whole phrases.
import json,os,subprocess,numpy as np,wave
C=json.load(open('intro/cues.json'));SR=48000;D=C['end'];CUTS=C['cuts'];N=int(SR*D);R=np.random.default_rng(5);na=np.zeros((N+SR*3,2));fx=na.copy()
def add(b,x,t,g=1,pan=0):
    i=int(t*SR);o=max(0,-i);i=max(0,i);x=x[o:][:max(0,len(b)-i)];a=(pan+1)*np.pi/4;b[i:i+len(x),0]+=x*g*np.cos(a)*1.41;b[i:i+len(x),1]+=x*g*np.sin(a)*1.41
u=lambda d:np.arange(int(d*SR))/SR
def band(n,lo,hi):
    F=np.fft.rfft(R.standard_normal(n));f=np.fft.rfftfreq(n,1/SR);F*=np.exp(-((np.log(np.maximum(f,1)/np.sqrt(lo*hi)))/(np.log(hi/lo)/2))**2);x=np.fft.irfft(F,n);return x/np.abs(x).max()
def slow(n,rate): k=int(n/SR*rate)+3;return np.interp(np.arange(n),np.linspace(0,n,k),R.random(k))
def note(f0,f1,d,tr=0,dep=0):          # one bird syllable: a gliding whistle, optionally trilled
    q=u(d);f=f0+(f1-f0)*(q/d)+dep*np.sin(2*np.pi*tr*q);p=2*np.pi*np.cumsum(f)/SR;return (np.sin(p)+.12*np.sin(2*p))*np.sin(np.pi*q/d)**.7
def song(kind):
    S={0:[(3100,4200,.09,0,0),(4300,3300,.11,0,0),(3000,4600,.13,0,0)],1:[(3900,3700,.45,26,420)],2:[(2300,2900,.16,0,0),(2900,2200,.22,0,0)],3:[(5200,4300,.05,0,0)]*5,4:[(2700,3600,.12,0,0),(3600,3500,.3,18,250),(4200,2800,.12,0,0)]}[kind]
    k=R.uniform(.92,1.08);return np.concatenate([np.concatenate([note(a*k,b*k,d,tr,dp*k),np.zeros(int(R.uniform(.03,.07)*SR))]) for a,b,d,tr,dp in S])
M=N+SR*3
for c in(0,1):                                                   # stream and breeze, a little different in each ear
    na[:,c]+=band(M,500,3800)*(.55+.45*slow(M,5))*.17+band(M,130,520)*slow(M,.5)*.30
for t in np.sort(R.uniform(0,D,int(D*13))):                       # water bubbles
    d=R.uniform(.02,.06);f=R.uniform(450,1500);q=u(d);add(na,np.sin(2*np.pi*(f*q+f*5*q*q))*np.exp(-q*70),t,R.uniform(.02,.06),R.uniform(-.7,.7))
t=.05;last=-1                                                    # birds answering each other
while t<D-.6:
    k=R.choice([i for i in range(5) if i!=last]);last=k;p=R.uniform(-.85,.85);x=song(k);g=R.uniform(.05,.15);add(na,x,t,g,p)
    if R.random()<.5:add(na,x,t+len(x)/SR+.12,g*.35,-p)
    t+=len(x)/SR+R.uniform(.25,1.0)
def whoosh(d=.55): n=int(d*SR);q=np.linspace(0,1,n);return band(n,300,1600)*np.sin(np.pi*q)**2+.6*band(n,2000,8000)*np.exp(-((q-.5)/.16)**2)
def drop(f=520): q=u(.1);return np.sin(2*np.pi*(f*q+f*4*q*q))*np.exp(-q*50)
def thud(): q=u(.4);return np.sin(2*np.pi*(58*q+3*(1-np.exp(-q*28))))*np.exp(-q*9)
def wings(d=1.6): q=u(d);return band(len(q),500,2600)*np.maximum(0,np.sin(2*np.pi*9*q))**2*np.sin(np.pi*q/d)
for i,t in enumerate(CUTS):
    if i:add(fx,whoosh(),t-.3,.22)
    add(fx,thud(),t+C['lines'][i][-1]+.2-(.12 if i else 0),.42)   # lands with the highlighted word
add(fx,wings(),.7,.22,.3);a=CUTS
for t,f in((a[1]+.35,560),(a[1]+1.25,760),(a[1]+1.75,900),(a[2]+.8,620),(a[2]+1.33,1050),(a[3]+.28,500),(a[3]+.53,600),(a[3]+.83,700),(a[4]+.68,560),(a[4]+1.2,620),(a[4]+1.72,700),(a[4]+2.24,780),*((a[6]+g,560+90*i) for i,g in enumerate(C['goals'])),(a[7]+.25,620)): add(fx,drop(f),t,.15,R.uniform(-.4,.4))
L=int(.9*SR);e=np.exp(-u(.9)*6);n=1<<int(np.ceil(np.log2(M+L)))
for c in(0,1):
    ir=R.standard_normal(L)*e;ir/=np.sqrt((ir**2).sum())
    for b in(na,fx):b[:,c]+=np.fft.irfft(np.fft.rfft(b[:,c],n)*np.fft.rfft(ir,n),n)[:M]*.25
na=na[:N]*.45;fx=fx[:N]*.8;m=na+fx;V='out/intro/voice.mp3'
if os.path.exists(V):
    x=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',V,'-af','highpass=f=85,equalizer=f=280:t=q:w=1:g=-2,equalizer=f=3200:t=q:w=.9:g=3,acompressor=threshold=.1:ratio=2.5:attack=8:release=120','-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True,check=True).stdout,np.float32).astype(float);v=x;x=np.zeros(N);f=int(.012*SR)
    for s,e,p in C['voice']:
        q=v[int(s*SR):int(e*SR)].copy();q[:f]*=np.linspace(0,1,f);q[-f:]*=np.linspace(1,0,f);i=int(p*SR);x[i:i+len(q)]+=q
    x*=.16/np.sqrt((x[np.abs(x)>.02]**2).mean());# duck by phrase, not by word: hold over the short pauses, then ease in and out
    h=SR//100;on=np.abs(x[:N//h*h]).reshape(-1,h).max(1)>.02;on=np.convolve(on,np.ones(71),'same')>0;k=np.hanning(43);en=np.convolve(on,k/k.sum(),'same');en=np.interp(np.arange(N)/h,np.arange(len(en))+.5,en)[:,None]
    m=na*(1-.72*en)+fx*(1-.5*en)+x[:,None]
m=np.tanh(m*1.1);m*=.85/np.abs(m).max();t=np.arange(N)/SR;m*=np.interp(t,[0,.05,D-.9,D-.02],[0,1,1,0])[:,None]
os.makedirs('out/intro',exist_ok=True);w=wave.open('out/intro/track.wav','wb');w.setnchannels(2);w.setsampwidth(2);w.setframerate(SR);w.writeframes((m*32767).astype('<i2').tobytes());print('ok',round(float(20*np.log10(np.sqrt((m**2).mean()))),1),'dB rms, voice',os.path.exists(V))
