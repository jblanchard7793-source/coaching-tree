# the sculpt: a receiver / linebacker build. y is up, z is the way he faces, matching the game's skeleton
import numpy as np,sys
from sdf import *
import os
TYPE=os.environ.get('BODY','athlete')
# arm, leg, calf thickness; how far arms and legs move out; torso width and depth; belly; pads; neck; feet and hands
T=dict(lean=dict(a=.9,l=.92,c=.95,dx=-.006,lx=-.004,tw=.95,td=.95,b=0,pd=.97,n=.94,f=.98),
 athlete=dict(a=1,l=1,c=1,dx=0,lx=0,tw=1,td=1,b=0,pd=1,n=1,f=1),
 power=dict(a=1.14,l=1.12,c=1.1,dx=.018,lx=.008,tw=1.09,td=1.12,b=.3,pd=1.05,n=1.14,f=1.04),
 big=dict(a=1.32,l=1.34,c=1.26,dx=.062,lx=.03,tw=1.22,td=1.3,b=1,pd=1.12,n=1.3,f=1.1))[TYPE]
# each limb is sculpted at one size, then thickened around its own bone and moved out to make room
def limb(f,x0,k,dx,back=False):
    def g(P):Q=np.abs(P[...,0]);R=P.copy();R[...,0]=(Q-x0-dx)/k+x0;R[...,2]=P[...,2]/k;return f(R)*min(k,1.15)
    return g
def S(P):Q=P.copy();Q[...,0]=np.abs(Q[...,0]);return Q
def torso0(P):
    Q=S(P);return su(ell(P,(0,.99,-.012),(.155,.13,.112)),ell(Q,(.078,.95,-.062),(.082,.1,.08)),ell(P,(0,1.17,.002),(.148,.22,.1)),ell(P,(0,1.42,-.006),(.176,.25,.126)),ell(Q,(.128,1.42,-.04),(.072,.18,.072)),ell(Q,(.085,1.5,.072),(.1,.078,.06)),rc(Q,(.03,1.735,-.028),(.2,1.655,-.02),.042,.05),k=.045)
def torso(P):
    R=P.copy();R[...,0]=P[...,0]/T['tw'];R[...,2]=P[...,2]/T['td'];d=torso0(R);b=T['b']
    if b:d=su(d,ell(P,(0,1.225,.035*b),(.15+.095*b,.17+.05*b,.115+.105*b)),ell(P,(0,1.05,.0),(.15+.06*b,.13,.115+.05*b)),k=.07)
    return d
def thigh_(P):
    Q=S(P);return su(rc(Q,(.09,.95,-.002),(.1,.55,.008),.085,.056),ell(Q,(.128,.76,.026),(.056,.18,.064)),ell(Q,(.074,.655,.038),(.042,.095,.044)),ell(Q,(.1,.79,.05),(.05,.2,.052)),ell(Q,(.1,.745,-.046),(.06,.19,.058)),ell(Q,(.1,.525,.028),(.046,.062,.046)),k=.03)
def shin_(P):
    Q=S(P);return su(rc(Q,(.1,.52,.004),(.1,.09,-.01),.048,.031),ell(Q,(.08,.365,-.04),(.036,.115,.038)),ell(Q,(.121,.38,-.036),(.033,.105,.037)),ell(Q,(.106,.33,.012),(.03,.15,.03)),k=.022)
def upperarm_(P):
    Q=S(P);return su(rc(Q,(.285,1.61,0),(.29,1.30,-.004),.055,.041),ell(Q,(.302,1.575,0),(.066,.115,.074)),ell(Q,(.284,1.435,.028),(.043,.095,.043)),ell(Q,(.304,1.475,-.028),(.044,.12,.049)),ell(Q,(.278,1.41,-.028),(.037,.095,.039)),k=.016)
def forearm_(P):
    Q=S(P);w=Q.copy();w[...,0]=(w[...,0]-.29)*(1+.22*np.clip((1.12-w[...,1])/.12,0,1))+.29
    return su(rc(w,(.29,1.30,-.004),(.29,.99,.002),.041,.028),ell(Q,(.307,1.225,.013),(.035,.105,.039)),ell(Q,(.275,1.205,-.004),(.034,.11,.042)),ell(Q,(.29,1.295,-.024),(.022,.034,.02)),k=.016)
upperarm=limb(upperarm_,.29,T['a'],T['dx']);forearm=limb(forearm_,.29,1+(T['a']-1)*.75,T['dx'])
def arm(P):return su(upperarm(P),forearm(P),k=.02)
thigh=limb(thigh_,.1,T['l'],T['lx']);shin=limb(shin_,.1,T['c'],T['lx'])
WR_=1+(T['a']-1)*.4
def padbody(P):   # what the jersey hangs on
    Q=S(P);Q[...,0]/=(.29+T['dx'])/.29*(1+(T['pd']-1)*.3);Q[...,2]/=T['pd'];return su(ell(Q,(.2,1.692,-.002),(.115,.05,.118)),ell(Q,(.283,1.65,0),(.062,.062,.094)),ell(Q,(0,1.57,.03),(.194,.15,.122)),ell(Q,(0,1.585,-.04),(.196,.165,.116)),k=.035)
def legpads(P):   # thigh boards with ribs and a knee cup, showing through tight pants
    Q=S(P);z=Q[...,2];u=(Q[...,0]-.112-T['lx'])/T['l'];w=.052-.012*np.clip((.8-Q[...,1])/.1,-1,1);t=thigh(P)
    a=np.maximum(np.maximum(t-.013,np.maximum(np.abs(u)-w,np.abs(Q[...,1]-.775)-.098)),-z)
    a=a+.0022*(np.cos((Q[...,1]-.775)*125)<-.55)*(np.abs(u)<.036)
    k=np.maximum(np.maximum(su(t,shin(P),k=.03)-.012,np.hypot(u+.012,(Q[...,1]-.533)*.8)-.045),-z);return np.minimum(a,k)
def neck(P):
    R=P.copy();R[...,0]/=T['n'];R[...,2]=(R[...,2]+.012)/(1+(T['n']-1)*.7)-.012;P=R
    return su(rc(P,(0,1.70,-.02),(0,1.9,-.008),.073,.062),rc(S(P),(.05,1.72,.035),(.052,1.9,-.02),.017,.02),rc(S(P),(.028,1.83,-.04),(.1,1.70,-.036),.03,.042),k=.02)
def head(P):
    Q=S(P);d=su(ell(P,(0,2.015,-.014),(.076,.097,.098)),ell(P,(0,1.955,.02),(.062,.09,.076)),ell(P,(0,1.885,.055),(.036,.03,.038)),ell(Q,(.045,1.925,.02),(.02,.045,.05)),k=.03)
    d=su(d,ell(Q,(.043,1.965,.066),(.024,.016,.02)),k=.02);d=su(d,ell(Q,(.026,2.012,.082),(.028,.009,.012)),k=.015)
    d=ss(d,ell(Q,(.031,1.993,.1),(.019,.013,.017)),.012)
    d=su(d,rc(P,(0,2.0,.088),(0,1.957,.113),.0085,.0125),ell(Q,(.0125,1.953,.098),(.009,.0085,.012)),k=.01)
    d=su(d,ell(P,(0,1.921,.0885),(.026,.0055,.0125)),ell(P,(0,1.910,.087),(.022,.006,.012)),k=.006);d=ss(d,box(P,(0,1.9155,.101),(.024,.0008,.01)),.004)
    return su(d,ell(Q,(.0775,1.975,-.01),(.012,.03,.02)),k=.008)
def hand_(P):
    Q=S(P);x=.289;d=box(Q,(x,.94,.003),(.0135,.043,.039),.0125);d=su(d,rc(Q,(x,1.0,.002),(x,.95,.003),.026,.026)*1.0,k=.02)
    d=su(d,ell(Q,(x-.008,.945,.03),(.017,.035,.017)),k=.015)
    for i in range(4):
        z=.003+(i-1.5)*.0205;l=(.062,.078,.073,.056)[i];r=.0102-(i==0)*.001;p=[V((x,.902,z))]
        for a,w in ((.12,.44),(.5,.32),(.85,.26)):p.append(p[-1]+V((-np.sin(a)*l*w*1.15,-np.cos(a)*l*w*1.15,(i-1.5)*.0012)))
        f=np.minimum(np.minimum(rc(Q,p[0],p[1],r*1.06,r),rc(Q,p[1],p[2],r,r*.95)),rc(Q,p[2],p[3],r*.95,r*.8));d=su(d,f,k=.006)
    t=[(x-.004,.962,.03),(x-.013,.93,.055),(x-.019,.902,.064),(x-.024,.882,.064)];d=su(d,np.minimum(np.minimum(rc(Q,t[0],t[1],.014,.0125),rc(Q,t[1],t[2],.0125,.0112)),rc(Q,t[2],t[3],.0112,.009)),k=.012)
    c=np.maximum(np.abs(Q[...,1]-1.012)-.014,np.hypot((Q[...,0]-x)*1.12,Q[...,2]-.002)-.0335);return su(d,c,k=.004)
hand=limb(hand_,.29,WR_,T['dx'])
HC=V((0,1.992,-.012))
def shellO(P,o=0):
    q=P-HC;y=q[...,1];z=q[...,2];a=.139+o;b=.153+o;c=.168+o+.006*np.exp(-((y-.02)/.09)**2)*(z<0);e=2.25
    n=(np.abs(q[...,0]/a)**e+np.abs(y/b)**e+np.abs(z/c)**e)**(1/e);return (n-1)*.145
OPEN=[(.4,.062),(.155,.066),(.118,.062),(.092,.04),(.078,.005),(.074,-.03),(.084,-.055),(.1,-.075),(.108,-.1),(.1,-.4),(.4,-.4)]
def helmet(P):
    q=P-HC;ax=np.abs(q[...,0]);y=q[...,1];z=q[...,2]
    flare=.006*np.clip((-y-.07)/.06,0,1);d=shellO(P,flare)
    # raised centre ridge, a flex panel on the brow and a side channel, like a modern helmet
    d-=.0035*(1-np.clip((ax-.036)/.007,0,1))*np.clip((y+.0)/.05,0,1)
    g=np.abs(poly(z,y,[(.1,.085),(.02,.1),(-.06,.075),(-.115,.02),(-.08,-.0),(-.03,.045),(.05,.055)]));d+=.0032*np.exp(-(g/.0042)**2)*(ax>.06)
    d=np.maximum(d,-shellO(P,-.011))
    d=np.maximum(d,(lambda b:b)(-(y-(-.112-.036*np.clip((z+.06)/.12,0,1)))))
    d=ss(d,poly(z,y,OPEN),.006)
    Q=S(P)-HC
    for c,h in (((.134,-.036,-.012),(.03,.0125,.0125)),):d=ss(d,np.linalg.norm((Q-V(c))/V((3,1,1)),axis=-1)-.0125,.004)
    for zz,yy in ((.055,.135),(-.005,.148),(-.065,.135)):d=ss(d,box(Q,(.062,yy,zz),(.0055,.03,.016),.005),.004)
    for yy in (.03,.0):d=ss(d,box(Q,(.05,yy,-.17),(.016,.0045,.03),.004),.003)
    return d
def liner(P):
    q=P-HC;d=np.maximum(shellO(P,-.0125),-shellO(P,-.036));d=np.maximum(d,-(q[...,1]+.1));d=ss(d,poly(q[...,2]+.012,q[...,1]+.008,OPEN),.01);return d
def bumper(P):
    q=P-HC;d=np.maximum(shellO(P,.0095),-shellO(P,-.004));f=np.maximum(np.maximum(np.abs(q[...,1]-.077)-.0135,np.abs(q[...,0])-.078),-q[...,2]);b=np.maximum(np.maximum(np.abs(q[...,1]+.098)-.0135,np.abs(q[...,0])-.07),q[...,2]);return np.maximum(d,np.minimum(f,b))
def bars(kind):
    o=HC;B=[];w=lambda y,zf,r=.0062,zs=.066,xs=.137:B.append(tube([o+V((-xs,y+.004,zs)),o+V((-xs+.012,y,zs+.05)),o+V((-.086,y-.003,zf-.03)),o+V((-.035,y-.005,zf)),o+V((.035,y-.005,zf)),o+V((.086,y-.003,zf-.03)),o+V((xs-.012,y,zs+.05)),o+V((xs,y+.004,zs))],r,8,5))
    w(-.036,.196);w(-.074,.202,zs=.084,xs=.134);w(-.118,.193,zs=.09,xs=.124)
    if kind=='cage':w(-.002,.19,zs=.075,xs=.13)
    for s in (-1,1):
        B.append(tube([o+V((s*.137,.0,.07)),o+V((s*.128,-.02,.105)),o+V((s*.118,-.036,.124))],.0062,8,5))
        if kind!='open':B.append(tube([o+V((s*.036,-.036,.196)),o+V((s*.034,-.076,.205)),o+V((s*.03,-.122,.193))],.0058,8,5))
        B.append(tube([o+V((s*.104,-.038,.15)),o+V((s*.1,-.077,.158)),o+V((s*.092,-.121,.149))],.0058,8,5))
    if kind=='open':B.append(tube([o+V((0,-.076,.206)),o+V((0,-.122,.196))],.0058,8,5))
    if kind=='cage':
        B.append(tube([o+V((0,.066,.176)),o+V((0,.035,.19)),o+V((0,-.002,.194)),o+V((0,-.038,.2)),o+V((0,-.078,.207)),o+V((0,-.122,.196))],.0058,8,5))
        for s in (-1,1):B.append(tube([o+V((s*.062,-.002,.182)),o+V((s*.06,-.04,.188)),o+V((s*.056,-.078,.195)),o+V((s*.05,-.122,.186))],.0055,8,5))
    return join(*B)
def clips():
    B=[]
    for s in (-1,1):
        for y,z in ((-.034,.064),(-.092,.082)):
            f=lambda P,s=s,y=y,z=z:box(P,HC+V((s*.1425,y,z)),(.006,.011,.0135),.005);c=HC+V((s*.1425,y,z));B.append(mesh(f,c-.02,c+.02,.0022))
    return join(*B)
def chin():
    c=HC+V((0,-.132,.112));f=lambda P:ss(ell(P,c,(.036,.026,.026)),ell(P,c+V((0,.012,-.012)),(.033,.026,.026)),.004);B=[mesh(f,c-.045,c+.045,.0025)]
    for s in (-1,1):
        B.append(tube([c+V((s*.03,.004,.006)),c+V((s*.075,.022,-.012)),HC+V((s*.127,-.088,.055)),HC+V((s*.142,-.06,.025))],.0072,8,5,.35));B.append(tube([c+V((s*.03,-.008,.0)),c+V((s*.07,-.004,-.03)),HC+V((s*.12,-.13,.03)),HC+V((s*.139,-.1,-.005))],.0072,8,5,.35))
    return join(*B)
def shoe_(P):
    Q=S(P);x=.1;f=su(ell(Q,(x,.05,-.03),(.036,.048,.046)),ell(Q,(x+.001,.04,.07),(.044,.034,.075)),ell(Q,(x+.002,.034,.13),(.042,.026,.052)),rc(Q,(x,.1,-.012),(x,.055,.02),.036,.036),k=.03);t=np.maximum(np.abs(Q[...,1]-.118)-.01,np.hypot(Q[...,0]-x,(Q[...,2]+.008)*.86)-.0415);return np.maximum(su(f,t,k=.015),-(Q[...,1]-.012))
def sole_(P):
    Q=S(P);x=.101;z=Q[...,2];lift=.006*np.clip((z-.1)/.08,0,1)**2*3;w=.036+.009*np.exp(-((z-.08)/.05)**2);Y=Q[...,1]-.013-lift
    cx=np.maximum(np.maximum((z-.186),-(z+.078)),np.abs(Q[...,0]-x)-w);e=((z-.055)/.132);r=np.maximum(np.abs(Q[...,0]-x)-w*np.sqrt(np.clip(1-np.abs(e)**4,0,1)),np.abs(z-.055)-.132);d=np.maximum(r,np.abs(Y)-.0075)
    for a,b in ((-.026,.135),(.026,.13),(-.03,.09),(.03,.085),(-.02,-.05),(.02,-.05),(0,.16)):d=np.minimum(d,rc(Q,(x+a,.012,b),(x+a,-.006,b),.009,.0055))
    return d
shoe=limb(shoe_,.1,T['f'],T['lx']);sole=limb(sole_,.1,T['f'],T['lx'])
def laces():
    B=[]
    for i in range(6):
        z=.026+i*.0135;y=.098-i*.0068;B.append(tube([(.1-.017,y-.005,z),(.1,y+.0035,z+.003),(.1+.017,y-.005,z)],.0034,6,4,.6))
    m=join(*B);m[0][:,0]=(m[0][:,0]-.1)*T['f']+.1+T['lx'];m[0][:,2]*=T['f'];return join(m,mir(m))

DROP=.028;BIG=1.04   # the helmet sits down between the shoulder pads
def seat(v,neckish=False):
    v=np.asarray(v,float);w=np.ones(len(v))
    if neckish:t=np.clip((v[:,1]-1.79)/.09,0,1);w=t*t*(3-2*t)
    q=HC+(v-HC)*BIG-V((0,DROP,0));return v+(q-v)*w[:,None]

# ---- gear: worn by some and not others ----
Z=T['a'];AX=.29+T['dx'];LX=.1+T['lx']
def two(f,lo,hi,h):m=mesh(f,lo,hi,h);return join(m,mir(m))
def ring(f,y0,y1,t,rib=0):   # a sleeve or strap that hugs whatever is under it
    return lambda P:np.maximum(f(P)-t-(rib and .0012*np.cos(P[...,1]*rib)),np.abs(P[...,1]-(y0+y1)/2)-(y1-y0)/2)
def visor():
    f=lambda P:np.maximum(np.maximum(np.maximum(shellO(P,.013),-shellO(P,.0095)),np.maximum((P-HC)[...,1]-.062,-.034-(P-HC)[...,1])),np.maximum(.03-(P-HC)[...,2],np.abs(P[...,0])-.128));return mesh(f,HC-.19,HC+.21,.0045)
def towel():
    def f(P):
        x=P[...,0]-.085-T['lx'];y=P[...,1];zf=np.interp(y.ravel(),YS,ZF).reshape(y.shape);w=.036+.012*np.clip((1.1-y)/.2,0,1);z=P[...,2]-zf-.012-.009*np.sin(x*95+y*9)*np.clip((1.12-y)/.12,0,1);return np.maximum(np.maximum(np.abs(x)-w,np.abs(y-.965)-.165),np.abs(z)-.0055)*.7
    YS=np.linspace(.78,1.14,10);ZF=[]
    for y in YS:
        zz=np.arange(.02,.45,.002);q=np.stack([np.full(zz.shape,.085+T['lx']),np.full(zz.shape,y),zz],-1);d=np.minimum(torso(q),thigh(q))-.014;ZF.append(zz[d<0].max() if (d<0).any() else .05)
    ZF=np.maximum.accumulate(V(ZF)[::1]) if 0 else np.maximum(V(ZF),V(ZF)[-1]-.02);return mesh(f,(.02,.79,.03),(.17+T['lx'],1.14,.36),.0045)
def dreads(kind):
    r=np.random.RandomState(3);B=[]
    if kind=='dreads':
        for q in range(24):
            a=(q/23-.5)*2.5;x=np.sin(a)*.1;z=-np.cos(a)*.108;l=.16+((q*7)%5)*.022;B.append(tube([(x,1.905,z),(x*1.13,1.855,z*1.13-.012),(x*1.24+r.randn()*.006,1.905-l*.62,z*1.25-.024),(x*1.24+r.randn()*.01,1.905-l,z*1.2-.028)],.011,5,2))
    else:
        for q in range(34):
            a=(q/33-.5)*2.3;x=np.sin(a)*.1;z=-np.cos(a)*.106;l=.085+r.rand()*.045;B.append(tube([(x,1.9,z),(x*1.1,1.86,z*1.12-.008),(x*1.2+r.randn()*.004,1.9-l,z*1.26-.02-r.rand()*.012)],.0105,4,2,.55))
    return join(*B)
def brace():
    leg=lambda P:np.minimum(su(thigh(P),shin(P),k=.03),legpads(P))-.004;g=lambda P:np.minimum(np.minimum(ring(leg,.605,.64,.017)(P),ring(leg,.555,.585,.018)(P)),np.minimum(ring(leg,.465,.495,.019)(P),ring(leg,.405,.435,.012)(P)))
    def h(P):
        Q=S(P);o=LX+.062*T['l'];b=np.minimum(box(Q,(o,.525,.004),(.008,.115,.014),.006),ell(Q,(o+.004,.525,.004),(.011,.026,.026)));o2=LX-.056*T['l'];b2=box(Q,(o2,.525,.004),(.006,.11,.012),.005);return np.minimum(g(P),np.minimum(b,b2))
    return two(h,(LX-.15,.38,-.17),(LX+.17,.67,.18),.0055)
def elbow():return two(ring(arm,1.2,1.385,.007,520),(AX-.12,1.18,-.12),(AX+.12,1.4,.12),.004)
def tape():return two(ring(lambda P:np.minimum(arm(P),hand(P)),1.03,1.085,.0065,900),(AX-.07,1.0,-.07),(AX+.07,1.11,.07),.003)
