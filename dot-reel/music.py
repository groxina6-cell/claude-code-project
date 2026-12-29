# Score for the reel -> LoopCraft script. 120 BPM, D hijaz, 192 ticks per second. python3 music.py OUT_DIR
import sys,json
O=sys.argv[1];L=[];c=lambda i,**p:L.append(json.dumps({"id":i,"params":p},ensure_ascii=False))
c("file.newFromTemplate",template="empty");c("transport.tempo",bpm=120.0)
for k,(kind,name,vol) in enumerate([("pluck","Oud",.75),("bass-line","Bass",.55),("super-saw","Pad",.26),("fm","Bell",.4),("pluck","Answer",.5)]):
    c("channel.add",kind=kind,name=name);c("channel.set",channel=k,volume=vol)
c("channel.set",channel=0,pan=-.18);c("channel.set",channel=4,pan=.3)
c("pattern.set",pattern=0,name="reel");T=lambda s:round(s*192)
def n(ch,t,key,d,v=.8):c("note.add",channel=ch,pattern=0,start=T(t),key=key,len=max(6,T(d)),vel=round(v,2))
# intro: dot falls (descending hijaz), lands on D, bounces
for t,k,v in((0.5,81,.35),(.625,79,.4),(.75,78,.45),(.875,75,.5),(1.0,74,.9),(1.36,74,.5),(1.54,74,.3),(2.0,69,.5),(2.25,70,.45),(2.5,72,.5),(2.75,73,.55),(3.0,74,.6),(3.125,75,.6),(3.25,78,.7),(3.375,79,.75)):n(0,t,k,.3,v)
n(1,1.0,26+12,.9,.8)
riff=[(0,74),(.25,75),(.5,78),(.75,79),(1,78),(1.25,75),(1.5,74),(1.75,72)]
rifb=[(0,81),(.25,79),(.5,78),(.625,79),(.75,78),(1,75),(1.25,78),(1.5,75),(1.75,74)]
rifc=[(0,74),(.125,74),(.25,75),(.5,78),(.75,81),(1,82),(1.25,81),(1.5,79),(1.625,78),(1.75,75)]
def bar(t0,mel,root,chord,lv=1.,ln=2.,ans=False,pad=True):
    for t,k in mel:
        if t<ln:n(0,t0+t,k,.22,.72*lv*(1.15 if t%1==0 else .92))
        if ans and t%.5==0 and t<ln:n(4,t0+t+.125,k+12,.12,.4)
    for t,d,o in((0,.32,0),(.5,.15,12),(.75,.15,0),(1,.3,0),(1.5,.2,7),(1.75,.15,12)):
        if t<ln:n(1,t0+t,root+o,d,.85*lv)
    if pad:
        for k in chord:n(2,t0,k,ln-.06,.5)
D=[62,66,69];Eb=[63,67,70];Gm=[62,67,70];Cm=[60,63,67]
bar(3.5,riff,38,D,.8,pad=False);bar(5.5,riff[:4]+rifb[4:],38,Eb,.85)
bar(7.5,riff,38,D,.95);bar(9.5,rifb,43,Gm,.95)
bar(11.5,rifc,38,D,1,ans=True);bar(13.5,rifb,39,Eb,1,ans=True)
for i,k in enumerate((74,75,78,79)):n(0,15.5+i*.0625,k+0,.06,.5)
# tunnel: air, bells, long bass
for t,ch,r in((16,D,38),(17.5,Eb,39),(19,Cm,36)):
    for k in ch:n(2,t,k,1.45 if t<19 else 1.3,.75);n(2,t,k+12,1.4 if t<19 else 1.25,.35)
    n(1,t,r,1.4,.7)
for i,(t,k) in enumerate([(16,86),(16.5,81),(17,78),(17.5,87),(18,82),(18.5,79),(19,84),(19.25,82),(19.5,81),(19.75,79)]):n(3,t,k,.8,.6)
# drop
bar(20.5,rifc,38,D,1.1,ans=True)
for i,(k,ch,r) in enumerate([(74,D,38),(75,Eb,39),(78,Gm,43),(79,Cm,36),(81,Eb,39),(86,D,38)]):
    t=22.5+i/3
    for q in(0,1/6):n(0,t+q,k,.12,.95-.3*(q>0))
    n(1,t,r,.28,1);[n(2,t,x,.28,.7) for x in ch]
# ending: the question, then home
n(1,24.95,38,1.2,.7)
for t,k,v in((25.25,81,.4),(25.375,79,.45),(25.5,78,.5),(25.75,75,.55),(26.0,74,.95),(26.17,86,.4),(26.34,86,.3),(26.75,78,.5),(27.0,79,.5),(27.25,81,.6),(28.0,78,.45),(28.25,75,.45),(28.5,74,.6),(29.45,74,.7)):n(0,t,k,.4,v)
for t,k in((26,86),(27,81),(28,78),(28.5,74)):n(3,t,k,1.0,.5)
for k in D:n(2,26,k,2.75,.5)
c("playlist.addClip",pattern=0,start=0,len=5760,track=0)
open(O+"/score.jsonl","w").write("\n".join(L)+"\n")
