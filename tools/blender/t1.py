import numpy as np,time
from parts import *
import sdf
t=time.time();M={}
D=T['dx'];L=T['lx'];A=.05*max(0,T['a']-1)+.02;LG=.06*max(0,T['l']-1)+.01
M['arm']=two(lambda P:np.maximum(arm(P),np.maximum(P[...,1]-1.62,.99-P[...,1])),(.2+D-A,.97,-.1-A),(.4+D+A,1.64,.1+A),.004)
M['hand']=two(hand,(.2+D,.79,-.07),(.36+D,1.04,.12),.0022)
M['head']=mesh(lambda P:np.maximum(np.minimum(su(head(P),neck(P),k=.03),np.maximum(su(torso(P)+.004,neck(P),k=.035),(np.hypot(P[...,0]/(.135*T['n']),(P[...,2]+.005)/(.125*T['td']))-1)*.1)),1.6-P[...,1]),(-.18,1.59,-.18),(.17,2.13,.17),.003)
M['helmet']=mesh(helmet,(-.17,1.82,-.2),(.17,2.17,.19),.0028);M['liner']=mesh(liner,(-.16,1.86,-.2),(.16,2.16,.19),.005);M['bumper']=mesh(bumper,(-.1,1.86,-.2),(.1,2.11,.19),.003)
M['mopen']=bars('open');M['mask']=bars('std');M['mcage']=bars('cage');M['visor']=visor();M['towel']=towel();M['dreads']=dreads('dreads');M['flow']=dreads('flow');M['brace']=brace();M['elbow']=elbow();M['tape']=tape();M['clips']=clips();M['chin']=chin()
M['shoe']=two(shoe,(.03+L,0,-.12),(.18+L,.14,.23),.0025);M['sole']=two(sole,(.03+L,-.015,-.12),(.18+L,.05,.23),.0025);M['laces']=laces()
M['shin']=two(lambda P:np.maximum(shin(P)-.003,np.maximum(P[...,1]-.5,.1-P[...,1])),(.02+L,.08,-.13),(.2+L,.52,.11),.004)
M['bodyc']=mesh(lambda P:su(np.minimum(su(torso(P),thigh(P),k=.03),su(shin(P),thigh(P),k=.03)),legpads(P),k=.006),(-.36,.3,-.27),(.36,1.9,.32),.0045)
M['padc']=mesh(lambda P:np.minimum(su(torso(P),padbody(P),k=.03),upperarm(P)-.004),(-.5,1.0,-.27),(.5,1.85,.32),.0055)
np.savez(TYPE+'_parts.npz',**{k+s:a for k,m in M.items() for s,a in zip(('_v','_f'),m)});print({k:len(m[1]) for k,m in M.items()},round(time.time()-t))
