"""Build the rider's view of a French roadster. Run in Blender with --background --python."""
import bpy, math, os, struct
from mathutils import Vector
from math import sin, cos, pi, tau
D=os.path.dirname(os.path.abspath(__file__))
bpy.ops.wm.read_factory_settings(use_empty=True)
mats=[]
for i,(name,rgb,met,rough) in enumerate([
 ("Nickel",(0.67,0.70,0.69),.91,.2),("Polished brass",(.86,.49,.12),.88,.22),
 ("Midnight enamel",(.014,.092,.097),.57,.26),("Saddle leather",(.26,.065,.018),.04,.55),
 ("Tire rubber",(.016,.019,.025),.01,.67),("Stitching",(.8,.51,.18),.1,.5),
 ("Brushed brass",(.51,.23,.052),.85,.32),("Oxblood",(.095,.019,.008),.02,.74)]):
 m=bpy.data.materials.new(name);m.diffuse_color=(*rgb,1);m.metallic=met;m.roughness=rough
 mats.append(m)
def geo(name,vs,faces,m):
 mesh=bpy.data.meshes.new(name);mesh.from_pydata(vs,[],faces);mesh.update()
 ob=bpy.data.objects.new(name,mesh);bpy.context.collection.objects.link(ob);mesh.materials.append(mats[m])
 for p in mesh.polygons:p.use_smooth=True
 return ob
def grid(name,ring,m,wrap=True):
 n=len(ring[0]);vs=sum(ring,[]);fs=[]
 for i in range(len(ring)-1):
  for j in range(n if wrap else n-1):
   a=i*n+j;b=i*n+(j+1)%n
   fs.append([a,b,b+n,a+n])
 return geo(name,vs,fs,m)
def tube(name,points,r,m,n=12):
 ps=list(map(Vector,points)); rings=[];v=None
 for i,c in enumerate(ps):
  d=(ps[min(i+1,len(ps)-1)]-ps[max(i-1,0)]).normalized()
  if v is None:v=d.orthogonal().normalized()
  u=v.cross(d).normalized();v=d.cross(u).normalized()
  z=r[i] if type(r)==list else r
  rings.append([c+(u*cos(j*tau/n)+v*sin(j*tau/n))*z for j in range(n)])
 return grid(name,rings,m)
def rod(name,a,b,r,m,n=12):return tube(name,[a,b],r,m,n)
def lathe(name,c,profile,m,n=24):
 x,y,z=c
 return grid(name,[[(x+r*cos(j*tau/n),y+r*sin(j*tau/n),z+h) for j in range(n)] for h,r in profile],m)
def cap(name,x,y,z,r,h,m,n=24):lathe(name,(x,y,z),[(0,r*.93),(.12*h,r),(.84*h,r),(h,r*.9),(h,.00001)],m,n)
def arc(f,n=22):return [f(j/n) for j in range(n+1)]
def bolt(x,y,z,r):
 cap("Hex nut",x,y,z,r,r*.5,0,6);cap("Screw",x,y,z+r*.5,r*.66,r*.24,1)
 rod("Slot",(x-.4*r,y-.12*r,z+.74*r),(x+.4*r,y+.12*r,z+.74*r),r*.075,4,5)
# Stem, head tube, headset
lathe("Head tube",(0,-.095,0),[(-.33,.019),(-.21,.022),(-.18,.022),(-.147,.023),(-.133,.019)],2)
for z in [-.21,-.19,-.15,-.14]:cap("Pinstripe",0,-.095,z,.023,.003,1)
cap("Headset",0,-.095,-.133,.026,.017,0)
cap("Lock nut",0,-.095,-.116,.023,.013,6,8)
cap("Quill",0,-.095,-.103,.015,.119,0)
tube("Cast stem",[(0,-.095,.003),(0,-.08,.004),(0,-.041,.007),(0,0,.007)],[.017,.016,.014,.019],0)
bolt(0,-.095,.017,.009)
for s in [-1,1]:
 # swept bars with polished collars
 tube("North road bend",[(s*x,y,z) for x,y,z in [(0,0,0),(.052,.001,0),(.104,.014,.005),(.149,.021,.017),(.171,.018,.024),(.19,.009,.03),(.21,-.009,.035),(.233,-.034,.04),(.321,-.13,.046)]],.011,0,18)
 def hand(t):return Vector((s*(.221+.681*t),-.021-.731*t,.038+.046*t))
 for a,b,r,m in [(-.048,-.044,.012,1),(-.043,-.031,.013,2),(-.03,-.026,.013,1),(0,.013,.016,1),(.013,.14,.0165,3),(.14,.146,.0175,1),(.146,.149,.016,6),(.149,.151,.013,2),(.151,.152,.009,1)]:
  tube("Turned grip",[hand(a),hand(a+.0004),hand(b-.0004),hand(b)],[r*.91,r,r,r*.95],m,16)
 for i in range(17):
  t=.014+i*.0074
  tube("Leather wrap",[hand(t),hand(t+.0012),hand(t+.006),hand(t+.0074)],[.0167,.0175,.0177,.0166],3 if i%2 else 7,14)
  rod("Thread",hand(t)+Vector((0,0,.0175)),hand(t+.0045)+Vector((0,0,.0175)),.0006,5,4)
 for x in [.032,.040,.135]:rod("Ferrule",(x*s,0 if x<.1 else .019,.001 if x<.1 else .014),((x+.003)*s,0 if x<.1 else .02,.001 if x<.1 else .015),.0124,1)
 a=hand(-.04);b=Vector((.242*s,.030,.031))
 rod("Pivot",a,b,.009,6);bolt(*b,.006)
 tube("Brake lever",[b,(s*.257,.023,.031),(s*.29,-.013,.033),(s*.333,-.054,.037),(s*.347,-.057,.039)],[.006,.005,.004,.004,.005],0)
 cap("Rounded lever",s*.347,-.057,.034,.006,.01,0,8)
 tube("Cable",arc(lambda t:(s*(.235-.30*t),.034+.131*sin(pi*t)-.085*t,.026-.23*t*t)),.0026,4,7)
 rod("Barrel",(s*.230,.03,.027),(s*.216,.058,.026),.005,0)
rod("Clamp",(-.027,0,0),(.027,0,0),.02,2,22)
for s in [-1,1]:rod("Trim",(s*.022,0,0),(s*.026,0,0),.021,1,20)
bolt(0,0,.021,.01)
# Brass two-tone dome and thumb paddle
bx=.136;by=.033
cap("Bell mount",bx,by,.016,.012,.038,6)
lathe("Bell skirt",(bx,by,.046),[(0,.041),(.001,.043),(.005,.043),(.006,.04),(.007,.003)],4,38)
lathe("Bell",(bx,by,.053),[(0,.044),(.003,.045),(.005,.042),(.009,.041),(.016,.039),(.023,.035),(.030,.028),(.035,.019),(.037,.012),(.037,.001)],1,44)
for z,r in [(.084,.0265),(.086,.023)]:
 tube("Engraving",arc(lambda t:(bx+cos(t*tau)*r,by+sin(t*tau)*r,z),36),.00065,6,6)
bolt(bx,by,.09,.006)
rod("Hammer",(bx,by,.047),(.174,-.018,.049),.004,6);cap("Thumb paddle",.174,-.018,.046,.012,.007,4)
# Front wheel and fender
cy=.198;cz=-.548
def wheel(t,r,x=0):return (x,cy+r*sin(t),cz+r*cos(t))
for s in [-1,1]:
 tube("Fork",[(0,-.063,-.15),(.038*s,.027,-.24),(.041*s,.115,-.47),(.041*s,.198,-.548)],[.014,.013,.009,.009],2)
rod("Hub",(-.043,cy,cz),(.043,cy,cz),.013,0)
for r,w,m in [(.329,.02,4),(.303,.007,0),(.312,.004,1)]:
 tube("Wheel",arc(lambda t:wheel(t*tau,r),68),w,m,14)
for j in range(32):
 rod("Spoke",wheel(0,0,.032*(-1)**j),wheel(tau*j/32,.305),.0012,0,5)
grid("Mudguard",[[wheel(-.91+2.09*i/48,.354+.008*cos(j*pi/10),.029*sin(j*pi/10)) for j in range(-5,6)] for i in range(49)],2,False)
for s in [-1,1]:tube("Coach line",arc(lambda t:wheel(-.91+2.09*t,.361,s*.016),44),.0014,1,6)
tube("Crown",arc(lambda t:wheel(-.91+2.09*t,.362),44),.003,0,6)
bpy.ops.wm.save_as_mainfile(filepath=D+"/Roadster.blend",compress=True)
# Compact runtime mesh. Positions in millimetres/10, signed byte normals, unsigned short indices
with open(D+'/roadster.bin','wb') as out:
 for group in range(3):
  for i,mat in enumerate(mats):
   vert=[];ind=[]
   for ob in bpy.context.scene.objects:
    g=1 if ob.name.split(".")[0] in ("Wheel","Hub","Spoke") else 2 if ob.name in ("Hammer","Thumb paddle") else 0
    if g!=group:continue
    mesh=ob.data
    if mesh.materials[0]!=mat:continue
    n=len(vert);mesh.calc_loop_triangles()
    for v in mesh.vertices:
     x,y,z=v.co;a,b,c=v.normal
     vert.append(struct.pack("<hhhbbb",*(round(k*10000) for k in (x,z,-y)),*(round(k*127) for k in (a,c,-b))))
    for tri in mesh.loop_triangles:ind.extend(j+n for j in tri.vertices)
   out.write(struct.pack("<II",len(vert),len(ind))+b''.join(vert)+struct.pack(f"<{len(ind)}H",*ind))
 
 