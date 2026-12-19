"""Build the freestanding Giverny glass. Blender Z is up, front faces -Y."""
import bpy, os, struct, math
from math import sin, cos, pi, tau
from mathutils import Vector
D=os.path.dirname(os.path.abspath(__file__))
bpy.ops.wm.read_factory_settings(use_empty=True)
scene=bpy.context.scene
scene.unit_settings.system='METRIC'
def group(name):
 global col
 col=bpy.data.collections.new(name)
 scene.collection.children.link(col)
mats={}
gold='d2a356'; bright='ffe39a'; bronze='916138'; shadow='4e3525'
wood='422922'; ebony='1f2928'; jade='25605b'; satin='6b4532'; light='bf8350'
def surface(name,pts,faces,hue,kind=51):
 geo=bpy.data.meshes.new(name)
 geo.from_pydata(pts,[],faces)
 geo.update()
 obj=bpy.data.objects.new(name,geo)
 col.objects.link(obj)
 if hue not in mats:
  mat=bpy.data.materials.new(name+' / '+hue)
  mat.diffuse_color=tuple((b/255)**2.2 for b in bytes.fromhex(hue))+(1.,)
  mat.metallic=.91 if hue in [bright,gold,bronze,light] or kind==50 else .18
  mat.roughness=.09 if kind==50 else .26
  mats[hue]=mat
 geo.materials.append(mats[hue])
 obj['color']=hue
 obj['role']=kind
 for p in geo.polygons:p.use_smooth=True
 return obj
def net(name,rows,c,k=51,wrap=True):
 w=len(rows[0]);faces=[]
 for j in range(len(rows)-1):
  for i in range(w if wrap else w-1):
   a=j*w+i;b=j*w+(i+1)%w
   faces.append((a,b,b+w,a+w))
 return surface(name,[p for row in rows for p in row],faces,c,k)
def v(x,y,z):return Vector((x,y,z))
def tube(name,pts,r,c,n=7):
 pts=[Vector(p) for p in pts]
 rows=[];last=None
 for i,p in enumerate(pts):
  t=(pts[min(i+1,len(pts)-1)]-pts[max(i-1,0)]).normalized()
  if last is None:last=t.orthogonal()
  a=last.cross(t).normalized();last=t.cross(a).normalized()
  size=r[i] if isinstance(r,list) else r
  rows.append([p+size*(cos(j*tau/n)*a+sin(j*tau/n)*last) for j in range(n)])
 return net(name,rows,c)
def ball(name,x,y,z,rx,ry,rz,c,k=51,n=10):
 rows=[]
 for j in range(7):
  p=pi*(j/6-.5)
  rows.append([(x+rx*cos(p)*cos(t*tau/n),y+ry*cos(p)*sin(t*tau/n),z+rz*sin(p)) for t in range(n)])
 return net(name,rows,c,k)
def spindle(name,x,y,prof,c,n=16,flute=0):
 return net(name,[[(x+(radius+flute*(j%2))*cos(j*tau/n),y+(radius+flute*(j%2))*sin(j*tau/n),h) for j in range(n)] for h,radius in prof],c)
def bezier(ps,n):
 a,b,c,d=map(Vector,ps)
 return [a*(1-t)**3+3*b*t*(1-t)**2+3*c*t*t*(1-t)+d*t**3 for t in [i/n for i in range(n+1)]]
def curve(name,pts,r,col,n=14):
 return tube(name,bezier(pts,n),r,col)
Z=1.44
X=.765
Y=.968
def ellipse(t,s,depth):return ((X+s)*cos(t),depth,Z+(Y+s)*sin(t))
group('01 • Silvered glass and carved surround')
N=128
surface('Glass',[(0,0,Z)]+[ellipse(i*tau/N,0,0) for i in range(N)],[(0,i+1,(i+1)%N+1) for i in range(N)],'a8cfce',50)
# A compound moulding is assembled from the bevel out, in metres.
def mould(name,c,prof):
 net(name,[[ellipse(i*tau/N,s,d) for i in range(N)] for s,d in prof],c)
mould('Silver bevel','b0c4b7',[(-.004,.003),(.008,-.021),(.017,-.024)])
mould('Inner gilt lip',bright,[(.008,-.019),(.014,-.033),(.021,-.034),(.028,-.016)])
mould('Rebate',shadow,[(.024,-.015),(.042,-.009)])
mould('Ebonised wood',wood,[(.035,-.008),(.05,-.036),(.063,-.045),(.085,-.028),(.12,-.023),(.132,.015),(.11,.09),(.0,.085)])
mould('Gold bole',gold,[(.035,-.012),(.043,-.036),(.056,-.048),(.062,-.048),(.074,-.036),(.079,-.022)])
mould('Enamel band',jade,[(.077,-.026),(.088,-.031),(.104,-.033),(.112,-.026)])
mould('Verge',bright,[(.106,-.026),(.114,-.042),(.123,-.042),(.13,-.03)])
mould('Burnished edge',bronze,[(.127,-.032),(.137,-.019),(.14,.013),(.128,.035)])
for i in range(100):
 x,y,z=ellipse(i*tau/100,.031,-.023)
 ball('Seed pearl',x,y,z,.009,.009,.009,bright,n=5)
for i in range(40):
 x,y,z=ellipse((i+.5)*tau/40,.094,-.033)
 ball('Pin',x,y,z,.009,.009,.009,gold,n=5)
group('02 • Turned uprights, pivots and swept feet')
for s in [-1,1]:
 x=1.012*s
 spindle('Walnut plinth',x,0,[(.14,.08),(.18,.119),(.23,.11),(.25,.08),(.29,.08),(.36,.063),(.4,.079),(.45,.053),(.47,.049)],wood)
 spindle('Fluted column',x,0,[(.44,.055),(.52,.047),(1.17,.041),(1.25,.055)],satin,24,.009)
 spindle('Capital',x,0,[(1.23,.05),(1.28,.073),(1.32,.077),(1.37,.059),(1.52,.067),(1.56,.092),(1.6,.078),(1.66,.048),(1.735,.021)],wood)
 for z,r in [(.204,.123),(.28,.089),(.4,.085),(.48,.067),(1.236,.07),(1.287,.082),(1.543,.093),(1.606,.079),(1.685,.048)]:
  spindle('Collar',x,0,[(z-.017,r*.88),(z-.008,r),(z+.007,r),(z+.014,r*.87)],gold)
 for j in range(6):
  a=j*tau/6
  tube('Flute inlay',[(x+.058*cos(a),.058*sin(a),.49),(x+.052*cos(a),.052*sin(a),1.22)],.004,light,5)
 ball('Finial',x,0,1.766,.057,.057,.072,gold)
 ball('Point',x,0,1.838,.02,.02,.046,bright)
 tube('Trunnion',[(s*.855,0,Z),(s*1.12,0,Z)],.047,gold,14)
 ball('Hinge rose',x,-.054,Z,.068,.041,.068,gold)
 ball('Hinge screw',x,-.096,Z,.031,.018,.031,jade)
 for side in [-1,1]:
  pts=bezier([(x,0,.29),(x+s*.02,side*.15,.17),(x+s*.09,side*.32,.26),(x+s*.117,side*.4,.093)],15)
  tube('Cabriole foot',pts,[.074-.034*sin(pi*j/15) for j in range(16)],wood,12)
  tube('Foot inlay',[p+v(-.032*s,0,.039) for p in pts],.01,gold)
  ball('Shoe',x+s*.117,side*.405,.082,.081,.079,.04,bronze)
 curve('Yoke',[(x,0,.43),(s*.77,0,.1),(s*.4,0,.278),(0,0,.225)],.052,wood)
 curve('Yoke inlay',[(x,-.05,.43),(s*.77,-.05,.1),(s*.4,-.05,.278),(0,-.05,.225)],.009,gold)
group('03 • Water lily crest and scrolls')
for s in [-1,1]:
 # Pierced acanthus scroll with gilt edging
 for z,sz,r in [(2.446,1,.024),(.42,-.56,.016)]:
  flip=1 if sz>0 else -1
  def p(x,h):return (s*x*abs(sz),-.076,z+h*sz)
  curve('Volute',[p(.03,.025),p(.25,.23),p(.32,-.1),p(.61,-.14)],r,gold,26)
  curve('Curl',[p(.18,.088),p(.41,.20),p(.46,-.011),p(.345,.013)],r*.64,bright)
  ball('Terminal',*p(.34,.012),.024,.022,.026,bronze)
  curve('Stem',[p(.14,.046),p(.31,.04),p(.42,.018),p(.59,-.13)],r*.52,bright)
 for j in range(4):
  a=.25+.34*j
  q=v(s*.045,-.088,2.471);w=v(s*sin(a),0,cos(a));b=v(s*cos(a),0,-sin(a))
  rows=[]
  for k in range(12):
   t=k/11
   extent=.048*sin(t*pi)**.8
   mid=q+w*t*(.224-.021*j)+v(0,-.016*sin(pi*t),0)
   rows.append([mid+extent*b,mid+v(0,-.025*sin(pi*t),0),mid-extent*b])
  net('Petal',rows,bright if j%2 else gold,wrap=False)
ball('Sun',0,-.119,2.519,.091,.064,.093,gold)
ball('Amber',0,-.164,2.519,.063,.04,.063,'fb8440')
# Five enamel settings follow the upper arc. They catch light as impressions return.
for j,hue in enumerate(['fc7932','c9d8e8','fff0c4','6bb67b','ff9ac0']):
 a=pi/2+(.35*(2-j))
 x,y,z=ellipse(a,.086,-.047)
 ball('Setting',x,y,z,.055,.022,.055,bright)
 ball('Cabochon',x,y-.015,z,.042,.034,.042,hue,55+j,12)

# Compact indexed triangles in local coordinates. Store the shading in the paint.
sun=v(-.38,-.64,.67).normalized()
vertices=[];idx=[]
for ob in scene.objects:
 geo=ob.data
 color=bytes.fromhex(ob['color'])
 base=len(vertices)
 for pt in geo.vertices:
  x,y,z=pt.co
  n=pt.normal.copy()
  if n.y>0:n.negate()
  lum=max(0,n.dot(sun))
  metal=geo.materials[0].metallic
  spec=metal*max(0,n.dot(v(-.24,-.84,.5).normalized()))**15
  rgb=[min(255,max(0,round(channel*(.54+.58*lum+.08*abs(n.z))+spec*94))) for channel in color]
  vertices.append(struct.pack('<hhhBBBB',round(10000*x),round(10000*z),round(-10000*y),*rgb,ob['role']))
 for face in geo.polygons:
  j=list(face.vertices)
  for i in range(1,len(j)-1):idx.extend([base+j[0],base+j[i],base+j[i+1]])
print('Mirror:',len(vertices),'vertices',len(idx)//3,'triangles')
assert len(vertices)<65536
with open(D+'/mirror.bin','wb') as out:
 out.write(struct.pack('<II',len(vertices),len(idx))+b''.join(vertices)+struct.pack(f'<{len(idx)}H',*idx))
bpy.ops.wm.save_as_mainfile(filepath=D+'/Giverny.blend',compress=True)

