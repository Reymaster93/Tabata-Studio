'use strict';

const movements = (() => {
  // Side views face right. Front views offset the limb roots from the torso.
  const pose = (head, shoulders, hips, arm, leg, otherArm = arm, otherLeg = leg, spread = 0) =>
    ({ head, shoulders, hips, arm, leg, otherArm, otherLeg, spread });

  const standing = pose([118,39], [117,58], [115,98], [[119,81],[121,101]],
    [[115,122],[114,146],[127,146]], [[111,80],[110,100]], [[109,122],[108,146],[120,146]]);
  const front = pose([120,39], [120,58], [120,98], [[147,79],[147,99]],
    [[135,123],[137,146],[144,146]], [[93,79],[93,99]], [[105,123],[103,146],[96,146]], 15);
  const reach = [[148,65],[168,67]];

  function squat(depth) {
    return pose([128,56 + depth], [121,73 + depth], [98,101 + depth], reach,
      [[127,120 + depth / 2],[113,146],[127,146]],
      [[143,72],[164,72]], [[123,120 + depth / 2],[108,146],[121,146]]);
  }
  const squatStart = { ...standing, arm: reach, otherArm: [[144,61],[164,62]] };
  const splitStance = pose([123,40], [120,58], [117,96], [[123,79],[129,94]],
    [[143,116],[154,146],[167,146]], [[115,78],[112,96]], [[95,118],[79,143],[85,146]]);
  const lunge = pose([126,61], [121,80], [117,119], [[134,89],[143,101]],
    [[150,119],[153,146],[167,146]], [[117,101],[110,119]], [[91,139],[68,140],[72,146]]);
  const hinge = pose([155,71], [139,80], [104,98], [[146,94],[136,77]],
    [[117,121],[114,146],[127,146]], [[149,94],[141,78]], [[110,122],[108,146],[120,146]]);
  const hingeStart = { ...standing, arm: [[128,79],[122,61]], otherArm: [[123,78],[119,59]] };

  function bridge(height) {
    return pose([62,134], [82,138], [120,134 - height], [[103,145],[124,146]],
      [[151,111 - height / 5],[166,146],[179,146]], [[104,140],[122,142]], [[148,107 - height / 5],[159,145],[173,145]]);
  }
  const bridgeTop = bridge(19);
  const bridgeMarch = { ...bridgeTop, leg: [[134,87],[157,108],[168,110]] };
  const bridgeMarchFar = { ...bridgeTop, otherLeg: [[135,87],[156,108],[167,110]] };
  const bridgeOne = height => ({
    ...bridge(height), leg: [[148,112 - height * 1.65],[175,104 - height * 2],[180,96 - height * 2]]
  });

  function incline(bent, steepness) {
    const { hand, top, hip, heel } = {
      wall: { hand:[186,65], top:[151,59], hip:[130,99], heel:[107,146] },
      longWall: { hand:[186,65], top:[148,60], hip:[119,99], heel:[87,146] },
      bench: { hand:[162,102], top:[155,68], hip:[118,96], heel:[66,145] },
      knees: { hand:[154,146], top:[151,106], hip:[107,124], heel:[63,131] },
      floor: { hand:[155,146], top:[151,106], hip:[105,114], heel:[54,138] }
    }[steepness];
    const [sx, sy] = top;
    const [hx, hy] = hip;
    const shoulder = bent ? [sx + 17, sy + 16] : top;
    const hips = bent ? [hx + 10, hy + 9] : hip;
    const head = [shoulder[0] + (steepness.includes('all') ? 8 : 15), shoulder[1] - 13];
    const elbow = bent ? [sx - 3, sy + 24] : [(sx + hand[0]) / 2, (sy + hand[1]) / 2];
    const knee = steepness === 'knees' ? [82,144] : [(hips[0] + heel[0]) / 2, (hips[1] + heel[1]) / 2];
    const toe = steepness === 'knees' ? [53,131] : [heel[0] + 8,146];
    return pose(head, shoulder, hips, [elbow, hand], [knee, heel, toe],
      [[elbow[0] - 5, elbow[1] - 3], [hand[0] - 5, hand[1] - 3]],
      [[knee[0] - 5, knee[1] - 4], [heel[0] - 6, heel[1] - 4], [toe[0] - 6,toe[1] - 4]]);
  }
  const shoulderTap = (base, far = false) => {
    const [x,y] = base.shoulders;
    const touch = [[x - 6, y + 23], [x + 4, y + 3]];
    return far ? { ...base, otherArm: touch } : { ...base, arm: touch };
  };
  const wallBase = incline(false, 'wall');
  const benchBase = incline(false, 'bench');
  const floorBase = incline(false, 'floor');
  const climber = (base, wall, far = false) => {
    const tuck = wall ? [[155,105],[142,127],[148,132]] : [[130,136],[98,138],[104,146]];
    return far ? { ...base, otherLeg: tuck } : { ...base, leg: tuck };
  };

  const supine = pose([63,134], [83,137], [125,137], [[93,114],[97,94]],
    [[130,106],[159,109],[166,101]], [[89,113],[92,93]], [[125,101],[151,102],[157,94]]);
  const deadBugNear = { ...supine, arm: [[64,120],[46,112]], otherLeg: [[154,122],[183,129],[191,120]] };
  const deadBugFar = { ...supine, otherArm: [[63,122],[42,116]], leg: [[154,129],[183,134],[193,124]] };
  const heelTapNear = { ...supine, leg: [[141,112],[154,144],[165,145]] };
  const heelTapFar = { ...supine, otherLeg: [[137,110],[149,142],[160,143]] };
  const quadruped = pose([165,99], [149,112], [108,114], [[150,129],[151,146]],
    [[107,145],[80,146],[72,141]], [[144,128],[145,141]], [[102,141],[77,142],[70,137]]);
  const birdDogNear = { ...quadruped, arm: [[173,112],[192,112]], otherLeg: [[83,112],[55,110],[48,115]] };
  const birdDogFar = { ...quadruped, otherArm: [[171,108],[192,107]], leg: [[83,117],[54,115],[46,120]] };
  const plank = { ...floorBase, head: [166,111], shoulders:[150,123],
    arm: [[150,145],[172,145]], otherArm: [[146,141],[168,141]] };

  // Overhead view for prone exercises to keep both arms visible.
  const prone = pose([120,36], [120,55], [120,100], [[142,76],[141,97]],
    [[133,125],[135,147],[138,151]], [[98,76],[99,97]], [[107,125],[105,147],[102,151]], 12);
  const proneWide = { ...prone, arm: [[155,63],[178,67]], otherArm: [[85,63],[62,67]] };
  const proneHigh = { ...prone, arm: [[150,46],[161,25]], otherArm: [[90,46],[79,25]] };
  const proneW = { ...prone, arm: [[148,75],[157,55]], otherArm: [[92,75],[83,55]] };
  const proneLift = { ...prone, head: [120,32], shoulders: [120,52], arm: [[149,66],[159,45]], otherArm: [[91,66],[81,45]] };
  const superman = { ...proneHigh, arm: [[154,40],[168,20]], otherLeg: [[102,121],[97,140],[91,145]] };
  const supermanFar = { ...proneHigh, otherArm: [[86,40],[72,20]], leg: [[138,121],[143,140],[149,145]] };

  const marchNear = { ...standing, arm: [[104,80],[99,95]], otherArm: [[126,71],[142,65]],
    leg: [[141,105],[137,131],[149,133]] };
  const marchFar = { ...standing, arm: [[126,70],[143,62]], otherArm: [[106,80],[100,95]],
    otherLeg: [[139,102],[134,128],[145,129]] };
  const guard = { ...standing, shoulders: [123,60], head: [128,40],
    arm: [[137,79],[149,52]], otherArm: [[129,75],[141,48]],
    leg: [[132,119],[138,145],[151,145]], otherLeg: [[103,121],[94,145],[108,145]] };
  const jab = { ...guard, head: [132,40], shoulders: [127,59], arm: [[155,61],[185,55]] };
  const cross = { ...guard, head: [134,41], shoulders: [129,61], otherArm: [[157,57],[181,54]] };
  const jabSide = { ...jab, leg:[[144,120],[153,146],[165,146]] };
  const crossSide = { ...cross, otherLeg:[[97,120],[80,146],[93,146]] };
  const jackNear = { ...front, arm: [[146,39],[138,17]], otherArm: [[94,39],[102,17]],
    leg: [[148,124],[169,146],[178,146]] };
  const jackFar = { ...jackNear, leg: front.leg, otherLeg: [[92,125],[71,146],[62,146]] };
  const circleLow = { ...front, arm: [[148,70],[166,91]], otherArm: [[92,70],[74,91]] };
  const circleWide = { ...front, arm: [[155,60],[178,58]], otherArm: [[85,60],[62,58]] };
  const circleHigh = { ...front, arm: [[151,44],[165,24]], otherArm: [[89,44],[75,24]] };
  const scapsForward = { ...front, arm: [[146,66],[138,85]], otherArm: [[94,66],[102,85]] };
  const scapsBack = { ...front, arm: [[151,71],[160,55]], otherArm: [[89,71],[80,55]] };
  const hipsStart = { ...front, arm: [[149,79],[131,95]], otherArm: [[91,79],[109,95]] };
  const hipsNear = { ...hipsStart, leg: [[149,104],[152,130],[159,132]] };
  const hipsFar = { ...hipsStart, otherLeg: [[91,104],[88,130],[81,132]] };

  const hamstring = pose([115,59], [104,76], [79,105], [[126,95],[133,114]],
    [[123,124],[158,141],[163,132]], [[111,102],[124,119]], [[68,124],[69,145],[82,145]]);
  const figureFour = pose([64,133], [86,138], [125,135], [[116,126],[140,108]],
    [[139,105],[161,124],[172,124]], [[111,123],[134,105]], [[150,120],[145,101],[154,99]]);
  const child = pose([149,126], [132,123], [87,113], [[154,137],[178,142]],
    [[108,142],[73,145],[66,141]], [[149,132],[170,139]], [[105,138],[70,142],[63,138]]);
  const shoulderStretch = { ...front, arm: [[119,71],[94,68]], otherArm: [[99,82],[119,71]] };

  const demo = (cue, frames, { seconds = 2.8, prop } = {}) => ({ cue, frames, seconds, prop });
  const alternate = (base, a, b) => [base, a, base, b];
  const tap = (cue, base, prop, seconds) =>
    demo(cue, alternate(base, shoulderTap(base), shoulderTap(base, true)), { seconds, prop });
  const press = (cue, type, prop) => demo(cue, [incline(false, type), incline(true, type)], { prop });
  const boxing = (cue, seconds, sideSteps = false) =>
    demo(cue, alternate(guard, sideSteps ? jabSide : jab, sideSteps ? crossSide : cross), { seconds });

  const raisedFoot = [[83,123],[52,125],[45,123]];
  function midpoint(a, b) {
    if (Array.isArray(a)) return a.map((v, i) => midpoint(v, b[i]));
    if (typeof a === 'number') return (a + b) / 2;
    return Object.fromEntries(Object.keys(a).map(k => [k, midpoint(a[k], b[k])]));
  }
  const shortHinge = midpoint(hingeStart, hinge);
  const halfLunge = midpoint(splitStance, lunge);
  const shortWall = midpoint(wallBase, incline(true, 'wall'));
  const shortFloor = midpoint(floorBase, incline(true, 'floor'));
  const shortKnees = midpoint(incline(false, 'knees'), incline(true, 'knees'));
  const tiptoe = { ...standing, head:[118,34], shoulders:[117,53], hips:[115,93],
    leg:[[115,117],[114,140],[127,146]], otherLeg:[[109,117],[108,140],[120,146]] };
  const circleUp = { ...circleWide, arm:[[155,58],[175,52]], otherArm:[[85,58],[65,52]] };
  const circleDown = { ...circleWide, arm:[[155,66],[175,73]], otherArm:[[85,66],[65,73]] };
  const proneCrossLift = { ...proneWide, head:[120,32], shoulders:[120,52], arm:[[155,57],[178,59]], otherArm:[[85,57],[62,59]] };
  const proneYLift = { ...proneHigh, head:[120,32], shoulders:[120,52], arm:[[152,40],[164,17]], otherArm:[[88,40],[76,17]] };
  const slideNear = { ...bridge(0), leg:[[150,126],[184,145],[191,145]] };
  const slideFar = { ...bridge(0), otherLeg:[[147,125],[180,143],[187,143]] };
  const reachNear = { ...floorBase, arm:[[173,103],[193,100]] };
  const reachFar = { ...floorBase, otherArm:[[169,99],[189,96]] };
  const heelFront = { ...standing, leg:[[131,118],[147,146],[155,139]] };
  const heelFar = { ...standing, otherLeg:[[127,118],[142,145],[150,138]] };
  return {
    'Sollevamenti sui polpacci': demo("Alzati sulle punte e riappoggia i talloni con controllo.", [standing,tiptoe], { seconds: 3.2 }),
    'Mini squat con tenuta': demo("Piega appena le ginocchia e mantieni la posizione respirando.", [squat(5)], { seconds: 3.2 }),
    'Passo indietro alternato': demo("Porta un piede indietro, torna al centro e cambia lato.", [standing,splitStance], { seconds: 3.2 }),
    'Affondo statico': demo("Con un piede avanti e uno dietro, piega le ginocchia e risali. Cambia lato a metà.", [splitStance,lunge], { seconds: 3.2 }),
    'Squat e salita sulle punte': demo("Scendi in squat, risali e solleva i talloni.", [standing,squat(18),standing,tiptoe], { seconds: 3.2 }),
    'Affondo con doppio impulso': demo("Scendi in affondo e fai due piccoli impulsi. Cambia lato a metà.", [splitStance,lunge,halfLunge,lunge,halfLunge,lunge], { seconds: 4.8 }),
    'Squat e affondo indietro': demo("Alterna uno squat a un affondo indietro, cambiando gamba ogni volta.", [standing,squat(22),standing,splitStance,lunge], { seconds: 3.2 }),
    'Affondo e ginocchio alto': demo("Dall’affondo indietro risali portando il ginocchio avanti. Cambia lato a metà.", [splitStance,lunge,standing,marchNear], { seconds: 3.2 }),
    'Ponte basso': demo("Da sdraiato, premi i talloni a terra e solleva il bacino di poco.", [bridge(0),bridge(9)], { seconds: 3.2 }),
    'Tenuta del ponte basso': demo("Solleva leggermente il bacino e mantienilo fermo, respirando.", [bridge(9)], { seconds: 3.2 }),
    'Inclinazione breve del busto': demo("A ginocchia morbide sposta il bacino indietro e inclina appena il busto.", [hingeStart,shortHinge], { seconds: 3.2 }),
    'Ponte con impulsi': demo("Solleva il bacino e fai piccoli movimenti su e giù.", [bridgeTop,bridge(13)], { seconds: 3.2 }),
    'Ponte in tenuta': demo("Mantieni il bacino sollevato con entrambi i piedi a terra.", [bridgeTop], { seconds: 3.2 }),
    'Inclinazione con pausa': demo("Porta indietro il bacino, ferma il busto inclinato e poi rialzati.", [hingeStart,hinge,hinge], { seconds: 3.2 }),
    'Ponte monopodalico in tenuta': demo("Tieni una gamba distesa e il bacino sollevato. Cambia lato a metà.", [bridgeOne(19)], { seconds: 3.2 }),
    'Ponte monopodalico con impulsi': demo("Su un piede, fai piccoli sollevamenti del bacino. Cambia lato a metà.", [bridgeOne(19),bridgeOne(12)], { seconds: 3.2 }),
    'Marcia in ponte con tenuta': demo("Con il bacino alto, solleva un piede e mantieni per due secondi prima di alternare.", [bridgeTop,bridgeMarch,bridgeMarch,bridgeTop,bridgeMarchFar,bridgeMarchFar], { seconds: 4.8 }),
    'Spinta isometrica al muro': demo("Con le mani alla parete, premi in avanti tenendo il corpo allineato.", [wallBase], { seconds: 3.2, prop: 'wall' }),
    'Piegamento breve al muro': demo("Piega poco i gomiti e allontanati dalla parete spingendo con le mani.", [wallBase,shortWall], { seconds: 3.2, prop: 'wall' }),
    'Tenuta al muro a gomiti piegati': demo("Avvicina il petto alla parete e mantieni la posizione con i gomiti piegati.", [incline(true,'wall')], { seconds: 3.2, prop: 'wall' }),
    'Piegamento inclinato con pausa': demo("Appoggia le mani su un piano stabile, piega i gomiti e fermati prima di risalire.", [benchBase,incline(true,'bench'),incline(true,'bench')], { seconds: 3.2, prop: 'bench' }),
    'Piegamento lento sulle ginocchia': demo("Con le ginocchia a terra, scendi contando fino a tre e poi spingi.", [incline(false,'knees'),shortKnees,incline(true,'knees')], { seconds: 3.2 }),
    'Tenuta inclinata a gomiti piegati': demo("Su un piano stabile, piega i gomiti e mantieni il busto allineato.", [incline(true,'bench')], { seconds: 3.2, prop: 'bench' }),
    'Piegamento con impulso': demo("Scendi a terra, risali di poco, scendi ancora e completa la spinta.", [floorBase,incline(true,'floor'),shortFloor,incline(true,'floor')], { seconds: 4.8 }),
    'Piegamento e tocco spalla': demo("Esegui un piegamento e in alto tocca la spalla opposta. Alterna la mano.", [floorBase,incline(true,'floor'),floorBase,shoulderTap(floorBase),floorBase,incline(true,'floor'),floorBase,shoulderTap(floorBase,true)], { seconds: 4.8 }),
    'Tenuta bassa in piegamento': demo("Parti in appoggio su mani e punte. Piega i gomiti e mantieni la posizione.", [incline(true,'floor')], { seconds: 3.2 }),
    'Cerchi piccoli con le braccia': demo("Apri le braccia e disegna piccoli cerchi con le mani. Inverti verso a metà.", [circleWide,circleUp,circleWide,circleDown], { seconds: 3.2 }),
    'Aperture delle braccia': demo("In piedi solleva lateralmente le braccia fino alle spalle e riabbassale.", [front,circleWide], { seconds: 3.2 }),
    'Braccia a croce in tenuta': demo("Allunga le braccia di lato all’altezza delle spalle e mantieni.", [circleWide], { seconds: 3.2 }),
    'Plank inclinato': demo("Appoggia le mani su un piano stabile e mantieni il corpo allineato.", [benchBase], { seconds: 3.2, prop: 'bench' }),
    'Plank sulle ginocchia a braccia tese': demo("Con le ginocchia a terra e le braccia tese mantieni il busto in linea.", [incline(false,'knees')], { seconds: 3.2 }),
    'Tocchi spalla sulle ginocchia': demo("Da mani e ginocchia porta il busto avanti. Tocca la spalla opposta alternando le mani.", [incline(false,'knees'),shoulderTap(incline(false,'knees')),incline(false,'knees'),shoulderTap(incline(false,'knees'),true)], { seconds: 4.8 }),
    'Plank alto con braccio avanti': demo("In plank alto, distendi un braccio avanti e alterna il lato. Mantieni fermo il bacino.", [floorBase,reachNear,floorBase,reachFar], { seconds: 3.2 }),
    'Plank alto su tre appoggi': demo("Da plank alto stacca un piede per volta senza inclinare il bacino.", [floorBase,{...floorBase,leg:raisedFoot},floorBase,{...floorBase,otherLeg:raisedFoot}], { seconds: 4.8 }),
    'Plank alto con doppio tocco': demo("Dalla posizione di plank tocca due volte la stessa spalla e cambia mano.", [floorBase,shoulderTap(floorBase),floorBase,shoulderTap(floorBase),floorBase,shoulderTap(floorBase,true),floorBase,shoulderTap(floorBase,true)], { seconds: 4.8 }),
    'Aperture a doppia vu in piedi': demo("Piega i gomiti e apri le braccia avvicinando le scapole, poi ritorna.", [front,scapsBack], { seconds: 3.2 }),
    'Tenuta scapolare in piedi': demo("Con i gomiti piegati avvicina le scapole e mantieni le spalle basse.", [scapsBack], { seconds: 3.2 }),
    'Richiamo dei gomiti': demo("Apri le braccia di lato e porta i gomiti indietro verso il busto.", [circleWide,scapsBack], { seconds: 3.2 }),
    'Sollevamenti a croce da prono': demo("A pancia in giù apri le braccia a croce e sollevale appena dal pavimento.", [proneWide,proneCrossLift], { seconds: 3.2 }),
    'Aperture prone dai fianchi': demo("A pancia in giù porta le braccia dai fianchi fino a croce e ritorna.", [prone,proneWide], { seconds: 3.2 }),
    'Sollevamenti a ipsilon': demo("A pancia in giù distendi le braccia a ipsilon, sollevale appena e riappoggiale.", [proneHigh,proneYLift], { seconds: 3.2 }),
    'Nuotatore a terra': demo("A pancia in giù alterna piccoli sollevamenti di braccio e gamba opposti in modo continuo.", [superman,proneHigh,supermanFar,proneHigh], { seconds: 3.2 }),
    'Trazione prona da ipsilon a doppia vu': demo("Con il petto appena sollevato richiama i gomiti dalle braccia distese e allungale di nuovo.", [proneYLift,proneLift], { seconds: 3.2 }),
    'Arco prono con tenuta a croce': demo("Solleva appena le braccia, portale dai fianchi a croce, fermati e prosegui sopra la testa.", [prone,proneCrossLift,proneCrossLift,proneYLift,proneWide], { seconds: 3.2 }),
    'Quadrupedia con braccio avanti': demo("Da mani e ginocchia allunga solo un braccio per volta.", [quadruped,{...quadruped,arm:birdDogNear.arm},quadruped,{...quadruped,otherArm:birdDogFar.otherArm}], { seconds: 4.8 }),
    'Tenuta supina a gambe piegate': demo("A schiena a terra, tieni le ginocchia piegate sopra le anche e respira.", [supine], { seconds: 3.2 }),
    'Scivolamento alternato del tallone': demo("Da supino fai scivolare un tallone in avanti e riportalo vicino al bacino. Alterna.", [bridge(0),slideNear,bridge(0),slideFar], { seconds: 3.2 }),
    'Quadrupedia con gamba distesa': demo("Da mani e ginocchia allunga una gamba dietro di te, poi alterna.", [quadruped,{...quadruped,otherLeg:birdDogNear.otherLeg},quadruped,{...quadruped,leg:birdDogFar.leg}], { seconds: 4.8 }),
    'Estensioni alternate delle gambe da supino': demo("Tieni le ginocchia sopra le anche. Allunga una gamba per volta mantenendo stabile il bacino.", [supine,{...supine,otherLeg:deadBugNear.otherLeg},supine,{...supine,leg:deadBugFar.leg}], { seconds: 4.8 }),
    'Bird dog con pausa': demo("Allunga braccio e gamba opposti, mantieni due secondi e cambia lato.", [quadruped,birdDogNear,birdDogNear,quadruped,birdDogFar,birdDogFar], { seconds: 4.8 }),
    'Plank con braccio avanti': demo("Dagli avambracci allunga un braccio alla volta mantenendo il bacino stabile.", [plank,{...plank,arm:reachNear.arm},plank,{...plank,otherArm:reachFar.otherArm}], { seconds: 4.8 }),
    'Dead bug a leva lunga con tenuta': demo("Distendi braccio e gamba opposti vicino al suolo, mantieni due secondi e alterna.", [supine,deadBugNear,deadBugNear,supine,deadBugFar,deadBugFar], { seconds: 4.8 }),
    'Tenuta incrociata in plank': demo("In plank alto solleva poco una mano e il piede opposto. Alterna con controllo.", [floorBase,{...reachNear,otherLeg:raisedFoot},floorBase,{...reachFar,leg:raisedFoot}], { seconds: 4.8 }),
    'Diretto singolo in guardia': demo("Dalla guardia allunga un braccio e riportalo al viso. Cambia lato a metà.", [guard,jab], { seconds: 3.2 }),
    'Doppio diretto controllato': demo("Alterna due diretti leggeri e fermati un istante in guardia.", [guard,jab,guard,cross,guard,guard], { seconds: 4.8 }),
    'Passi laterali in guardia': demo("Con le mani in guardia fai un piccolo passo di lato, poi torna e cambia lato.", [guard,{...guard,leg:jabSide.leg},guard,{...guard,otherLeg:crossSide.otherLeg}], { seconds: 4.8 }),
    'Doppio jab e diretto': demo("Dai due colpi con la mano avanti e uno con la mano dietro. Poi riprendi la guardia.", [guard,jab,guard,jab,guard,cross], { seconds: 4.8 }),
    'Diretti con ginocchio alto': demo("Alterna due diretti e un sollevamento del ginocchio. Cambia lato a ogni sequenza.", [guard,jab,guard,cross,marchNear,guard,jab,guard,cross,marchFar], { seconds: 4.8 }),
    'Boxe con passo indietro': demo("Alterna i diretti e inserisci un piccolo passo indietro prima di riprendere.", [guard,jab,guard,cross,splitStance], { seconds: 3.2 }),
    'Boxe con squat': demo("Alterna due diretti rapidi a uno squat controllato, poi torna in guardia.", [guard,jab,guard,cross,squat(18)], { seconds: 3.2 }),
    'Boxe con affondo indietro': demo("Dai due diretti e fai un affondo indietro. Alterna gamba a ogni sequenza.", [guard,jab,guard,cross,splitStance,lunge], { seconds: 4.8 }),
    'Raffica di quattro diretti': demo("Alterna quattro diretti veloci e richiudi la guardia prima di ripartire.", [guard,jab,cross,jab,cross,guard], { seconds: 4.8 }),
    'Passi laterali alternati': demo("Apri un piede di lato e richiudilo. Alterna i lati mantenendo le braccia rilassate.", [front,{...front,leg:jackNear.leg},front,{...front,otherLeg:jackFar.otherLeg}], { seconds: 4.8 }),
    'Marcia con braccia aperte': demo("Apri le braccia a croce e marcia sul posto senza saltare.", [{...circleWide,leg:marchNear.leg},circleWide,{...circleWide,otherLeg:marchFar.otherLeg},circleWide], { seconds: 4.8 }),
    'Talloni avanti alternati': demo("Appoggia un tallone davanti al corpo, torna in piedi e alterna lato.", [standing,heelFront,standing,heelFar], { seconds: 3.2 }),
    'Passo laterale con richiamo del ginocchio': demo("Fai un passo laterale, poi alza il ginocchio opposto. Alterna lato.", [front,jackNear,marchFar,front,jackFar,marchNear], { seconds: 4.8 }),
    'Marcia e doppia apertura': demo("Fai due passi di marcia e due aperture laterali con le braccia, senza saltare.", [marchNear,marchFar,front,jackNear,front,jackFar], { seconds: 4.8 }),
    'Scalatore inclinato': demo("Appoggia le mani su un piano stabile e alterna le ginocchia verso il petto.", [benchBase,climber(benchBase,false),benchBase,climber(benchBase,false,true)], { seconds: 4.8, prop: 'bench' }),
    'Scalatore con tenuta': demo("In plank alto porta il ginocchio al petto e trattienilo un istante prima di cambiare lato.", [floorBase,climber(floorBase,false),climber(floorBase,false),floorBase,climber(floorBase,false,true),climber(floorBase,false,true)], { seconds: 4.8 }),
    'Squat e ginocchia alternate': demo("Alterna uno squat a una salita del ginocchio, a ritmo sostenuto e senza saltare.", [standing,squat(20),marchNear,standing,squat(20),marchFar], { seconds: 4.8 }),
    'Passo indietro in plank': demo("Da in piedi appoggia le mani, porta un piede alla volta indietro in plank, poi torna in piedi.", [standing,squat(22),floorBase,squat(22),standing], { seconds: 3.2 }),
    'Squat con doppio impulso': demo("Scendi in squat, fai due piccoli impulsi in basso e poi risali.", [squatStart,squat(22),squat(15),squat(22),squat(15),squat(22)], { seconds: 4 }),
    'Affondi indietro con pausa': demo("Fai un passo indietro, fermati in basso e risali. Alterna la gamba a ogni ripetizione.", [standing,splitStance,lunge,lunge,splitStance], { seconds: 4.5 }),
    'Ponte glutei con pausa': demo("Appoggia entrambi i piedi a terra, solleva il bacino e mantieni la posizione per due secondi.", [bridge(0),bridgeTop,bridgeTop,bridgeTop], { seconds: 4 }),
    'Ponte a una gamba con pausa': demo("Solleva il bacino su un solo piede. Fermati in alto e cambia gamba a metà intervallo.", [bridgeOne(0),bridgeOne(19),bridgeOne(19),bridgeOne(19)], { seconds: 4 }),
    'Piegamenti a terra': demo("Appoggia mani e punte dei piedi. Piega i gomiti e risali mantenendo il corpo in linea.", [floorBase,incline(true,'floor')], { seconds: 3 }),
    'Piegamenti a terra con pausa': demo("Dalla posizione di piegamento, scendi con controllo. Fermati un istante vicino al pavimento, poi risali.", [floorBase,incline(true,'floor'),incline(true,'floor')], { seconds: 4 }),
    'Tocchi al muro con pausa': demo("Appoggiati al muro, tocca la spalla opposta e fermati un istante prima di cambiare mano.", [wallBase,shoulderTap(wallBase),shoulderTap(wallBase),wallBase,shoulderTap(wallBase,true),shoulderTap(wallBase,true)], { seconds: 5, prop: 'wall' }),
    'Tocchi inclinati con pausa': demo("Con le mani su un piano stabile, tocca la spalla opposta e mantieni il bacino fermo prima di cambiare mano.", [benchBase,shoulderTap(benchBase),shoulderTap(benchBase),benchBase,shoulderTap(benchBase,true),shoulderTap(benchBase,true)], { seconds: 5, prop: 'bench' }),
    'Retrazioni scapolari con pausa': demo("In piedi, avvicina le scapole e mantieni per due secondi. Poi rilassa le spalle.", [scapsForward,scapsBack,scapsBack,scapsBack], { seconds: 4 }),
    'Superman alternato con pausa': demo("A pancia in giù, solleva un braccio e la gamba opposta. Mantieni per due secondi prima di alternare.", [proneHigh,superman,superman,proneHigh,supermanFar,supermanFar], { seconds: 6 }),
    'Estensioni delle braccia da supino': demo("A schiena a terra, tieni le ginocchia sollevate e porta un braccio alla volta sopra la testa.", alternate(supine,{...supine,arm:deadBugNear.arm},{...supine,otherArm:deadBugFar.otherArm}), { seconds: 4 }),
    'Plank con sollevamento del piede': demo("In appoggio sugli avambracci, solleva appena un piede alla volta senza ruotare il bacino.", alternate(plank,{...plank,leg:raisedFoot},{...plank,otherLeg:raisedFoot}), { seconds: 4 }),
    'Boxe rapida con passi laterali': demo("Spostati di lato con passi rapidi e alterna i diretti. Riporta le mani in guardia dopo ogni colpo.", alternate(guard,jabSide,crossSide), { seconds: 1.7 }),
    'Marcia rapida a ginocchia alte': demo("Marcia a ritmo vivace, alza le ginocchia e accompagna il movimento con il braccio opposto.", alternate(standing,marchNear,marchFar), { seconds: 1.6 }),
    'Scalatore a terra a ritmo sostenuto': demo("Con le mani a terra, alterna le ginocchia verso il petto a passo rapido, senza saltare.", alternate(floorBase,climber(floorBase,false),climber(floorBase,false,true)), { seconds: 2 }),
    'Squat alla sedia': demo('Porta il bacino indietro, sfiora la seduta e risali.', [squatStart, squat(16)], { prop: 'chair' }),
    'Squat controllati': demo('Piega anche e ginocchia, tenendo i talloni a terra.', [squatStart, squat(22)], { seconds: 3.2 }),
    'Affondi indietro': demo('Fai un passo indietro, piega entrambe le ginocchia e alterna gamba.', [standing, splitStance, lunge, splitStance], { seconds: 3.6 }),
    'Squat con pausa': demo('Fermati un istante in basso prima di risalire.', [squatStart, squat(22), squat(22), squatStart], { seconds: 4.2 }),
    'Squat poco profondi': demo('Scendi di poco e risali spingendo sui piedi.', [squatStart, squat(5)]),
    'Glute bridge': demo('Da terra, solleva il bacino con entrambi i piedi appoggiati.', [bridge(0), bridgeTop]),
    'Good morning': demo('Porta il bacino indietro e inclina il busto a schiena neutra.', [hingeStart, hinge], { seconds: 3.2 }),
    'Glute bridge alternato': demo('Tieni il bacino sollevato e stacca un piede alla volta.', alternate(bridgeTop, bridgeMarch, bridgeMarchFar), { seconds: 4 }),
    'Glute bridge a una gamba': demo('Tieni una gamba sollevata mentre alzi il bacino. Poi cambia lato.', [bridgeOne(0), bridgeOne(19)]),
    'Wall push-up': press('Piega i gomiti avvicinando il petto alla parete, poi spingi.', 'wall', 'wall'),
    'Wall push-up con piedi più lontani': press('Allontana i piedi dalla parete e mantieni il corpo in linea.', 'longWall', 'wall'),
    'Push-up inclinati su piano stabile': press('Appoggia le mani su un piano stabile e porta il petto verso il bordo.', 'bench', 'bench'),
    'Push-up sulle ginocchia': press('Tieni le ginocchia a terra e piega i gomiti in modo controllato.', 'knees'),
    'Shoulder tap al muro': tap('Tocca la spalla opposta con una mano, tenendo l’altra al muro.', wallBase, 'wall', 3.6),
    'Shoulder tap su piano stabile': tap('Appoggiati al piano stabile, poi tocca una spalla alla volta.', benchBase, 'bench', 3.6),
    'Plank shoulder taps': tap('In plank alto, alterna le mani senza ruotare il bacino.', floorBase, undefined, 3.6),
    'Plank shoulder taps lenti': tap('Tocca la spalla opposta, fermati un istante e cambia mano.', floorBase, undefined, 5),
    'Retrazioni scapolari in piedi': demo('Porta i gomiti verso l’esterno e avvicina le scapole.', [scapsForward, scapsBack]),
    'Reverse snow angel': demo('A pancia in giù, disegna un arco con le braccia dai fianchi fin sopra la testa.', [prone, proneWide, proneHigh, proneWide], { seconds: 4 }),
    'Prone W raise': demo('A pancia in giù, solleva le braccia mantenendo la forma a W.', [proneW, proneLift], { seconds: 3.4 }),
    'Superman alternato': demo('A pancia in giù, solleva un braccio e la gamba opposta. Poi alterna.', alternate(proneHigh, superman, supermanFar), { seconds: 4.4 }),
    'Dead bug semplificato': demo('A schiena a terra, abbassa un tallone alla volta senza inarcare la zona lombare.', alternate(supine, heelTapNear, heelTapFar), { seconds: 4.6 }),
    'Dead bug': demo('Distendi un braccio e la gamba opposta, poi alterna.', alternate(supine, deadBugNear, deadBugFar), { seconds: 5 }),
    'Bird dog': demo('In quadrupedia, allunga un braccio e la gamba opposta. Poi alterna.', alternate(quadruped, birdDogNear, birdDogFar), { seconds: 5 }),
    'Plank sugli avambracci': demo('Tieni i gomiti sotto le spalle e mantieni il corpo in linea.', [plank]),
    'Shadow boxing lento': boxing('Dalla guardia, alterna colpi controllati e riporta le mani al viso.', 3.3),
    'Shadow boxing veloce': boxing('Alterna i diretti più rapidamente mantenendo la guardia.', 2),
    'Shadow boxing con passi laterali': boxing('Abbina i diretti a piccoli passi laterali, senza saltare.', 3.5, true),
    'Shadow boxing intenso': boxing('Alterna i diretti a ritmo sostenuto, con una leggera rotazione del busto.', 1.65),
    'Shadow boxing': boxing('Alterna colpi leggeri in avanti e torna in guardia.', 2.8),
    'Marcia sul posto': demo('Solleva un ginocchio e il braccio opposto, alternando senza saltare.', alternate(standing, marchNear, marchFar), { seconds: 2.4 }),
    'Step jack senza salto': demo('Fai un passo di lato mentre alzi le braccia, poi torna al centro e cambia lato.', alternate(front, jackNear, jackFar), { seconds: 3.3 }),
    'Mountain climber al muro': demo('Con le mani alla parete, porta un ginocchio alla volta verso il petto.', alternate(wallBase, climber(wallBase, true), climber(wallBase, true, true)), { prop: 'wall', seconds: 3.2 }),
    'Mountain climber lento a terra': demo('Dalla posizione di plank alto, avvicina un ginocchio alla volta al petto.', alternate(floorBase, climber(floorBase, false), climber(floorBase, false, true)), { seconds: 4.2 }),
    'Circonduzioni delle braccia': demo('Disegna cerchi ampi e controllati, poi inverti il verso.', [circleLow, circleWide, circleHigh, circleWide], { seconds: 3.3 }),
    'Mobilità delle anche': demo('Solleva un ginocchio, aprilo verso l’esterno e cambia lato.', alternate(hipsStart, hipsNear, hipsFar), { seconds: 4.4 }),
    'Stretching gambe': demo('Avanza un tallone e inclina il busto dal bacino. Poi cambia lato.', [hamstring]),
    'Stretching glutei': demo('Da terra, appoggia una caviglia sul ginocchio opposto e avvicina la coscia. Poi cambia lato.', [figureFour]),
    'Stretching schiena': demo('Dalla posizione in ginocchio, porta il bacino verso i talloni e allunga le braccia.', [child]),
    'Stretching braccia e spalle': demo('Porta un braccio davanti al petto e sostienilo con l’altro. Poi cambia lato.', [shoulderStretch])
  };
})();
