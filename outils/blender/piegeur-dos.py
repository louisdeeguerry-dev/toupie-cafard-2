# Gobelins gros / blinde / coureur / piegeur : squelette, poids, animations du voleur, export GLB leger.
# blender -b --factory-startup -P piegeur-dos.py -- dossier piegeur sortie.glb     puis alleger.cjs
# 26/12 (Louis : « le piege n'est pas du tout colle a son dos ») : meme fabrication que fabriquer4.py, mais pour le piegeur le grand anneau
# ouvert est retire et remplace par un piege REPLIE (machoires fermees), porte par la dossiere de cuir : la barre repose dans deux equerres,
# un crochet retient le sommet de l'arceau. Equerres et crochet restent sur la dossiere quand le piege est pose. A la mort, il finit a plat dos.
import bpy,sys,os,math,pickle,numpy as np,bmesh
from mathutils import Vector,Matrix,Quaternion
from collections import defaultdict
D,NOM,OUT=sys.argv[sys.argv.index('--')+1:][:3];TEX=256;FPS=24
PAR={'Spine02':'Hips','Spine01':'Spine02','Spine':'Spine01','neck':'Spine','Head':'neck'}
SUITE={'Hips':'Spine02','Spine02':'Spine01','Spine01':'Spine','Spine':'neck','neck':'Head','Head':'head_end'}
ORDRE=['Hips','Spine02','Spine01','Spine','neck','Head']
for n in('Left','Right'):
    PAR.update({n+'Shoulder':'Spine',n+'Arm':n+'Shoulder',n+'ForeArm':n+'Arm',n+'Hand':n+'ForeArm',n+'UpLeg':'Hips',n+'Leg':n+'UpLeg',n+'Foot':n+'Leg',n+'ToeBase':n+'Foot'})
    SUITE.update({n+'Shoulder':n+'Arm',n+'Arm':n+'ForeArm',n+'ForeArm':n+'Hand',n+'UpLeg':n+'Leg',n+'Leg':n+'Foot',n+'Foot':n+'ToeBase'})
    ORDRE+=[n+x for x in('Shoulder','Arm','ForeArm','Hand','UpLeg','Leg','Foot','ToeBase')]
A3='v2-anims.glb'
CLIPS={'marche':('v2-marche.glb',None,None,None,1.0,1),'course':('v2-course.glb',None,None,None,.6,1),'repos':(A3,'Idle',0,96,3.0,1),'chute':(A3,'Fall1',0,108,2.5,1),
 'atterrissage':(A3,'Female_Crouch_Pick_Up_Place_Side',62,140,.5,0),'coup':(A3,'Hit_Reaction',2,24,.45,0),'mort':(A3,'Knock_Down',2,34,.75,0),'pose-piege':(A3,'Female_Crouch_Pick_Up_Place_Side',8,132,.9,0)}
PK=os.path.join(D,'animations.pkl')
if NOM=='cache':
    SRC={};rest=None
    for f in('v2-marche.glb','v2-course.glb',A3):
        bpy.ops.wm.read_factory_settings(use_empty=True);bpy.context.scene.render.fps=FPS;bpy.ops.import_scene.gltf(filepath=os.path.join(D,f))
        arm=[o for o in bpy.data.objects if o.type=='ARMATURE'][0];mw=arm.matrix_world
        for t in list(arm.animation_data.nla_tracks): arm.animation_data.nla_tracks.remove(t)
        rest={b.name:(tuple((mw@b.matrix_local).to_quaternion()),tuple(mw@b.head_local)) for b in arm.data.bones}
        for nom,(ff,ac,a,b,dur,bo) in CLIPS.items():
            if ff!=f: continue
            act=bpy.data.actions[ac] if ac else bpy.data.actions[0];arm.animation_data.action=act;arm.animation_data.action_slot=act.slots[0]
            if a is None: a,b=act.frame_range
            n=round(dur*FPS);fr=[]
            for i in range(n+1):
                x=a+(b-a)*i/n;bpy.context.scene.frame_set(int(math.floor(x)),subframe=x-math.floor(x));P=arm.pose.bones
                fr.append(({k:tuple((mw@P[k].matrix).to_quaternion()) for k in ORDRE},tuple(mw@P['Hips'].head)))
            SRC[nom]=fr
    pickle.dump((rest,SRC),open(PK,'wb'));print('CACHE',list(SRC));sys.exit()
rest,SRC=pickle.load(open(PK,'rb'))
rest={k:(Quaternion(q),Vector(p)) for k,(q,p) in rest.items()}
SRC={k:[({b:Quaternion(q) for b,q in g.items()},Vector(h)) for g,h in fr] for k,fr in SRC.items()}
# reperes releves sur chaque modele Meshy (m). dos=(x,y,z) bassin, z des 3 vertebres, cou, tete, sommet ; bras ; jambe
C={
'gros':dict(hips=(-.06,-.12),sp=(-.07,-.05,.05,.13),cou=(-.05,.20),tete=(-.04,.23),haut=.38,ep=(.15,-.055,.165),co=(.28,-.055,.165),po=(.385,-.055,.15),cu=(.088,-.055,-.13),ge=(.09,-.06,-.235),ch=(.09,-.01,-.335),or_=(.09,-.09,-.365),zc=.20,zs=.255,kt=1.35,ko=1.15,abd=24,lean=0,sac_os='Spine01'),
'blinde':dict(hips=(-.015,-.13),sp=(-.02,-.09,-.03,.03),cou=(-.03,.075),tete=(-.04,.11),haut=.30,ep=(.12,-.01,.045),co=(.27,-.01,.045),po=(.375,-.01,.035),cu=(.058,-.01,-.145),ge=(.06,-.015,-.25),ch=(.06,.005,-.335),or_=(.062,-.08,-.365),zc=.09,zs=.135,kt=1.12,ko=1.1,abd=8,lean=0,sac_os='Spine01'),
'coureur':dict(hips=(-.005,-.07),sp=(-.01,-.03,.05,.11),cou=(-.01,.175),tete=(-.01,.205),haut=.40,ep=(.08,0,.155),co=(.2,0,.15),po=(.345,0,.15),cu=(.045,-.005,-.09),ge=(.047,0,-.25),ch=(.047,.03,-.435),or_=(.055,-.04,-.465),zc=.20,zs=.215,kt=1.4,ko=1.1,abd=4,lean=16,sac_os='Hips'),
'piegeur':dict(hips=(-.16,-.13),sp=(-.165,-.09,-.03,.03),cou=(-.165,.095),tete=(-.18,.13),haut=.38,ep=(.09,-.155,.08),co=(.215,-.155,.08),po=(.36,-.155,.075),cu=(.058,-.155,-.145),ge=(.06,-.16,-.235),ch=(.06,-.15,-.34),or_=(.062,-.22,-.368),zc=.115,zs=.155,kt=1.1,ko=1.1,abd=6,lean=0,sac_os='Spine01')}[NOM]
J={'Hips':(0,)+C['hips'],'Spine02':(0,C['sp'][0],C['sp'][1]),'Spine01':(0,C['sp'][0],C['sp'][2]),'Spine':(0,C['sp'][0],C['sp'][3]),'neck':(0,)+C['cou'],'Head':(0,)+C['tete']}
for n,s in(('Left',1),('Right',-1)):
    m=lambda t:(t[0]*s,t[1],t[2]);e=C['ep']
    J.update({n+'Shoulder':(.25*e[0]*s,e[1],e[2]),n+'Arm':m(e),n+'ForeArm':m(C['co']),n+'Hand':m(C['po']),n+'UpLeg':m(C['cu']),n+'Leg':m(C['ge']),n+'Foot':m(C['ch']),n+'ToeBase':m(C['or_'])})
J={k:Vector(v) for k,v in J.items()};SOM=Vector((0,C['tete'][0],C['haut']))
# --- maillage
bpy.ops.wm.read_factory_settings(use_empty=True);bpy.context.scene.render.fps=FPS;bpy.ops.import_scene.gltf(filepath=os.path.join(D,NOM+'.glb'))
me=[o for o in bpy.data.objects if o.type=='MESH'][0];mw=me.matrix_world.copy()
for o in list(bpy.data.objects):
    if o is not me: bpy.data.objects.remove(o)
me.parent=None;me.data.transform(mw);me.matrix_world=Matrix.Identity(4);me.name='gobelin'
P=[v.co.copy() for v in me.data.vertices];N=len(P)
key={};par=list(range(N))
def fd(a):
    while par[a]!=a: par[a]=par[par[a]];a=par[a]
    return a
jum=[0]*N
for i,p in enumerate(P):
    k=tuple(round(c,4) for c in p);jum[i]=key.setdefault(k,i);par[fd(i)]=fd(key[k])
for e in me.data.edges: par[fd(e.vertices[0])]=fd(e.vertices[1])
cp=defaultdict(list)
for i in range(N): cp[fd(i)].append(i)
BO={r:[(min(P[i][k] for i in v),max(P[i][k] for i in v)) for k in range(3)] for r,v in cp.items()}
gr=max(cp,key=lambda r:len(cp[r]))
rig={}                                                    # sommets fixes a un seul os
for r,v in cp.items():
    if r==gr: continue
    (x0,x1),(y0,y1),(z0,z1)=BO[r];zm=(z0+z1)/2;b=None
    if NOM=='blinde': b='Sac' if y0>0 else 'Head' if zm>.15 else 'Spine01'
    elif NOM=='coureur':
        if zm>.2: b='Head'
        elif len(v)>240: b='Sac'
        elif len(v)==46: b='Spine01'
    elif NOM=='piegeur': b='Sac' if (len(v)>300 or z1<-.23) else 'Hips'
    if b: rig.update({i:b for i in v})
im=[i for i in bpy.data.images if i.size[0]>1000][0];UVP=[]
if NOM=='piegeur':
    uv=me.data.uv_layers.active.data;UVP=[[uv[l].uv[:] for l in p.loop_indices][:3] for p in me.data.polygons if rig.get(p.vertices[0])=='Sac']
    bm=bmesh.new();bm.from_mesh(me.data);bm.verts.ensure_lookup_table();garde=[i for i in range(N) if rig.get(i)!='Sac'];bmesh.ops.delete(bm,geom=[v for v in bm.verts if rig.get(v.index)=='Sac'],context='VERTS');bm.to_mesh(me.data);bm.free()
    P=[P[i] for i in garde];rig={k:rig[i] for k,i in enumerate(garde) if i in rig};N=len(P);assert N==len(me.data.vertices) and all((P[i]-me.data.vertices[i].co).length<1e-6 for i in range(N))
if NOM=='gros':                                           # sac soude au corps : repere par sa couleur
    w,h=im.size;px=np.array(im.pixels[:],dtype=np.float32).reshape(h,w,4);uv=me.data.uv_layers.active.data
    vote=defaultdict(list)
    for p in me.data.polygons:
        c=sum((P[i] for i in p.vertices),Vector())/len(p.vertices);u=sum((uv[l].uv for l in p.loop_indices),Vector((0,0)))/len(p.vertices)
        r_,g_,b_=px[int(u.y*h)%h,int(u.x*w)%w,:3];b=r_>g_*1.05 and ((c.y>.06 and c.z>-.03) or (c.y>.0 and c.x<-.05 and .1<c.z<.31))
        for i in p.vertices: vote[jum[i]].append(b)
    for i in range(N):
        v=vote[jum[i]]
        if (P[i].y>.11 and P[i].z>-.03) or (v and sum(v)/len(v)>=.34): rig[i]='Sac'
print('SAC',sum(b=='Sac' for b in rig.values()),'/',N)
# --- armature provisoire (os le long des membres) pour les poids automatiques
def armature(nom,quat):
    ad=bpy.data.armatures.new(nom);a=bpy.data.objects.new(nom,ad);bpy.context.collection.objects.link(a);bpy.context.view_layer.objects.active=a;bpy.ops.object.mode_set(mode='EDIT')
    for b in ORDRE:
        e=ad.edit_bones.new(b);e.head=J[b]
        if quat: e.tail=J[b]+Vector((0,.05,0));m=quat[b].to_matrix().to_4x4();m.translation=J[b];e.matrix=m;e.length=.05
        else:
            s=SUITE.get(b);e.tail=SOM if b=='Head' else J[s] if s else J[b]+(Vector((math.copysign(.08,J[b].x),0,0)) if 'Hand' in b else Vector((0,-.05,0)))
        if b in PAR: e.parent=ad.edit_bones[PAR[b]]
    return ad,a
ad0,a0=armature('t',None);bpy.ops.object.mode_set(mode='OBJECT')
bm=bmesh.new();bm.from_mesh(me.data);bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=1e-4);tm=bpy.data.meshes.new('t');bm.to_mesh(tm);bm.free()
to=bpy.data.objects.new('t2',tm);bpy.context.collection.objects.link(to)
bpy.ops.object.select_all(action='DESELECT');to.select_set(True);a0.select_set(True);bpy.context.view_layer.objects.active=a0;bpy.ops.object.parent_set(type='ARMATURE_AUTO')
idx={tuple(round(c,3) for c in v.co):v.index for v in tm.vertices};from mathutils.kdtree import KDTree
kd=KDTree(len(tm.vertices));[kd.insert(v.co,v.index) for v in tm.vertices];kd.balance()
gn={g.index:g.name for g in to.vertex_groups};vide=0
def ss(x,a,b): t=min(1,max(0,(x-a)/(b-a)));return t*t*(3-2*t)
W=[]
for i,p in enumerate(P):
    if i in rig: W.append({rig[i]:1});continue
    w={gn[g.group]:g.weight for g in tm.vertices[kd.find(p)[1]].groups if g.weight>.01}
    if not w:
        vide+=1;b=min(ORDRE,key=lambda b:(p-J[b]).length);w={b:1}
    if abs(p.x)>C['ep'][0]*1.3 and p.z<C['zs']: w={k:v for k,v in w.items() if k[:4] in('Left','Righ')} or w
    h=ss(p.z,C['zc']-.02,C['zc']+.03) if abs(p.x)<.07 else ss(p.z,C['zs']-.01,C['zs']+.02)
    t=sum(w.values());w={k:v/t*(1-h) for k,v in w.items() if k not in('Head',)} if h>0 else {k:v/t for k,v in w.items()}
    if h>0: w['Head']=w.get('Head',0)+h
    w=dict(sorted(w.items(),key=lambda q:-q[1])[:4]);t=sum(w.values());W.append({k:v/t for k,v in w.items()})
print('SANS POIDS',vide)
bpy.data.objects.remove(to);bpy.data.objects.remove(a0)
# --- mise en forme : tete/oreilles, piege, sacoche
KT,KO=C['kt'],C['ko'];TT=J['Head'];sa=[i for i in range(N) if W[i].get('Sac')]
cs=sum((P[i] for i in sa),Vector())/max(1,len(sa))
if NOM=='piegeur': M=Matrix.Identity(4);pivot=Vector((0,0,0))
elif NOM=='coureur': pivot=Vector((cs.x-.02,cs.y,.02));M=Matrix.Translation(pivot)@Matrix.Scale(1.5,4)@Matrix.Translation(-pivot)
else: M=Matrix.Identity(4);pivot=Vector((cs.x,min(P[i].y for i in sa)+.02,cs.z))
Pn=[]
for i,p in enumerate(P):
    h=W[i].get('Head',0);q=p.copy()
    if h>0:
        a=TT+(p-TT)*KT;x=abs(p.x)
        if x>.11: a.x=math.copysign(.11*KT+(x-.11)*KT*KO,p.x)
        q=q.lerp(a,h)
    if W[i].get('Sac'): q=M@p
    Pn.append(q)
SOM=TT+(SOM-TT)*KT
# --- echelle 1 m, origine entre les pieds
zb=min(q.z for i,q in enumerate(Pn) if not W[i].get('Sac'));zh=max(q.z for i,q in enumerate(Pn) if not W[i].get('Sac'));E=1.0/(zh-zb)
O=Vector((0,(J['LeftFoot'].y+J['LeftToeBase'].y)/2,zb));T=lambda v:(v-O)*E
J={k:T(v) for k,v in J.items()};SOM=T(SOM);pivot=T(pivot)
for i,q in enumerate(Pn): me.data.vertices[i].co=T(q)
me.data.update()
# --- piege replie et ses attaches (metres, repos : dos vers +y)
if NOM=='piegeur':
    DOS=.147;ZB=.352;R1,R0=.170,.137;Y0,Y1=DOS-.002,DOS+.046;pivot=Vector((0,DOS,ZB+.05))
    for i in range(N):                                     # la dossiere est une plaque rigide : le piege ne s'en ecarte jamais
        p=me.data.vertices[i].co;k=ss(p.y,.092,.118)*ss(p.z,.30,.335)*(1-ss(p.z,.625,.65)) if abs(p.x)<.145 and not rig.get(i) else 0
        if k>0: w={b:v*(1-k) for b,v in W[i].items()};w['Spine01']=w.get('Spine01',0)+k;W[i]=w
    F=[]                                                   # (points, couleur, os)
    def bloc(x0,x1,y0,y1,z0,z1,c,os,fuite=0):              # fuite : retrait de la face arriere (biseau)
        a=[Vector((x,y0,z)) for x,z in((x0,z0),(x1,z0),(x1,z1),(x0,z1))];b=[Vector((x,y1,z)) for x,z in((x0+fuite,z0+fuite),(x1-fuite,z0+fuite),(x1-fuite,z1-fuite),(x0+fuite,z1-fuite))]
        m=sum(a+b,Vector())/8;F.extend([(a,c,os,m),(b,c,os,m)]);F.extend([([a[i],a[(i+1)%4],b[(i+1)%4],b[i]],c,os,m) for i in range(4)])
    def rond(cx,cz,r,y0,y1,c,os,n=8,ch=.004):
        q=lambda r,y:[Vector((cx+r*math.cos(2*math.pi*i/n),y,cz+r*math.sin(2*math.pi*i/n))) for i in range(n)];a,b,d=q(r,y0),q(r,y1-ch),q(r-ch,y1)
        m=sum(a+b,Vector())/(2*n);F.append((d,c,os,m));[F.extend([([a[i],a[(i+1)%n],b[(i+1)%n],b[i]],c,os,m),([b[i],b[(i+1)%n],d[(i+1)%n],d[i]],c,os,m)]) for i in range(n)]
    pt=lambda r,a,y:Vector((r*math.cos(a),y,ZB+r*math.sin(a)));n=10
    for k,(ya,yb) in enumerate(((DOS+.002,DOS+.014),(DOS+.028,DOS+.040))): # deux machoires fermees l'une contre l'autre
        c='acier' if k else 'sombre'
        for i in range(n):
            a,b=math.pi*i/n,math.pi*(i+1)/n;q=[pt(R0,a,ya),pt(R1,a,ya),pt(R1,a,yb),pt(R0,a,yb)];r=[pt(R0,b,ya),pt(R1,b,ya),pt(R1,b,yb),pt(R0,b,yb)];mc=sum(q+r,Vector())/8
            for e in(1,2,3): F.append(([q[e],q[(e+1)%4],r[(e+1)%4],r[e]],c,'Sac',mc))
            if not k: F.append(([q[0],q[1],r[1],r[0]],c,'Sac',mc))
        D=9;bi=ya if k else yb;be=yb if k else ya
        for i in range(D):                                 # dents : celles d'une machoire passent dans les creux de l'autre
            m=math.pi*(i+(.75 if k else .25))/D;l=math.pi/D*.42
            if abs(m-math.pi/2)<.12: continue              # place du crochet
            b=[pt(R1-.006,m-l,be),pt(R1-.006,m+l,be),pt(R1-.006,m+l,bi),pt(R1-.006,m-l,bi)];s_=pt(R1+.040,m,(DOS+.021)+(-.010 if k else .010));mc=(sum(b,Vector())+s_)/5
            F.extend([([b[j],b[(j+1)%4],s_],'clair','Sac',mc) for j in range(4)])
    bloc(-.172,.172,DOS,DOS+.042,ZB-.017,ZB+.013,'sombre','Sac',.004)  # barre
    for x in(-.136,.136): rond(x,ZB-.002,.029,DOS,DOS+.046,'acier','Sac');rond(x,ZB-.002,.012,DOS+.044,DOS+.050,'laiton','Sac',6,.002) # ressorts
    rond(0,ZB+.030,.045,DOS+.004,DOS+.036,'acier','Sac',10);rond(0,ZB+.030,.018,DOS+.034,DOS+.042,'laiton','Sac',6,.002)               # palette
    # attaches : elles restent sur la dossiere
    for x in(-.078,.078):
        bloc(x-.016,x+.016,DOS-.012,DOS+.050,ZB-.026,ZB-.018,'laiton','Spine01');bloc(x-.016,x+.016,DOS+.043,DOS+.050,ZB-.020,ZB+.012,'laiton','Spine01')
        bloc(x-.016,x+.016,DOS-.012,DOS-.0005,ZB-.024,ZB+.035,'laiton','Spine01')
    zc=ZB+R1;bloc(-.013,.013,DOS-.050,DOS+.050,zc+.003,zc+.012,'laiton','Spine01');bloc(-.013,.013,DOS+.042,DOS+.050,zc-.026,zc+.006,'laiton','Spine01') # crochet par-dessus l'arceau
    bloc(-.024,.024,DOS-.016,DOS-.0005,zc-.050,zc+.012,'laiton','Spine01')
    bm=bmesh.new();bm.from_mesh(me.data);u=bm.loops.layers.uv.active;NF=[]
    for pts,c,os_,mc in F:
        no=(pts[1]-pts[0]).cross(pts[2]-pts[1])
        if no.dot(sum(pts,Vector())/len(pts)-mc)<0: pts=pts[::-1]
        vs=[bm.verts.new(p) for p in pts];W.extend([{os_:1}]*len(vs));f=bm.faces.new(vs);f.material_index=0;f.smooth=False;NF.append((f,c))
    bm.verts.index_update();bm.faces.index_update();COUL=[(f.index,c) for f,c in NF];bm.to_mesh(me.data);bm.free();N=len(me.data.vertices);assert N==len(W)
    print('PIEGE tris',sum(len(p)-2 for p,c,o,m in F))
# --- armature finale
Q={}
for b in ORDRE:
    c=SUITE.get(b);Q[b]=((SOM if b=='Head' else J[c])-J[b]).rotation_difference(rest[c][1]-rest[b][1]) if c else Q[PAR[b]]
R={b:Q[b].inverted()@rest[b][0] for b in ORDRE}
ad,arm=armature('squelette',R);e=ad.edit_bones.new('Sac');e.head=pivot;e.tail=pivot+Vector((0,.05,0));e.parent=ad.edit_bones[C['sac_os']];bpy.ops.object.mode_set(mode='OBJECT')
me.vertex_groups.clear();G={b:me.vertex_groups.new(name=b) for b in ORDRE+['Sac']}
for i,w in enumerate(W):
    for b,v in w.items():
        if v>.004: G[b].add([i],v,'REPLACE')
md=me.modifiers.new('a','ARMATURE');md.object=arm;me.parent=arm
pied=[i for i in range(N) if W[i].get('LeftFoot',0)+W[i].get('RightFoot',0)+W[i].get('LeftToeBase',0)+W[i].get('RightToeBase',0)>.5]
# --- animations
arm.animation_data_create()
for pb in arm.pose.bones: pb.rotation_mode='QUATERNION'
TETE,JAMBE,BRASD=eval(os.environ.get('POSE','(-34,(84,86,66,66),(-32,-32,-32))'));K=J['Hips'].z/SRC['repos'][0][1].z;hip0=J['Hips'];BRAS=('Arm','ForeArm','Hand');HAUT=('Spine02','Spine01','Spine','neck','LeftShoulder','RightShoulder','LeftArm','RightArm','LeftForeArm','RightForeArm','LeftHand','RightHand')
for nom,fr in SRC.items():
    ac=bpy.data.actions.new(nom);ac.use_fake_user=True;arm.animation_data.action=ac;prec={};plat={};h0=fr[0][1]
    for i,(g,h) in enumerate(fr):
        if CLIPS[nom][5] and i==len(fr)-1: g,h=fr[0]
        g=dict(g)
        if C['abd'] and nom not in('chute','mort'):
            for n,s in(('Left',1),('Right',-1)):
                q=Quaternion((0,1,0),math.radians(-C['abd']*s))
                for b in BRAS: g[n+b]=q@g[n+b]
        if C['lean'] and nom in('marche','course','repos'):
            q=Quaternion((1,0,0),math.radians(C['lean']*(1 if nom!='repos' else .4)))
            for b in HAUT: g[b]=q@g[b]
        if nom=='mort' and NOM=='piegeur' and i:           # il bascule jusqu'a etre a plat dos au bout de 60 % de la chute, puis ne bouge plus
            k=min(1,i/(.6*(len(fr)-1)));fx=k*(len(fr)-1);i0=int(fx);u_=fx-i0;A_,B_=fr[i0],fr[min(i0+1,len(fr)-1)];g={b:A_[0][b].slerp(B_[0][b],u_) for b in ORDRE};h=A_[1].lerp(B_[1],u_)
            dos=(g['Spine01']@R['Spine01'].inverted())@Vector((0,1,0));q=Quaternion().slerp(dos.rotation_difference(Vector((0,0,-1))),ss(k,.35,1));g={b:q@v for b,v in g.items()};plat[i]=ss(k,.35,1)
            tt=ss(k,.5,1);X=lambda d:Quaternion((1,0,0),math.radians(d)*tt);g['Head']=X(TETE)@g['Head'];g['neck']=X(TETE*.6)@g['neck']   # la nuque, les jambes et les bras retombent
            for n in('Left','Right'):
                for b,d in zip(('UpLeg','Leg','Foot','ToeBase'),JAMBE): g[n+b]=X(d)@g[n+b]
                for b,d in zip(BRAS,BRASD): g[n+b]=X(d)@g[n+b]
        for b in ORDRE:
            pb=arm.pose.bones[b]
            q=(R[PAR[b]].inverted()@R[b]).inverted()@(g[PAR[b]].inverted()@g[b]) if b in PAR else R[b].inverted()@g[b]
            q.normalize()
            if b in prec and prec[b].dot(q)<0: q.negate()
            prec[b]=q.copy();pb.rotation_quaternion=q;pb.keyframe_insert('rotation_quaternion',frame=i)
        pos=Vector((hip0.x,hip0.y,h.z*K))
        if nom=='mort': pos.y+=(h.y-h0.y)*K
        pb=arm.pose.bones['Hips'];pb.location=R['Hips'].inverted()@(pos-hip0);pb.keyframe_insert('location',frame=i)
    bas=[]
    for i in range(len(fr)):
        bpy.context.scene.frame_set(i);x=me.evaluated_get(bpy.context.evaluated_depsgraph_get());mm=x.to_mesh()
        bas.append(min(mm.vertices[k].co.z for k in(range(N) if nom in('mort','chute') else pied)));x.to_mesh_clear()
    for i in range(len(fr)):
        dz=max(0,-bas[i]) if nom in('mort','chute') else -min(bas)
        if i in plat and i==len(fr)-1:
            bpy.context.scene.frame_set(i);x=me.evaluated_get(bpy.context.evaluated_depsgraph_get());mm=x.to_mesh();zz=[v.co.z-bas[i] for v in mm.vertices];x.to_mesh_clear();mi=lambda *q:round(min(z for z,w in zip(zz,W) if sum(w.get(b,0) for b in q)>.5),3)
            print('SOL piege',mi('Sac'),'tete',mi('Head'),'pieds',mi('LeftFoot','LeftToeBase'),mi('RightFoot','RightToeBase'),'mains',mi('LeftHand'),mi('RightHand'),'genoux',mi('LeftLeg'),mi('RightLeg'))
        if i in plat: dz=dz*(1-plat[i])-bas[i]*plat[i]     # allonge : pose exactement sur le plateau
        bpy.context.scene.frame_set(i);pb.location=pb.location+R['Hips'].inverted()@Vector((0,0,dz));pb.keyframe_insert('location',frame=i)
    t=arm.animation_data.nla_tracks.new();t.name=nom;t.strips.new(nom,0,ac);t.mute=True
arm.animation_data.action=None
for pb in arm.pose.bones: pb.matrix_basis=Matrix.Identity(4)
# --- texture + export
im.scale(TEX,TEX);a=np.array(im.pixels[:],dtype=np.float32).reshape(-1,4);c=a[:,:3];m=c.min(1,keepdims=True);a[:,:3]=np.clip((m+(c-m)*1.1)*1.4,0,1);
if NOM=='piegeur':                                        # acier du piege eclairci
    a=a.reshape(TEX,TEX,4);uv=me.data.uv_layers.active.data;z=np.zeros((TEX,TEX),bool)
    for tri in UVP:
        u=np.array(tri)*TEX;n=int(max(np.ptp(u[:,0]),np.ptp(u[:,1])))*2+3
        for i in range(n+1):
            for j in range(n+1-i):
                q=u[0]+(u[1]-u[0])*i/n+(u[2]-u[0])*j/n;x,y=int(q[0]),int(q[1]);z[max(0,y-1):y+2,max(0,x-1):x+2]=True
    B=8;PASTILLE={'acier':(.60,.63,.70),'clair':(.93,.95,.98),'sombre':(.34,.36,.42),'laiton':(.80,.52,.16)};pris=z.copy();ici={}
    for nom_,rgb in PASTILLE.items():
        ok=[(x,y) for y in range(0,TEX-B) for x in range(0,TEX-B) if pris[y:y+B,x:x+B].all()];assert ok,'pas de place pour '+nom_
        x,y=ok[0];pris[y:y+B,x:x+B]=False;a[y:y+B,x:x+B,:3]=rgb;ici[nom_]=((x+B/2)/TEX,(y+B/2)/TEX)
    for i,c_ in COUL:
        for l in me.data.polygons[i].loop_indices: uv[l].uv=ici[c_]
im.pixels=a.ravel();im.update()
for m in me.data.materials:
    m.name='gobelin'
    for n in m.node_tree.nodes:
        if n.type=='BSDF_PRINCIPLED': n.inputs['Metallic'].default_value=0
bpy.ops.export_scene.gltf(filepath=OUT,export_format='GLB',export_animation_mode='NLA_TRACKS',export_image_format='WEBP',export_image_quality=82,export_optimize_animation_size=True)
print('FINI',NOM)
