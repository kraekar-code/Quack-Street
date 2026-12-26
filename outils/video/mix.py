import json,subprocess,sys
# python3 mix.py fr|en clé : voix, musique et bruitages dans temps/<langue>/<clé>.wav
L,K=sys.argv[1:3];T=json.load(open(f'temps/{L}/{K}.json'));S=json.load(open(f'temps/{L}/{K}.sons.json'));D=T['duree'];V=T['voix'];J='../../public/son/'
M=dict(secret='m-automne',glacier='m-ete',panier='m-printemps',mamie='m-mamie',patron='m-marche',becs='m-printemps',metiers='m-ete',durs='m-automne',emprunt='m-ete')
ent=[];fil=[]
def add(f,t,af='',loop=0):
    i=len(ent);ent.append((loop,f));fil.append(f"[{i}]aformat=sample_rates=48000:channel_layouts=stereo{af},adelay={int(t*1000)}:all=1[a{i}]");return f'[a{i}]'
def mu(n,a,b,fi=.3,fo=.6):return add(J+n+'.mp3',a,f",atrim=0:{b-a:.3f},afade=t=in:d={fi},afade=t=out:st={b-a-fo:.3f}:d={fo},volume=0.8",1)
if K=='bienvenue':
    v8=V['v8']['t']-.3;bou=V['v9']['t']-.12;fr=S['fr'];mus=[mu('m-accueil',1.0,v8,.01,.35),mu('m-renard',bou+.55,fr-.2,.3,.4),mu('m-victoire',fr+.1,D,.01,1.8)]
elif K=='renard':
    c=next(t for t,f,v in S['s'] if f=='renard-part');mus=[mu('m-renard',.55,c+.2),mu('m-automne',c+.5,D,.6,1.3)]
else:mus=[mu(M[K],0.05,D,.3,1.3)]
vx=[add(v['f'],v['t']) for v in V.values()]
fx=[add(J+f+'.mp3',max(0,t),f",volume={vol*.62:.3f}") for t,f,vol in S['s'] if f and t<D]
g=';'.join(fil)+f";{''.join(vx)}amix=inputs={len(vx)}:normalize=0,volume=1.25,apad=whole_dur={D},asplit[v][vc];{''.join(mus)}amix=inputs={len(mus)}:normalize=0,apad=whole_dur={D}[m0];[m0][vc]sidechaincompress=threshold=0.02:ratio=5:attack=60:release=450[m];{''.join(fx)}amix=inputs={len(fx)}:normalize=0[f];[v][m][f]amix=inputs=3:normalize=0,apad,atrim=0:{D},loudnorm=I=-16:TP=-1.5:LRA=11,aresample=48000[o]"
open(f'temps/{L}/{K}.filtre','w').write(g)
subprocess.run(['ffmpeg','-v','error','-y']+sum([(['-stream_loop','-1'] if l else [])+['-i',f] for l,f in ent],[])+['-filter_complex_script',f'temps/{L}/{K}.filtre','-map','[o]','-t',str(D),f'temps/{L}/{K}.wav'],check=True);print('ok',K,len(ent),D)
