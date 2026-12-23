import numpy as np
from parts import *
d=dict(np.load(TYPE+'_parts.npz'))
for k,m in dict(dreads=dreads('dreads'),flow=dreads('flow'),head=mesh(lambda P:np.maximum(np.minimum(su(head(P),neck(P),k=.03),np.maximum(su(torso(P)+.004,neck(P),k=.035),(np.hypot(P[...,0]/(.135*T['n']),(P[...,2]+.005)/(.125*T['td']))-1)*.1)),1.6-P[...,1]),(-.18,1.59,-.18),(.18,2.13,.18),.0035),elbow=elbow(),tape=tape()).items():d[k+'_v'],d[k+'_f']=m
np.savez(TYPE+'_parts.npz',**d)
