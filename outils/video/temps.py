import json,subprocess,sys,os,numpy as np
M=json.load(open('mots.json'));os.makedirs('temps',exist_ok=True)
for k in sys.argv[1:]:
    t=1.55;V={}
    for n in ('1','2','3','vrai'):
        if f'{k}-{n}' not in M:continue
        f=f'../../public/son/voix/fr/lecon-{k}-{n}.mp3'
        x=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-ac','1','-ar','48000','-f','f32le','-'],capture_output=True).stdout,np.float32)
        d=len(x)/48000-.12
        if V:t+=.75 if n!='vrai' else .9
        if k=='renard' and n=='1':t=2.2
        V[n]=dict(t=round(t,3),d=round(d,3),mots=M[f'{k}-{n}'],f=f,x=x);t+=d
    D=round(t+(2.0 if 'vrai' in V else 2.4),2);env=np.zeros(int(D*60)+2)
    for v in V.values():
        x=v.pop('x')
        for i in range(0,len(x)-800,800):
            q=int(v['t']*60)+i//800
            if q<len(env):env[q]=np.sqrt(np.mean(x[i:i+800]**2))
    env=np.minimum(1,np.convolve(env,np.ones(5)/5,'same')/.18)
    json.dump(dict(voix=V,duree=D),open(f'temps/{k}.json','w'))
    open(f'temps/{k}.js','w').write('const TEMPS='+json.dumps(dict(voix=V,duree=D,musique=.2,env=[round(float(e),2) for e in env]),ensure_ascii=False));print(k,D)
