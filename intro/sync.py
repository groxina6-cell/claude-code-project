# python3 intro/sync.py : out/intro/voice-raw.mp3 + voice.json (its word times) -> out/intro/voice.wav + cues.json
# The speech itself is untouched. A little silence is added inside the pauses between slides, and every cue follows.
import json,subprocess,numpy as np
SR=48000;LEAD=.16;TAIL=1.2;PAD=[0,.3,.3,.45,.45,.45,.3,.3]          # extra silence before each slide
V=json.load(open('intro/voice.json'))['slides']
x=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i','out/intro/voice-raw.mp3','-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True,check=True).stdout,np.float32)
# pauses heard in the audio: a word that follows one starts where the sound starts, not where the text alignment says
h=SR//100;db=20*np.log10(np.sqrt((x[:len(x)//h*h].reshape(-1,h)**2).mean(1))+1e-6);q=np.r_[False,db<db.max()-32,False].astype(int)
Q=[(a/100,b/100) for a,b in zip(np.where(np.diff(q)==1)[0],np.where(np.diff(q)==-1)[0]) if b-a>=8]
for s in V:
    for w in s:
        c=[b for a,b in Q if -.22<b-w[1]<.06]
        if c:w[1]=max(c)
# new time line
edge=max(0,V[0][0][1]-.06);shift=LEAD-V[0][0][1];sh=[]              # anything said before the first listed word is left out
parts=[np.zeros(int((edge+shift)*SR))]
for i,s in enumerate(V):
    if i:
        a,b=[p for p in Q if abs(p[1]-s[0][1])<.02][0];m=(a+b)/2;parts+=[x[int(edge*SR):int(m*SR)],np.zeros(int(PAD[i]*SR))];edge=m;shift+=PAD[i]
    sh.append(shift)
parts.append(x[int(edge*SR):]);v=np.concatenate(parts).astype('<f4')
W=[[[w,round(a+d,3),round(b+d,3)] for w,a,b in s] for s,d in zip(V,sh)]
subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','1','-i','-','out/intro/voice.wav'],input=v.tobytes(),check=True)
cuts=[0]+[round(s[0][1]-.28,3) for s in W[1:]]                      # the swipe ends just before the first word
# drawing clock: each slide's artwork was drawn on its own clock u; (word index, delay, u) pins a moment of it to a word
PIN=[[],[(0,0,.35),(4,0,1.25),(5,0,1.7)],[(2,0,.15),(3,0,.9),(3,.5,1.45)],[(0,0,.15),(1,0,.4),(1,.22,.65),(2,0,.95)],
 [(0,0,.1),(1,0,.6),(2,0,1.15),(2,.95,2.6)],[(0,0,.2),(2,0,.72),(3,0,.9),(4,0,1.45)],[],[(0,0,.15),(1,0,.3)]]
warp=[[[round(c-(.12 if i else 0),3),0]]+[[round(W[i][k][1]+d,3),u] for k,d,u in PIN[i]] for i,c in enumerate(cuts)]
HIT=[1,5,3,2,2,4,0,1]                                                 # the highlighted word of each slide
DROP=[[],[(.35,560),(1.25,760),(1.75,900)],[(.9,620),(1.45,1050)],[(.4,500),(.65,600),(.95,700)],[(.65,560),(1.17,620),(1.69,700),(2.21,780)],[(.9,560),(1.45,740)],[],[(.3,620)]]
fx=[[round(float(np.interp(u,[p[1] for p in w],[p[0] for p in w]) if u<=w[-1][1] else w[-1][0]+u-w[-1][1]),3),f] for w,D in zip(warp,DROP) for u,f in D]+[[W[6][k][1],f] for k,f in((1,560),(6,640),(11,740))]
end=round(W[-1][-1][2]+TAIL,1)
json.dump({'cuts':cuts,'end':end,'hits':[W[i][k][1] for i,k in enumerate(HIT)],'warp':warp,'fx':fx,'words':W},open('intro/cues.json','w'),ensure_ascii=False,separators=(',',':'))
print('end',end,'frames 0-%d'%(round(end*30)-1),'cuts',cuts)
