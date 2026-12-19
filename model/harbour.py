"""Rebuild the Le Havre fleet and its compact realtime meshes in Blender."""
import bpy, math, os, struct, random
from math import sin,cos,pi,tau,sqrt
from mathutils import Vector
D=os.path.dirname(os.path.abspath(__file__))
bpy.ops.wm.read_factory_settings(use_empty=True)
materials={}; collection=None
def material(c):
 if c not in materials:
  m=bpy.data.materials.new("Pigment "+c)
  m.diffuse_color=tuple((q/255)**2.2 for q in bytes.fromhex(c))+(1.,)
  m.roughness=.59
  materials[c]=m
 return materials[c]
def mesh(name,vertices,faces,c):
 geo=bpy.data.meshes.new(name);geo.from_pydata(vertices,[],faces);geo.update()
 ob=bpy.data.objects.new(name,geo);collection.objects.link(ob)
 geo.materials.append(material(c));ob['pigment']=c
 return ob
def skin(name,rr,c,loop=False):
 n=len(rr[0]);f=[]
 for i in range(len(rr)-1):
  for j in range(n if loop else n-1):
   a=i*n+j;b=i*n+(j+1)%n;f.append((a,b,b+n,a+n))
 return mesh(name,sum(rr,[]),f,c)
def tube(name,ps,r,c,n=7):
 ps=list(map(Vector,ps));rings=[];v=None
 for i,p in enumerate(ps):
  t=(ps[min(i+1,len(ps)-1)]-ps[max(i-1,0)]).normalized()
  if v is None:v=t.orthogonal()
  u=v.cross(t).normalized();v=t.cross(u).normalized()
  radius=r[i] if isinstance(r,list) else r
  rings.append([p+radius*(cos(j*tau/n)*u+sin(j*tau/n)*v) for j in range(n)])
 return skin(name,rings,c,True)
def line(p,q,r,c,name='Timber',n=7):return tube(name,[p,q],r,c,n)
def box(name,x,y,z,l,w,h,c):
 vs=[(x+a*l*.5,y+b*w*.5,z+d*h*.5) for d in [-1,1] for a,b in [(-1,-1),(1,-1),(1,1),(-1,1)]]
 mesh(name,vs,[(0,3,2,1),(4,5,6,7)]+[(j,(j+1)%4,(j+1)%4+4,j+4) for j in range(4)],c)
def seq(n):return [i/n for i in range(n+1)]
def rig(p,q,thick=.013,sag=.04,col='383333'):
 tube("Hemp", [Vector(p).lerp(Vector(q),a)+Vector((0,0,-4*a*(1-a)*sag)) for a in seq(6)],thick,col,4)
def make(name,off):
 global collection
 collection=bpy.data.collections.new(name);bpy.context.scene.collection.children.link(collection)
 collection['offset']=off
def hull(L,W,H,paint,trim,openboat=False):
 def point(u,k,side=1,inner=0):
  # flared sides, sharp stem, transom stern and rising sheer at both ends
  x=(u+.066*k*u)*L*.5
  section=.83+.19*k-.29*(1-k)**3
  y=(W*(1-u*u)**.73+.16*W*(1-u)**4/16)*section
  z=H*(.72+.22*u*u+.14*max(u,0)**3)
  return (x,side*(y*(1-inner)),z*(1-k)-H*.41*k+.12*k*u*u)
 us=[2*t-1 for t in seq(26)]
 for s in [-1,1]:
  for j in range(10):
   c=trim if j==1 else '813f2c' if j>=7 else paint[j%len(paint)]
   skin("Oak strake %02d"%j,[[point(u,(j+v)/10,s) for u in us] for v in [0,1]],c)
  for k,col,r in [(0,'c69866',.044),(.072,'352923',.032),(.216,trim,.012),(.618,'cd9260',.018)]:
   tube("Rubbing strake",[point(u,k,s) for u in us],r,col,6)
  if openboat:
   skin("Inner planks",[[point(u,k,s,.08) for u in us] for k in [.015,.25,.52,.7]],'694837')
   for j in range(10):
    u=(j-5)/6
    tube("Bent rib",[point(u,k,s,.093) for k in [.01,.32,.59,.72]],.024,'ba8b5e',5)
  for j in range(3):
   x,y,z=point(.46*j-.45,.018,s)
   line((x,y,z),(x,y,z+.12),.018,'b9965a','Cleat')
   line((x-.063,y,z+.125),(x+.063,y,z+.125),.019,'a48653','Horn')
 skin("Transom",[[point(-1,k,s) for s in [-1,1]] for k in seq(8)],paint[0])
 tube('Stem',[point(1,k) for k in seq(6)],.046,'4a3025')
 depth=.64 if openboat else .064
 for j in range(12):
  skin('Deck boards',[[point(u,depth,s) for u in us] for s in [j/6-1,(j+1)/6-1]],['ad8050','a7784e','ab825c'][j%3])
 return point
def skiff():
 make('Yole • clinker rowing boat',-5)
 pt=hull(4.92,.81,.71,['355157','2c474c','3a595e'],'ebd5a8',True)
 for u in [-.7,-.24,.18,.62]:
  x,y,z=pt(u,.16)
  box('Thwart',x,0,z,.29,1.85*y,.064,'d1a673')
 for s in [-1,1]:
  line((-1.9,s*.45,.57),(.64,s*.69,.69),.033,'ca9d64','Ash oar',9)
  skin('Oar blade',[[(x,s*y-d*w,z+.018*d) for d in [-1,1]] for x,y,z,w in [(.6,.69,.69,.035),(1.06,.735,.707,.095),(1.69,.79,.74,.105),(1.78,.795,.74,.06)]],'e7b779')
  box('Lock',-.24,s*.69,.57,.11,.12,.14,'433b2e')
 for i in range(5):
  tube('Coiled line',[(1.5+.21*cos(t*tau),.19*sin(t*tau),.5+.018*i) for t in seq(16)],.016,'ae8b6b',5)
def cloth(name,corners,colors,belly):
 # duplicate seam edges, panels with a continuous loft
 p,q,r,s=map(Vector,corners)
 def at(a,b):
  loc=p.lerp(q,a).lerp(s.lerp(r,a),b)
  loc.y+=belly*sin(a*pi)*sin(b*pi*.86)+.041*sin(9*pi*a)*sin(pi*b)
  loc.z+=.036*sin(a*pi*6)*(1-b)
  return loc
 for j in range(9):
  skin(name,[[at((j+a)/9,b) for a in seq(2)] for b in seq(7)],colors[j%len(colors)])
  if j: tube('Canvas seam',[at(j/9,b) for b in seq(6)],.006,colors[0],3)
 for edge in [lambda t:at(t,0),lambda t:at(t,1),lambda t:at(0,t),lambda t:at(1,t)]:
  tube('Bolt rope',[edge(t) for t in seq(12)],.014,'aa8260',5)
def lug(red):
 make('Cotre • ochre sail' if red else 'Cotre • flax sail',0 if red else 6)
 C='e4cc98' if red else 'd5ab67'
 pt=hull(7.72,1.34,1.19,['1e3540','243e49','273d49'] if red else ['26504d','214040','315352'],C)
 box('Companionway',-.84,0,1.05,1.55,1.46,.47,'6d4733')
 box('Hatch roof',-.84,0,1.31,1.69,1.58,.11,'d8be89')
 for side in [-1,1]:
  for x in [-1.2,-.6]:
   box('Gilded light',x,.737*side,1.074,.4,.03,.24,'cda060')
   box('Window pane',x,.758*side,1.074,.32,.03,.182,'263f49')
  for x in [-.45,.69,1.52]:
   a,b,h=pt(x/3.86,0,side)
   rig((a,b,h),(.84,0,7.87),.018)
  for j in range(9):
   u=.08+j*.084
   rig((-.45+1.29*u,side*1.32*(1-u),.88+7*u),(.69+.15*u,side*1.32*(1-u),.88+7*u),.009,.023)
 line((.89,0,.78),(.82,0,8.58),[.098,.045],'68432b','Mast',12)
 for z in [1.44,2.1,5.38,7.64,8.23]:line((.842,0,z),(.842,0,z+.087),.089,'d1a26c','Mast hoop')
 line((2.4,0,.92),(5.32,0,1.49),[.08,.033],'7d502f','Bowsprit')
 line((.9,0,1.85),(-3.88,0,2.31),.058,'6f482f','Boom')
 line((.92,0,6.27),(-2.1,0,7.86),.05,'5e3728','Gaff')
 rig((5.32,0,1.49),(.82,0,8.16),.019,.02)
 rig((.82,0,8.26),(-2.1,0,7.86))
 rig((-3.88,0,2.31),(-3.19,0,.78),.018)
 rig((5.24,0,1.48),(3.84,0,.1),.022)
 rig((.82,0,8.43),(-3.41,0,1.04),.015,.22)
 cloth('Mainsail',[(.76,0,1.96),(-3.68,0,2.39),(-2.01,0,7.72),(.76,0,6.19)],['aa492f','b45736','bf5e3a','c3643d','b95635'] if red else ['eee0b8','ebd5ab','ddc59b','e9d9b2'],.71)
 cloth('Jib',[(1.24,0,1.72),(5.18,0,1.54),(1.19,0,7.51),(1.18,0,7.50)],['dfc597','e9d6af','dcc397','e9d4ae'],.49)
 mesh('Pennant',[(.823,0,8.50),(.823,0,8.09),(-.75,.32,8.43)],[(0,1,2)],'d44822')
def steam():
 make('Remorqueur • steam launch',13)
 hull(11.7,1.84,1.56,['25343c','1e3037','2c3b3b'],'ebb46a')
 box('Saloon',-.41,0,1.61,6.64,2.52,1.12,'a77349')
 box('Saloon roof',-.41,0,2.22,6.84,2.73,.14,'dbc89e')
 box('Bridge',1.64,0,2.76,1.92,2.17,1.2,'986043')
 box('Cap',1.64,0,3.38,2.27,2.46,.13,'392e26')
 for s in [-1,1]:
  for i in range(9):
   x=-3.2+i*.71
   box('Window frame',x,s*1.27,1.73,.59,.08,.65,'dabc89')
   box('Glass',x,s*1.32,1.73,.48,.04,.54,'324752' if i%3 else 'c58945')
  for i in range(3):
   box('Wheelhouse',1.02+.61*i,s*1.09,2.84,.49,.04,.67,'354751')
   for x in [.67,2.62]:box('Forward',x,s*i*.38,2.84,.055,.32,.66,'263e4a')
  tube('Life ring',[(-2.38+.41*cos(t*tau),1.395*s,1.78+.41*sin(t*tau)) for t in seq(18)],.089,'d65b38')
  for j in range(4):
   a=pi*j*.5
   tube('Canvas band',[(-2.38+.41*cos(a+t*.36),1.395*s,1.78+.41*sin(a+t*.36)) for t in seq(3)],.096,'f2e9d7')
 for a,b,r,c in [(2.21,4.34,.426,'343739'),(3.01,3.85,.442,'b34325'),(4.22,4.44,.49,'232829')]:
  line((-1,0,a),(-1,0,b),r,c,'Funnel',18)
 line((3.8,0,1),(3.74,0,5.9),.046,'57432b','Signal mast')
 rig((3.74,0,5.85),(5.72,0,1.54));rig((3.74,0,5.85),(-2.98,0,2.23))
 line((3.74,-.86,4.8),(3.74,.86,4.8),.038,'674628')
skiff();lug(True);lug(False);steam()
# Flat pigmented faces share indices inside each polygon. Save vertices in local millimetres.
sun=Vector((.32,-.65,.77)).normalized()
with open(D+'/fleet.bin','wb') as out:
 for col in bpy.context.scene.collection.children:
  vs=[];indices=[]
  for ob in col.objects:
   geo=ob.data
   base=bytes.fromhex(ob['pigment'])
   for face in geo.polygons:
    start=len(vs);ids=list(face.vertices)
    if len(ids)<3:continue
    n=face.normal.copy()
    if n.z<-.6 and 'Deck' in ob.name:n.negate()
    light=.81+.16*abs(n.dot(sun))+.1*abs(n.z)+.072*n.dot(sun)
    for j in ids:
     x,y,z=geo.vertices[j].co
     rgb=[min(255,round(q*light)) for q in base]
     vs.append(struct.pack('<hhhBBB',round(x*1000),round(z*1000),round(-y*1000),*rgb))
    for j in range(1,len(ids)-1):indices.extend([start,start+j,start+j+1])
   ob.location.y=col['offset']
  print(col.name,len(vs),len(indices)//3)
  assert len(vs)<65536
  out.write(struct.pack('<II',len(vs),len(indices))+b''.join(vs)+struct.pack(f'<{len(indices)}H',*indices))
bpy.ops.wm.save_as_mainfile(filepath=D+'/Le-Havre.blend',compress=True)

