import numpy as np,time
from parts import *
import sdf
t=time.time();M={}
def two(f,lo,hi,h):m=mesh(f,lo,hi,h);return join(m,mir(m))
M['arm']=two(lambda P:np.maximum(arm(P),np.maximum(P[...,1]-1.62,.99-P[...,1])),(.2,.97,-.1),(.4,1.64,.1),.004)
M['hand']=two(hand,(.21,.8,-.06),(.34,1.04,.1),.0022)
M['head']=mesh(lambda P:np.maximum(su(head(P),neck(P),k=.03),1.72-P[...,1]),(-.13,1.70,-.13),(.13,2.13,.15),.003)
M['helmet']=mesh(helmet,(-.17,1.82,-.2),(.17,2.17,.19),.0028);M['liner']=mesh(liner,(-.16,1.86,-.2),(.16,2.16,.19),.005);M['bumper']=mesh(bumper,(-.1,1.86,-.2),(.1,2.11,.19),.003)
M['mask']=maskbars();M['clips']=clips();M['chin']=chin()
M['shoe']=two(shoe,(.04,0,-.1),(.16,.14,.2),.0025);M['sole']=two(sole,(.04,-.015,-.1),(.16,.05,.2),.0025);M['laces']=laces()
M['shin']=two(lambda P:np.maximum(shin(P)-.003,np.maximum(P[...,1]-.5,.1-P[...,1])),(.03,.08,-.1),(.18,.52,.08),.004)
M['bodyc']=mesh(lambda P:su(np.minimum(su(torso(P),thigh(P),k=.03),su(shin(P),thigh(P),k=.03)),legpads(P),k=.006),(-.24,.3,-.19),(.24,1.9,.19),.0045)
M['padc']=mesh(lambda P:np.minimum(su(torso(P),padbody(P),k=.03),upperarm(P)-.004),(-.4,1.0,-.2),(.4,1.85,.2),.0055)
np.savez('parts.npz',**{k+s:a for k,m in M.items() for s,a in zip(('_v','_f'),m)});print({k:len(m[1]) for k,m in M.items()},round(time.time()-t))
