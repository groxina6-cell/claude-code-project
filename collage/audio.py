# Speaker's own voice (dry, no music) plus light paper and whoosh effects.
import numpy as np,subprocess,sys
SR=48000;ST=63.96;N=int(40.96*SR);src=sys.argv[1]
v=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-ss',str(ST),'-t','40.96','-i',src,'-vn','-ac','2','-ar',str(SR),'-f','f32le','-'],capture_output=True,check=True).stdout,np.float32).reshape(-1,2).astype(float);v=np.pad(v,((0,max(0,N-len(v))),(0,0)))[:N]
t=np.arange(N)/SR+ST;v*=(np.interp(t,[64.08,64.16,97.46,97.56,98.03,98.07,98.54,98.68],[0,1,1,0,0,1,1,0]))[:,None]
rms=np.sqrt((v[np.abs(v).max(1)>.01]**2).mean());v*=10**(-19/20)/rms
R=np.random.default_rng(3);fx=np.zeros((N,2))
def add(x,at,g,pan=0):
    i=int((at-ST)*SR);j=max(0,-i);x=x[j:];i=max(0,i);n=min(len(x),N-i)
    if n>0: fx[i:i+n,0]+=x[:n]*g*min(1,1-pan);fx[i:i+n,1]+=x[:n]*g*min(1,1+pan)
def band(n,lo,hi):
    F=np.fft.rfft(R.standard_normal(n));f=np.fft.rfftfreq(n,1/SR);F*=np.exp(-((np.log(np.maximum(f,1)/np.sqrt(lo*hi)))/(np.log(hi/lo)/2))**2);x=np.fft.irfft(F,n);return x/np.abs(x).max()
def whoosh(d=.5):
    n=int(d*SR);u=np.linspace(0,1,n);return (band(n,250,1200)*np.sin(np.pi*u)**2+.6*band(n,1500,6000)*np.exp(-((u-.55)/.16)**2))
def slap(): 
    n=int(.16*SR);u=np.arange(n)/SR;return band(n,700,5000)*np.exp(-u*48)+.7*np.sin(2*np.pi*(95*u+22*(1-np.exp(-u*40))/40))*np.exp(-u*32)
def pop(f=520):
    n=int(.09*SR);u=np.arange(n)/SR;return np.sin(2*np.pi*(f*u+f*.5*u*u*8))*np.exp(-u*55)
def thud(d=1.1):
    n=int(d*SR);u=np.arange(n)/SR;return np.sin(2*np.pi*(46*u+3.2*(1-np.exp(-u*22))))*np.exp(-u*4.2)*np.minimum(1,u*400)
def bell(d,f=1180):
    n=int(d*SR);u=np.arange(n)/SR;return sum(a*np.sin(2*np.pi*f*k*u)*np.exp(-u*q) for k,a,q in[(1,1,5),(2.01,.6,8),(2.74,.4,10),(4.1,.25,16)])*np.minimum(1,u*900)
for c in[67.88,71.05,73.2,81.05,83.95,86.42,92.08,95.12]: add(whoosh(),c-.27,.2)
for a,p in zip([73.42,74.3,75.15,75.95,76.9,77.7],[-.4,.4,-.4,.4,-.2,.1]): add(slap(),a-.04,.2,p)
for a in[64.12,66.14]: add(slap(),a,.15)
for a,f in[(68.02,480),(69.12,560),(81.37,480),(81.62,560),(80.12,420)]: add(pop(f),a,.12)
for i,a in enumerate([86.45,86.75,87.05,87.35,87.65,87.95,88.2,88.45]): add(pop(620+i*25),a+.05,.075,-.5 if i%2==0 else .5)
for i,a in enumerate([84.12,84.33,84.54,84.75,84.96,85.17,85.38]): add(bell(.9),a,.085*(1-i/7)**1.3)
add(whoosh(.45),78.4,.13);add(thud(),92.1,.2);add(thud(1.6),96.72,.3);add(slap(),96.72,.16);add(thud(1.8),98.05,.24)
add(whoosh(),99.75-.27,.2);add(pop(420),99.97,.14)
for i in range(11): add(slap()[:int(.03*SR)]*np.linspace(1,0,int(.03*SR))**2,100.35+.95*(i+1)/11,.15+.03*(i%3))
add(pop(300),101.5,.2);add(whoosh(.45),101.75,.13);add(bell(2.4,1560),102.0,.06);add(bell(2.4,2340),102.14,.045);add(thud(1.4),102.05,.24)
m=v+fx;pk=np.abs(m).max();k=.89/pk if pk>.89 else 1;m=np.where(np.abs(m)>.8,np.sign(m)*(.8+.12*np.tanh((np.abs(m)-.8)/.12)),m);m*=np.interp(t,[104.3,104.88],[1,0])[:,None]
print('voice rms',round(20*np.log10(rms),1),'peak',round(pk,2));import wave
w=wave.open('out/c/mix.wav','wb');w.setnchannels(2);w.setsampwidth(2);w.setframerate(SR);w.writeframes((m*32767).astype('<i2').tobytes())
