"""Field instruments, research arrays and recovered artefacts."""
from math import pi, sin, cos, tau, radians
from model import box, ring, cyl, cone, orb, rod

def polar(r, angle, z=0):
    a = radians(angle)
    return (r*cos(a),r*sin(a),z)

def angles(count, offset=0):
    return [360*i/count + offset for i in range(count)]

def band(z, radius, color, teeth=12, tilt=0):
    ring((0,0,z),radius,.09,'dark')
    ring((0,0,z+.052),radius+.061,.021,color)
    for a in angles(teeth):
        box(polar(radius,a,z),(.26,.15,.25),'silver',(0,tilt,a))

def lens(z, radius, color):
    cyl((0,0,z-.1),radius,.23,'dark')
    ring((0,0,z),radius*.89,.046,'gold')
    orb((0,0,z),(radius*.77,radius*.77,.15),'glass')
    ring((0,0,z+.07),radius*.65,.018,color)
    orb((0,0,z+.14),radius*.16,color)

def dish(z,r,color):
    cone((0,0,z),.29*r,r,.4*r,'steel')
    cone((0,0,z+.18*r),.92*r,.94*r,.08*r,'ivory')
    ring((0,0,z+.2*r),r,.039,'gold')
    for a in angles(3):
        rod(polar(.89*r,a,z+.24*r),(0,0,z+.98*r),.027,'dark')
    cyl((0,0,z+.88*r),.125*r,.33*r,'brass')
    orb((0,0,z+.78*r),.10*r,color)

def pedestal(color):
    cone((0,0,-.72),1,.76,.44,'steel',sides=8)
    cyl((0,0,-.49),.73,.06,color)
    cyl((0,0,-.39),.78,.15,'black',sides=12)
    for a in angles(8):
        box(polar(.855,a,-.73),(.17,.18,.4),'brass',(0,-21,a))
    ring((0,0,-.89),.87,.04,'dark')

def instrument(key):
    if key=='scanner':
        pedestal('cyan')
        cone((0,0,-.18),.56,.22,.51,'ivory')
        dish(.32,1.23,'hot')
    elif key=='comm1':
        box((0,0,0),(.64,.7,1.12),'ivory')
        for s in (-1,1):
            for i in range(3):
                box((s*(.55+i*.36),0,.1),(.34,.076,.81),'blue')
                for j in (-1,0,1): box((s*(.55+i*.36),-.046,.1+j*.26),(.32,.018,.012),'silver')
            rod((0,.1,.1),(s*1.4,.1,.1),.06,'gold')
        dish(.63,.56,'cyan')
        cyl((0,0,-.7),.27,.44,'brass')
    elif key=='navigator':
        for z,r in [(-.72,.52),(-.49,.74),(-.22,.59),(.05,.44)]:
            cyl((0,0,z),r,.21,'dark')
            ring((0,0,z+.11),r-.04,.035,'cyan')
        for a in angles(3):
            rod(polar(.68,a,-.46),polar(1.16,a,1.1),.083,'gold')
            orb(polar(1.16,a,1.1),.135,'ice')
        lens(.24,.56,'lilac')
        ring((0,0,.83),1.05,.055,'steel')
        orb((0,0,.84),.29,'glass')
    elif key=='neutron':
        for i in range(4):
            angle=i*90
            ring((0,0,.14*i),1.34-.13*i,.075,'gold' if i%2 else 'silver',(30,i*18,angle))
        for a in angles(5):
            rod((0,0,0),polar(.79,a,-.35),.105,'steel')
            orb(polar(.79,a,-.35),.13,'mint')
        orb((0,0,.22),.44,'glass')
        orb((0,0,.29),.28,'mint')
    elif key=='comm2':
        for z in (-.55,.55):
            ring((0,0,z),1.15,.072,'copper')
            for a in angles(6):
                box(polar(1.13,a,z),(.24,.46,.19),'ivory',(0,0,a))
                rod(polar(1.13,a,z),polar(.3,a,0),.034,'gold')
        cyl((0,0,0),.28,2,'dark')
        for z in (-.9,0,.9): ring((0,0,z),.29,.058,'cyan')
        orb((0,0,1.1),.18,'silver')
    elif key=='comm':
        for i in range(3):
            ring((0,0,0),1.38-i*.25,.055,'gold',(80,i*45,-25+30*i))
        for a in angles(5):
            p=polar(1.4,a)
            orb(p,.17,'silver')
            rod((0,0,0),p,.026,'cyan')
        orb((0,0,0),.52,'glass')
        ring((0,0,0),.55,.05,'ice')
    elif key=='sensors':
        for a in angles(3,-30):
            x,y,z=polar(.59,a)
            cyl((x,y,0),.55,.67,'silver',sides=8)
            cyl((x,y,.37),.45,.18,'dark')
            orb((x,y,.47),(.36,.36,.18),'glass')
            ring((x,y,.50),.36,.024,'cyan')
            cyl((x,y,-.4),.35,.25,'brass')
    else: raise KeyError(key)

def coils(count, color, start, end, radius, turns=1, thickness=.04, taper=0):
    for a in angles(count):
        def point(t):
            return polar(radius+taper*t, a+360*t*turns, start+(end-start)*t)
        n = int(26*turns)
        for j in range(n):
            rod(point(j/n),point((j+1)/n),thickness,color,8)

def crown(count, width, radius, angle, hue, metal, z=0):
    for a in angles(count):
        box(polar(radius,a,z),(.77,width,.27),metal,(0,angle,a))
        box(polar(radius+.06,a,z+.16),(.54,width*.45,.045),hue,(0,angle,a))
        cyl(polar(radius-.29,a,z),width*.27,.4,'gold')

def cage(sides, depth, color, material='silver'):
    for z in (-depth,depth):
        cyl((0,0,z),.75,.13,material,sides=sides)
        cyl((0,0,z*1.14),.62,.086,'dark',sides=sides)
        ring((0,0,z*1.23),.44,.026,color)
    for a in angles(sides):
        rod(polar(.67,a,-depth),polar(.67,a,depth),.055,'brass')
    orb((0,0,0),.41,color)
    ring((0,0,0),.6,.075,'dark')

def gateways(key):
    if key=='gate':
        for i in (-1,1):
            ring((0,i*.18,0),1.2,.115,'silver',(90,0,0))
        ring((0,0,0),1.07,.08,'cyan',(90,0,0))
        for a in angles(8):
            x,z,_=polar(1.23,a)
            box((x,0,z),(.33,.63,.31),'gold',(0,-a,0))
            box((x,-.33,z),(.12,.03,.24),'black',(0,-a,0))
    elif key=='portal':
        for a in angles(3,90):
            x,z,_=polar(.87,a)
            x2,z2,_=polar(.87,a+120)
            for y in (-.15,.15): rod((x,y,z),(x2,y,z2),.14,'dark',6)
            rod((x,-.27,z),(x2,-.27,z2),.035,'mint')
            cyl((x,0,z),.33,.6,'gold',(90,0,0),6)
            orb((x,-.31,z),.16,'glass')
        ring((0,0,0),.19,.03,'mint',(90,0,0))
    elif key=='stargate':
        for i in range(3):
            ring((0,.38*i,0),1.46-i*.22,.083,['silver','gold','cyan'][i],(90,0,0))
        for a in angles(12):
            x,z,_ = polar(1.47,a)
            rod((x,0,z),(x*.68,.76,z*.68),.05,'steel')
            box((x,0,z),(.45,.39,.18),'ivory',(0,-a,0))
        orb((0,.75,0),(1,.06,1),'glass')
        ring((0,.58,0),.7,.034,'ice',(90,0,0))
    elif key=='teleporter':
        for z,r in [(-.85,.92),(.89,.65)]:
            cyl((0,0,z),r,.165,'silver')
            ring((0,0,z+.10),r*.68,.045,'mint')
        for a in angles(3,40):
            rod(polar(.81,a,-.85),polar(.54,a,.9),.054,'dark')
        for i in range(5):
            ring((0,0,i*.25-.52),.37-.035*i,.022,'cyan')
        orb((0,0,.04),(.18,.18,.57),'glass')
    else: raise KeyError(key)

def emitters(key):
    if key=='array1':
        pedestal('hot')
        crown(4,.51,.78,-15,'hot','steel')
        lens(.32,.6,'hot')
    elif key=='polaris':
        for z in (-1,1): cone((0,0,z*.78),.03 if z<0 else .42,.42 if z<0 else .03,1.3,'ivory',sides=5)
        ring((0,0,0),.72,.11,'gold')
        for a in angles(5):
            p=polar(.75,a)
            rod((0,0,0),p,.08,'steel')
            orb(p,.12,'ice')
        orb((0,0,0),.42,'cyan')
    elif key=='lyra':
        for i in range(7):
            x=i*.27-.81
            length=1.3+.7*abs(x)
            cyl((x,0,0),.112,length,'gold' if i%2 else 'steel')
            orb((x,0,length/2),.096,'lilac')
            ring((x,0,-.31),.118,.03,'silver')
        box((0,0,-.47),(1.98,.43,.18),'ivory')
        box((0,-.24,-.46),(1.7,.032,.045),'lilac')
    elif key=='sirius':
        for x in (-.63,.63):
            orb((x,0,0),.39,'glass')
            ring((x,0,0),.61,.078,'silver',(70,0,-10))
            ring((x,0,0),.51,.028,'ice',(70,0,-10))
        rod((-1,0,0),(1,0,0),.098,'gold')
        ring((0,0,0),1.36,.034,'cyan',(10,8,0))
    elif key=='orionEye':
        orb((0,0,0),(1.36,.65,.76),'ivory')
        for r,y,m in [(.61,-.43,'brass'),(.51,-.54,'dark'),(.43,-.63,'hot')]:
            ring((0,y,0),r,.07,m,(90,0,0))
        orb((0,-.62,0),.382,'glass')
        for s in (-1,1):
            for j in (-1,1): box((s*.97,0,j*.41),(.7,.56,.17),'silver',(0,s*j*20,0))
    elif key=='pulsar':
        cage(6,.68,'pink','red')
        for z in (-1,1):
            cone((0,0,1.13*z),.04 if z<0 else .25,.25 if z<0 else .04,.76,'pink')
        ring((0,0,0),1.03,.047,'gold',(12,5,0))
    elif key=='gravity':
        pedestal('cyan')
        for i in range(3):
            ring((0,0,.44),.79-i*.15,.07,['silver','brass','cyan'][i],(50+30*i,30*i,28*i))
        orb((0,0,.44),.32,'dark')
    elif key=='atlas':
        for a in angles(4,45):
            rod(polar(1.22,a,-.77),polar(.72,a,.67),.16,'ivory',6)
            orb(polar(.72,a,.67),.19,'brass')
        for z in (-.65,.5): band(z,.86,'cyan',6)
        orb((0,0,.27),.74,'blue')
        ring((0,0,.32),.74,.029,'mint',(20,30,0))
    elif key=='anchor':
        cyl((0,0,0),.21,2.4,'steel',sides=8)
        for a in angles(3):
            p=polar(.91,a,-.69)
            rod((0,0,-1.12),p,.133,'gold')
            rod(p,polar(1.2,a,.06),.11,'silver')
            orb(p,.151,'hot')
        ring((0,0,.69),.57,.083,'dark')
        ring((0,0,.8),.53,.029,'hot')
    elif key=='medusa':
        orb((0,0,.56),(1,1,.63),'glass')
        for a in angles(9):
            middle=polar(.78,a+15,-.55)
            tip=polar(1.16,a,-1.17+.22*cos(radians(3*a)))
            rod(polar(.63,a,.44),middle,.062,'silver')
            rod(middle,tip,.04,'gold')
            orb(tip,.086,'lilac')
        band(.35,.91,'lilac',9)
    elif key=='stellar':
        crown(12,.24,.91,-7,'hot','gold')
        orb((0,0,0),.55,'hot')
        ring((0,0,0),.61,.05,'silver',(72,5,15))
    elif key=='phoenix':
        for s in (-1,1):
            for j in range(5):
                x=s*(.27+.21*j)
                box((x,.14*j,.11*j),(.185,.32,1.5-.12*j),'copper',(20,18*s,0))
                orb((x+.17*s,.14*j-.14,.68+.052*j),.083,'hot')
        cone((0,0,.1),.18,.036,1.91,'gold',sides=6)
        ring((0,0,.43),.67,.06,'hot',(90,0,0))
    elif key=='mantle':
        for i in range(4):
            z= -.6+i*.31
            cone((0,0,z),1.15-.16*i,.91-.16*i,.24,'copper' if i%2 else 'dark',sides=9)
            ring((0,0,z-.12),1.13-.16*i,.024,'hot')
        orb((0,0,.57),.39,'gold')
    elif key=='cobalt':
        for a in angles(6):
            cyl(polar(.76,a,0),.27,1.01,'blue',sides=6)
            cone(polar(.76,a,.71),.27,.06,.42,'silver',sides=6)
            ring(polar(.76,a,-.3),.253,.046,'cyan')
        cyl((0,0,0),.49,1.5,'steel',sides=6)
        lens(.85,.47,'cyan')
    elif key=='comet':
        orb((.7,0,.25),.64,'glass')
        for a in angles(7):
            y,z,_=polar(.53,a)
            rod((.7,y,z+.25),(-1.2-.32*cos(a),y*.4,z*.4-.24),.069,'gold' if a<180 else 'silver')
        ring((.34,0,.16),.58,.058,'mint',(0,80,0))
    elif key=='quasar':
        coils(3,'cyan',-1.3,1.3,.27,.72,.044,.37)
        for z in (-.42,0,.42): band(z,1.07-abs(z),'cyan',5)
        orb((0,0,0),.47,'ice')
    elif key=='temporal':
        for s in (-1,1):
            cone((0,0,s*.46),.7 if s<0 else .072,.072 if s<0 else .7,.91,'glass')
            cyl((0,0,s),.83,.19,'gold',sides=10)
        for a in angles(3): rod(polar(.74,a,-1),polar(.74,a,1),.055,'dark')
        ring((0,0,0),.2,.03,'ice')
        orb((0,0,0),.12,'hot')
    elif key=='vortex':
        coils(3,'silver',-.68,.64,.23,1.36,.064,1.02)
        coils(2,'lilac',-.73,.63,.23,1,.024,1.02)
        cyl((0,0,-.67),.48,.36,'dark')
        orb((0,0,-.33),.31,'lilac')
    else: raise KeyError(key)

def build(key):
    if key in ['scanner','navigator','comm1','comm2','comm','neutron','sensors']:
        instrument(key)
    elif key in ['gate','portal','stargate','teleporter']: gateways(key)
    elif key in ('multiphase', 'hyper6'): field(key)
    else:
        try: emitters(key)
        except KeyError: field(key)

def shield(key):
    if key=='shield1':
        pedestal('cyan')
        orb((0,0,0),(.83,.83,.66),'glass')
        ring((0,0,-.22),.84,.045,'cyan')
        ring((0,0,0),.85,.04,'gold',(85,0,0))
    elif key=='shield3':
        cage(3,.48,'mint')
        for a in angles(3):
            box(polar(.77,a),(.17,.71,.96),'blue',(0,0,a))
            box(polar(.87,a),(.04,.58,.12),'mint',(0,0,a))
        lens(.68,.52,'mint')
    elif key=='shield5':
        orb((0,0,0),.77,'glass')
        for a in angles(5):
            p=polar(.81,a,.03)
            cyl(p,.49,.15,'silver',(0,90,a),6)
            cyl(polar(.91,a,.03),.38,.11,'blue',(0,90,a),6)
            cyl(polar(.98,a,.03),.18,.06,'ice',(0,90,a),6)
        for z in (-.57,.57): ring((0,0,z),.67,.083,'gold')
    elif key=='shield7':
        for i in range(7):
            a=i*360/7
            cone(polar(.89,a),.19,.12,1.37,'ivory',(21,15,a),6)
            orb(polar(.86,a+9,-.62),.12,'lilac')
        band(.1,.8,'lilac',7)
        cone((0,0,0),.49,.09,1.96,'violet',sides=7)
        orb((0,0,.97),.13,'pink')
    elif key=='shield10':
        orb((0,0,0),.72,'gold')
        for a in angles(5):
            ring((0,0,0),1.12,.061,'silver',(90,0,a))
            for z in (-.5,.5):
                p=polar(.96,a+36,z)
                cyl(p,.28,.13,'dark',(0,90-50*z,a+36),5)
                orb(polar(1.02,a+36,z*1.08),.11,'hot')
        band(0,1.29,'hot',10)
    elif key=='hard':
        for i in range(3):
            for j in range(3):
                x=(i-1)*.72
                z=(j-1)*.71
                box((x,.24*abs(x),z),(.685,.46,.69),'gold' if i==j==1 else 'silver',(0,0,18*x),.09)
                box((x,-.24+.24*abs(x),z),(.46,.052,.45),'dark',(0,0,18*x))
                box((x,-.28+.24*abs(x),z),(.33,.025,.085),'hot',(0,0,18*x))
    elif key=='multiphase':
        for i in range(3):
            z=(i-1)*.52
            cyl((0,0,z),1.03,.21,'steel',sides=8)
            ring((0,0,z+.09),.86,.045,['mint','lilac','cyan'][i])
            for a in angles(4,30*i):
                box(polar(.98,a,z),(.24,.36,.44),'gold',(0,0,a))
        lens(.84,.53,'lilac')
    elif key in ['radiation','flux','barrier']:
        orb((0,0,0),.72,'blue')
        ring((0,0,0),.72,.034,'ivory',(19,14,0))
        ring((0,0,0),.74,.026,'green',(-4,19,0))
        if key=='radiation':
            for a in angles(3):
                ring((0,0,0),.98,.045,'hot',(65,0,a))
            for i in range(3):
                rod((-1.45,i*.4-.4,1.19),(-.82,i*.4-.4,.55),.03,'hot')
        if key=='flux':
            for i in range(7):
                h=.27*(i-3)
                ring((0,0,h),(1.2-h*h)**.5,.022,'mint')
            for z in (-1.1,1.1):
                cyl((0,0,z),.47,.32,'brass',sides=6)
                ring((0,0,z),.45,.063,'dark')
        if key=='barrier':
            for dz in (-1,1):
                for a in angles(6):
                    p=polar(1,a,.52*dz)
                    for q in [polar(1,a+60,.52*dz),polar(1,a,-.52*dz),(0,0,dz*1.17)]:
                        rod(p,q,.024,'cyan')
                    orb(p,.105,'silver')
    else: raise KeyError(key)

def field(key):
    if key in ['shield1','shield3','shield5','shield7','shield10','hard','multiphase','radiation','flux','barrier']:
        shield(key)
    elif key=='ember':
        pedestal('hot')
        for a in angles(7):
            cone(polar(.68,a,.21),.25,.07,1.04,'copper',(0,25,a),6)
        orb((0,0,.49),.55,'hot')
        ring((0,0,.52),.72,.062,'dark')
    elif key=='mirage':
        for i in range(5):
            a=i*15
            box((i*.37-.74,0,0),(.11,1.29,1.68),'glass',(-14,0,a))
            for z in (-.84,.84):
                box((i*.37-.74,z*.25,z),(.16,1.34,.09),'gold',(-14,0,a))
        rod((-.97,-.26,-.84),(.93,-.26,-.84),.095,'cyan')
    elif key=='stabilizer':
        for a in angles(3):
            p=polar(.87,a)
            rod((0,0,0),p,.14,'gold')
            cyl(p,.53,.45,'dark')
            ring(polar(.87,a,.2),.45,.065,'silver')
            orb(polar(.87,a,.2),.26,'glass')
        lens(.33,.41,'mint')
    elif key=='tensor':
        nodes = [polar(1,a,-.7) for a in angles(3)]+[(0,0,1.15)]
        for i,p in enumerate(nodes):
            orb(p,.23,'gold')
            for q in nodes[:i]: rod(p,q,.066,'silver')
            rod(p,(0,0,-.09),.032,'lilac')
        orb((0,0,-.09),.36,'violet')
    elif key=='haloG':
        coils(2,'gold',-1,1,.48,1.25,.092)
        for i in range(10):
            p,q=[polar(.48,45*i+a,i/5-1) for a in [0,180]]
            rod(p,q,.035,'cyan')
        for z in (-1,1): cyl((0,0,z),.68,.14,'dark',sides=8)
    elif key=='warp':
        for z in (-.69,.69):
            crown(5,.25,1.01,-z*50,'pink','copper',z)
            ring((0,0,z),.72,.08,'dark')
        cyl((0,0,0),.29,1.68,'silver')
        coils(1,'pink',-.59,.59,.55,2,.047)
    elif key=='stealth':
        for z in [-.21,0,.21]:
            cone((0,0,z),1.3-.86*z,.72,.18,'black',sides=3)
        for a in angles(3): rod((0,0,.39),polar(.96,a,.21),.026,'silver')
        orb((0,0,.37),(.23,.23,.065),'pink')
    elif key=='gossamer':
        for a in angles(8):
            p=polar(1.22,a,.48)
            rod((0,0,-.53),p,.034,'silver')
            for i in range(1,5):
                z=-.53+.25*i
                rod(polar(.30*i,a,z),polar(.30*i,a+45,z),.018,'cyan' if i==4 else 'brass')
        cone((0,0,-.53),.27,.14,.76,'blue')
    elif key=='shadow':
        for i in range(6):
            p=polar(.57,i*60,.04)
            box(p,(.37,.64,1.52),'black',(28,10,i*60))
            box(polar(.74,i*60,.04),(.052,.26,.9),'violet',(28,10,i*60))
        orb((0,0,.65),.38,'lilac')
    elif key=='lightning':
        pedestal('ice')
        for s in (-1,1):
            x=.56*s
            cyl((x,0,.21),.096,1.38,'gold')
            for z in range(5):ring((x,0,z*.15),.18,.047,'silver')
            orb((x,0,.92),.27,'steel')
        path=[(-.43,0,.96),(-.14,0,1.13),(.03,0,.81),(.23,0,1.06),(.43,0,.96)]
        for a,b in zip(path,path[1:]): rod(a,b,.043,'ice')
    elif key=='spectrum':
        cone((0,0,0),.67,.67,1.29,'glass',sides=3)
        for z in [-.69,.69]:cyl((0,0,z),.75,.095,'gold',sides=3)
        for i,color in enumerate(('pink','hot','lime','mint','cyan','lilac')):
            rod((.14,0,0),(1.24,-.36,.34*(i-2.5)),.045,color)
        rod((-1.28,0,0),(-.14,0,0),.084,'ice')
    elif key=='tempest':
        for a in angles(5):
            for i in range(3):
                box(polar(.44+.26*i,a+i*19,.16*i),(.4,.19,.31),'silver' if i!=1 else 'blue',(0,0,a+52+i*19))
        orb((0,0,.23),.41,'cyan')
        cone((0,0,-.42),.23,.71,.71,'dark')
    elif key=='singularity':
        orb((0,0,0),.59,'black')
        for i in range(4):
            ring((0,0,0),.74+i*.16,.034,'hot' if i<2 else 'copper',(i*9,14,0))
        ring((0,0,0),1.38,.067,'steel',(80,10,0))
    elif key=='equinox':
        for s,m in ((-1,'hot'),(1,'cyan')):
            p=polar(.63,90-90*s,.27*s)
            orb(p,.39,m)
            ring(p,.54,.062,'silver',(90,0,12))
        ring((0,0,0),1.36,.095,'brass',(75,-22,0))
        rod((0,0,-1.4),(0,0,1.4),.065,'dark')
    elif key=='cloak':
        for a in angles(10):
            cone(polar(.83,a,-.1),.31,.16,1.43,'glass' if a%72 else 'steel',(0,-18,a),5)
        band(.62,.64,'lilac',5)
        lens(.78,.49,'lilac')
    elif key=='stasis':
        cage(4,1,'cyan','ivory')
        for i in range(4):
            ring((0,0,.42*i-.63),.61,.025,'cyan')
        orb((0,0,0),(.58,.58,.94),'glass')
    elif key=='arc':
        for i in range(15):
            a=i*12
            x,z,_=polar(1,a)
            box((x,0,z),(.37,.43,.19),'copper' if i%2 else 'ivory',(0,-a,0))
        for z in (0,.14):
            rod((-1,0,z),(1,0,z),.031,'hot')
        cone((0,0,-.25),.34,.12,.84,'dark')
    elif key=='displacement':
        for i in (-1,0,1):
            p=(i*.67,i*.18,i*.23)
            ring(p,.91,.076,'silver',(0,90,0))
            ring(p,.81,.027,'mint',(0,90,0))
            orb(p,.25,'glass')
        rod((-.91,-.22,-.31),(.91,.22,.31),.073,'gold')
    elif key=='nullifier':
        for a in angles(4):
            p=polar(.88,a)
            cone(p,.41,.15,1.2,'steel',(0,-90,a))
            ring(p,.37,.039,'pink',(0,90,a))
        orb((0,0,0),.34,'dark')
        ring((0,0,0),.46,.025,'pink',(75,0,0))
    elif key=='phase':
        for i in range(4):
            box((0,.45*i-.67,.13*i),(1.3,.1,1.22),'glass',(0,45,0))
            for side in (-1,1):
                box((.46*side,.45*i-.67,.48+.13*i),(.11,.16,1.33),'silver',(0,45*side,0))
        ring((0,0,0),1.22,.034,'lilac',(0,42,0))
    elif key=='hyper6':
        for i in range(6):
            ring((0,0,0),1.24,.024,'gold',(63,0,i*30))
            orb(polar(1.24,i*30),.125,'cyan')
        orb((0,0,0),.51,'glass')
        orb((0,0,0),.24,'ice')
    elif key=='hyper7':
        for a in angles(8):
            p=polar(1.08,a)
            rod((0,0,1.4),p,.049,'silver')
            rod((0,0,-1.4),p,.049,'gold')
            orb(p,.112,'lilac')
        for z in (-.4,0,.4):ring((0,0,z),.82-abs(z),.065,'violet')
        orb((0,0,0),.48,'lilac')
    elif key=='ray':
        for a in angles(3):
            cone(polar(.34,a),.17,.039,2.47,'brass',(0,9,a),5)
        for z in (-.86,-.47,-.29):ring((0,0,z),.48,.067,'gold')
        cyl((0,0,0),.14,2.78,'hot')
    elif key=='damper':
        for i in range(7):
            box((0,0,i*.24-.72),(1.6,1.22,.135),'gold' if i%2 else 'dark',(0,0,i*20))
        orb((0,0,.81),.23,'mint')
    elif key=='reflection':
        for a in angles(6):
            cyl(polar(.72,a),.43,.26,'gold',(0,-33,a),6)
            cyl(polar(.62,a,.17),.33,.083,'glass',(0,-33,a),6)
        lens(.18,.42,'mint')
    elif key=='quantum':
        for a in angles(8):
            z=.36 if a%90 else -.36
            box(polar(.65,a,z),(.28,.47,.87),'brass',(0,31*z,a))
        orb((0,0,0),.56,'mint')
        ring((0,0,0),1.17,.03,'gold',(31,17,0))
    elif key=='particle':
        ring((0,0,0),1.08,.21,'gold',(72,0,0))
        for a in angles(9):
            x,z,_=polar(1.08,a)
            orb((x,-.31*z-.19,z*.95),.13,'mint')
        for y in (-.39,.49):
            ring((0,y,0),.68,.047,'silver',(72,0,0))
    elif key=='spatial':
        for i in range(6):
            z=i*.26-.74
            ring((0,0,z),.38+.14*i,.061,'brass' if i%2 else 'mint')
        for a in angles(3):rod(polar(.34,a,-.95),polar(1.19,a,.69),.081,'black')
        orb((0,0,-.4),.35,'glass')
    elif key=='xentronium':
        for i in range(-3,4):
            for j in range(-3,4):
                box((i*.29,j*.29,0),(.31,.26,.48),'ivory' if (i+j)%2 else 'brass',
                    (0,0,90 if (i+j)%2 else 0),.055)
        box((0,0,-.31),(2.08,2.08,.074),'mint')
        box((0,0,-.46),(2.1,2.1,.18),'black')
    elif key=='blackhole':
        for a in angles(4):
            rod((0,0,0),polar(1.19,a,.31),.15,'dark')
            cone(polar(1.12,a),.13,.37,1.19,'gold',sides=5)
            orb(polar(1.12,a,.63),.16,'mint')
        orb((0,0,0),.54,'black')
        ring((0,0,0),.64,.045,'mint',(72,0,0))
    else: raise KeyError(key)

