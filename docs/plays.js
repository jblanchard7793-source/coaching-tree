// ---------- Formations and playbooks ----------
// Offense's own frame: x is yards from the line (minus = backfield), z is yards from the ball (plus = right).
// Slots: L/R + T,G (line) Y (tight end) X (split end) S (slot) W (wing or halfback). FB, TB, QB, C stand alone.
const FORMS={
 dwing:{n:'Double wing',d:'2 tight ends, 2 wings, fullback',p:[3,0,2],q:-1.5,rb:{RW:[-1.6,5.9],FB:[-4.2,0],LW:[-1.6,-5.9]},wr:{},te:{RY:[-.7,4.4],LY:[-.7,-4.4]}},
 wingt:{n:'Wing-T',d:'Tight end and wing right, halfback, split end left',p:[3,1,1],q:-1.5,rb:{RW:[-1.6,5.9],FB:[-4.2,0],LW:[-4.2,-2.8]},wr:{LX:[-.8,-13]},te:{RY:[-.7,4.4]}},
 fullt:{n:'Full house T',d:'3 backs, 2 tight ends',p:[3,0,2],q:-1.5,rb:{RW:[-4.6,2.7],FB:[-4.2,0],LW:[-4.6,-2.7]},wr:{},te:{RY:[-.7,4.4],LY:[-.7,-4.4]}},
 flex:{n:'Flexbone',d:'Fullback, 2 slotbacks, 2 split ends',p:[3,2,0],q:-1.5,rb:{RW:[-1.6,5],FB:[-3.4,0],LW:[-1.6,-5]},wr:{LX:[-.8,-18],RX:[-.8,18]},te:{}},
 iform:{n:'I formation',d:'Tailback behind a fullback',p:[2,2,1],q:-1.5,rb:{TB:[-6.9,0],FB:[-4.3,0]},wr:{LX:[-.8,-18],RX:[-1.5,18]},te:{RY:[-.7,4.4]}},
 split:{n:'Split backs',d:'2 halfbacks side by side',p:[2,2,1],q:-1.5,rb:{RW:[-4.4,2.1],LW:[-4.4,-2.1]},wr:{LX:[-.8,-18],RX:[-1.5,18]},te:{RY:[-.7,4.4]}},
 ace:{n:'Ace',d:'1 back, 2 tight ends',p:[1,2,2],q:-1.5,rb:{TB:[-6.9,0]},wr:{LX:[-.8,-18],RX:[-1.5,18]},te:{RY:[-.7,4.4],LY:[-1.5,-5.6]}},
 heavy:{n:'Heavy',d:'3 tight ends, 1 back',p:[1,1,3],q:-1.5,rb:{TB:[-6.9,0]},wr:{LX:[-.8,-17]},te:{RY:[-.7,4.4],LY:[-.7,-4.4],RW:[-1.7,5.9]}},
 gun11:{n:'Shotgun doubles',d:'3 receivers, tight end, 1 back',p:[1,3,1],gun:1,q:-5.2,rb:{TB:[-5,-1.9]},wr:{LX:[-.8,-20],RX:[-1.5,20],LS:[-1.5,-11]},te:{RY:[-.7,4.4]}},
 gun10:{n:'Shotgun four wide',d:'4 receivers, 1 back',p:[1,4,0],gun:1,q:-5.2,rb:{TB:[-5,-1.9]},wr:{LX:[-.8,-20],RX:[-.8,20],LS:[-1.5,-11],RS:[-1.5,11]},te:{}},
 gun20:{n:'Shotgun split backs',d:'2 backs beside the quarterback',p:[2,2,1],gun:1,q:-5.2,rb:{RW:[-5,2],LW:[-5,-2]},wr:{LX:[-.8,-20],RX:[-1.5,20]},te:{RY:[-.7,4.4]}},
 pistol:{n:'Pistol',d:'Back directly behind a short shotgun',p:[1,2,2],gun:1,q:-4,rb:{TB:[-7,0]},wr:{LX:[-.8,-18],RX:[-1.5,18]},te:{RY:[-.7,4.4],LY:[-1.5,-5.6]}},
 swing:{n:'Single wing',d:'Direct snap, wingback, fullback, blocking back',p:[3,1,1],gun:1,q:-5,rb:{RW:[-1.6,6],FB:[-4.4,2],LW:[-2.6,-2.6]},wr:{LX:[-.8,-9]},te:{RY:[-.7,4.4]}}};
const OLS={LT:-2.9,LG:-1.45,C:0,RG:1.45,RT:2.9};
const formOf=o=>FORMS[o.form]||((p,gun)=>{const F={n:'Custom',p,gun,q:gun?-5.2:-1.5,rb:{},wr:{},te:{}};
  F.rb=p[0]===1?{TB:gun?[-5,-1.9]:[-6.9,0]}:p[0]===2?{TB:gun?[-5,-1.9]:[-6.9,0],FB:gun?[-4.4,1.9]:[-4.3,0]}:{RW:[-1.6,5.9],FB:gun?[-5,1.9]:[-4.2,0],LW:[-1.6,-5.9]};
  Object.entries({LX:[-.8,-19],RX:[-1.5,19],LS:[-1.5,-11],RS:[-1.5,12],LS2:[-1.5,-7.6]}).slice(0,p[1]).forEach(([k,v])=>F.wr[k]=v);Object.entries({RY:[-.7,4.4],LY:[-.7,-4.4],[p[0]<3?'RW':'VY']:[-1.9,7.2]}).slice(0,p[2]).forEach(([k,v])=>F.te[k]=v);return F})(o.p,o.gun);
const has=(F,s)=>s==='QB'||s in OLS||s in F.rb||s in F.wr||s in F.te;
const slot=(k,side)=>/^[PB][A-Z]$/.test(k)?((k[0]==='P')===(side>0)?'R':'L')+k[1]:k;   // P = play side, B = back side
const whoIs=(pl,F,side)=>(pl.who||[]).map(k=>slot(k,side)).find(s=>has(F,s));

// Runs. pts: ball carrier's track after he starts (first point is the exchange). z here is toward the play side.
// pull/fake: other players' tracks. chain: extra handoff first. m mean, v spread, b breakaway. sets/off: plays that set up other plays.
const G2={PG:[[-1.9,3.6],[-.6,7.6],[3,9.6]],BG:[[-1.9,3.2],[-.4,6],[4,7.4]]}, KICK={BG:[[-1.6,1],[.2,4.2]]}, SWF=[[-3.6,0],[-3.4,5],[-2.4,9]];
const PLAYS={
 // Wing-T family
 bucksweep:{n:'Buck Sweep',c:'outside',who:['BW','TB'],pts:[[-3.7,0],[-3.3,4],[-1,7],[1.6,8.6]],pull:G2,fake:{FB:[[-1.4,-.8],[2,-1.2]]},qb:'boot',sets:'sweep',m:.2,d:'Both guards pull and lead the back around the end. Fullback fakes the trap.'},
 fbtrap:{n:'Fullback Trap',c:'inside',who:['FB'],pts:[[-2.6,-.2],[0,.7]],pull:{BG:[[-1.3,.4],[.5,2.2]]},fake:{BW:SWF},qb:'boot',sets:'trap',off:'sweep',d:'Backside guard traps the first man past center while everyone chases the sweep.'},
 down:{n:'Down',c:'inside',who:['FB'],pts:[[-2.4,1.6],[-.4,3.6],[1,4.2]],pull:{PG:[[-1.4,3.4],[.3,5.6]]},fake:{BW:SWF},qb:'boot',sets:'trap',d:'Everyone blocks down, one guard kicks out, fullback hits off tackle.'},
 belly:{n:'Belly',c:'inside',who:['FB','TB'],pts:[[-2.6,1.8],[0,3]],fake:{BW:SWF},qb:'boot',sets:'trap',d:'Quarterback rides the fullback into the off-tackle hole.'},
 wcounter:{n:'Wing Counter',c:'inside',who:['BW'],pts:[[-3.4,-1.2],[-2.2,1],[.4,2.8]],pull:{BG:[[-1.7,1.4],[.2,4]],BT:[[-1.9,0],[.6,2.8]]},fake:{FB:[[-3,-2],[0,-3.4]],PW:[[-3.8,1],[-3.6,-5],[-2,-9]]},off:'sweep',m:-.1,v:.8,b:.02,d:'Everything flows one way, the wing slips back underneath behind a pulling guard and tackle.'},
 wreverse:{n:'Wing Reverse',c:'outside',who:['BW'],pts:[[-4.7,-2.4],[-4.4,3.4],[-1.6,8.4],[1.6,10.4]],chain:{PW:[[-3.2,1],[-4,-2.2],[-3.4,-8]]},pull:{PG:[[-2,4],[0,9],[3,11]]},fake:{FB:[[-1.4,-1.2],[2,-2]]},off:'sweep',m:-.3,v:2,b:.055,d:'One wing takes the sweep handoff, then gives to the other wing coming back the opposite way.'},
 crisscross:{n:'Criss-Cross Counter',c:'inside',who:['BW'],pts:[[-4.3,-1.8],[-3,1],[.4,3.2]],chain:{PW:[[-3.2,1],[-3.6,-1.6],[-3.2,-8]]},pull:{BG:[[-1.7,1.4],[.2,4.2]]},off:'sweep',m:-.2,v:1.5,b:.04,d:'A double handoff between the wings that hits inside, off tackle.'},
 wingpower:{n:'Super Power',c:'inside',who:['BW'],pts:[[-4.4,-.4],[-3,3.2],[.4,4.6]],pull:{BG:[[-1.8,2.6],[1,5]],BT:[[-2,1.6],[1.4,4.4]]},fake:{FB:[[-1.4,4.2],[.2,6.2]]},qblead:1,m:.2,d:'Double-wing hammer: fullback kicks out and the whole back side pulls through the hole.'},
 rocket:{n:'Rocket Sweep',c:'outside',who:['BW'],pts:[[-5.6,1],[-5.2,7],[-1.6,12],[1.6,13.5]],pull:{PG:[[-1.6,6],[1,12]]},fake:{FB:[[-1.4,-.6],[2,-.8]]},h:.7,sets:'sweep',m:-.1,v:.8,b:.03,d:'Wing sprints flat across and catches a quick pitch at full speed.'},
 jet:{n:'Jet Sweep',c:'outside',who:['BW','BS','BX'],pts:[[-2.6,-.5],[-2.4,5],[-.8,9.4],[1.6,11.4]],pull:{PG:[[-1.4,6],[1,10]]},fake:{TB:[[-3,-1.5],[1,-2]],FB:[[-1.4,-.6],[2,-1]]},sets:'sweep',v:.5,b:.015,d:'A man in motion takes the handoff on the run and races for the corner.'},
 // I, pro and power family
 power:{n:'Power O',c:'inside',who:['TB','BW'],pts:[[-4.2,1],[-1.6,3.2],[.6,4]],pull:{BG:[[-1.8,1.8],[1.2,3.8]]},fake:{FB:[[-1.2,4.2],[.2,6]]},sets:'run',d:'Down blocks, a kick-out, and the backside guard through the hole.'},
 iso:{n:'Iso',c:'inside',who:['TB','BW'],pts:[[-4,.6],[0,1.6]],fake:{FB:[[-1,1.6],[3,2]],PW:[[-1,1.6],[3,2]]},sets:'run',d:'Lead blocker on a linebacker. Best man wins.'},
 dive:{n:'Dive',c:'inside',who:['FB','PW','TB'],pts:[[-2,1],[.6,1.2]],sets:'run',m:-.2,v:-.5,d:'Quick hitter straight ahead.'},
 toss:{n:'Toss Sweep',c:'outside',who:['TB','BW'],pts:[[-6.4,3.4],[-4,8.4],[1.2,11]],pull:{PG:[[-1.6,5],[1,10]],PT:[[-1.4,6.4],[2,11.4]]},fake:{FB:[[-2.4,5.4],[1,9.6]]},h:.42,sets:'sweep',v:.4,d:'Pitch it wide and outrun them with linemen in front.'},
 countertrey:{n:'Counter Trey',c:'inside',who:['TB','BW'],pts:[[-4.6,-1.6],[-3,1.4],[.6,3.6]],pull:{BG:[[-1.8,1.6],[.3,4.6]],BT:[[-2,.6],[1.4,3.6]]},off:'run',v:.8,b:.015,d:'Back takes a step the wrong way while a guard and tackle pull across.'},
 izone:{n:'Inside Zone',c:'inside',who:['TB','BW'],pts:[[-3.6,.4],[-.6,1.4],[1,.6]],sets:'run',d:'Line steps together, back finds the crease.'},
 ozone:{n:'Outside Zone',c:'outside',who:['TB','BW'],pts:[[-4.6,2.4],[-2,5.6],[1,6.6]],sets:'run',d:'Stretch it, then put a foot in the ground and cut.'},
 draw:{n:'Draw',c:'inside',who:['TB','FB','BW'],pts:[[-5.2,.4],[-1,1.2],[1,1]],h:1.1,qbdrop:1,off:'pass',v:.9,b:.02,d:'Looks like a pass until the back has it.'},
 sneak:{n:'QB Sneak',c:'qbrun',who:['QB'],pts:[[-.6,.5],[1,.6]],m:-1.6,v:-1.6,b:-.2,short:1,d:'Push the pile for a yard.'},
 // option family
 veerdive:{n:'Inside Veer, Dive',c:'inside',who:['FB','PW','TB'],pts:[[-1.8,1.6],[1,2.2]],fake:{BW:[[-4.6,1],[-4,7]]},qbopt:1,sets:'option',d:'First read of the triple option. The tackle widened, so the dive man keeps it.'},
 veerkeep:{n:'Inside Veer, Keep',c:'qbrun',who:['QB'],pts:[[-1.6,2],[-1,4.6],[1.2,5.8]],fake:{FB:[[-1.6,1.4],[2,1.8]],PW0:[[-1.4,1.6],[2,2]],BW:[[-4.6,1],[-4,8],[-1,11]]},sets:'option',off:'option',d:'Tackle takes the dive, quarterback pulls it and turns up.'},
 veerpitch:{n:'Inside Veer, Pitch',c:'outside',who:['BW','TB'],pts:[[-4.6,4],[-3.4,8.4],[1.4,11]],h:1.3,fake:{FB:[[-1.6,1.4],[2,1.8]]},qbopt:1,off:'option',v:1,b:.025,d:'Both reads crash and the ball goes wide to the trailing back.'},
 midline:{n:'Midline Option',c:'qbrun',who:['QB'],pts:[[-1.8,.6],[-1,1.8],[1.4,2.2]],fake:{FB:[[-1.4,0],[2,0]],TB:[[-2,-.6],[2,-.6]]},sets:'option',d:'Read the man over the guard. Quarterback follows the dive.'},
 speedopt:{n:'Speed Option',c:'qbrun',who:['QB'],pts:[[-3,3],[-1.2,6],[1.4,7.4]],fake:{TB:[[-5.4,5],[-4,11]],BW:[[-5,3],[-4,10]]},sets:'option',v:.4,d:'Attack the end man, keep it or pitch it.'},
 speedpitch:{n:'Speed Option, Pitch',c:'outside',who:['TB','BW'],pts:[[-5.4,4.4],[-3.8,9],[1.4,11.6]],h:1.1,qbopt:1,off:'option',v:1,b:.02,d:'The end takes the quarterback, and the back has the edge.'},
 zoneread:{n:'Zone Read, Keep',c:'qbrun',who:['QB'],pts:[[-4.8,-.4],[-3,3.4],[1.2,6.4]],fake:{TB:[[-3.4,-1],[1,-1.4]],BW:[[-3.4,-1],[1,-1.4]]},off:'run',v:.6,b:.01,d:'The end chased the back, so the quarterback is gone the other way.'},
 qbpower:{n:'QB Power',c:'qbrun',who:['QB'],pts:[[-3.6,1.6],[-1,3.4],[1,4]],pull:{BG:[[-1.8,1.8],[1.2,3.8]]},fake:{TB:[[-1.4,4.4],[.4,6.2]],PW:[[-1,4.4],[1,6]],FB:[[-1.4,4],[.2,5.6]]},d:'Extra blocker for the quarterback off tackle.'},
 qbcounter:{n:'QB Counter',c:'qbrun',who:['QB'],pts:[[-4.6,-1.4],[-3,1.6],[.8,3.6]],pull:{BG:[[-1.8,1.6],[.3,4.6]],BT:[[-2,.6],[1.4,3.6]]},fake:{TB:[[-4,-4],[-2,-8]]},off:'run',v:.8,b:.015,d:'Fake one way, pull two linemen the other.'},
 qbsweep:{n:'Tailback Sweep',c:'qbrun',who:['QB'],pts:[[-4.6,3],[-2,7],[1.4,9]],pull:G2,fake:{FB:[[-1.6,5.4],[1,8.4]]},sets:'sweep',v:.4,d:'Single-wing classic: everybody in front of the man who takes the snap.'},
 spinner:{n:'Spinner',c:'inside',who:['FB'],pts:[[-3.6,.6],[-1.6,.4],[1,.8]],pull:{BG:[[-1.4,.6],[.4,2.4]]},fake:{RW:[[-3.8,0],[-3.4,-6]]},off:'sweep',v:.6,b:.01,d:'Fullback spins, fakes the reverse, and dives up the middle.'},
 // receivers carrying it
 endaround:{n:'End Around',c:'outside',who:['BX','BS'],pts:[[-5.4,-1],[-5,5],[-1.4,10],[1.6,12]],fake:{TB:[[-3,-2],[1,-3]],FB:[[-1.4,-1],[2,-1]]},off:'run',m:-.6,v:1.6,b:.04,d:'A split end loops behind the quarterback and takes it around the far side.'},
 reverse:{n:'Reverse',c:'outside',who:['BX','BS'],pts:[[-6,-3],[-5.4,3],[-1.6,10],[1.6,12]],chain:{TB:[[-4,1.4],[-5.4,-2.6],[-4,-8]],PW:[[-3.4,1],[-5.2,-2.6],[-4,-8]]},off:'sweep',m:-.9,v:2.3,b:.055,d:'The back sweeps, then hands to a receiver running the other way.'},
 // passes. rt: routes by slot. pa: play fake. mv: how the quarterback moves
 waggle:{n:'Waggle',c:'mid',pa:'sweep',mv:'boot',rt:{PX:'corner',PY:'cross',BY:'cross',PW:'flat',FB:'flat',BX:'post',BW:'fake'},pull:{PG:[[-3,3],[-4,7]],BG:[[-3,2],[-5,5]]},d:'Fake the buck sweep, quarterback rolls out the other side with guards in front.'},
 tepop:{n:'Tight End Pop',c:'short',pa:'run',rt:{PY:'seam',BY:'drag',PX:'curl',BX:'curl',PW:'flat',PS:'flat',BS:'flat'},d:'Looks like a run block until he is behind the linebackers.'},
 wingwheel:{n:'Wing Wheel',c:'deep',pa:'sweep',rt:{PW:'wheel',PY:'dig',BY:'post',PX:'post',BX:'post',BW:'fake'},d:'Fake the sweep and let the wing run straight up the sideline.'},
 bootflood:{n:'Bootleg Flood',c:'mid',pa:'run',mv:'boot',rt:{PX:'corner',PY:'out',BY:'cross',BX:'dig',FB:'flat',PS:'out',BS:'cross',PW:'flat'},d:'Three receivers at three depths on one side.'},
 papost:{n:'Play-Action Post',c:'deep',pa:'run',rt:{PX:'post',BX:'go',PY:'dig',BY:'drag',PS:'seam',BS:'dig',PW:'wheel',BW:'fake',FB:'block',TB:'block'},d:'Suck up the safety, throw it over his head.'},
 fourverts:{n:'Four Verticals',c:'deep',rt:{PX:'go',BX:'go',PS:'seam',BS:'seam',PY:'seam',BY:'seam',PW:'seam',BW:'seam',TB:'flat'},d:'Four men deep against three. Somebody is open.'},
 mesh:{n:'Mesh',c:'short',rt:{PX:'corner',BX:'drag',PS:'drag',BS:'curl',PY:'drag',BY:'drag',TB:'swing',FB:'flat',PW:'flat',BW:'wheel'},d:'Two receivers cross so close they rub off the coverage.'},
 ycross:{n:'Y-Cross',c:'mid',rt:{PX:'go',BX:'dig',PS:'cross',BS:'out',PY:'cross',BY:'cross',TB:'swing',PW:'flat',BW:'wheel'},d:'The inside receiver works all the way across the field.'},
 shallow:{n:'Shallow Cross',c:'short',rt:{PX:'post',BX:'drag',PS:'dig',BS:'drag',PY:'dig',BY:'drag',TB:'swing',PW:'drag',BW:'flat'},d:'Underneath crosser with a dig behind him.'},
 stick:{n:'Stick',c:'short',rt:{PX:'go',PS:'hitch',PY:'hitch',BX:'slant',BS:'flat',BY:'flat',TB:'flat',PW:'flat',FB:'flat',BW:'flat'},d:'Three-step throw to the man sitting inside.'},
 smash:{n:'Smash',c:'mid',rt:{PX:'hitch',BX:'hitch',PS:'corner',BS:'corner',PY:'corner',BY:'corner',PW:'corner',BW:'corner',TB:'swing'},d:'Hitch in front, corner route behind. High-low the corner.'},
 slantflat:{n:'Slant-Flat',c:'short',rt:{PX:'slant',BX:'slant',PS:'flat',BS:'flat',PY:'flat',BY:'flat',TB:'flat',FB:'flat',PW:'flat',BW:'flat'},d:'One defender, two receivers. He is always wrong.'},
 curlflat:{n:'Curl-Flat',c:'mid',rt:{PX:'curl',BX:'curl',PS:'flat',BS:'flat',PY:'flat',BY:'flat',FB:'flat',TB:'flat',PW:'flat',BW:'flat'},d:'Curl behind the flat defender.'},
 dagger:{n:'Dagger',c:'mid',rt:{PX:'dig',PS:'seam',BX:'go',BS:'drag',PY:'seam',BY:'drag',TB:'block',PW:'seam',BW:'flat'},d:'Clear it out deep, dig in behind.'},
 spider:{n:'Spider 2 Y Banana',c:'short',pa:'run',rt:{PY:'corner',FB:'flat',PX:'go',BX:'dig',BY:'drag',TB:'block',PW:'flat'},d:'Fullback in the flat, tight end bending to the corner.'},
 texas:{n:'Texas',c:'short',rt:{TB:'slant',BW:'slant',PY:'seam',BY:'dig',PX:'go',BX:'curl',PS:'seam',BS:'dig',FB:'flat',PW:'flat'},d:'Back angles over the middle against a linebacker.'},
 hitches:{n:'All Hitches',c:'short',rt:{PX:'hitch',BX:'hitch',PS:'hitch',BS:'hitch',PY:'hitch',BY:'hitch',PW:'flat',BW:'flat'},d:'Everyone turns around at six yards.'},
 mills:{n:'Mills',c:'deep',rt:{PX:'post',PS:'dig',PY:'dig',BX:'go',BS:'drag',BY:'drag',TB:'swing',PW:'dig',BW:'flat'},d:'Dig pulls the safety down, post goes behind him.'},
 switch:{n:'Switch',c:'deep',rt:{PX:'post',PS:'wheel',BX:'post',BS:'wheel',PY:'wheel',BY:'seam',PW:'wheel',BW:'wheel',TB:'block'},d:'Receivers trade lanes at the snap and read coverage from there.'},
 choice:{n:'Choice',c:'mid',rt:{PX:'curl',PS:'out',BX:'go',BS:'dig',PY:'out',TB:'swing',PW:'out',BW:'seam'},d:'Sit, break in, or break out. He decides on the run.'},
 rposlant:{n:'RPO Slant',c:'short',pa:'run',rt:{PX:'slant',PS:'flat',BX:'slant',BS:'flat',PY:'block',BY:'block',TB:'fake'},d:'Linebacker steps up for the run and the slant is behind him.'},
 rposeam:{n:'RPO Glance Post',c:'mid',pa:'run',rt:{PX:'post',PS:'seam',BX:'post',BS:'flat',PY:'seam',TB:'fake'},d:'Run fake and a quick strike down the middle.'},
 optpass:{n:'Option Pass',c:'deep',pa:'option',rt:{PX:'go',PW:'wheel',BX:'post',PY:'corner',BW:'fake',FB:'block',PS:'seam',BS:'dig'},d:'Looks like the triple. The secondary bites and it is over.'},
 bubble:{n:'Bubble Screen',c:'screen',rt:{PS:'bubble',PX:'block',BX:'block',BS:'bubble',PW:'bubble'},d:'Quick throw outside with a receiver blocking.'},
 tunnel:{n:'Tunnel Screen',c:'screen',rt:{PX:'tunnel',PS:'block',PY:'block',BX:'tunnel',BS:'block'},pull:{PT:[[0,6],[4,8]]},d:'Receiver comes back inside behind linemen.'},
 rbscreen:{n:'Slip Screen',c:'screen',rt:{TB:'slip',FB:'slip',PW:'slip',BW:'slip',PX:'go',BX:'go'},pull:{PG:[[-1,4],[3,7]],C:[[-1,3],[4,5]]},d:'Let the rush come, dump it over the top to the back.'}};
// Variations and deeper cuts. vary(existing play, changes) reuses a play's blocking.
const vary=(b,o)=>({_b:b,...o}), NX={FB:[[-1.4,.4],[2,.6]]};
Object.assign(PLAYS,{
 // Wing-T series
 sweepkeep:{n:'Sweep Keep',c:'qbrun',who:['QB'],pts:[[-3.2,-.4],[-4.6,3],[-2.4,7.6],[1.4,9]],fake:{PW:[[-3.6,0],[-3.4,-5],[-2,-9]],FB:[[-1.4,-.6],[2,-1]]},pull:{PG:[[-2,4],[1,8]]},off:'sweep',v:.9,b:.02,d:'Fake the sweep one way, quarterback keeps it around the other end.'},
 bellysweep:vary('bucksweep',{n:'Belly Sweep',fake:{FB:[[-2,1.8],[1,3]]},d:'Long ride to the fullback, then the wing takes it outside.'}),
 wedge:{n:'Wedge',c:'inside',who:['FB','TB'],pts:[[-2,0],[1,0]],sets:'trap',m:-.3,v:-1,b:-.03,d:'Shoulder to shoulder, one big push. Four yards and a pile.'},
 jettrap:vary('fbtrap',{n:'Jet Trap',fake:{BW:[[-2.6,-.5],[-2.4,5],[-1.4,10]]},d:'Wing flies by on the jet fake while the fullback hits the trap.'}),
 fbcounter:{n:'Fullback Counter',c:'inside',who:['FB'],pts:[[-3.4,-1],[-2,.8],[.6,2.2]],pull:{BG:[[-1.7,1.4],[.2,3.6]]},fake:{PW:[[-3.8,1],[-3.6,-5],[-2,-9]]},off:'sweep',v:.6,b:.012,d:'Fullback steps with the sweep, then cuts back the other way.'},
 tackletrap:vary('fbtrap',{n:'Tackle Trap',pts:[[-2.4,.6],[.2,2.2]],pull:{BT:[[-1.8,0],[.4,3.6]]},d:'Backside tackle comes all the way across for the trap.'}),
 bellyopt:{n:'Belly Option',c:'qbrun',who:['QB'],pts:[[-2.4,1.8],[-1.8,4.6],[1.2,6.6]],fake:{FB:[[-2.2,1.6],[1,3]],BW:[[-4.6,2],[-4,9],[-1,12]]},sets:'option',off:'trap',v:.5,d:'Ride the fullback, then option the end.'},
 downopt:vary('bellyopt',{n:'Down Option',pull:{PG:[[-1.8,4.4],[1.4,8]]},d:'Looks exactly like Down until the quarterback pulls it.'}),
 wingiso:{n:'Wing Iso',c:'inside',who:['BW'],pts:[[-3.6,.2],[-1.6,1.4],[.8,1.8]],fake:{FB:[[-1,1.6],[3,2]]},sets:'run',d:'Fullback leads up the middle, wing follows him.'},
 wingtrap:{n:'Wing Trap',c:'inside',who:['BW'],pts:[[-3.2,-.6],[-1.6,.6],[.8,1]],pull:{BG:[[-1.3,.4],[.5,2.4]]},fake:{PW:[[-3.8,1],[-3.6,-5]]},off:'sweep',v:.5,b:.01,d:'Quick inside handoff to the wing behind a trapping guard.'},
 tosspower:vary('wingpower',{n:'Toss Power',c:'outside',pts:[[-4.8,3],[-3,6.4],[1,8]],h:.5,sets:'sweep',m:.1,d:'Toss to the wing with the whole back side of the line in front of him.'}),
 jetreverse:vary('wreverse',{n:'Jet Reverse',chain:{PW:[[-2.6,.8],[-3.8,-2.2],[-3.2,-8]]},pull:{BG:[[-2,4],[1,9]]},d:'Full-speed jet motion, then a handoff coming back the other way.'}),
 // power and pro runs
 trap:{n:'Trap',c:'inside',who:['TB','FB','BW'],pts:[[-3.4,-.2],[0,.8]],pull:{BG:[[-1.3,.4],[.5,2.2]]},off:'pass',v:.5,b:.012,d:'Let a defensive tackle through, then hit him from the side.'},
 duo:{n:'Duo',c:'inside',who:['TB','BW'],pts:[[-3.6,.6],[-.4,1],[1.2,1.6]],sets:'run',v:-.3,d:'Power without a puller. Two double teams and a patient back.'},
 pinpull:{n:'Pin and Pull',c:'outside',who:['TB','BW'],pts:[[-4.8,2.4],[-2.6,6.4],[1.4,8.4]],pull:{PG:[[-1.8,4],[1,8]],C:[[-1.8,3],[2,6.6]]},sets:'sweep',v:.3,d:'Pin the inside men, pull whoever is free, and get to the edge.'},
 gsweep:vary('toss',{n:'Power Sweep',h:undefined,pts:[[-5.6,3],[-3,7],[1.2,9.4]],pull:G2,d:'Lombardi’s favorite. Two guards out front, run to daylight.'}),
 cracktoss:vary('toss',{n:'Crack Toss',fake:{PX:[[1,-7],[2,-9]],FB:[[-2.4,5.4],[1,9.6]]},v:.7,b:.01,d:'Receiver cracks down on the end and the tackle pulls around.'}),
 leaddraw:vary('draw',{n:'Lead Draw',fake:{FB:[[-3,.8],[2,1.6]]},d:'Pass set up front, fullback leads the back through.'}),
 sprintdraw:vary('draw',{n:'Sprint Draw',pts:[[-5,2],[-1.6,2.8],[1,2.2]],qbdrop:0,h:.75,d:'Quarterback opens deep, back slides and picks a lane.'}),
 splitzone:vary('izone',{n:'Split Zone',fake:{BY:[[-1.8,3],[-.4,6.4]],FB:[[-2,-3],[-.4,-5]]},v:.2,d:'Inside zone with a blocker coming back across to kick the end.'}),
 wham:vary('izone',{n:'Wham',pull:{PY:[[-1.6,2],[.3,1]]},v:.4,d:'Tight end comes inside to blindside the nose.'}),
 fblead:{n:'Fullback Lead Zone',c:'outside',who:['TB','BW'],pts:[[-4.8,2],[-2,4.8],[1,5.8]],fake:{FB:[[-1.6,4.6],[2,6.4]]},sets:'run',d:'Outside zone with a fullback clearing the alley.'},
 counterf:vary('countertrey',{n:'Counter F',pull:{BG:[[-1.8,1.6],[.3,4.6]]},fake:{FB:[[-2.2,1.4],[1.4,3.6]]},d:'Guard kicks out, fullback wraps through.'}),
 belly2:vary('belly',{n:'Fullback Belly Lead',who:['FB','TB'],fake:{TB:[[-4,3],[-2,7]]},d:'Fullback gets it downhill off tackle.'}),
 fbdive:vary('dive',{n:'Fullback Dive',who:['FB','TB'],fake:{TB:[[-5,3],[-4,7]]},d:'Quick to the fullback while everyone watches the tailback.'}),
 backdelay:vary('draw',{n:'Delay',pts:[[-4,-.6],[-1,-.4],[1,.8]],h:.95,qbdrop:0,off:'run',d:'Back stands still for a beat, then slips through the traffic.'}),
 // shotgun runs
 qbdraw:{n:'QB Draw',c:'qbrun',who:['QB'],pts:[[-7,0],[-3,.8],[1,1.2]],fake:{TB:[[-3,2.4],[2,2]]},off:'pass',v:.9,b:.015,d:'Drop back, wait for the rush to spread, and go.'},
 qbiso:vary('qbpower',{n:'QB Iso',pull:{},fake:{TB:[[-1,1.4],[3,2]],PW:[[-1,1.4],[3,2]]},pts:[[-3.6,.6],[0,1.4]],d:'Back leads on a linebacker for his quarterback.'}),
 readopt:{n:'Zone Read, Triple',c:'outside',who:['BS','BW','BX','TB'],pts:[[-5.4,3],[-4,8],[1.4,11.4]],h:1.2,qbopt:1,fake:{TB:[[-3.4,-1],[1,-1.4]]},off:'option',v:1,b:.02,d:'Zone read with a pitch man. Third option on the edge.'},
 powerread:vary('qbpower',{n:'Power Read',pull:{BG:[[-1.8,1.8],[1.2,3.8]]},fake:{TB:[[-4.4,5],[-2,10]],BW:[[-4.4,5],[-2,10]]},off:'sweep',v:.5,d:'Sweep one way, quarterback inside it, guard pulling through.'}),
 gtread:vary('qbcounter',{n:'GT Counter Read',fake:{TB:[[-4.4,-3],[-3,-8]],BW:[[-4.4,-3],[-3,-8]]},d:'Guard and tackle pull, quarterback follows if the end chases.'}),
 qbstretch:vary('qbsweep',{n:'QB Stretch',pull:{},fake:{TB:[[-2,5.6],[1.4,8.6]],FB:[[-2,5.6],[1.4,8.6]]},pts:[[-4.6,2.6],[-2.2,6],[1.2,7.6]],sets:'run',d:'Quarterback runs outside zone with a lead back.'}),
 orbit:vary('endaround',{n:'Orbit Sweep',pts:[[-7,0],[-6.4,6],[-2,11],[1.6,12.6]],h:.8,m:-.4,v:1.2,b:.03,d:'Receiver circles behind the backfield and takes a pitch.'}),
 jetpower:vary('power',{n:'Jet Power',fake:{BS:[[-2.6,-.5],[-2.4,-6]],BW:[[-2.6,-.5],[-2.4,-6]],FB:[[-1.2,4.2],[.2,6]]},off:'sweep',v:.4,d:'Jet fake moves the linebackers, then power hits behind it.'}),
 // option family
 osveer:vary('veerdive',{n:'Outside Veer',pts:[[-2.2,3],[.8,4.2]],m:.1,d:'The dive hits outside the tackle. Get there before they can blink.'}),
 osveerkeep:vary('veerkeep',{n:'Outside Veer, Keep',pts:[[-1.8,3.2],[-1,6.4],[1.2,7.6]],d:'Dive is taken off tackle, quarterback replaces him outside.'}),
 loadopt:vary('speedopt',{n:'Load Option',fake:{FB:[[-1.4,4.6],[1,7]],BW:[[-5,3],[-4,10]],TB:[[-5.4,5],[-4,11]]},d:'Fullback blocks the end instead of diving. Two on one outside.'}),
 trapopt:vary('veerkeep',{n:'Trap Option',pull:{BG:[[-1.6,1.4],[.4,3.4]]},off:'trap',d:'Trap action inside, option outside.'}),
 counteropt:vary('speedopt',{n:'Counter Option',pts:[[-2.4,-1.6],[-2,3],[-1.2,6],[1.4,7.4]],pull:{BG:[[-2,4],[1,8]]},fake:{FB:[[-1.6,-1],[2,-1.6]],BW:[[-4.8,1],[-4,9]]},v:.8,b:.012,d:'A step the wrong way, then a guard out front on the option.'}),
 midtriple:vary('veerpitch',{n:'Midline Triple',fake:{FB:[[-1.4,0],[2,0]]},d:'Midline read with a pitch man outside.'}),
 // two-back and single-wing extras
 bucklat:vary('veerpitch',{n:'Buck Lateral',who:['BW','PW'],qbopt:0,fake:{FB:[[-2.6,.4],[1,.8]]},pts:[[-4.8,3],[-3,8],[1.4,10.4]],h:.9,off:'trap',d:'Fullback hits the line, ball goes wide on a lateral.'}),
 spinkeep:{n:'Spin Keep',c:'qbrun',who:['QB'],pts:[[-4.6,-.6],[-4,.6],[-1,2.6],[1,3.2]],fake:{FB:[[-1.4,.4],[2,.6]],RW:[[-4.2,0],[-3.6,-6]]},off:'sweep',v:.6,d:'Full spin, two fakes, and he still has it.'},
 offtackle:vary('qbpower',{n:'Off-Tackle Smash',fake:{FB:[[-1.2,4.2],[.2,6]],LW:[[-1.6,3.4],[1,5]]},pull:KICK,m:.2,d:'Single-wing staple: four blockers at one hole.'}),
 // more passes, off play action
 waggleback:vary('waggle',{n:'Waggle Throwback',c:'deep',rt:{BY:'wheel',PY:'cross',PW:'flat',BX:'post',PX:'corner',FB:'block',BW:'wheel'},d:'Everything rolls one way and the throw goes back the other.'}),
 bellypass:{n:'Belly Pass',c:'mid',pa:'trap',rt:{PY:'corner',PW:'flat',BY:'deepcross',BW:'fake',PX:'post',BX:'deepcross',FB:'block',TB:'flat'},d:'Fullback fake, tight end to the corner, wing underneath.'},
 downpass:{n:'Down Pass',c:'short',pa:'trap',rt:{PY:'delay',PW:'flat',BY:'drag',BW:'flat',PX:'curl',BX:'curl',FB:'block'},d:'Tight end blocks down for a count, then slides out.'},
 powerpass:{n:'Power Pass',c:'mid',pa:'run',mv:'boot',rt:{PY:'corner',FB:'flat',BY:'cross',PW:'flat',PX:'post',BX:'dig',BW:'fake',TB:'block'},d:'Looks like power, turns into a high-low on the corner.'},
 trappass:{n:'Trap Pass',c:'deep',pa:'trap',rt:{PY:'seam',BY:'seam',PW:'wheel',BW:'post',PX:'post',BX:'post',PS:'seam',FB:'block',TB:'block'},d:'Fake the trap and hit someone running past the safety.'},
 sweeppass:{n:'Sweep Boot Pass',c:'mid',pa:'sweep',mv:'boot',rt:{PY:'deepout',BY:'deepcross',PW:'wheel',BW:'fake',PX:'comeback',BX:'deepcross',FB:'flat'},d:'Sweep fake, roll the other way, throw on the run.'},
 revpass:{n:'Reverse Fake Post',c:'deep',pa:'sweep',rt:{PY:'post',BY:'corner',PW:'fake',BW:'wheel',PX:'post',BX:'go',PS:'fake',BS:'post',FB:'block'},d:'Fake the reverse and let it fly.'},
 wingseams:{n:'Wing Seams',c:'mid',rt:{PW:'seam',BW:'seam',PY:'out',BY:'out',PX:'comeback',BX:'comeback',FB:'flat'},d:'Both wings up the hashes, tight ends breaking out.'},
 tecross:{n:'Tight End Cross',c:'mid',rt:{PY:'cross',BY:'cross',PW:'flat',BW:'wheel',PX:'comeback',BX:'dig',FB:'block',TB:'flat'},d:'Tight ends pass each other over the middle.'},
 tedelay:{n:'Tight End Delay',c:'short',rt:{PY:'delay',BY:'corner',PW:'wheel',BW:'flat',PX:'go',BX:'go',FB:'flat',TB:'flat'},d:'He blocks, waits, and leaks into the space.'},
 sprintout:{n:'Sprint-Out',c:'short',mv:'boot',rt:{PW:'flat',PY:'out',PX:'comeback',PS:'out',BY:'drag',BX:'dig',BS:'drag',FB:'flat',TB:'block'},d:'Get the quarterback on the edge with an easy throw.'},
 sprintsmash:vary('sprintout',{n:'Sprint-Out Smash',c:'mid',rt:{PX:'corner',PS:'flat',PY:'corner',PW:'flat',BY:'cross',BX:'dig',BS:'cross',FB:'flat'},d:'Rolling pocket, corner route over a flat route.'}),
 doublewheel:{n:'Double Wheel',c:'deep',rt:{PW:'wheel',BW:'wheel',PY:'post',BY:'dig',PX:'post',BX:'post',TB:'wheel',FB:'flat'},d:'Backs up both sidelines while the middle clears.'},
 teflat:{n:'Tight End Flat',c:'short',pa:'run',rt:{PY:'flat',BY:'seam',PW:'corner',BW:'fake',PX:'go',BX:'dig',FB:'block'},d:'Goal-line favorite: block, release, wide open.'},
 bootleak:{n:'Leak',c:'deep',pa:'run',mv:'boot',rt:{BY:'cross',PY:'leak',PX:'corner',BX:'deepcross',PS:'leak',BS:'cross',PW:'leak',FB:'flat'},d:'Everyone flows with the bootleg but one man sneaks back the other way.'},
 yankee:{n:'Yankee',c:'deep',pa:'run',rt:{PX:'post',BX:'deepcross',PY:'block',BY:'block',PS:'post',BS:'deepcross',TB:'flat',FB:'block',PW:'deepcross',BW:'post'},d:'Two-man route: deep post and a deep crosser. Max protection.'},
 divepass:vary('optpass',{n:'Dive Pass',c:'mid',pa:'option',rt:{PX:'dig',PW:'seam',BX:'post',PY:'seam',FB:'block',PS:'seam',BW:'fake'},d:'Fake the dive, hit the seam behind it.'}),
 optboot:{n:'Option Boot',c:'mid',pa:'option',mv:'boot',rt:{PX:'corner',PW:'flat',BX:'deepcross',PY:'corner',BY:'cross',BW:'cross',FB:'block'},d:'Option action away, quarterback out the back door.'},
 // dropback concepts
 sail:{n:'Sail',c:'mid',rt:{PX:'go',PS:'corner',PY:'corner',BX:'dig',BS:'cross',BY:'cross',TB:'flat',PW:'flat'},d:'Clear, corner, flat. Three levels on one sideline.'},
 levels:{n:'Levels',c:'mid',rt:{PX:'drag',PS:'dig',PY:'dig',BX:'post',BS:'cross',BY:'cross',TB:'swing',PW:'drag',BW:'dig'},d:'In-breaking routes stacked at two depths.'},
 drive:{n:'Drive',c:'short',rt:{PX:'drag',PS:'dig',PY:'dig',BX:'curl',BS:'flat',TB:'flat',PW:'drag',FB:'flat'},d:'Shallow drag with a dig right behind it.'},
 snag:{n:'Snag',c:'short',rt:{PX:'slant',PS:'corner',PY:'corner',TB:'flat',BX:'dig',BS:'drag',FB:'flat',PW:'flat'},d:'Triangle read: corner, flat, and a man sitting inside.'},
 doubleslant:{n:'Double Slants',c:'short',rt:{PX:'slant',PS:'slant',BX:'slant',BS:'slant',PY:'slant',TB:'flat',FB:'flat'},d:'First one pulls the linebacker, second one is open.'},
 speedouts:{n:'Speed Outs',c:'short',rt:{PX:'out',BX:'out',PS:'seam',BS:'seam',PY:'seam',TB:'swing',FB:'flat',PW:'out',BW:'out'},d:'Fast throw to the sideline before the corner can drive on it.'},
 fades:{n:'Fade-Out',c:'deep',rt:{PX:'fade',BX:'fade',PS:'out',BS:'out',PY:'out',BY:'out',TB:'swing'},d:'Give your receiver a chance to go up and get it.'},
 sluggo:{n:'Sluggo',c:'deep',rt:{PX:'sluggo',BX:'slant',PS:'flat',BS:'flat',PY:'flat',BY:'flat',TB:'block'},d:'Slant, then go. For corners who have started jumping it.'},
 comebacks:{n:'Comebacks',c:'mid',rt:{PX:'comeback',BX:'comeback',PS:'seam',BS:'seam',PY:'dig',BY:'dig',TB:'flat',FB:'flat'},d:'Push him deep and come back to the sideline.'},
 scissors:{n:'Scissors',c:'deep',rt:{PX:'post',PS:'corner',PY:'corner',BX:'dig',BS:'drag',BY:'drag',TB:'swing'},d:'Post and corner cross each other downfield.'},
 dblpost:{n:'Double Post',c:'deep',rt:{PX:'post',PS:'post',BX:'go',BS:'drag',PY:'post',BY:'drag',TB:'swing'},d:'Two posts, one safety.'},
 postwheel:{n:'Post-Wheel',c:'deep',rt:{PX:'post',PS:'wheel',PY:'wheel',TB:'wheel',BX:'dig',BS:'drag',PW:'wheel'},d:'Post takes the corner with him, wheel fills the space.'},
 bench:{n:'Bench',c:'mid',rt:{PX:'deepout',PS:'flat',PY:'flat',BX:'post',BS:'dig',TB:'swing',FB:'flat'},d:'Deep out over a flat route.'},
 deepcross:{n:'Deep Cross',c:'mid',rt:{PX:'go',PS:'deepcross',PY:'deepcross',BX:'deepcross',BS:'drag',TB:'flat',PW:'deepcross'},d:'Long developing crosser behind the linebackers.'},
 stickn:{n:'Stick Nod',c:'mid',rt:{PX:'go',PS:'sluggo',PY:'sluggo',BX:'slant',BS:'flat',TB:'flat'},d:'Fake the stick route, then up the seam.'},
 angle:{n:'Angle',c:'short',rt:{TB:'angle',FB:'flat',PW:'angle',BW:'flat',PX:'curl',BX:'curl',PY:'seam',PS:'seam'},d:'Back starts outside, breaks in underneath.'},
 hank:{n:'Hank',c:'short',rt:{PX:'curl',BX:'curl',PS:'flat',BS:'flat',PY:'hitch',BY:'hitch',TB:'flat',FB:'flat'},d:'Everyone settles into the soft spots of a zone.'},
 swingpass:{n:'Swing Pass',c:'short',rt:{TB:'swing',PW:'swing',BW:'swing',PX:'dig',BX:'dig',PY:'seam',PS:'seam',FB:'swing'},d:'Get the back the ball in space.'},
 motionscreen:{n:'Swing Screen',c:'screen',rt:{TB:'swing',PW:'swing',FB:'swing',PX:'block',BX:'block',BW:'block'},pull:{PT:[[-.8,6],[3,10]]},d:'Fast throw to the back with blockers wide.'},
 tescreen:{n:'Tight End Screen',c:'screen',rt:{PY:'slip',BY:'slip',PX:'block',BX:'go',PW:'block'},pull:{PG:[[-1,4],[3,7]],C:[[-1,3],[4,5]]},d:'Tight end blocks, lets his man go, and turns around.'},
 wingscreen:{n:'Wing Screen',c:'screen',pa:'sweep',rt:{BW:'slip',PW:'slip',PX:'block',BX:'block'},pull:{PG:[[-1,4],[3,7]],C:[[-1,3],[4,5]]},d:'Fake the sweep, throw it back to a wing behind the line.'},
 jailbreak:{n:'Jailbreak Screen',c:'screen',rt:{PX:'tunnel',BX:'tunnel',PS:'tunnel',BS:'block',PY:'block'},pull:{PG:[[0,4],[5,6]],PT:[[0,6],[4,8]],C:[[0,3],[6,4]]},d:'The whole line releases. Everything or nothing.'},
 rpobubble:vary('bubble',{n:'RPO Bubble',pa:'run',d:'Run is on unless they are short a man outside.'}),
 rpostick:{n:'RPO Stick',c:'short',pa:'run',rt:{PY:'hitch',PS:'hitch',PX:'go',BX:'slant',BS:'flat',TB:'fake'},d:'Zone run with a stick route the linebacker cannot cover.'},
 rpohitch:{n:'RPO Hitch',c:'short',pa:'run',rt:{PX:'hitch',BX:'hitch',PS:'bubble',BS:'bubble',TB:'fake',PY:'block'},d:'Corner is off? Throw it. If not, hand it off.'},
 rpopop:{n:'RPO Pop',c:'mid',pa:'run',rt:{PY:'seam',PS:'seam',PX:'comeback',BX:'slant',TB:'fake'},d:'Tight end slips past linebackers who believe the run.'}});
// out = away from the ball
const ROUTES={go:[[32,.6]],seam:[[10,-1],[26,-1.6]],post:[[12,0],[27,-8]],corner:[[9,-1],[19,7]],out:[[7,0],[7.5,6]],dig:[[12,0],[12.5,-11]],slant:[[2,0],[9,-6.5]],hitch:[[6.4,0],[5.4,-.4]],curl:[[12,0],[10.4,-1.8]],flat:[[.6,3],[2,7]],cross:[[3,-3],[12,-15]],drag:[[2,-2],[4,-14]],wheel:[[.4,4],[4,6.4],[23,7]],swing:[[-5,4],[-1,8.5]],bubble:[[-2.6,3],[-1.4,5]],tunnel:[[1,0],[-1,-5]],slip:[[-3,1.4],[-2,5]],comeback:[[15,0],[12.6,2]],fade:[[24,3]],deepcross:[[8,-2],[18,-18]],sluggo:[[4,-1.6],[24,1]],delay:[[-.2,0],[1,-1],[5,-6]],leak:[[1,-5],[6,-13],[22,-17]],angle:[[2,2.4],[7,-4]],deepout:[[14,0],[14.6,6]]};
const RD={go:28,seam:19,post:23,corner:16,out:8,dig:13,slant:6,hitch:6,curl:11,flat:3,cross:11,drag:4,wheel:20,swing:2,bubble:-1,tunnel:-1,slip:-1,comeback:13,fade:21,deepcross:17,sluggo:22,delay:5,leak:20,angle:6,deepout:14}, CD={screen:-1,short:5,mid:12,deep:25};
const BK=s=>s.split(' ').map(x=>{const [k,w]=x.split(':');return [k,+w||2]});
const BOOKS={'Air Raid':['gun10','mesh:3 ycross:3 fourverts:3 shallow:2 stick:2 smash:2 switch:1 bubble:2 tunnel:1 rbscreen:1 izone:3 draw:2 ozone:1 jet:1 zoneread:1'],
 'Spread Option':['gun11','zoneread:3 qbpower:2 qbcounter:1 speedopt:1 izone:3 ozone:2 jet:2 power:1 speedpitch:1 bubble:2 stick:2 slantflat:2 fourverts:2 papost:2 smash:1 bootflood:1 reverse:1'],
 'RPO Spread':['gun11','izone:3 ozone:2 countertrey:2 jet:1 zoneread:3 qbcounter:1 rposlant:3 rposeam:3 stick:2 bubble:3 tunnel:1 fourverts:2 mills:1 papost:1'],
 'West Coast':['iform','slantflat:3 curlflat:2 texas:2 spider:3 shallow:2 dagger:1 bootflood:3 papost:2 mills:1 rbscreen:2 ozone:3 power:1 izone:2 toss:1 iso:1 sneak:1'],
 'Pro Style':['ace','izone:3 ozone:2 power:2 countertrey:1 toss:1 draw:1 bootflood:3 papost:3 curlflat:2 dagger:2 stick:2 mesh:1 mills:1 rbscreen:2 fourverts:1 endaround:1 sneak:1'],
 'Power I':['iform','power:3 iso:3 toss:2 countertrey:2 dive:2 ozone:1 endaround:1 reverse:1 papost:3 bootflood:2 curlflat:1 slantflat:1 tepop:2 rbscreen:1 sneak:1'],
 'Wing-T':['dwing','bucksweep:4 fbtrap:3 down:2 belly:2 wcounter:3 wreverse:4 crisscross:3 rocket:2 jet:1 wingpower:1 waggle:4 tepop:2 wingwheel:2 papost:1 rbscreen:1 sneak:1 midline:1'],
 'Flexbone Triple Option':['flex','veerdive:4 veerkeep:4 veerpitch:3 midline:2 rocket:2 fbtrap:1 wcounter:1 speedopt:1 wreverse:1 optpass:3 wingwheel:2 slantflat:1 curlflat:1 bubble:1 sneak:1'],
 'Veer':['split','veerdive:4 veerkeep:3 veerpitch:3 iso:1 countertrey:1 power:1 speedopt:1 midline:1 optpass:3 tepop:2 slantflat:2 curlflat:2 papost:1 rbscreen:1 endaround:1 sneak:1'],
 'Pistol':['pistol','izone:3 ozone:3 power:2 countertrey:2 toss:1 zoneread:3 midline:1 speedopt:1 papost:3 bootflood:2 stick:2 mesh:1 dagger:1 rbscreen:1 fourverts:1 endaround:1'],
 'Run and Shoot':['gun10','choice:4 switch:3 fourverts:3 smash:2 slantflat:2 hitches:2 dagger:1 tunnel:2 rbscreen:1 draw:4 ozone:1 izone:1 speedopt:1'],
 'Smashmouth':['heavy','power:4 izone:3 countertrey:2 iso:2 ozone:2 toss:1 dive:1 bootflood:3 tepop:3 papost:2 stick:1 rbscreen:1 endaround:1 sneak:2'],
 'Single Wing':['swing','qbsweep:4 qbpower:3 qbcounter:2 spinner:3 fbtrap:2 wreverse:3 wcounter:1 jet:1 power:1 down:1 papost:2 waggle:2 tepop:2 wingwheel:1 bubble:1']};
const MORE={
 'Air Raid':'fades:3 sail:3 levels:2 snag:3 doubleslant:2 speedouts:2 drive:2 scissors:2 comebacks:1 hank:2 postwheel:2 swingpass:2 jailbreak:2 motionscreen:2 qbdraw:1 trap:1 stickn:2 dblpost:1',
 'Spread Option':'powerread:3 gtread:2 readopt:3 qbdraw:2 qbiso:2 orbit:2 splitzone:2 jetpower:2 countertrey:2 qbstretch:1 rpostick:2 rpobubble:2 yankee:2 snag:1 sprintout:2 sluggo:1',
 'RPO Spread':'rpobubble:4 rpostick:4 rpohitch:3 rpopop:3 splitzone:3 gtread:2 power:2 duo:2 orbit:1 powerread:2 qbdraw:1 snag:2 sluggo:2 jailbreak:1 mesh:2 yankee:1 bootleak:1',
 'West Coast':'drive:4 angle:3 hank:3 snag:2 levels:2 sprintout:3 swingpass:3 comebacks:2 sail:2 doubleslant:2 powerpass:1 bootleak:2 tescreen:1 fblead:2 leaddraw:2 splitzone:1 trap:1 yankee:1 sprintdraw:1',
 'Pro Style':'duo:3 splitzone:2 pinpull:2 gsweep:1 trap:1 sprintdraw:1 wham:1 counterf:1 yankee:3 bootleak:2 sail:2 drive:2 levels:2 comebacks:2 bench:2 deepcross:2 tescreen:1 scissors:1',
 'Power I':'gsweep:3 fblead:3 counterf:3 leaddraw:2 fbdive:3 belly2:2 trap:2 duo:2 sprintdraw:1 cracktoss:2 wedge:1 backdelay:1 powerpass:3 yankee:2 teflat:2 bootleak:1 sprintout:1 comebacks:1',
 'Wing-T':'sweepkeep:3 bellysweep:3 jettrap:3 fbcounter:2 tackletrap:2 wingtrap:3 tosspower:2 jetreverse:2 wedge:2 bellyopt:1 wingiso:1 downopt:1 bellypass:3 downpass:3 waggleback:2 sweeppass:3 powerpass:2 trappass:2 tedelay:2 wingscreen:2 teflat:2 wingseams:1 tecross:1 revpass:1 sprintout:1',
 'Flexbone Triple Option':'osveer:3 osveerkeep:2 midtriple:3 loadopt:2 trapopt:2 counteropt:3 bellyopt:2 fbcounter:1 jettrap:2 speedpitch:2 wedge:1 tackletrap:1 jet:1 divepass:3 optboot:2 trappass:1 revpass:1 doublewheel:2 fades:1 sprintout:1',
 'Veer':'osveer:4 osveerkeep:3 loadopt:2 counteropt:3 trapopt:2 midtriple:2 speedpitch:2 trap:2 dive:2 leaddraw:1 toss:1 divepass:3 optboot:3 angle:1 yankee:1 sprintout:2 swingpass:1 comebacks:1',
 'Pistol':'duo:2 splitzone:2 pinpull:3 gsweep:2 wham:1 trap:1 sprintdraw:1 qbdraw:1 powerread:2 loadopt:1 qbpower:1 yankee:3 bootleak:2 sail:2 deepcross:2 rpostick:2 levels:1 tescreen:1',
 'Run and Shoot':'sprintout:3 sprintsmash:3 fades:2 comebacks:2 scissors:2 stickn:2 postwheel:3 levels:1 bench:2 dblpost:2 doubleslant:1 speedouts:2 swingpass:1 jailbreak:1 motionscreen:1 qbdraw:2 trap:2 bubble:1',
 'Smashmouth':'duo:4 wham:3 wedge:3 trap:2 splitzone:2 pinpull:2 gsweep:2 jetpower:1 sprintdraw:1 backdelay:1 powerpass:3 teflat:4 tedelay:2 bootleak:2 yankee:2 tescreen:1 tecross:2 bellypass:1 trappass:1',
 'Single Wing':'offtackle:4 spinkeep:3 bucklat:3 qbiso:2 sweepkeep:1 wedge:2 jetreverse:2 wingtrap:2 fbcounter:1 qbstretch:2 crisscross:2 tackletrap:1 bellysweep:1 sprintout:3 downpass:1 revpass:2 trappass:1 sweeppass:2 teflat:1 qbdraw:1'};
for(const k in PLAYS){const f=p=>p._b?{...f(PLAYS[p._b]),...p,_b:undefined}:p;PLAYS[k]=f(PLAYS[k])}
const MINBOOK=30, liveBook=(o,F=formOf(o))=>o.book.filter(([k])=>PLAYS[k]&&usable(k,F));
// tops a book up to 30 working plays, choosing what similar offenses run
function topUp(o){const F=formOf(o);let n=liveBook(o,F).length;if(n>=MINBOOK)return o;const inn=new Set(o.book.map(b=>b[0])),rel={};for(const x of OFFS){const sim=x.book.filter(b=>inn.has(b[0])).length;for(const [k,w] of x.book)rel[k]=(rel[k]||0)+sim*sim*w}
  const pass=()=>liveBook(o,F).filter(([k])=>PLAYS[k].rt).length;const c=Object.keys(PLAYS).filter(k=>!inn.has(k)&&usable(k,F)).sort((a,b)=>(rel[b]||0)-(rel[a]||0));const wantP=Math.round(MINBOOK*cl(1-o.run,.35,.65));
  for(const phase of [1,0])for(const k of c){if(n>=MINBOOK)break;if(inn.has(k))continue;const isP=!!PLAYS[k].rt,np=pass();if(phase&&(isP?np>=wantP:n-np>=MINBOOK-wantP))continue;o.book.push([k,1]);inn.add(k);n++}return o}
const setForm=(o,k)=>{const F=FORMS[k];o.form=k;o.p=[...F.p];o.gun=F.gun?1:0;return o};
OFFS.find(o=>o.n==='Wing-T').qb=.06;
for(const o of OFFS){const [f,b]=BOOKS[o.n];setForm(o,f);o.book=BK(b+' '+MORE[o.n])}

OFFS.find(o=>o.n==='Wing-T').d='Two tight ends, two wings and a fullback. Sweeps, traps, counters and reverses that all look the same at the snap.';
// brings offenses saved before playbooks existed up to date
const copyO=x=>({...x,p:[...x.p],...(x.book?{book:x.book.map(b=>[...b])}:{})});
function normOff(o){if(o.book&&o.form!==undefined){if(o.bv!==2){const b=OFFS.find(x=>o.n===x.n||o.n==='My '+x.n);if(b)for(const e of b.book)if(!o.book.some(q=>q[0]===e[0]))o.book.push([...e]);topUp(o);o.bv=2}return o}const b=OFFS.find(x=>o.n===x.n||o.n==='My '+x.n)||OFFS.find(x=>!!x.gun===!!o.gun&&x.p[1]===o.p[1])||OFFS[4];o.book=b.book.map(x=>[...x]);if(o.n==='Wing-T'){o.d=b.d;o.qb=b.qb}if(!o.own||o.n==='My Wing-T')setForm(o,b.form);else{const k=Object.keys(FORMS).find(k=>String(FORMS[k].p)===String(o.p)&&!!FORMS[k].gun===!!o.gun);k?setForm(o,k):o.form=''}topUp(o);o.bv=2;return o}
const isRunP=k=>['inside','outside','qbrun'].includes(PLAYS[k].c);
const elig=(pl,F,side)=>Object.entries(pl.rt||{}).map(([k,r])=>[slot(k,side),r]).filter(([s,r])=>has(F,s)&&!['block','fake'].includes(r));
const works=(k,F,side)=>{const pl=PLAYS[k];return pl.rt?elig(pl,F,side).length>=(pl.c==='screen'?1:2):!!whoIs(pl,F,side)&&(!pl.chain||Object.keys(pl.chain).some(s=>has(F,slot(s,side))))};
const usable=(k,F)=>works(k,F,1)||works(k,F,-1);
// who stands where, for one team's unit on one snap
function lineup(u,rot){const F=formOf(u.o),L={};Object.entries(OLS).forEach(([k,z],i)=>L[k]={s:k,pos:'OL',x:-.7,z,p:u.ol[i],st:'line'});L.QB={s:'QB',pos:'QB',x:F.q,z:0,p:u.qb,st:'ready'};
  const rb=[...u.rb];if(rot&&Object.keys(F.rb).length===1&&rb[1]&&!rb[1].inj)[rb[0],rb[1]]=[rb[1],rb[0]];
  for(let [g,l,pos] of [['rb',rb,'RB'],['wr',u.wr,'WR'],['te',u.te,'TE']])Object.entries(F[g]).forEach(([k,[x,z]],i)=>{if(!l[i]){const on=new Set(Object.values(L).map(q=>q.p?.i)),al={TE:['OL','LB'],WR:['CB','S','RB'],RB:['LB','S','WR']}[pos];l=[...l];l[i]=roster(u.t).filter(p=>al.includes(p.pos)&&!on.has(p.i)&&!l.includes(p)&&!u.wr.includes(p)&&!u.rb.includes(p)).sort((a,b)=>(a.inj?1:0)-(b.inj?1:0)||al.indexOf(a.pos)-al.indexOf(b.pos)||b.o-a.o)[0]}if(l[i])L[k]={s:k,pos,x,z,p:l[i],st:pos==='TE'&&x>-1?'line':'ready'}});return L}
// ---------- Play diagram ----------
function playSVG(k,o,names){const pl=PLAYS[k],F=formOf(o),side=works(k,F,1)?1:-1,pass=!!pl.rt,X=z=>130+z*5.6,Y=x=>(pass?98:66)-x*(pass?3.7:6.4),pos={};for(const s in OLS)pos[s]=[-.7,OLS[s]];pos.QB=[F.q,0];Object.assign(pos,F.rb,F.wr,F.te);
  const ln=(s,pts,c,w,d,e)=>`<polyline points="${[pos[s],...pts].map(([x,z])=>X(cl(z,-22,22)).toFixed(1)+','+Math.max(4,Y(x)).toFixed(1)).join(' ')}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linejoin="round" ${d?`stroke-dasharray="${d}"`:''} ${e?`marker-end="url(#${e})"`:''}/>`;const f=p=>p.map(([x,z])=>[x,z*side]);let g='',car=whoIs(pl,F,side);
  for(const [s,p] of Object.entries(pl.pull||{})){const q=slot(s,side);if(has(F,q))g+=ln(q,f(p),'#d8d2dc',2,'','mw')}
  for(const [s,p] of Object.entries(pl.fake||{})){const q=slot(s,side);if(has(F,q)&&q!==car)g+=ln(q,f(p),'#a59dab',1.8,'4 3')}
  if(pl.chain){const s=Object.keys(pl.chain).find(s=>has(F,slot(s,side)));if(s)g+=ln(slot(s,side),f(pl.chain[s]),'#a59dab',2.2,'4 3')}
  if(car)g+=ln(car,f([...pl.pts,[pl.pts[pl.pts.length-1][0]+4.4,pl.pts[pl.pts.length-1][1]+.6]]),'var(--a)',3.4,'','ma');
  if(pass)for(const [s,r] of elig(pl,F,side)){const [x,z]=pos[s],out=z>0?1:z<0?-1:side;g+=ln(s,ROUTES[r].map(([a,b])=>[a,z+b*out]),'var(--a)',2.4,'','ma')}
  if(pl.mv==='boot')g+=ln('QB',[[-5,-1.4*side],[-6,4*side],[-5.6,8*side]],'#a59dab',1.8,'4 3');
  return `<svg class="dia" viewBox="${!pass&&Math.max(...Object.values(pos).map(q=>Math.abs(q[1])))<8?'45 13 170 100':'0 0 260 128'}" role="img" aria-label="${pl.n} diagram"><defs>${[['ma','var(--a)'],['mw','#d8d2dc']].map(([i,c])=>`<marker id="${i}" viewBox="0 0 8 8" refX="6" refY="4" markerWidth="4.6" markerHeight="4.6" orient="auto"><path d="M0 0L8 4L0 8Z" fill="${c}"/></marker>`).join('')}</defs><path d="M4 ${Y(0)}H256" stroke="#fff" stroke-opacity=".28"/>${g}${Object.entries(pos).map(([s,[x,z]])=>s in OLS?`<rect x="${X(z)-3.6}" y="${Y(x)-3.6}" width="7.2" height="7.2" fill="#fff"/>`:`<circle cx="${X(z)}" cy="${Y(x)}" r="4.4" fill="${s===car?'var(--a)':'#fff'}"/>${names?.[s]?`<text x="${X(z)}" y="${Y(x)+13}" font-size="8" fill="#fff" text-anchor="middle">${names[s]}</text>`:''}`).join('')}</svg>`}
