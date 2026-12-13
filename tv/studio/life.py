"""Miniatures for civic, cybernetic and biological applications."""
from math import cos, sin, radians
from model import box, cone, cyl, orb, ring, rod


def around(count, phase=0):
    return [phase + i * 360 / count for i in range(count)]


def radial(angle, distance, height):
    theta = radians(angle)
    return (distance * cos(theta), distance * sin(theta), height)


def deck(z, radius, glow="cyan", sides=32):
    """A two-level rim and narrow illuminated gasket."""
    cone((0, 0, z - .16), radius*.83, radius, .16, "dark", sides=sides)
    cyl((0, 0, z - .072), radius*.97, .055, glow, sides=sides)
    cyl((0, 0, z), radius, .11, "steel", sides=sides)
    cyl((0, 0, z + .055), radius*.86, .04, "black", sides=sides)


def globe(center, r, material="blue", line="cyan"):
    orb(center, r, material)
    for tilt in (0, 60, 120):
        ring(center, r*1.01, .018*r, line, (90, 0, tilt))
    for elevation in (-.52, 0, .52):
        x, y, z = center
        ring((x, y, z + r*elevation), r*(1-elevation**2)**.5, .018*r, line)


def pavilion(x, y, base, r, height, stone, edge):
    cyl((x, y, base+height*.45), r*.86, height*.9, "dark", sides=8)
    for tier in range(1, 5):
        z = base + height*tier/5
        cyl((x, y, z), r*.88, .037, edge, sides=8)
    for a in around(5, 30):
        dx, dy, z = radial(a, r*.86, base+height*.46)
        box((x+dx, y+dy, z), (r*.28, r*.42, height*.92), stone, (0, 0, a))
    cone((x, y, base+height*.92), r*1.11, r*.66, height*.16, stone, sides=8)


def academy():
    # Two rising fins frame the graduation fly-past.
    deck(-.95, 1.31, "hot", 8)
    for side in (-1, 1):
        box((side*.78, .28, -.18), (.27, .57, 1.75), "ivory", (0, 17*side, 0))
        box((side*.84, -.03, -.08), (.08, .045, 1.37), "gold", (0, 17*side, 0))
        rod((side*1.02, .28, .58), (side*1.02, .28, 1), .026, "steel")
        orb((side*1.02, .28, 1), .055, "hot")
    for z, width in ((-.76, 1.26), (-.59, 1.12), (-.42, .94)):
        box((0, -.21, z), (width, 1.15+(abs(z)-.7), .16), "silver")
        box((0, -.8-(abs(z)-.7)/2, z), (width*.75, .02, .04), "cyan")
    cyl((0, 0, -.17), .31, .39, "brass")
    ring((0, 0, .1), .24, .033, "cyan")
    ring((0, 0, .31), .37, .018, "cyan")
    for side in (-1, 1):
        orb((side*.38, -.03, .78), (.58,.15,.065), "gold", (0, -side*13, side*30))
        cyl((side*.3, .12, .8), .09, .54, "steel", (90,0,0))
    orb((0, -.14, .79), (.145,.81,.115), "ivory")
    orb((0, -.37, .87), (.104,.23,.106), "glass")


def xeno():
    # Two species, facing inward, with a luminous common signal.
    for s, shell, light in ((-1,"ivory","cyan"), (1,"violet","hot")):
        x = .96*s
        cyl((x, 0, -.95), .54, .15, "dark", sides=10)
        cyl((x, 0, -.84), .46, .07, light)
        cone((x, 0, -.69), .41, .19, .28, shell)
        cyl((x, 0, -.4), .19, .42, "brass")
        if s < 0:
            orb((x, 0, .33), (.55, .5, .69), shell, (0, -12, 0))
            box((x+.18, 0, .02), (.47,.62,.61), shell, (0,-12,0), .12)
            orb((x+.29, 0, .33), (.3,.47,.17), "dark")
            orb((x+.395, 0, .34), (.22,.43,.076), light)
            cyl((x-.1, -.48, .26), .2, .13, "gold", (90,0,0))
        else:
            orb((x+.1, 0, .46), (.54,.43,.73), shell, (0, 26, 0))
            orb((x-.14, 0, -.02), (.27,.29,.38), "silver", (0, 25, 0))
            for side in (-1,1):
                orb((x-.29, side*.23, .33), (.16,.16,.29), "black", (0,34,0))
                orb((x-.34, side*.24, .33), (.13,.14,.21), light, (0,34,0))
            for i in range(3):
                orb((x+.08+i*.17, 0, .86), (.1,.2,.46), "copper", (0,30,0))
    ring((.03, 0, .24), .32, .025, "lilac", (0,90,0))
    orb((.03, 0, .24), .115, "ice")


def alien():
    deck(-.98, 1.45, "mint", 12)
    pavilion(-.78, .14, -.91, .42, 2.21, "ivory", "cyan")
    pavilion(.75, .12, -.91, .49, 1.7, "brass", "hot")
    for z in (-.37, .32):
        box((0, .1, z), (1.58, .36, .22), "silver")
        box((0, -.09, z), (1.5,.04,.1), "glass")
        box((0, -.12, z+.08), (1.5,.04,.023), "mint")
    orb((0, -.61, -.73), (.56,.54,.34), "glass")
    ring((0, -.61, -.77), .55, .045, "ivory")
    for i in range(3):
        cyl((-.78, .14, 1.29+i*.096), .29-i*.08, .105, "gold", sides=8)


def exchange():
    # A rising series of light wells with a gold market trace in front.
    box((0, 0, -1), (2.82, 1.46, .34), "steel", bevel=.12)
    box((0, -.73, -1), (2.36,.045,.082), "hot")
    box((0, 0, -.83), (2.62, 1.29, .09), "black")
    trace = []
    for i, height in enumerate((.52,1.21,.89,1.46,1.23,2.22)):
        x = -.99+i*.4
        box((x,.08,-.8+height*.5), (.32,.54,height), "glass")
        box((x,.08,-.8+height), (.35,.62,.08), "silver")
        for j in range(int(height/.16)):
            box((x,-.2,-.7+j*.16), (.21,.045,.067), "cyan" if i in (0,1,3,5) else "pink")
        tip = (x,-.58,-.82+height)
        trace.append(tip)
        orb(tip, .09, "hot")
    for start, end in zip(trace, trace[1:]):
        rod(start,end,.043,"gold")


def astro():
    deck(-.83, 1.42, "ice")
    for i in range(4):
        z = -.65+i*.105
        cyl((0,0,z), 1.33-i*.18, .17, "ivory", sides=16)
        ring((0,0,z+.08),1.25-i*.18,.026,"gold")
    cyl((0, 0, -.21), .48, .22, "steel")
    ring((0, 0, -.09), .43, .048, "cyan")
    center = (0,0,.69)
    globe(center, .56)
    ring(center, 1.18,.051,"brass",(24,18,0))
    ring(center, .85,.03,"ice",(-28,-19,0))
    orb((1.05,0,.35),.15,"gold")
    for angle in (10, 50, 90, 130, 170):
        x, y, _ = radial(angle, 1.18, 0)
        cyl((x,y,-.32),.091,.73,"steel")
        orb((x,y,.08),.1,"hot")


def government():
    deck(-.88, 1.41, "hot", 12)
    cyl((0,0,-.71),1.24,.22,"ivory",sides=12)
    cyl((0,0,-.09),.74,1.08,"blue",sides=12)
    for a in around(12, 15):
        x,y,z = radial(a,1,-.13)
        cone((x,y,z),.12,.094,1,"ivory",sides=8)
        cyl((x,y,.29),.14,.11,"gold",sides=8)
        cyl((x,y,-.55),.145,.12,"steel",sides=8)
    cyl((0,0,.41),1.19,.18,"silver",sides=12)
    ring((0,0,.51),1.07,.053,"hot")
    orb((0,0,.54),(.92,.92,.59),"gold")
    for angle in around(8):
        rod(radial(angle,.91,.57),radial(angle,.3,1.11),.035,"brass")
    cone((0,0,1.22),.19,.044,.38,"ivory",sides=8)
    orb((0,0,1.44),.082,"hot")


def currency():
    for x,y,count in ((-.68,-.33,4),(.58,-.22,7),(-.35,.56,9)):
        for i in range(count):
            z = -.83+i*.154
            cyl((x,y,z),.46,.135,"gold",sides=16)
            cyl((x,y,z+.072),.42,.026,"brass",sides=16)
        cyl((x,y,z+.096),.32,.031,"dark",sides=8)
        ring((x,y,z+.12),.23,.033,"hot")
    coin = (0,-.09,.99)
    cyl(coin,.58,.12,"gold",(77,0,28),12)
    ring(coin,.51,.076,"brass",(77,0,28))
    cyl(coin,.379,.14,"black",(77,0,28),6)
    cyl(coin,.21,.164,"mint",(77,0,28),6)
    ring((0,0,-.22),1.48,.024,"mint",(0,19,0))


def hyper3():
    deck(-.67,1.19,"hot",8)
    ring((0,0,-.36),1.14,.11,"gold")
    for i,a in enumerate(around(8,22.5)):
        x,y,z = radial(a,1.25,-.37)
        box((x,y,z),(.49,.41,.57),"ivory",(0,0,a))
        box(radial(a,1.42,-.03),(.14,.41,.81),"silver",(0,0,a))
        orb((x,y,.02),.13,("ice","lime","hot","lilac")[i%4])
        rod((x,y,.02),(0,0,.7),.012,"hot")
    orb((0,0,.7),.39,"glass")
    for a in around(3):
        ring((0,0,.7),.59,.034,"gold",(60,0,a))


def board():
    box((0,0,-.23),(2.13,2.13,.4),"black",bevel=.09)
    box((0,0,-.02),(2.03,2.03,.085),"green")
    for a in around(4):
        for i in range(-3,4):
            x,y,_ = radial(a+90,i*.24,0)
            u,v,_ = radial(a,1.1,0)
            box((x+u,y+v,-.23),(.42,.117,.14),"gold",(0,0,a))
            box((x+u*1.15,y+v*1.15,-.44),(.102,.117,.48),"brass",(0,0,a))
            box((x+u*.68,y+v*.68,.025),(.48,.04,.031),"gold",(0,0,a))


def computer1():
    board()
    box((0,0,.115),(1.4,1.4,.21),"steel",bevel=.07)
    box((0,0,.24),(1.19,1.19,.084),"brass")
    for x in (-.26,.26):
        for y in (-.26,.26):
            box((x,y,.32),(.48,.48,.15),"blue")
            for offset in (-.12,0,.12):
                box((x+offset,y,.397),(.036,.32,.017),"cyan")


def lab():
    deck(-.99,1.38,"cyan",8)
    box((-.32,.24,-.11),(1.52,1.05,1.61),"ivory",bevel=.17)
    box((-.32,-.22,.1),(1.32,.27,1.07),"dark",bevel=.09)
    for i in range(4):
        x = -.8+i*.32
        cyl((x,-.44,.11),.095,.76,"cyan" if i == 2 else "glass")
        for z in (-.3,.53):
            cyl((x,-.44,z),.126,.111,"gold")
    box((-.24,-.67,-.62),(1.79,.59,.42),"steel",bevel=.09)
    box((-.24,-.7,-.4),(1.39,.41,.06),"blue")
    for i in range(6):
        box((-.86+i*.24,-.7,-.35),(.14,.24,.04),"mint" if i<4 else "hot")
    cyl((.88,.09,-.17),.28,1.49,"silver")
    ring((.88,.09,.51),.28,.045,"cyan")
    orb((.88,.09,.7),.27,"glass")
    box((-.29,.37,.79),(1.15,.49,.26),"steel")


def computer2():
    # Light travelling from a bank of guides through a triangular prism.
    box((0,0,-.36),(2.7,1.95,.37),"dark",bevel=.1)
    box((0,0,-.15),(2.54,1.8,.09),"steel")
    for side in (-1,1):
        box((side*1.08,0,.06),(.33,1.72,.34),"gold")
        for i, light in enumerate(("pink","hot","mint","cyan","lilac")):
            y = -.66+i*.33
            cyl((side*1.03,y,.32),.136,.48,"black",(0,90,0))
            cyl((side*.8,y,.32),.109,.03,light,(0,90,0))
            rod((side*.78,y,.32), (0,0,.32), .039, light)
            orb((side*1.28,y,.32),.077, light)
    for z, r, m in ((-.025,.71,"brass"),(.37,.58,"glass"),(.81,.6,"silver"),(.91,.4,"cyan")):
        cyl((0,0,z), r, .81 if m=="glass" else .105, m, (0,0,18),3)


def guidance():
    deck(-.76,.86,"cyan",10)
    cyl((0,0,-.49),.45,.42,"brass")
    for s in (-1,1):
        box((s*.58,.02,-.06),(.21,.41,1.04),"ivory")
        cyl((s*.63,0,.35),.33,.29,"steel",(0,90,0))
        cyl((s*.79,0,.35),.19,.04,"hot",(0,90,0))
    body=(0, 0,.43)
    cyl(body,.46,1.77,"steel",(74,0,0))
    for distance, radius, depth, mat in ((-.68,.56,.32,"silver"),(-.88,.49,.07,"cyan"),(-.92,.46,.061,"black"),(-.99,.35,.09,"glass"),(.46,.52,.16,"gold"),(.89,.39,.28,"dark")):
        cyl((0,distance*.961,.43-distance*.276),radius,depth,mat,(74,0,0))
    ring((0,-1.29,.8),.69,.029,"cyan",(74,0,0))
    for x in (-.65,.65):
        box((x,-1.3,.8),(.23,.04,.04),"ice")


def neural():
    deck(-1.15,.86,"lilac")
    cone((0,0,-.87),.65,.29,.48,"silver")
    orb((0,-.03,.14),(.54,.61,.83),"blue")
    orb((0,-.13,-.3),(.41,.49,.48),"blue")
    orb((0,-.58,.03),(.36,.19,.15),"glass")
    for side in (-1,1):
        cyl((side*.57,.02,.13),.31,.28,"steel",(0,90,0))
        cyl((side*.73,.02,.13),.23,.08,"lilac",(0,90,0))
        cyl((side*.78,.02,.13),.14,.072,"gold",(0,90,0))
        box((side*.92,0,-.16),(.13,.24,1.56),"ivory")
        rod((side*.92,0,-.91),(side*.45,0,-1.12),.11,"steel")
    for i in range(3):
        z=.44+i*.27
        ring((0,0,z),.91-i*.09,.058,"silver")
        ring((0,0,z-.022),.86-i*.09,.023,"pink")
        for a in around(5,i*24):
            orb(radial(a,.91-i*.09,z),.074,"lilac")
    orb((0,0,1.21),.115,"pink")


def scoutlab():
    # A deployable probe. Folding panels surround its mineral sample port.
    cone((0,0,-.17),.47,.72,1.29,"ivory",sides=8)
    cyl((0,0,.5),.75,.17,"gold",sides=8)
    orb((0,0,.56),(.58,.58,.53),"glass")
    ring((0,0,.71),.56,.035,"cyan")
    cyl((0,0,-.85),.48,.22,"steel")
    cyl((0,0,-.99),.4,.09,"mint")
    for a in around(4,10):
        rod(radial(a,.41,-.03),radial(a,1.31,.08),.085,"steel")
        box(radial(a,1.09,.11),(.64,.77,.089),"brass",(0,0,a))
        for i in (-1,0,1):
            x,y,z=radial(a+90,i*.239,.161)
            dx,dy,_=radial(a,1.09,0)
            box((x+dx,y+dy,z),(.58,.206,.047),"blue",(0,0,a))
        rod(radial(a,.48,-.41),radial(a,.88,-1.2),.045,"gold")
        orb(radial(a,.88,-1.2),(.17,.17,.076),"black")
    cyl((0,-.59,-.13),.21,.29,"steel",(90,0,0))
    cyl((0,-.75,-.13),.143,.06,"cyan",(90,0,0))


def security():
    # An octagonal interlock with armoured sliding leaves.
    center = (0,0,0)
    for y,r,depth,mat in ((0,1.45,.68,"steel"),(-.36,1.32,.085,"hot"),(-.43,1.25,.08,"black")):
        cyl((0,y,0),r,depth,mat,(90,0,22),8)
    for s in (-1,1):
        box((s*.37,-.52,0),(.69,.17,1.84),"ivory",bevel=.077)
        box((s*.084,-.63,0),(.067,.039,1.64),"gold")
        box((s*.4,-.63,.45),(.38,.06,.21),"glass")
        box((s*.4,-.67,.45),(.23,.02,.049),"cyan")
        for i in range(3):
            box((s*.42,-.61,-.36-i*.13),(.35,.06,.043),"dark")
        box((s*1.13,-.46,0),(.22,.22,.91),"brass")
        box((s*1.14,-.59,0),(.088,.06,.6),"hot")
    cyl((0,-.69,-.04),.29,.19,"dark",(90,0,0),6)
    cyl((0,-.8,-.04),.16,.055,"red",(90,0,0),6)
    box((0,-.84,-.04),(.17,.021,.059),"hot")


def university():
    deck(-.89,1.5,"cyan",12)
    for a in around(6):
        x,y,_=radial(a,.92,0)
        box((x,y,-.27),(.5,.71,1.18),"steel",(0,0,a))
        box(radial(a,1.19,-.22),(.087,.58,1.04),"black",(0,0,a))
        for i in range(5):
            box(radial(a,1.24,-.63+i*.199),(.048,.43,.045),"cyan",(0,0,a))
        box(radial(a,.92,.37),(.45,.59,.087),"ivory",(0,0,a))
        rod(radial(a,.92,.43),(0,0,.98),.028,"mint")
    cyl((0,0,.17),.43,1.89,"dark",sides=12)
    for z in (.43,.62,.81,1):
        ring((0,0,z),.48,.054,"gold")
    globe((0,0,1.29),.38,"glass","ice")


def holo():
    deck(-1,1.18,"cyan",10)
    for r in (.44,.62,.85):
        ring((0,0,-.89),r,.03,"cyan")
    for a in around(3,30):
        cone(radial(a,.99,-.75),.19,.125,.45,"ivory",sides=6)
        orb(radial(a,.99,-.53),.1,"cyan")
        rod(radial(a,.99,-.53),(0,0,.52),.014,"cyan")
    # Holographic ship constructed out of successive sections.
    for i,(y,r) in enumerate(((-.98,.09),(-.77,.17),(-.56,.26),(-.35,.36),(-.14,.48),(.07,.71),(.28,1),(.49,1.13),(.7,.51))):
        orb((0,y,.54), (r,.083,.135), "ice" if i%3==0 else "cyan")
    orb((0,.29,.72),(.18,.39,.22),"glass")
    for x in (-.41,.41):
        orb((x,.54,.53),(.08,.44,.093),"mint")
        orb((x,.96,.53),.072,"ice")


def computer3():
    deck(-.93,.86,"hot",6)
    cone((0,0,-.65),.59,.28,.43,"gold",sides=6)
    orb((0,0,.24),.51,"black")
    for a in around(3):
        ring((0,0,.24),1.07,.052,"silver",(59,0,a))
        ring((0,0,.24),.944,.026,"hot",(59,0,a))
        orb(radial(a,1.07,.24),.14,"hot")
    for a in around(6):
        orb(radial(a,.43,.22),.155,"gold")
    orb((0,0,.52),.26,"hot")
    orb((0,0,-.08),.233,"cyan")


def cybersec():
    ring((0,0,.53),.71,.174,"silver",(90,0,0))
    ring((0,0,.53),.55,.035,"cyan",(90,0,0))
    for side in (-1,1):
        cyl((side*.7,0,.23),.228,.49,"black")
        cyl((side*.7,0,.26),.235,.071,"cyan")
    box((0,0,-.49),(2.19,1.01,1.47),"dark",bevel=.19)
    box((0,-.47,-.47),(1.91,.17,1.21),"gold",bevel=.068)
    cyl((0,-.58,-.44),.54,.14,"black",(90,0,0),6)
    ring((0,-.68,-.44),.36,.025,"cyan",(90,0,0))
    cyl((0,-.68,-.37),.137,.071,"ice",(90,0,0))
    box((0,-.69,-.57),(.101,.048,.26),"ice")
    for side in (-1,1):
        for z in (-.85,-.47,-.09):
            box((side*.73,-.577,z),(.22,.075,.077),"brass")


def accuracy():
    box((0,0,.11),(2.36,.87,.42),"dark",bevel=.1)
    box((0,0,.34),(.49,.78,.3),"gold")
    for x in (-.77,.77):
        for y,r,depth,material in ((.62,.31,.58,"black"),(.31,.37,.17,"brass"),(-.08,.48,.91,"ivory"),(-.61,.536,.23,"dark"),(-.74,.51,.064,"cyan"),(-.823,.48,.14,"silver"),(-.93,.37,.108,"glass")):
            cyl((x,y,0),r,depth,material,(90,0,0))
        orb((x,-.97,0),(.354,.124,.354),"glass")
        orb((x-.094,-1.082,.09),(.087,.029,.073),"ice")
    cyl((0,-.32,.23),.144,.42,"steel",(90,0,0))
    cyl((0,-.54,.23),.105,.038,"hot",(90,0,0))


def crystal():
    deck(-.95,1.27,"lilac",6)
    for a in around(6):
        x,y,_=radial(a,.86,0)
        cyl((x,y,-.76),.263,.23,"brass",sides=6)
        cyl((x,y,-.59),.219,.11,"pink",sides=6)
        cyl((x,y,-.13),.207,.86,"violet",sides=6)
        cone((x,y,.49),.207,0,.39,"lilac",sides=6)
        rod((x,y,.68),(0,0,1.17),.012,"lilac")
    cyl((0,0,.09),.419,1.6,"glass",sides=6)
    for a in around(6):
        rod(radial(a,.42,-.7),radial(a,.42,.89),.022,"gold")
    cone((0,0,1.21),.42,0,.66,"violet",sides=6)
    ring((0,0,.84),.451,.036,"pink")


def autolab():
    box((0,0,-.83),(2.57,1.88,.32),"ivory",bevel=.14)
    box((0,0,-.66),(2.32,1.74,.11),"steel")
    for x in (-.8,0,.8):
        for y in (-.5,.01):
            cyl((x,y,-.56),.205,.12,"black")
            cyl((x,y,-.26),.15,.53,"glass")
            ring((x,y,-.06),.154,.022,"mint" if y<0 else "pink")
            ring((x,y,.017),.169,.034,"silver")
    box((0,.63,.09),(2.19,.28,1.48),"dark")
    box((0,.48,.32),(1.82,.094,.67),"blue")
    for i in range(6):
        box((-.74+.29*i,.42,.11),(.19,.054,.057),"cyan")
    for x in (-1.15,1.15):
        cyl((x,.23,.12),.097,1.5,"brass")
        cyl((x,.23,.87),.12,.15,"cyan")
    box((0,.03,.89),(2.58,.92,.24),"ivory")
    for x in (-.8,0,.8):
        box((x,-.24,.84),(.36,.65,.41),"gold")
        cyl((x,-.5,.55),.11,.31,"dark")
        cone((x,-.5,.28),.013,.085,.23,"silver")
        orb((x,-.5,.112),.041,"mint")


def computer4():
    deck(-.96,1.18,"pink",8)
    for a in around(8):
        box(radial(a,.87,-.66),(.32,.4,.41),"silver",(0,0,a))
        rod(radial(a,.87,-.47),radial(a,.93,.3),.035,"copper")
        rod(radial(a,.93,.3),radial(a,.58,.54),.035,"pink")
    cyl((0,0,-.42),.48,.96,"black")
    ring((0,0,-.24),.487,.042,"pink")
    orb((0,0,.34),(.72,.69,.76),"steel")
    box((0,-.27,-.056),(.81,.75,.72),"silver",bevel=.17)
    for side in (-1,1):
        orb((side*.295,-.567,.335),(.28,.14,.22),"black")
        cyl((side*.295,-.69,.335),.126,.051,"pink",(90,0,0))
        cyl((side*.295,-.73,.335),.062,.044,"ice",(90,0,0))
        for i in range(3):
            cyl((side*.637,.04,.34-i*.136),.083,.22,"gold",(0,90,0))
    for x in (-.21,-.07,.07,.21):
        box((x,-.645,-.184),(.074,.063,.229),"black")
    for i in range(4):
        cyl((0,0,.91+i*.087),.52-i*.077,.085,"gold" if i%2 else "pink",sides=8)


def analyzer():
    deck(-1,1.34,"cyan",8)
    for x in (-.75,.75):
        for y in (-.55,.55):
            rod((x,y,-.77),(x,y,.68),.049,"silver")
            for z in (-.77,.68):
                rod((x,y,z),(-x,-y,z),.024,"cyan")
                if x<0:
                    rod((x,y,z),(-x,y,z),.049,"gold")
                if y<0:
                    rod((x,y,z),(x,-y,z),.049,"gold")
                orb((x,y,z),.114,"steel")
            rod((x,y,-.77),(-x,y,.68),.031,"ivory")
            rod((x,y,-.77),(x,-y,.68),.031,"ivory")
    ring((0,0,.1),1.21,.06,"silver")
    ring((0,0,.1),1.144,.025,"mint")
    cyl((0,0,.1),.46,.05,"mint",sides=8)
    for side in (-1,1):
        box((side*1.23,0,.1),(.21,.41,.37),"dark")
        cyl((side*1.23,0,.11),.055,2.11,"gold")
        orb((side*1.23,0,1.16),.087,"mint")


def android(chassis, lamp):
    # Identical neck coupling, distinct optical suites and work aprons.
    cone((0,0,-.91),.57,.85,.52,"dark",sides=12)
    box((0,-.49,-.76),(1.18,.51,.58),chassis,bevel=.14)
    box((0,-.74,-.73),(.4,.08,.29),"black")
    for x in (-.11,0,.11):
        box((x,-.8,-.73),(.053,.03,.147),lamp)
    cyl((0,0,-.28),.35,.43,"black")
    for z in (-.41,-.23):
        ring((0,0,z),.348,.038,"gold")
    for s in (-1,1):
        orb((s*.89,0,-.67),(.37,.47,.51),chassis,(0,-s*17,0))
        cyl((s*.87,-.416,-.61),.212,.146,"steel",(90,0,0))
        cyl((s*.87,-.509,-.61),.108,.059,lamp,(90,0,0))
    box((0,-.12,.39),(1.07,.95,1.1),chassis,bevel=.23)
    for s in (-1,1):
        cyl((s*.56,-.04,.39),.229,.184,"steel",(0,90,0))
        cyl((s*.669,-.04,.39),.15,.092,"gold",(0,90,0))


def sprout(x,y,z,size):
    rod((x,y,z),(x,y,z+size),.042*size,"green")
    for i in range(4):
        s = 1 if i%2==0 else -1
        orb((x+s*.204*size,y,z+size*(.43+i*.18)),
            (.304*size,.138*size,.089*size),"green" if i<2 else "lime",(0,-s*33,0))


def androidF():
    android("ivory","mint")
    box((0,-.59,.41),(.95,.16,.35),"black",bevel=.073)
    for x in (-.23,.23):
        orb((x,-.67,.47),(.101,.051,.102),"mint")
    cone((0,-.06,.89),.93,.57,.232,"green",sides=12)
    orb((0,-.06,1),(.54,.54,.24),"green")
    ring((0,-.06,1.01),.532,.039,"gold")
    cyl((.83,-.79,-.59),.19,.28,"brass")
    sprout(.83,-.79,-.45,.82)


def androidW():
    android("orange","hot")
    orb((0,0,.91),(.69,.71,.46),"orange")
    box((0,-.11,.92),(1.48,1.32,.134),"gold",bevel=.067)
    box((0,-.15,1.23),(.23,1.04,.26),"steel",bevel=.083)
    cyl((0,-.679,1.24),.116,.14,"hot",(90,0,0))
    box((0,-.598,.5),(1.171,.29,.468),"dark",bevel=.081)
    box((0,-.747,.5),(.966,.046,.149),"hot")
    for x in (-.22,0,.22):
        box((x,-.62,.086),(.087,.113,.222),"steel")
    for s in (-1,1):
        box((s*.93,0,-.37),(.74,.99,.32),"gold",(0,17*s,0),.098)


def androidS():
    android("blue","cyan")
    orb((0,0,.79),(.586,.56,.477),"glass")
    for i in range(3):
        ring((0,0,.86+.097*i),.516-i*.06,.027,"cyan")
    for s in (-1,1):
        x=.272*s
        cyl((x,-.61,.438),.261,.26,"silver",(90,0,0))
        cyl((x,-.764,.438),.198,.091,"black",(90,0,0))
        ring((x,-.815,.438),.137,.019,"cyan",(90,0,0))
        orb((x,-.816,.438),.076,"glass")
        box((s*.45,-.628,-.78),(.214,.19,.677),"ivory",(0,-s*24,0))
    rod((.641,-.04,.458),(.83,0,1.37),.031,"brass")
    orb((.83,0,1.37),.086,"cyan")


def cybernet():
    # Ground nodes are routers on an unfurled net, with a suspended hub.
    center = (0,0,.69)
    orb(center,.49,"glass")
    for i in range(3):
        ring(center,.525,.025,"ice",(i*60,0,18))
    for i,angle in enumerate(around(7,15)):
        z=-.51+.27*sin(radians(angle*2))
        p=radial(angle,1.37,z)
        orb(p,.212,"gold")
        ring(p,.257,.027,"cyan")
        rod(p,center,.037,"mint")
        for j in (1,2):
            b=angle+360*j/7
            rod(p,radial(b,1.37,-.51+.27*sin(radians(b*2))),.022,"silver")


def virtual():
    # Wraparound stereo visor, ear capsules and adjustable suspension.
    ring((0,.29,.18),1.03,.125,"dark",(6,0,0))
    ring((0,.29,.28),1.03,.051,"gold",(6,0,0))
    box((0,-.59,.14),(2.25,.93,1.03),"ivory",bevel=.24)
    box((0,-1,.12),(2.16,.41,.86),"black",bevel=.18)
    box((0,-1.2,.18),(1.66,.071,.43),"blue",bevel=.056)
    for s in (-1,1):
        box((s*.51,-1.25,.21),(.57,.044,.059),"lilac")
        cyl((s*1.13,.18,.09),.48,.33,"steel",(0,90,0))
        cyl((s*1.317,.18,.09),.37,.11,"ivory",(0,90,0))
        ring((s*1.38,.18,.09),.237,.037,"lilac",(0,90,0))
        box((s*.269,-1.19,-.274),(.342,.14,.192),"dark",(0,-27*s,0))


def pleasure():
    deck(-.6,1.46,"pink",16)
    cyl((0,0,-.41),1.21,.23,"violet",sides=16)
    ring((0,0,-.29),1.21,.035,"hot")
    orb((0,0,-.29),(1.11,1.11,1.17),"glass")
    for i,a in enumerate(around(12)):
        for j in range(4):
            t=radians(22.5*j)
            u=radians(22.5*(j+1))
            rod(radial(a,1.12*cos(t),-.29+1.17*sin(t)),
                radial(a,1.12*cos(u),-.29+1.17*sin(u)),.027,"gold")
        if i%2==0:
            orb(radial(a,.86,.43),.071,"pink")
    for a in around(6,15):
        x,y,_=radial(a,.57,0)
        cone((x,y,-.09),.164,.07,.68,"lilac",sides=5)
    ring((0,0,.48),1.39,.026,"pink",(15,0,0))
    orb((0,0,.93),.123,"hot")


def computer5():
    # Octahedral molecular lattice sandwiched between two processor plates.
    for side in (-1,1):
        z=side*.936
        box((0,0,z),(1.89,1.89,.171),"steel",bevel=.061)
        box((0,0,z+side*.12),(1.44,1.44,.089),"blue",bevel=.041)
        for angle in around(4):
            for i in range(-2,3):
                x,y,_=radial(angle,.953,z)
                u,v,_=radial(angle+90,i*.274,z)
                box((x+u,y+v,z),(.21,.141,.132),"gold",(0,0,angle))
    for i in (-1,0,1):
        for j in (-1,0,1):
            for k in (-1,0,1):
                coord=(i*.61,j*.61,k*.61)
                orb(coord,.169,"lilac" if (i+j+k)%2 else "silver")
                for axis,n in enumerate((i,j,k)):
                    if n<1:
                        endpoint=list(coord)
                        endpoint[axis]+=.61
                        rod(coord,endpoint,.046,"glass")
    for i in (-1,0,1):
        for j in (-1,0,1):
            box((i*.42,j*.42,1.128),(.316,.316,.087),"lilac" if i==j else "brass")


def lotus():
    deck(-.73,.82,"pink",8)
    for a in around(8):
        orb(radial(a,.77,-.11),(.762,.271,.103),"silver",(0,-24,a))
        orb(radial(a,.91,.076),(.453,.127,.038),"pink",(0,-24,a))
    for a in around(6,22.5):
        orb(radial(a,.52,.233),(.717,.191,.094),"gold",(0,-53,a))
    orb((0,0,.63),.31,"lilac")
    ring((0,0,1.09),.31,.029,"pink")
    cone((0,0,1.29),.19,0,.39,"glass",sides=6)


def hyper4():
    cube=.57
    for x in (-cube,cube):
        for y in (-cube,cube):
            for z in (-cube,cube):
                corner=(x,y,z)
                box(corner,(.251,.251,.251),"gold")
                for axis,v in enumerate(corner):
                    if v<0:
                        end=list(corner)
                        end[axis]=cube
                        rod(corner,end,.049,"cyan")
    orb((0,0,0),.376,"ice")
    for a in around(3):
        ring((0,0,0),1.37,.067,"steel",(53,0,a))
        ring((0,0,0),1.29,.026,"cyan",(53,0,a))
        box(radial(a,1.37,0),(.34,.55,.28),"ivory",(0,0,a))
        box(radial(a,1.55,0),(.049,.42,.1),"lilac",(0,0,a))


def farm():
    # Raised nutrient channels and an overhead grow light.
    box((0,0,-.7),(2.65,1.98,.347),"silver",bevel=.097)
    for y in (-.672,0,.672):
        box((0,y,-.481),(2.47,.576,.25),"ivory")
        box((0,y,-.35),(2.33,.46,.063),"blue")
        box((0,y-.293,-.456),(2.3,.034,.057),"mint")
        for i,x in enumerate((-.864,-.288,.288,.864)):
            cyl((x,y,-.31),.147,.09,"dark")
            sprout(x,y,-.27,.59+y*.17+i*.053)
    for s in (-1,1):
        rod((s*1.208,.84,-.56),(s*1.208,.84,1.02),.056,"brass")
        rod((s*1.208,.84,1.02),(s*1.208,.15,1.02),.056,"silver")
    box((0,.12,1.02),(2.6,.431,.127),"steel")
    box((0,.12,.932),(2.44,.359,.09),"pink")


def biosphere():
    deck(-.63,1.49,"mint",12)
    for x,y,r in ((-.29,.41,.787),(.632,-.37,.528),(-.67,-.62,.367)):
        cyl((x,y,-.42),r,.246,"ivory")
        ring((x,y,-.278),r,.029,"mint")
        cyl((x,y,-.27),r*.924,.042,"green")
        orb((x,y,-.261),(r*.94,r*.94,r*1.32),"glass")
        for scale in (-.4,.19):
            sprout(x+r*scale,y,-.231,.81*r)
        for i in (1,2):
            z=.386*i
            ring((x,y,-.261+r*z),r*.94*(1-(z/1.32)**2)**.5,.026,"gold")
    for angle in (0,45,200):
        p=radial(angle,1.22,-.22)
        cyl(p,.091,.691,"silver")
        orb((p[0],p[1],.15),.082,"cyan")


def clone():
    # A developing artificial organism enclosed by a culture tank.
    deck(-1.19,.97,"mint",10)
    cyl((0,0,0),.717,2.04,"glass")
    for z in (-1.03,1.03):
        cyl((0,0,z),.818,.18,"silver",sides=10)
        ring((0,0,z*.906),.733,.051,"mint")
    for a in (26,111,199):
        rod(radial(a,.74,-1.03),radial(a,.74,1.03),.071,"gold")
    cyl((0,0,1.19),.639,.16,"dark",sides=10)
    ring((0,0,1.28),.509,.044,"mint")
    orb((-.076,-.061,.43),.281,"ivory")
    orb((.047,0,-.044),(.245,.186,.351),"ivory",(0,-21,0))
    for side in (-1,1):
        rod((.039,side*.13,.084),(-.282,side*.167,.103),.077,"ivory")
        rod((.134,side*.107,-.234),(-.137,side*.13,-.412),.093,"ivory")
        rod((-.137,side*.13,-.412),(.158,side*.139,-.591),.086,"ivory")
    for i in range(7):
        orb(radial(i*61,.51,-.821+.235*i),.027+.009*(i%3),"mint")


def soil():
    for i,material in enumerate(("dark","copper","brass","green")):
        box((0,0,-.91+i*.24),(2.33,1.79,.252),material,bevel=.083)
    for i in range(6):
        x=-.91+.37*i
        box((x,0,-.151),(.237,1.68,.249),"green",bevel=.093)
        rod((x,-.897,-.169),(x*.77,-.916,-.669),.029,"gold")
        rod((x*.845,-.917,-.439),(x+.136,-.927,-.649),.017,"gold")
    for x,y,size in ((-.63,-.33,.87),(.04,.02,1.39),(.74,.21,.71)):
        sprout(x,y,-.089,size)
    for x in (-1.14,1.14):
        box((x,0,-.62),(.08,1.93,.87),"steel")
        box((x*1.04,0,-.44),(.028,1.63,.08),"mint")


def seeds():
    # Hinged cryobank with individually indexed seed ampoules.
    box((0,0,-.41),(2.57,1.75,.771),"steel",bevel=.132)
    box((0,0,-.018),(2.31,1.54,.077),"black")
    box((0,.851,.673),(2.57,.22,1.65),"ivory",(-12,0,0),.083)
    box((0,.699,.673),(2.27,.092,1.32),"green",(-12,0,0))
    for x in (-.92,.92):
        box((x,-.863,-.399),(.21,.131,.58),"gold")
        cyl((x,.721,-.055),.14,.51,"gold",(0,90,0))
    for i in range(4):
        for j in range(2):
            x=-.84+i*.56
            y=-.354+j*.72
            cyl((x,y,.048),.214,.132,"silver")
            orb((x,y,.214),(.177,.18,.217),"glass")
            orb((x,y,.173),(.077,.087,.131),"lime" if i%2 else "hot",(0,19,0))
    orb((0,.559,.813),(.105,.045,.314),"gold",(0,42,0))
    orb((-.266,.531,.735),(.093,.048,.231),"lime",(0,-49,0))


def microbiotics():
    # Magnified flagellated bacteria orbiting a culture tray.
    deck(-.92,1.24,"mint")
    cyl((0,0,-.791),1.137,.102,"glass")
    ring((0,0,-.683),1.117,.054,"silver")
    for x,y,z,angle,coat,light in ((-.32,.26,.59,33,"green","lime"),(.386,-.23,-.069,-14,"violet","pink")):
        orb((x,y,z),(.812,.356,.356),coat,(0,angle,0))
        t=radians(angle)
        for i in range(-2,3):
            distance=i*.226
            ring((x+distance*cos(t),y,z-distance*sin(t)),.358*(1-(distance/.812)**2)**.5,
                 .024,light,(0,90+angle,0))
        for side in (-1,1):
            for k in (-1,0,1):
                dx=side*.621
                a=(x+dx*cos(t),y+k*.11,z-dx*sin(t))
                b=(a[0]+side*.322,a[1]+k*.19,a[2]+.17)
                rod(a,b,.023,coat)
                rod(b,(b[0]+side*.18,b[1]-.142,b[2]+.109),.018,light)
    for i in range(8):
        orb(radial(i*45,1.063,-.4+.239*(i%4)),.068,"mint")


def telepathy():
    # Negotiation training with two holographic delegates at the same table.
    deck(-.81,1.41,"cyan",10)
    for side,light,metal in ((-1,"hot","gold"),(1,"cyan","silver")):
        x=side*.882
        cyl((x,0,-.65),.426,.151,"dark")
        ring((x,0,-.57),.37,.044,light)
        cone((x,0,-.296),.108,.39,.475,metal,sides=8)
        orb((x,0,-.065),(.263,.475,.189),metal)
        orb((x-side*.068,0,.279),(.226,.254,.313),light)
        rod((x,0,-.116),(side*.341,-.374,-.335),.063,metal)
    cyl((0,0,-.145),.094,1.097,"gold")
    cyl((0,0,-.26),.671,.113,"glass")
    ring((0,0,-.23),.682,.022,"mint")
    for z in (.44,.707,.978):
        ring((0,0,z),.37+(z-.7)*.33,.029,"mint")
    orb((0,0,.761),.156,"ice")


def terraform():
    # A pair of orbital mirrors steer warm light onto a nascent continent.
    orb((0,0,-.17),1.019,"blue")
    for a,r,h,scale in ((-46,.87,.31,.31),(-72,.984,.031,.18),(-6,.86,.15,.262),(24,.68,.504,.32),(-125,.832,.196,.378)):
        orb(radial(a,r,h),(scale,.13,scale*1.24),"green",(0,8,a-90))
    ring((0,0,-.17),1.02,.041,"mint",(35,20,0))
    ring((0,0,-.17),1.29,.032,"silver",(18,-19,0))
    for side in (-1,1):
        x=1.222*side
        z=1.04-.313*side
        box((x,0,z),(.68,.86,.122),"gold",(0,side*34,0))
        for y in (-.273,0,.273):
            box((x,y,z+.066),(.595,.21,.067),"silver",(0,side*34,0))
        rod((x,0,z),(side*.411,-.242,.693),.018,"hot")
        orb((side*.411,-.242,.693),.082,"hot")


def subfarm():
    for i in range(3):
        z=-1.052+i*.79
        box((0,0,z),(2.421,1.34,.171),"silver")
        box((0,-.674,z),(2.27,.042,.061),"mint")
        box((0,0,z+.086),(2.218,1.158,.082),"green")
        for j in range(5):
            sprout(-.831+j*.414,-.106,z+.114,.414)
        for x in (-1.116,1.116):
            rod((x,.559,z),(x,.559,z+.79),.062,"brass")
            rod((x,-.558,z),(x,-.558,z+.79),.042,"steel")
    box((0,0,1.294),(2.42,1.35,.131),"steel")
    box((0,0,1.202),(2.19,1.11,.066),"lilac")


def weather():
    deck(-1.181,.74,"ice",8)
    cone((0,0,-.488),.367,.134,1.28,"ivory",sides=8)
    for i in range(4):
        cyl((0,0,-.843+i*.221),.379-.04*i,.082,"gold",sides=8)
    cone((0,0,.167),.163,.693,.27,"steel",sides=12)
    ring((0,0,.306),.656,.04,"cyan")
    for a in around(3):
        rod((0,0,.201),radial(a,.49,.849),.031,"ice")
    for i in range(12):
        angle = i*46
        orb(radial(angle,.77+.16*sin(radians(angle*2)),.936+.161*cos(radians(i*103))),
            (.445,.263,.243),"ivory" if i%3 else "glass",(0,0,angle+90))
    for a in (24,138,227,313):
        x,y,_=radial(a,1.081,0)
        rod((x,y,.717),(x+.14,y,.329),.029,"cyan")
        rod((x+.14,y,.329),(x-.084,y,.382),.029,"cyan")
        rod((x-.084,y,.382),(x+.107,y,-.027),.027,"ice")


def intelligence():
    # Paired cerebral hemispheres with a central augmentation spine.
    deck(-.928,.831,"pink",8)
    cyl((0,0,-.545),.268,.629,"gold")
    for z in (-.731,-.563,-.398):
        ring((0,0,z),.271,.039,"pink")
    for side in (-1,1):
        orb((side*.481,0,.308),(.532,1.011,.71),"violet")
        for i in range(6):
            y=-.787+i*.303
            h=(1-y*y)**.5
            orb((side*.521,y,.32+.226*h),(.601*h,.23,.477*h),"violet",(side*16,-side*21,0))
            start=(side*.134,y,.533+.378*h)
            end=(side*(.525+.528*h),y,.309+.375*h)
            mid=(side*.559,y,.389+.659*h)
            rod(start,mid,.023,"pink")
            rod(mid,end,.023,"lilac")
            orb(end,.063,"ice")
    for i in range(7):
        y=-.847+i*.282
        box((0,y,.321+.622*(1-y*y)**.5),(.159,.201,.184),"gold")
    ring((0,0,.191),1.361,.028,"lilac",(17,0,0))


def psionics():
    # A levitating faceted resonator with alternating support fields.
    for side in (-1,1):
        cone((0,0,.32*side),.469 if side>0 else 0,0 if side>0 else .469,.792,"violet",sides=5)
        for i in range(3):
            ring((0,0,(.256+.235*i)*side),.719+.267*i,.028,"lilac" if i%2 else "gold")
        orb((0,0,side*1.039),.119,"pink")
    for angle in around(5):
        rod(radial(angle,.497,0),(0,0,.746),.024,"pink")
        rod(radial(angle,.497,0),(0,0,-.746),.024,"pink")
        orb(radial(angle,1.204,0),.132,"gold")
        ring(radial(angle,1.204,0),.191,.018,"lilac",(90,0,angle+90))


def antidote():
    # Single-dose medical ampoule with a ceramic shield and dosage marks.
    cyl((0,0,-.097),.646,1.522,"glass")
    cyl((0,0,-.31),.544,.894,"mint")
    for z in (-.915,.729):
        cyl((0,0,z),.714,.216,"ivory",sides=12)
        ring((0,0,z),.717,.039,"green")
    cone((0,0,.928),.541,.351,.244,"steel")
    cyl((0,0,1.124),.416,.174,"gold",sides=12)
    cyl((0,0,1.236),.291,.072,"mint")
    for z in (-.652,-.47,-.288,-.106,.076,.258,.44):
        box((.421,-.505,z),(.193,.067,.035),"ice",(0,0,39))
    box((-.107,-.653,-.167),(.739,.132,.759),"ivory",bevel=.061)
    box((-.107,-.738,-.167),(.531,.064,.166),"red")
    box((-.107,-.74,-.167),(.166,.064,.531),"red")


def symbiosis():
    # A translucent host and a gold companion curl around their shared nucleus.
    for offset,material,edge in ((0,"green","lime"),(180,"blue","mint")):
        points=[]
        for i in range(15):
            a=radians(offset+i*11)
            x=cos(a)*(.531+i*.041)
            y=sin(a)*.457
            z=sin(a)*(.531+i*.041)
            radius=.327-i*.017
            orb((x,y,z),(radius,radius,radius*1.129),material)
            points.append((x,y-radius,z))
        for p,q in zip(points,points[1:]):
            rod(p,q,.023,edge)
        x,y,z=points[1]
        orb((x,y,z),.079,"gold")
        for i in (4,8,12):
            x,y,z=points[i]
            orb((x*1.162,y,z*1.162),.071,edge)
    orb((0,0,0),.263,"hot")
    ring((0,0,0),1.286,.043,"brass",(90,0,25))
    ring((0,0,0),1.36,.021,"mint",(90,0,25))


def fungi():
    deck(-.882,1.188,"mint")
    cyl((0,0,-.73),1.046,.137,"green")
    for x,y,h,r,tone in ((-.377,.16,1.461,.613,"violet"),(.493,.02,.971,.449,"orange"),(-.126,-.594,.676,.383,"red")):
        z=-.694+h
        cone((x,y,z-h*.5),r*.36,r*.22,h,"ivory")
        ring((x,y,z-.15),r*.342,.031,"gold")
        orb((x,y,z),(r,r,r*.695),tone)
        ring((x,y,z-.061),r*.974,.048,"pink" if tone=="violet" else "hot")
        for a in around(6):
            dx,dy,_=radial(a,r*.532,0)
            orb((x+dx,y+dy,z+r*.567),(.089,.081,.051),"ivory")
    for a in (14,176,225,322):
        rod(radial(a,1.1,-.75),radial(a,1.1,1.328),.031,"silver")
    ring((0,0,1.328),1.1,.058,"steel")
    ring((0,0,1.366),1.017,.026,"mint")
    cyl((0,0,1.37),.956,.051,"glass")


def gaia():
    # An inhabited globe held in a branching tree of orbital habitats.
    orb((0,0,-.379),.842,"blue")
    for a in around(7,17):
        x,y,_=radial(a,.641,0)
        orb((x,y,-.201),(.226,.368,.452),"green",(0,19,a))
    ring((0,0,-.24),1.386,.035,"mint",(22,-8,0))
    ring((0,0,-.24),1.273,.017,"gold",(22,-8,0))
    for a in around(5):
        stem=radial(a,.638,.158)
        rod(stem,radial(a,.717,.709),.076,"brass")
        rod(radial(a,.717,.709),(0,0,.806),.068,"gold")
        orb(radial(a,.821,.833),(.461,.324,.12),"green",(0,-24,a))
        orb(radial(a,.46,1.103),(.361,.181,.091),"lime",(0,-47,a))
    orb((0,0,.96),.263,"glass")


def mutation():
    # A single changed rung, isolated between the two synthesis collars.
    for sign,coat in ((-1,"gold"),(1,"silver")):
        previous=None
        for i in range(31):
            angle = i*17 + sign*90
            p=radial(angle,.558,-1.176+i*.0784)
            if previous:
                rod(previous,p,.077,coat)
            if i%3==0:
                tone="hot" if i==15 else ("mint" if sign<0 else "lilac")
                orb(p,.123,tone if i==15 else coat)
                rod(p,(0,0,p[2]),.046,tone)
            previous=p
        ring((0,0,sign*1.179),.597,.087,"steel")
        ring((0,0,sign*1.27),.668,.032,"mint")
    ring((0,0,0),.932,.027,"hot")
    orb((0,0,0),.162,"hot")


def hyper5():
    # Orbital seed vault. Three articulated petals cradle a new ecosystem.
    deck(-1.178,.774,"lime",6)
    cone((0,0,-.866),.46,.22,.437,"brass",sides=6)
    for a in around(3,20):
        p=radial(a,.993,-.11)
        rod((0,0,-.829),p,.137,"ivory")
        orb(p,.186,"gold")
        orb(radial(a,1.046,.493),(.66,.281,.119),"silver",(0,-76,a))
        orb(radial(a,1.139,.583),(.396,.144,.068),"mint",(0,-76,a))
        rod(p,radial(a,1.247,1.179),.034,"lime")
    globe((0,0,.024),.692,"green","mint")
    sprout(0,0,.626,.851)
    ring((0,0,.024),.942,.041,"gold",(25,0,0))


MODELS = {
    "academy": academy, "xeno": xeno, "alien": alien, "exchange": exchange,
    "astro": astro, "government": government, "currency": currency, "hyper3": hyper3,
    "computer1": computer1, "lab": lab, "computer2": computer2, "guidance": guidance,
    "neural": neural, "scoutlab": scoutlab, "security": security, "university": university,
    "holo": holo, "computer3": computer3, "cybersec": cybersec, "accuracy": accuracy,
    "crystal": crystal, "autolab": autolab, "computer4": computer4, "analyzer": analyzer,
    "androidF": androidF, "androidW": androidW, "androidS": androidS, "cybernet": cybernet,
    "virtual": virtual, "pleasure": pleasure, "computer5": computer5, "lotus": lotus,
    "hyper4": hyper4, "farm": farm, "biosphere": biosphere, "clone": clone, "soil": soil,
    "seeds": seeds, "microbiotics": microbiotics, "telepathy": telepathy, "terraform": terraform,
    "subfarm": subfarm, "weather": weather, "intelligence": intelligence, "psionics": psionics,
    "antidote": antidote, "symbiosis": symbiosis, "fungi": fungi, "gaia": gaia,
    "mutation": mutation, "hyper5": hyper5
}


def build(key):
    MODELS[key]()
