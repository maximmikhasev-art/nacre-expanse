"""Industrial, power and materials studies for the Nacre Expanse gallery."""
from math import sin, cos, radians, sqrt
from model import *

UPRIGHT = (90, 0, 0)
ACROSS = (0, 90, 0)
BOTH = (-1, 1)


def radial(a, r, z=0):
    return (r * cos(radians(a)), r * sin(radians(a)), z)


def angles(count, offset=0):
    return [offset + 360 * i / count for i in range(count)]


def blade(a, r, z, size, material, pitch=0):
    box(radial(a, r, z), size, material, (0, pitch, a))


def drum(x, y, h, r, depth, outer, light, sides=16):
    cyl((x,y,h), r, depth, outer, sides=sides)
    for s in BOTH:
        cyl((x,y,h + s * depth * .47), r * 1.05, depth * .12, 'dark', sides=sides)
        cyl((x,y,h + s * depth * .365), r * 1.02, depth * .048, light, sides=sides)
    cyl((x,y,h + depth * .54), r * .67, .042, 'silver', sides=sides)


def tower(x, y, floor, radius, height, shell='ivory', light='cyan', sides=8):
    cone((x,y,floor + height * .5),radius, radius*.81,height,shell,sides=sides)
    for h in (.48, .75):
        cyl((x,y,floor+height*h),radius*(1.05-.22*h),height*.13,'dark',sides=sides)
        cyl((x,y,floor+height*h),radius*(1.07-.22*h),height*.05,light,sides=sides)
    cyl((x,y,floor + height), radius * .65, .08, 'steel', sides=sides)


def planet_base(sides=12, material='steel'):
    cone((0,0,-.72),1.32,1.5,.34,'dark',sides=sides)
    cyl((0,0,-.56),1.48,.07,'hot',sides=sides)
    cyl((0,0,-.48),1.53,.14,material,sides=sides)
    for a in angles(sides):
        blade(a,1.37,-.42,(.2,.09,.04),'black')


def habitats(key):
    if key == 'engineering':
        planet_base(8)
        cyl((0,0,-.27),.92,.29,'ivory')
        orb((0,0,-.08),(.85,.85,.74),'glass')
        for a in angles(6):
            blade(a,.99,-.22,(.83,.47,.42),'silver')
            blade(a,1.3,-.17,(.23,.51,.29),'orange')
            blade(a,.93,.055,(.59,.115,.08),'cyan')
            rod(radial(a,.80,0),radial(a,.2,.61),.044,'brass')
        ring((0,0,.60),.21,.065,'ivory')
        tower(-.6,.86,-.36,.24,1.36)
        cyl((-.6,.86,1.24),.028,.55,'silver')
        orb((-.6,.86,1.52),.054,'hot')
    elif key == 'starbase':
        cone((0,0,-.18),.14,.56,1.88,'silver',sides=10)
        drum(0,0,.6,.46,1,'steel','cyan')
        ring((0,0,.11),1.21,.21,'ivory')
        ring((0,0,.13),1.41,.045,'cyan')
        for a in angles(6,15):
            blade(a,.89,.12,(1.43,.25,.22),'dark')
            blade(a,1.19,.17,(.6,.35,.49),'copper')
            blade(a,.7,.27,(.76,.095,.085),'silver')
        for a in angles(3):
            rod(radial(a,.28,.78),radial(a,.28,1.50),.036,'silver')
            orb(radial(a,.28,1.50),.058,'hot')
    elif key == 'marine':
        planet_base(6)
        for s in BOTH:
            for y in (-.42,.48):
                box((s*.72,y,-.10),(.77,.88,.76),'steel')
                box((s*.72,y,.26),(.74,.81,.13),'ivory')
                box((s*.72,y,.338),(.13,.78,.04),'red')
            box((s*.72,-.87,-.05),(.69,.053,.105),'cyan')
        box((0,0,.03),(.79,2.15,.94),'dark')
        box((0,-1.12,-.1),(.5,.12,.67),'silver')
        box((0,-1.19,.19),(.46,.06,.07),'hot')
        tower(0,.51,.4,.5,.78,'red','ice',6)
        for n in range(4):
            box((0,-.82+.24*n,.54),(.68,.1,.11),'silver')
    elif key == 'port':
        planet_base()
        for n in range(3):
            x,y,z=radial(120*n-60,.76)
            cyl((x,y,-.18),.63,.40,'black',sides=10)
            cyl((x,y,.02),.62,.09,'ivory',sides=10)
            ring((x,y,.082),.44,.033,'hot')
            cyl((x,y,.09),.31,.03,'steel')
        tower(-.72,.66,-.42,.26,1.68,'silver','ice')
        cone((-.72,.66,1.05),.3,.47,.36,'dark',sides=8)
        cyl((-.72,.66,1.21),.48,.10,'cyan',sides=8)
        cyl((-.72,.66,1.31),.52,.11,'silver',sides=8)
        for n in range(5):
            box((.3,.47+n*.17,-.36),(.72,.08,.11),'ice')
    elif key == 'barracks':
        planet_base(8)
        box((0,.12,.02),(2.14,1.59,.92),'dark')
        for x in (-.63,0,.63):
            box((x,-.66,-.01),(.56,.16,.77),'steel')
            for k in range(5):
                box((x,-.78,.22-.12*k),(.51,.09,.055),'black')
            box((x,-.81,.31),(.47,.11,.075),'hot')
            box((x,-.01,.47),(.59,1.65,.23),'brass')
        for s in BOTH:
            tower(s*1.03,-.26,-.45,.29,1.36,'steel','hot',5)
        box((0,.58,.84),(1.26,.46,.61),'black')
        box((0,.33,.9),(1,.08,.17),'cyan')
        box((0,.62,1.19),(1.41,.66,.10),'ivory')
    elif key == 'ecology':
        planet_base(12,'green')
        for a,h in zip(angles(9),[1.1,1.56,.74,1.94,1.37,1.05,.74,.42,.69]):
            x,y,_=radial(a,.98)
            tower(x,y,-.38,.26,h,'ivory','mint',6)
            orb((x,y,h-.30),(.17,.17,.13),'green')
        tower(0,0,-.37,.39,2.32,'glass','cyan')
        ring((0,0,.45),.72,.057,'gold')
        for a in angles(3):
            rod(radial(a,.26,.43),radial(a,.97,.51),.048,'gold')
    else:
        raise KeyError(key)


def shipyard(key):
    if key in ('reinforced','heavy'):
        if key == 'reinforced':
            for i in range(6):
                x=(i-2.5)*.45
                size=1-.085*abs(i-2.5)
                cyl((x,0,0),size,.48,'steel',ACROSS,8)
                cyl((x-.18,0,0),size+.095,.086,'ivory',ACROSS,8)
                for y in BOTH:
                    box((x,y*.61*size,.64*size),(.32,.22,.25),'brass',(45,0,0))
            for z in BOTH:
                box((0,-.82,z*.18),(2.52,.13,.11),'silver')
            cyl((1.365,0,0),.59,.12,'black',ACROSS,8)
            ring((1.44,0,0),.39,.047,'cyan',ACROSS)
        else:
            for layer in range(3):
                box((0,.22*layer,-.31+layer*.1),(2.5-layer*.17,1.88,.21),'steel' if layer!=1 else 'orange')
            for i in range(3):
                for j in range(2):
                    x,y=(i-1)*.74,(j-.5)*.86+.38
                    box((x,y,.24),(.72,.82,.45),'dark')
                    box((x,y,.51),(.55,.74,.17),'brass')
                    for s in BOTH:
                        cyl((x+.17*s,y,.61),.056,.025,'silver',sides=6)
    elif key in ('pods','troopPods','survivalPods'):
        if key=='pods':
            cyl((0,0,0),.51,2.29,'dark',ACROSS,10)
            for a in angles(4,45):
                y,z,_=radial(a,.81)
                cyl((.2,y,z),.36,1.75,'ivory',ACROSS,8)
                for x,mat in [(-.45,'steel'),(.66,'orange')]:
                    cyl((x,y,z),.385,.2,mat,ACROSS,8)
                cone((1.18,y,z),.35,.19,.3,'dark',ACROSS,8)
                cyl((1.34,y,z),.15,.052,'cyan',ACROSS)
            ring((1.15,0,0),.31,.06,'hot',ACROSS)
        elif key=='troopPods':
            for y in (-.48,.48):
                cyl((0,y,0),.48,2.18,'steel',ACROSS,12)
                for x in (-.95,0,.95):
                    cyl((x,y,0),.54,.12,'ivory',ACROSS,12)
                for i in range(6):
                    box(((i-2.5)*.3,y-.43,.15),(.18,.095,.21),'ice')
                cyl((1.11,y,0),.31,.13,'black',ACROSS,8)
                ring((1.19,y,0),.24,.037,'hot',ACROSS)
            box((0,0,.39),(2.42,.33,.31),'red')
        else:
            for x,y,h in [(-.79,.24,.08),(0,-.37,-.23),(.76,.26,.14)]:
                orb((x,y,h),(.46,.46,.82),'ivory')
                cyl((x,y,h-.25),.46,.37,'orange')
                orb((x,y-.35,h+.18),(.32,.14,.37),'glass')
                ring((x,y,h-.45),.4,.061,'dark')
                ring((x,y,h+.62),.31,.052,'red')
                orb((x,y,h+.83),.087,'hot')
    elif key in ('battlestation','fortress'):
        if key=='battlestation':
            drum(0,0,.03,.88,.73,'steel','hot',8)
            cone((0,0,-.67),.25,.74,.69,'dark',sides=8)
            tower(0,0,.34,.39,.73,'silver','hot',8)
            for a in angles(4,15):
                blade(a,1.05,0,(.96,.37,.28),'brass')
                drum(*radial(a,1.24),.39,.94,'ivory','hot',6)
                blade(a,1.23,.59,(.31,.31,.17),'dark')
        else:
            orb((0,0,0),1,'black')
            for z in (-.67,.67):
                cyl((0,0,z),.81,.27,'ivory',sides=10)
                ring((0,0,z*.74),.866,.047,'pink')
            for a in angles(8):
                blade(a,1,0,(.72,.46,.86),'steel')
                blade(a,1.35,0,(.18,.4,.6),'gold')
                for s in BOTH:
                    blade(a,.91,.65*s,(.41,.42,.56),'ivory',23*s)
            tower(0,0,.66,.48,.95,'dark','cyan',8)
            cone((0,0,-1.16),.09,.57,.86,'copper',sides=8)
    elif key in ('titan','doom'):
        if key=='titan':
            for i in range(8):
                x=-1.4+i*.39
                r=.74-abs(i-2)*.083
                cyl((x,0,0),r,.37,'steel',ACROSS,8)
                for s in BOTH:
                    box((x,s*r*.91,.14),(.38,.34,.47),'ivory',(s*22,0,0))
            for s in BOTH:
                box((-.16,s*.73,-.07),(2.35,.39,.28),'brass',(0,0,-s*10))
                for z in (-.22,.22):
                    cyl((-.71,s*.78,z),.22,.92,'dark',ACROSS,8)
                    cyl((-.27,s*.78,z),.17,.14,'cyan',ACROSS)
            tower(-.59,0,.53,.29,.51,'ivory','cyan')
            box((.36,0,.47),(1.2,.24,.13),'hot',(0,11,0))
        else:
            orb((0,0,0),(1.46,1.1,.78),'steel')
            for i in range(7):
                x=-1.2+.4*i
                r=1.26-.079*(i-3)**2
                for s in BOTH:
                    box((x,s*r*.76,.08),(.33,.64,.61),'dark',(s*18,0,0))
                    box((x,s*r*.8,.41),(.3,.56,.19),'gold')
                    box((x,s*(r*.76+.34),.12),(.29,.04,.085),'pink')
            for x,h in [(-.63,.61),(0,1.01),(.63,.61)]:
                tower(x,0,.58,.31,h,'ivory','cyan',6)
    elif key in ('planet','hyper0'):
        if key=='planet':
            orb((0,0,0),.91,'blue')
            ring((0,0,0),1.28,.105,'silver')
            for a in angles(10):
                blade(a,1.29,0,(.28,.28,.31),'brass')
                rod(radial(a,1.24),radial(a,.935),.038,'cyan')
            for a in angles(6):
                rod(radial(a,1.25),radial(a,.81,.85),.037,'steel')
                rod(radial(a,.81,.85),(0,0,1.26),.037,'steel')
            ring((0,0,.85),.81,.035,'orange')
            orb((0,0,1.25),.13,'hot')
        else:
            orb((0,0,0),.51,'hot')
            ring((0,0,0),.84,.052,'dark',UPRIGHT)
            for a in angles(10):
                ring((0,0,0),1.28,.029,'gold',(90,0,a/2))
            for i in range(-2,3):
                r=sqrt(1.65-(.45*i)**2)
                for a in angles(14,i*5):
                    if 190<a%360<295 and abs(i)<2:
                        continue
                    blade(a,r,.45*i,(.13,.37*r,.35),'ivory' if i%2 else 'blue',-i*21)
    else:
        raise KeyError(key)


def manufacturing(key):
    if key in ('factory','robotic','mine','foundry','waste'):
        planet_base(8)
    if key=='factory':
        box((-.16,.1,-.03),(2.06,1.59,.79),'steel')
        for i in (-1,0,1):
            box((i*.6-.15,-.04,.54),(.57,1.54,.24),'ivory',(0,-23,0))
            box((i*.6-.1,-.74,.02),(.41,.17,.41),'dark')
            box((i*.6-.1,-.84,.13),(.4,.03,.07),'hot')
        for x in (-.88,-.42):
            drum(x,.48,.87,.18,1.35,'silver','hot')
        for i in range(6):
            box((1,.55-.23*i,.16),(.47,.16,.28),'orange')
    elif key in ('robotic','repair','damageControl'):
        if key=='robotic':
            cyl((0,0,-.24),.54,.25,'silver',sides=6)
            ring((0,0,-.09),.39,.056,'hot')
            orb((0,0,.24),.29,'steel')
            for a in angles(3,20):
                p,q,t=radial(a,1,-.4),radial(a,1.22,.81),radial(a,.48,.67)
                rod(p,q,.19,'orange')
                rod(q,t,.122,'silver')
                for point in [p,q,t]:
                    orb(point,.20,'dark')
                rod(t,(0,0,.24),.046,'cyan')
        else:
            emergency=key=='damageControl'
            if emergency:
                drum(0,0,.18,.55,1.51,'ivory','hot',8)
                orb((0,0,1.09),.31,'red')
            else:
                orb((0,0,0),(.71,.71,.51),'steel')
                ring((0,0,0),.68,.10,'mint')
                orb((0,0,.19),.47,'ivory')
                orb((0,-.59,.22),.21,'glass')
            for a in angles(4 if emergency else 6,35):
                knee=radial(a,1.21,.4)
                tip=radial(a,1 if emergency else 1.58,-.51)
                rod(radial(a,.36,-.04),knee,.104,'red' if emergency else 'gold')
                rod(knee,tip,.083,'ivory')
                orb(knee,.16,'dark')
                orb(tip,.12,'hot' if emergency else 'mint')
                for s in BOTH:
                    rod(tip,radial(a+s*6,1.1 if emergency else 1.45,-.81),.052,'steel')
    elif key in ('mine','foundry'):
        deep=key=='foundry'
        cyl((0,0,-.37),.83,.23,'dark')
        for i in range(5):
            ring((0,0,-.31+i*.07),.75-i*.105,.065,'hot' if deep else 'brass')
        if deep:
            for a in angles(3,40):
                rod(radial(a,1.14,-.38),radial(a,.36,1.44),.15,'brass')
                rod(radial(a,1.34,-.38),radial(a,.56,1.44),.053,'hot')
            drum(0,0,1.41,.6,.38,'black','hot')
            cone((0,0,.61),.08,.37,1.29,'hot')
        else:
            for x in BOTH:
                tower(.81*x,0,-.45,.28,1.64,'brass','hot',6)
            box((0,0,1.18),(2.16,.46,.24),'orange')
            cyl((0,0,.79),.12,1.03,'steel')
            for i in range(6):
                cyl((0,0,.62-.12*i),.42-.053*i,.12,'silver',(0,16,0),8)
            for a in range(7):
                orb((.21*a-.64,-.97,-.21),.16+.056*sin(a),'copper')
    elif key=='waste':
        for a in angles(6):
            x,y,_=radial(a,.98)
            drum(x,y,.06,.32,.98,'brass','lime')
        cyl((0,0,.26),.62,1.31,'steel',sides=8)
        for h in (.21,.51,.81):
            ring((0,0,h),.63,.046,'orange')
        cone((0,0,1),.7,.38,.2,'dark',sides=8)
        cyl((0,0,1.09),.26,.14,'lime')
    elif key=='recycler':
        drum(0,0,-.65,1.19,.39,'steel','mint',10)
        ring((0,0,-.34),1.04,.14,'silver')
        for a in angles(12):
            blade(a,.93,.06,(.15,.28,.96),'green',-20)
            blade(a,.56,-.12,(.49,.15,.27),'dark',-28)
        ring((0,0,.55),1.13,.071,'mint')
        ring((0,0,.65),1.16,.093,'gold')
        for i in range(9):
            box(radial(i*128,.32,i*.13-.27),(.27,.22,.18),'copper',(25,20,i*31))
    else:
        raise KeyError(key)


def optics(key):
    if key=='prism':
        cyl((0,0,-.78),1.17,.31,'brass',sides=3)
        for a in angles(3):
            blade(a,.83,0,(.15,.25,1.61),'silver')
            rod(radial(a,.58,-.63),radial(a,.58,.68),.05,'cyan')
        cone((0,0,.06),.78,.32,1.53,'glass',sides=3)
        cone((0,0,1),.31,.01,.39,'lilac',sides=3)
    elif key=='beacon':
        cone((0,0,-.74),.87,.35,.81,'dark',sides=8)
        for i in range(4):
            cyl((0,0,-.87+i*.19),.71-i*.104,.067,'gold')
        cyl((0,0,.26),.145,1.43,'ice')
        for a in angles(3):
            rod(radial(a,.28,-.41),radial(a,.28,.93),.048,'copper')
        for i in range(3):
            ring((0,0,.19+i*.38),.48+i*.27,.054,'cyan')
        orb((0,0,.98),.25,'silver')
    elif key in ('falcon','swift','harrier'):
        # Each airfoil has its own flight profile, vane geometry and intake.
        rim={'falcon':'copper','swift':'blue','harrier':'ivory'}[key]
        lens={'falcon':'hot','swift':'cyan','harrier':'pink'}[key]
        orb((0,0,0),(.35,.91,.39),'dark')
        orb((0,-.76,.08),(.24,.37,.19),lens)
        for s in BOTH:
            if key=='falcon':
                for i in range(6):
                    box((s*(.4+.187*i),i*.14,.03*i),(.27,1.18-i*.08,.18),rim if i%2 else 'silver',(0,-s*6,s*13))
                box((s*.76,-.04,.22),(1.42,.16,.19),'gold',(0,-s*5,s*37))
            elif key=='swift':
                box((s*.8,.23,0),(.41,2.12,.19),rim,(0,0,-s*38))
                box((s*.82,.07,.06),(.11,2.24,.17),lens,(0,0,-s*38))
                cone((s*.32,.79,0),.13,.014,1.72,'silver',(-90,0,0))
            else:
                box((s*.81,0,0),(1.41,.36,.27),'steel')
                for y in (-.48,.48):
                    cyl((s*1.12,y,.17),.38,.38,rim)
                    ring((s*1.12,y,.38),.28,.057,lens)
                    cyl((s*1.12,y,.37),.18,.061,'dark')
    elif key=='oriel':
        cyl((0,0,-.75),.85,.25,'steel',sides=6)
        for a in angles(6):
            blade(a,.68,.03,(.16,.57,1.46),'glass')
            rod(radial(a+30,.8,-.68),radial(a+30,.8,.82),.056,'gold')
        cone((0,0,.9),.97,.23,.41,'ivory',sides=6)
        orb((0,0,.12),.55,'hot')
        orb((0,0,1.27),.18,'hot')
    elif key=='swarm':
        for i in range(13):
            x,y,z=radial(i*137,.35+sqrt(i)*.29,.65*sin(i*2))
            orb((x,y,z),(.17,.26,.14),'gold')
            for s in BOTH:
                box((x+s*.26,y,z+.1),(.34,.14,.061),'silver',(0,-s*31,0))
            orb((x,y-.21,z),.089,'cyan')
    elif key=='horizon':
        cyl((0,0,-.46),.73,.54,'dark',sides=10)
        orb((0,0,-.13),.61,'glass')
        for a in angles(18):
            blade(a,1.08,0,(.89,.26,.13),'silver' if a%3 else 'brass',-18)
        ring((0,0,.21),1.42,.048,'hot')
        ring((0,0,.26),.79,.037,'ice')
    elif key=='alba':
        for a in angles(8):
            orb(radial(a,.71,.13),(.77,.21,.21),'ivory',(0,-16,a))
            rod(radial(a,.32,.38),radial(a,1.04,.44),.024,'gold')
        orb((0,0,.22),.4,'mint')
        cone((0,0,-.37),.09,.6,.86,'green')
    elif key=='zenith':
        cone((0,0,.03),.55,.043,2.8,'silver',sides=5)
        for a in angles(5):
            blade(a,.67,-.66,(.23,.46,1.54),'brass',-19)
            rod(radial(a,.68,-1),radial(a,.16,.92),.041,'cyan')
        ring((0,0,.29),.68,.063,'dark')
        orb((0,0,1.36),.13,'ice')
    elif key=='halo':
        for i in range(3):
            rot=(59+i*16,-17,17)
            ring((0,0,0),.89+i*.19,.078,['gold','ice','silver'][i],rot)
        orb((0,0,0),.48,'blue')
        ring((0,0,0),.52,.068,'cyan')
    elif key=='eclipse':
        orb((0,0,0),.84,'black')
        ring((0,.15,0),1.01,.14,'hot',(69,0,26))
        for s in BOTH:
            orb((1.41*s,0,0),.23,'brass')
        ring((0,0,0),1.46,.053,'dark',(-34,14,0))
    else:
        raise KeyError(key)


def propulsion(key):
    if key=='drive':
        cyl((-.37,0,0),.53,1.84,'steel',ACROSS)
        for i in range(7):
            cyl((-1.18+i*.19,0,0),.62,.095,'copper' if i%2 else 'silver',ACROSS)
        for a in angles(6):
            y,z,_=radial(a,.47)
            rod((-.05,y,z),(.93,1.35*y,1.35*z),.065,'ivory')
        cone((.76,0,0),.36,.72,.94,'dark',ACROSS)
        ring((1.24,0,0),.71,.069,'gold',ACROSS)
        cyl((1.25,0,0),.58,.03,'hot',ACROSS)
        cyl((1.28,0,0),.39,.04,'ice',ACROSS)
    elif key=='speed':
        orb((-.49,0,0),.76,'brass')
        for a in angles(9):
            y,z,_=radial(a,.61)
            ring((-.49,y,z),.54,.046,'dark',(a,0,0))
        for x in (-.95,-.58,-.21):
            ring((x,0,0),.78,.081,'cyan',ACROSS)
        for s in BOTH:
            cyl((.5,.41*s,0),.41,1.18,'silver',ACROSS)
            ring((.91,.41*s,0),.43,.07,'steel',ACROSS)
            cyl((1.14,.41*s,0),.31,.12,'cyan',ACROSS)
    elif key=='speed2':
        cone((0,.06,0),1.04,.61,1.41,'silver',(-90,0,0))
        for a in angles(12):
            x,z,_=radial(a,.91)
            box((x,-.31,z),(.34,.78,.20),'blue',(0,-a,0))
        for r,m in ((1.06,'dark'),(.89,'brass'),(.73,'cyan'),(.58,'steel')):
            ring((0,-.68,0),r,.071,m,UPRIGHT)
        for row in range(-2,3):
            for col in range(-2,3):
                if row**2+col**2<=5:
                    cyl((row*.19,-.69,col*.19),.083,.18,'cyan',UPRIGHT,6)
        cyl((0,.95,0),.39,.44,'steel',UPRIGHT)
    elif key=='speed3':
        orb((0,0,0),.58,'violet')
        ring((0,0,0),.65,.053,'pink',UPRIGHT)
        for s in BOTH:
            cone((s*.88,0,0),.41,.78,.69,'dark',(0,s*90,0))
            for i in range(3):
                ring((s*(.69+i*.22),0,0),.52+.126*i,.056,'silver',ACROSS)
            cyl((s*1.25,0,0),.53,.09,'lilac',ACROSS)
            cyl((s*1.33,0,0),.31,.14,'black',ACROSS)
        for a in angles(4):
            y,z,_=radial(a,.81)
            rod((-.98,y,z),(.98,y,z),.066,'gold')
    elif key=='speed4':
        for i in range(5):
            x=-1.2+i*.6
            r=.55+.15*i
            ring((x,0,0),r,.085,'silver',ACROSS)
            ring((x+.05,0,0),r-.093,.036,'mint',ACROSS)
            for a in angles(4,45):
                y,z,_=radial(a,r)
                box((x,y,z),(.34,.26,.26),'blue',(a,0,0))
        cone((0,0,0),.41,.091,2.73,'ice',ACROSS)
        for a in angles(4,45):
            y,z,_=radial(a,.55)
            rod((-1.21,y,z),(1.21,y*2.1,z*2.1),.055,'dark')
    elif key=='speed5':
        for a in angles(3,35):
            for i in range(14):
                x=-1.41+i*.21
                y,z,_=radial(a+19*i,.67+.13*cos(i))
                box((x,y,z),(.32,.22,.37),'ivory' if i%4 else 'lilac',(a+19*i,0,0))
        for x in (-1.4,1.4):
            ring((x,0,0),.75,.093,'gold',ACROSS)
            ring((x,0,0),.51,.053,'cyan',ACROSS)
        cyl((0,0,0),.22,3.25,'glass',ACROSS)
        orb((1.57,0,0),.21,'ice')
    elif key=='augmented':
        for x,z in [(-.52,0),(.52,0),(0,.83)]:
            cyl((x,0,z),.47,1.85,'steel',UPRIGHT,12)
            for y,m in ((-.65,'orange'),(.28,'black'),(.62,'ivory')):
                cyl((x,y,z),.51,.17,m,UPRIGHT,12)
            cyl((x,-1,z),.38,.16,'dark',UPRIGHT)
            orb((x,-1.11,z),(.29,.07,.29),'hot')
        box((0,.35,.33),(2.22,.22,.73),'brass')
    else:
        raise KeyError(key)


def vessels(key):
    if key=='fission':
        for offset,y,z in [(0,-.68,-.04),(-.48,.24,.43),(.38,.78,-.64)]:
            box((offset,y,z),(2.26,.39,.43),'steel')
            for i in range(5):
                x=offset-.79+i*.34
                box((x,y,z),(.32,.59,.66),'copper' if i%2 else 'ivory')
                box((x,y,z+.32),(.13,.6,.064),'dark')
            box((offset+1.12,y,z+.17),(.34,.54,.54),'silver')
            box((offset+1.24,y,z+.24),(.16,.55,.12),'cyan')
            cyl((offset-1.19,y,z),.21,.21,'dark',ACROSS)
    elif key=='colony':
        orb((.36,0,0),(1.14,.49,.48),'ivory')
        cyl((-.59,0,0),.38,1.55,'dark',ACROSS)
        for x in (-.91,-.38):
            ring((x,0,0),.88,.146,'ivory',ACROSS)
            ring((x,0,0),1.01,.036,'mint',ACROSS)
            for a in angles(4):
                y,z,_=radial(a,.87)
                rod((x,0,0),(x,y,z),.057,'gold')
        orb((.62,0,.33),(.49,.33,.23),'glass')
        for s in BOTH:
            cyl((.08,.45*s,0),.22,1.11,'green',ACROSS)
            ring((.51,.45*s,0),.21,.045,'gold',ACROSS)
    elif key=='outpost':
        cyl((0,0,.04),.31,2.03,'steel',sides=8)
        for a in angles(3):
            x,y,_=radial(a,.59)
            drum(x,y,-.22,.29,1.21,'orange','hot')
            rod((x,y,0),(x*1.74,y*1.74,-1.14),.081,'dark')
            cyl((x*1.74,y*1.74,-1.14),.19,.068,'ivory')
        orb((0,0,.84),(.51,.51,.34),'silver')
        cyl((0,0,.83),.54,.084,'cyan')
        cone((0,0,1.21),.09,.54,.27,'gold',(0,22,0))
        rod((0,0,1.15),(.21,0,1.64),.029,'steel')
    elif key=='transport':
        box((0,0,0),(2.44,1.06,.73),'dark')
        box((1.11,0,.08),(.66,.98,.52),'silver',(0,26,0))
        box((.97,0,.369),(.37,.86,.11),'glass',(0,26,0))
        for s in BOTH:
            for x in (-.74,-.24,.26):
                box((x,.51*s,0),(.44,.24,.62),'ivory')
                box((x,.65*s,.11),(.29,.071,.12),'cyan')
            box((-.53,s*.96,-.08),(1.32,.51,.24),'steel',(0,0,-s*11))
            cyl((-.58,s*1.14,.01),.21,1.36,'orange',ACROSS,10)
            cyl((.11,s*1.14,.01),.161,.13,'black',ACROSS)
        for x in (-.94,-.59,-.24):
            box((x,0,.43),(.23,.7,.12),'brass')
    else:
        raise KeyError(key)


def energy(key):
    if key in ('capacitor','hyperX'):
        if key=='capacitor':
            drum(0,0,0,.68,1.91,'blue','cyan')
            for z in (-.56,-.28,0,.28,.56):
                ring((0,0,z),.72,.073,'gold')
            for s in BOTH:
                cyl((s*.26,0,1.18),.12,.42,'silver')
                cyl((s*.26,0,1.35),.14,.08,'cyan')
        else:
            for i in range(7):
                x,y,_=radial(49*i,.84)
                drum(x,y,-.55+.18*i,.34,1.09,'violet','lilac',8)
            cyl((0,0,.17),.48,2.18,'gold',sides=8)
            orb((0,0,1.37),.33,'lilac')
    elif key=='replicator':
        drum(0,0,-.61,1.06,.32,'ivory','mint')
        ring((0,0,-.41),.82,.04,'gold')
        for x in BOTH:
            box((x*.71,.54,.17),(.24,.23,1.69),'silver')
        box((0,.44,.97),(1.94,.44,.21),'green')
        cone((0,.19,.71),.28,.56,.41,'steel')
        cyl((0,.19,.49),.25,.06,'mint')
        for i in range(9):
            orb(radial(137*i,.57-.049*i,-.27+.06*i),(.19,.22,.17),['green','orange','red'][i%3])
    elif key=='transporter':
        for s in BOTH:
            cyl((0,0,s),.95,.19,'dark')
            ring((0,0,s),.96,.098,'gold')
            ring((0,0,s*.86),.72,.051,'cyan')
        for a in angles(9):
            rod(radial(a,.7,-.83),radial(a,.7,.83),.014,'mint')
            if 0<=a<=180:
                rod(radial(a,.94,-1),radial(a,.94,1),.053,'silver')
        for i in range(5):
            box((0,0,i*.22-.45),(.56,.56,.14),'glass',(0,0,i*14))
    elif key=='mega':
        for i in range(8):
            y,z,_=radial(i*45,.62)
            cyl((0,y,z),.22,2.43,['brass','silver'][i%2],ACROSS)
            cyl((1.24,y,z),.153,.05,'dark',ACROSS)
            cyl((1.28,y,z),.086,.028,'hot',ACROSS)
        for x in (-.88,0,.88):
            ring((x,0,0),.81,.117,'dark',ACROSS)
        cyl((0,0,0),.37,2.69,'silver',ACROSS)
        cyl((1.38,0,0),.29,.086,'cyan',ACROSS)
    elif key=='focus':
        for i in range(4):
            r=1.01-i*.21
            y=.94-i*.58
            orb((0,y,0),(r,.16,r),'glass')
            ring((0,y,0),r,.075,'gold',UPRIGHT)
        for a in angles(3):
            x,z,_=radial(a,1.01)
            rod((x,.94,z),(x*.38,-.81,z*.38),.067,'silver')
        rod((0,.94,0),(0,-1.47,0),.057,'hot')
        orb((0,-1.47,0),.16,'ice')
    elif key=='absorber':
        for a in angles(15):
            blade(a,.91,.22,(1.32,.27,.14),'blue',-31)
            blade(a,1.39,.57,(.16,.3,.12),'silver',-31)
            rod(radial(a,.43,.015),radial(a,1.29,.51),.025,'cyan')
        orb((0,0,0),.41,'black')
        ring((0,0,-.12),.72,.087,'brass')
    elif key=='abacus':
        for x in BOTH:
            box((x*1.14,0,0),(.22,.39,2.05),'gold')
        for i in range(5):
            z=i*.4-.8
            cyl((0,0,z),.051,2.22,'silver',ACROSS)
            for j in range(4):
                x=-.87+j*.39+(.57 if j>=i else 0)
                orb((x,0,z),(.12,.19,.19),'cyan' if j==i else 'glass' if j<i else 'red')
    elif key in ('starlight','sunburst','corona','nova'):
        if key=='starlight':
            orb((0,0,0),.38,'ice')
            for a in angles(4,15):
                rod(radial(a,.26),radial(a,1.53),.054,'gold')
                blade(a,.75,0,(1.02,.3,.2),'silver')
                orb(radial(a,1.32),.101,'cyan')
            ring((0,0,0),.81,.069,'dark')
            for s in BOTH:
                cone((0,0,.66*s),.19,.026,1.33,'silver',(0,90-90*s,0))
        elif key=='sunburst':
            orb((0,0,0),.56,'hot')
            for a in angles(16):
                blade(a,1,0,(.9 if a%45 else 1.52,.18,.16),'copper',(a%45)-9)
            ring((0,0,.12),.75,.084,'ivory')
        elif key=='corona':
            for a in angles(10):
                ring(radial(a,.92),.44,.061,'gold',(67,0,a))
                orb(radial(a,1.32),.095,'hot')
            orb((0,0,0),.66,'red')
            ring((0,0,.11),.64,.072,'hot')
        else:
            orb((0,0,0),.61,'lilac')
            for i in range(27):
                z=(i-13)/13.5
                x,y,_=radial(i*137,sqrt(1-z*z))
                rod((x*.61,y*.61,z*.61),(x*1.21,y*1.21,z*1.21),.078,'gold',6)
                orb((x*1.25,y*1.25,z*1.25),.112,'ice' if i%2 else 'violet')
    elif key=='aurora':
        for i in range(17):
            x=(i-8)*.16
            y=.42*sin(i*.56)
            height=1.15+.55*sin(i*.43)+.33*cos(i*.72)
            cyl((x,y,height/2-.82),.072,height,'mint' if i%3 else 'lilac')
            cyl((x,y,-.87),.102,.32,'gold')
            cyl((x,y,height-.82),.075,.062,'silver')
    elif key=='flare':
        cone((0,0,-.71),.31,.79,1.1,'steel',sides=9)
        ring((0,0,-.19),.79,.091,'gold')
        for i in range(11):
            x,y,_=radial(i*137,.43)
            h=1.02+cos(i*3)*.42
            cone((x,y,.5*h-.27),.19,.01,h,'hot' if i%3 else 'red',(0,13,i*137))
        cone((0,0,.56),.21,.01,1.81,'ice')
    elif key=='phasewheel':
        ring((0,0,0),1.21,.11,'gold',(65,0,0))
        for a in angles(12):
            x,z,_=radial(a,1.2)
            u,v,_=radial(a+49,.39)
            rod((x,.42*z,.91*z),(u,.42*v,.91*v),.107,'ivory')
            orb((x,.42*z,.91*z),.14,'lilac')
        orb((0,0,0),.41,'violet')
        ring((0,0,0),.43,.078,'ice',(65,0,0))
    elif key=='hyper1':
        for i in range(6):
            ring((0,0,0),1.33,.048,'gold',(90,i*30,0))
        for s in BOTH:
            cone((s*1.02,0,0),.38,.15,.72,'silver',(0,-90*s,0))
            ring((s*.81,0,0),.52,.065,'cyan',ACROSS)
        orb((0,0,0),.53,'ice')
        ring((0,0,0),.72,.09,'hot',(47,37,0))
    else:
        raise KeyError(key)


def fuel_cells(key):
    if key=='fuel':
        drum(0,0,0,.69,1.97,'orange','hot')
        cyl((0,0,1.16),.27,.29,'brass',sides=8)
        for a in angles(6):
            blade(a,.69,.04,(.07,.13,1.24),'ivory')
        for s in BOTH:
            ring((0,0,.53*s),.7,.062,'silver')
        cyl((0,0,1.31),.14,.04,'black')
    elif key=='tanks':
        for x in BOTH:
            orb((x*.54,0,0),(.54,.54,1.33),'steel')
            cyl((x*.54,0,0),.56,1.12,'ivory')
            for s in BOTH:
                ring((x*.54,0,.51*s),.54,.072,'orange')
            cyl((x*.54,0,1.29),.15,.21,'silver')
            ring((x*.54,0,1.4),.18,.044,'red')
        for h in (-.29,.29):
            box((0,0,h),(2.29,.43,.21),'brass')
        box((0,-.48,0),(.36,.28,.96),'dark')
        for i in range(4):
            box((0,-.65,-.26+.18*i),(.22,.08,.09),'hot')
    elif key=='range':
        for s in BOTH:
            cyl((0,0,s*.85),.83,.38,'silver',sides=6)
            cyl((0,0,s*.61),.78,.12,'blue',sides=6)
            cyl((0,0,s*1.12),.45,.19,'dark',sides=6)
            cyl((0,0,s*1.23),.26,.07,'gold')
        orb((0,0,0),.62,'glass')
        ring((0,0,0),.69,.072,'cyan')
        for a in angles(6):
            x,y,_=radial(a,.76)
            cyl((x,y,0),.056,1.69,'brass')
    elif key=='range2':
        for x in (-.68,0,.68):
            z=.28 if not x else -.1
            drum(x,0,z,.35,1.96,'violet','lilac',8)
            for a in angles(4):
                dx,dy,_=radial(a,.34)
                cyl((x+dx,dy,z),.046,1.37,'silver')
            orb((x,0,z+1.09),.18,'glass')
        for z in BOTH:
            box((0,.21,z*.41),(2.33,.19,.24),'dark')
        for i in range(3):
            box((0,-.38,.14*i),(.31,.041,.074),'ice')
    elif key=='range3':
        for h in (-1.06,1.06):
            cyl((0,0,h),.78,.22,'dark',sides=8)
            ring((0,0,h),.76,.08,'gold')
        for i in range(9):
            h=(i-4)*.21
            cyl((0,0,h),.74,.105,'silver',sides=8)
            if i<8:
                cyl((0,0,h+.103),.56,.11,'mint',sides=8)
        for a in angles(4,45):
            x,y,_=radial(a,.76)
            cyl((x,y,0),.085,2.19,'green')
        for x in BOTH:
            cyl((x*.36,0,1.27),.14,.25,'brass')
    elif key=='range4':
        for a in angles(6):
            x,y,_=radial(a,.51)
            cyl((x,y,0),.216,1.7,'black',sides=6)
            for i in range(7):
                cyl((x,y,(i-3)*.21),.221,.042,'lime',sides=6)
            cone((x,y,.97),.23,.068,.26,'gold',sides=6)
        for h in BOTH:
            ring((0,0,.78*h),.74,.09,'steel')
            ring((0,0,.65*h),.73,.038,'ivory')
        cyl((0,0,0),.25,2.46,'silver',sides=6)
        orb((0,0,1.26),.16,'lime')
        for a in angles(3,15):
            blade(a,.84,.03,(.15,.42,1.23),'ivory')
    else:
        raise KeyError(key)


def materials(key):
    if key=='armor1':
        box((0,0,-.28),(2.38,1.89,.34),'dark')
        for i in range(4):
            x=(i-1.5)*.59
            box((x,0,.015),(.57,1.82,.34),'silver')
            for s in BOTH:
                cyl((x,s*.64,.195),.091,.056,'steel',sides=6)
                box((x,s*.64,.234),(.11,.03,.03),'black',(0,0,35))
            box((x,-.93,0),(.38,.04,.12),'gold')
        for s in BOTH:
            box((s*1.2,0,-.03),(.13,2,.53),'brass')
    elif key=='armor2':
        for i in range(6):
            box((.073*i,.061*i,-.67+i*.24),(2.18,1.71,.15),
                ['steel','copper','black','silver','orange','ivory'][i],(0,0,i*4))
        for i in range(4):
            box((i*.3-.12,.16,.622),(.17,1.24,.045),'steel',(0,0,20))
    elif key=='armor3':
        for s in BOTH:
            box((0,0,s*.45),(2.38,1.92,.13),'ivory' if s<0 else 'glass')
        for row in range(4):
            for col in range(5):
                x=(col-2)*.442+(.11 if row%2 else -.11)
                y=(row-1.5)*.39
                cyl((x,y,0),.254,.72,'gold',sides=6,rot=(0,0,30))
                cyl((x,y,0),.193,.73,'black',sides=6,rot=(0,0,30))
                if col==(row+1)%5:
                    cyl((x,y,.38),.16,.035,'cyan',sides=6,rot=(0,0,30))
    elif key=='armor4':
        for i in range(11):
            y=(i-5)*.15
            z=-.33+.031*(i-5)**2
            for j in range(4):
                box((0,y,z+j*.081),(2.12,.245,.067),['dark','brass','silver','gold'][j],(18*(i-5),0,0),.01)
        for s in BOTH:
            cyl((0,.83*s,.63),.172,2.37,'steel',ACROSS)
            ring((1.18,.83*s,.63),.13,.037,'hot',ACROSS)
    elif key=='armor5':
        box((0,0,-.34),(2.4,2.05,.34),'black')
        for i in range(5):
            for j in range(4):
                x,y=(i-2)*.472,(j-1.5)*.49
                h=.31-.062*abs(i-2)
                box((x,y,h-.24),(.47,.49,.39),'steel',(11,0,0))
                box((x,y,h-.016),(.42,.43,.131),'ivory',(11,0,0))
                box((x,y-.22,h-.081),(.33,.06,.085),'hot' if i==2 else 'copper')
    elif key=='processor':
        planet_base(8)
        for x,y in ((-.56,.27),(.53,.27)):
            drum(x,y,.31,.44,1.38,'silver','lime')
            cone((x,y,1.19),.44,.25,.31,'green')
            cyl((x,y,1.34),.19,.11,'black')
        for x in (-.64,0,.64):
            box((x,-.66,.01),(.61,.51,.81),'dark')
            for i in range(4):
                box((x,-.93,-.19+.14*i),(.5,.08,.063),'gold')
            rod((x,-.66,.33),(x,-.12,.61),.091,'brass')
    elif key=='renewer':
        drum(0,0,-.76,.8,.61,'silver','mint')
        for a in angles(11):
            blade(a,.73,.096,(1.12,.24,.086),'green',-33)
            blade(a,1.22,.44,(.16,.31,.12),'ivory',-36)
        ring((0,0,.48),1.29,.079,'dark')
        ring((0,0,.56),1.28,.041,'mint')
        cone((0,0,.01),.51,.16,.94,'gold')
        for i in range(3):
            ring((0,0,.74+i*.22),.77-i*.13,.023,'cyan')
    elif key=='nano':
        for i in range(5):
            a=i*72
            center=radial(a,.76,.37*cos(2*i))
            orb(center,.29,'ivory')
            orb(tuple(v*.81 for v in center),.229,'glass')
            for s in BOTH:
                joint=radial(a+13*s,1.19,.36*cos(2*i)+.31)
                rod(center,joint,.071,'silver')
                tip=radial(a+16*s,1.36,-.32)
                rod(joint,tip,.062,'gold')
                orb(tip,.077,'mint')
        for i in range(7):
            box(radial(137*i,.29,.13*i-.21),(.19,.19,.19),'brass',(0,i*18,i*43))
    elif key=='micro':
        for h in (-.71,0,.71):
            for i in range(4):
                for j in range(3):
                    p=(i*.56-.84,j*.59-.59,h)
                    orb(p,.096,'gold')
                    if i<3: rod(p,(p[0]+.56,p[1],h),.046,'silver')
                    if j<2: rod(p,(p[0],p[1]+.59,h),.046,'silver')
                    if h<.71:
                        rod(p,(p[0],p[1],h+.71),.044,'ivory')
                        if i<3:
                            rod(p,(p[0]+.56,p[1],h+.71),.027,'cyan')
    elif key=='quartz':
        for a,h in zip(angles(6),[1.27,1.72,.95,1.49,.94,1.06]):
            x,y,_=radial(a,.69)
            cyl((x,y,h*.5-.89),.26,h,'glass',sides=6)
            cone((x,y,h-.65),.26,.008,.49,'lilac',sides=6)
            cyl((x,y,-.63),.28,.27,'gold',sides=6)
        cyl((0,0,.16),.42,2.06,'violet',sides=6)
        cone((0,0,1.47),.42,.009,.56,'glass',sides=6)
        cyl((0,0,-.94),1.04,.27,'steel',sides=6)
    elif key=='cinder':
        cone((0,0,-.61),.57,.96,.81,'brass',sides=8)
        ring((0,0,-.2),.94,.081,'dark')
        for i in range(21):
            x,y,_=radial(i*137,.65-.023*i)
            r=.24-i*.006
            box((x,y,-.06+i*.064),(r*2,r*1.5,r*1.81),'hot' if i%3 else 'black',(i*47,i*13,i*61))
        for a in angles(6):
            blade(a,1,.14,(.11,.47,.87),'steel',-9)
    elif key=='lunar':
        orb((0,0,.22),.68,'silver')
        for a in range(0,221,20):
            blade(a,1.04,0,(.48,.344,.21),'ivory',15)
            orb(radial(a,1.18,.16),.053,'cyan')
        ring((0,0,0),1.03,.045,'gold')
        orb((1.29,-.64,.42),.23,'blue')
    elif key=='iris':
        cyl((0,.24,0),1.09,.57,'steel',UPRIGHT)
        ring((0,-.08,0),1.08,.14,'gold',UPRIGHT)
        for a in angles(12):
            x,z,_=radial(a,.68)
            box((x,-.19,z),(.75,.145,.37),'silver' if a%60 else 'dark',(0,-a-23,0))
            orb((x*1.46,-.23,z*1.46),.053,'copper')
        orb((0,-.21,0),(.44,.2,.44),'glass')
        ring((0,-.31,0),.42,.041,'mint',UPRIGHT)
    elif key=='hyper2':
        for i in range(12):
            for s in BOTH:
                a=32*i+90*s
                point=radial(a,.66,.24*i-1.32)
                orb(point,.199,'mint' if not i%4 else 'gold' if s>0 else 'silver')
                if i<11:
                    rod(point,radial(a+32,.66,.24*i-1.08),.066,'ivory')
            rod(radial(32*i+90,.66,.24*i-1.32),radial(32*i-90,.66,.24*i-1.32),.043,'copper')
        for h in (-.84,.73):
            ring((0,0,h),.96,.053,'gold',(0,15,0))
    else:
        raise KeyError(key)


# Explicit assignments keep methods private to their own model families.
FAMILIES = {
    habitats: 'engineering starbase marine port barracks ecology',
    shipyard: 'reinforced heavy pods troopPods survivalPods battlestation fortress titan doom planet hyper0',
    manufacturing: 'factory robotic repair damageControl mine foundry waste recycler',
    optics: 'prism beacon falcon swift harrier oriel swarm horizon alba zenith halo eclipse',
    propulsion: 'drive speed speed2 speed3 speed4 speed5 augmented',
    vessels: 'fission colony outpost transport',
    energy: 'capacitor hyperX replicator transporter mega focus absorber abacus starlight sunburst corona nova aurora flare phasewheel hyper1',
    fuel_cells: 'fuel tanks range range2 range3 range4',
    materials: 'armor1 armor2 armor3 armor4 armor5 processor renewer nano micro quartz cinder lunar iris hyper2',
}
MODELS = {key: builder for builder, keys in FAMILIES.items() for key in keys.split()}


def build(key):
    MODELS[key](key)
