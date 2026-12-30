// Coordinates are measured on the artwork before any weather or camera transform.
// Sheet, crop (x, y, w, h), pivot under boots, ground contacts (x, y, radius), prop tips.
const Brothers=(()=>{
const frames={
  socksCheck0:[4,1224,5,156,262,78,[[60,257,17],[96,258,17]],[]],
  branch0:[4,1516,277,141,262,69,[[54,259,16],[84,259,16]],[]],
  berryTin0:[4,356,549,145,262,68,[[51,257,15],[84,258,15]],[]],
  bark0:[4,648,549,166,262,83,[[69,258,16],[99,258,16]],[]],
  waterproof0:[4,1176,549,151,262,72,[[55,257,15],[88,258,15]],[]],
  droplets0:[4,1484,549,143,262,77,[[62,258,16],[92,258,16]],[]],
  cableCheck0:[4,849,1637,170,262,85,[[66,258,15],[101,258,13]],[]],
  waterGauge0:[4,1801,1637,155,262,76,[[59,256,15],[92,258,15]],[]],
  sipSpring1:[4,5,5,175,262,88,[[84,258,18],[118,258,18]],[]],
  fit1:[4,145,277,140,262,64,[[51,258,14],[77,258,14]],[]],
  tracks1:[4,5,549,200,262,100,[[106,258,19],[142,258,19]],[]],
  raisins1:[4,1006,549,160,262,84,[[69,258,16],[99,258,16]],[]],
  dryface1:[4,1637,549,126,262,62,[[47,258,16],[77,258,16]],[]],
  polepair1:[4,215,549,131,262,77,[[28,249,3],[60,258,15],[94,258,13]],[]],
  siding1:[4,1325,1637,135,262,78,[[54,255,21],[101,259,12]],[]],
  lid1:[4,1773,549,152,262,78,[[60,257,16],[95,258,16]],[]],
  forward0:[4,1404,821,160,262,92,[[73,258,17],[110,259,17]],[]],
  behind0:[4,663,2181,149,262,71,[[53,258,16],[88,258,16]],[]],
  checkrope0:[4,5,1093,140,262,65,[[45,256,18],[84,259,18]],[]],
  toear0:[4,541,1093,123,262,52,[[34,258,17],[70,258,17]],[]],
  pointdown0:[4,1336,1093,165,262,93,[[75,257,17],[111,259,17]],[]],
  good0:[4,1646,1093,136,262,62,[[44,257,16],[79,258,16]],[]],
  summon0:[4,5,1365,167,262,84,[[81,258,18],[115,258,18]],[]],
  trailmark0:[4,382,5,129,262,57,[[38,256,17],[75,258,17]],[]],
  safety1:[4,408,1093,123,262,51,[[33,258,17],[69,258,17]],[]],
  lean1:[4,190,5,182,262,91,[[81,259,18],[115,259,18]],[]],
  farbank1:[4,1511,1093,125,262,73,[[58,258,15],[88,258,15]],[]],
  endline1:[4,931,1093,134,262,65,[[48,257,16],[82,258,16]],[]],
  safe1:[4,182,1365,121,262,57,[[39,257,16],[74,259,16]],[]],
  snack1:[4,592,1365,125,262,62,[[43,257,17],[80,258,17]],[]],
  after1:[4,1792,1093,147,262,72,[[53,256,17],[90,258,17]],[]],
  cameraDown1:[4,173,2181,129,262,63,[[46,256,15],[79,258,15]],[]],
  layers0:[4,313,1365,137,262,68,[[51,257,16],[85,258,16]],[]],
  cup0:[4,748,2725,112,184,55,[[44,182,11],[66,182,11]],[]],
  geologist0:[4,5,2725,234,250,117,[[88,243,25],[141,245,25]],[]],
  carabiners0:[4,176,1637,131,262,60,[[41,258,17],[78,258,17]],[]],
  ridgeLace0:[4,1751,2453,240,260,120,[[40,255,34],[153,244,17]],[]],
  alpine0:[4,533,1909,149,262,82,[[63,257,17],[100,258,17]],[]],
  rise0:[4,1103,1909,125,262,72,[[19,257,6],[53,258,17],[90,258,17]],[]],
  ridgetop0:[4,680,2453,134,262,61,[[41,256,18],[80,258,18]],[]],
  sample1:[4,5,1637,161,262,90,[[71,255,17],[109,258,17]],[]],
  miner1:[4,1392,1909,156,262,83,[[59,258,21],[106,259,21]],[]],
  checklight1:[4,684,1637,155,262,85,[[67,258,16],[102,258,16]],[]],
  approach1:[4,1363,2181,130,262,77,[[58,258,17],[95,257,17]],[]],
  gift1:[4,1238,1909,144,262,88,[[64,255,21],[112,259,13]],[]],
  lake1:[4,1558,1909,109,262,55,[[29,257,21],[81,259,12]],[]],
  climb1:[4,822,2181,123,262,51,[[33,255,16],[68,258,16]],[]],
  frost1:[4,481,2181,172,262,86,[[81,258,19],[117,258,19]],[]],
  boot0:[4,269,3179,122,160,61,[[53,158,6],[64,158,6]],[]],
  harness0:[4,521,5,148,262,72,[[34,258,17],[110,257,14]],[]],
  cap0:[4,933,5,139,262,69,[[41,256,20],[97,258,15]],[]],
  tag0:[4,1524,5,126,262,54,[[28,256,21],[80,258,17]],[]],
  loop0:[4,1660,5,175,262,88,[[35,258,5],[99,257,14],[137,257,10]],[]],
  strap0:[4,5,277,130,262,64,[[42,256,20],[85,258,14]],[]],
  smile0:[4,295,277,156,262,78,[[23,258,18],[132,256,18]],[]],
  torch0:[4,870,2725,113,184,68,[[56,180,11],[80,181,11]],[]],
  roll1:[4,679,5,244,262,122,[[45,255,32],[114,258,32],[183,256,32]],[]],
  salute1:[4,993,2725,97,184,55,[[37,181,11],[72,181,8]],[]],
  visorcap1:[4,1390,5,124,262,58,[[25,255,20],[90,258,14]],[]],
  watchdog1:[4,1916,821,114,262,55,[[29,258,23],[80,255,16]],[]],
  cord1:[4,1845,5,151,262,88,[[62,257,21],[113,259,12]],[]],
  lucky1:[4,1113,2453,142,262,72,[[48,256,20],[96,258,16]],[]],
  bucket1:[4,1100,2725,101,184,56,[[38,181,13],[74,182,10]],[]],
  hoodie1:[4,461,277,154,262,82,[[52,258,18],[111,258,12]],[]],
  berry0:[4,401,3179,122,157,61,[[21,154,16],[65,154,15],[97,152,15]],[]],
  beetle0:[4,1211,2725,94,184,43,[[29,179,12],[56,181,12]],[]],
  recorder0:[4,1872,277,134,262,65,[[44,255,19],[85,258,19]],[]],
  brushwood0:[4,625,277,155,262,81,[[59,255,20],[102,258,20]],[]],
  soup0:[4,249,2725,242,239,121,[[43,235,20],[111,228,31],[180,232,22]],[]],
  spoon0:[4,727,1365,133,262,64,[[41,253,21],[86,258,17]],[]],
  calf0:[4,1230,277,144,262,47,[[35,259,12],[59,259,12]],[]],
  earbud0:[4,1265,2453,123,262,62,[[35,255,21],[88,258,14]],[]],
  seed1:[4,1667,277,195,262,98,[[89,255,22],[139,258,13]],[]],
  basket1:[4,1315,2725,94,184,30,[[16,180,12],[44,181,12]],[]],
  thermos1:[4,790,277,143,262,78,[[43,257,20],[112,258,13]],[]],
  tapping1:[4,824,549,172,262,86,[[8,258,4],[67,255,24],[152,257,15]],[]],
  utensil1:[4,137,3353,122,91,61,[[18,89,10],[41,88,10],[64,87,10],[87,86,10]],[]],
  camera1:[4,511,549,127,262,55,[[29,258,23],[80,257,19]],[]],
  yoga1:[4,1384,277,122,262,57,[[34,256,22],[80,258,15]],[]],
  stepup1:[4,1419,2725,113,184,56,[[48,181,8],[64,181,8]],[]],
  windsock0:[4,1687,2985,122,171,61,[[14,169,11],[65,169,6]],[]],
  loopback0:[4,1111,821,133,262,56,[[28,258,16],[84,258,15]],[]],
  fall0:[4,1075,1093,119,262,54,[[27,258,21],[80,258,14]],[]],
  trunks0:[4,5,821,131,262,62,[[37,258,18],[86,258,12]],[]],
  clasp0:[4,276,1093,122,262,67,[[34,258,14],[99,257,17]],[]],
  shades0:[4,836,821,129,262,68,[[41,256,20],[94,258,13]],[]],
  vow0:[4,803,1093,118,262,56,[[30,257,17],[81,258,12]],[]],
  hold0:[4,1542,2725,108,184,56,[[19,182,15],[93,182,11]],[]],
  sling1:[4,695,821,131,262,65,[[38,255,21],[92,258,12]],[]],
  vial1:[4,299,821,139,262,77,[[51,257,20],[103,258,12]],[]],
  carpet1:[4,1589,3179,122,109,61,[[17,107,13],[47,106,13],[77,105,13]],[]],
  sleeve1:[4,1337,549,137,262,76,[[49,257,19],[102,258,12]],[]],
  float1:[4,1660,2725,83,184,49,[[30,182,13],[67,181,8]],[]],
  sunblock1:[4,975,821,126,262,63,[[35,257,21],[91,259,12]],[]],
  guide1:[4,1574,821,194,262,97,[[104,256,22],[157,258,14]],[]],
  nod1:[4,155,1093,111,262,50,[[26,256,21],[73,258,14]],[]],
  posture0:[4,1778,821,128,262,49,[[26,258,21],[72,257,21]],[]],
  overarm0:[4,1753,2725,71,184,30,[[16,180,12],[43,181,12]],[]],
  key0:[4,943,277,137,262,63,[[43,256,18],[83,258,18]],[]],
  case0:[4,448,821,237,262,119,[[54,258,25],[108,257,25],[163,250,21],[215,243,9]],[]],
  sprig0:[4,1834,2725,99,184,57,[[41,180,14],[72,181,10]],[]],
  bread0:[4,460,1365,122,262,57,[[36,257,21],[78,258,15]],[]],
  booklet0:[4,929,3179,122,132,61,[[23,128,14],[54,129,14],[86,129,14]],[]],
  dry0:[4,1563,2453,178,262,89,[[98,259,20],[136,259,20]],[]],
  ribbonhat1:[4,1204,1093,122,262,60,[[38,257,21],[81,258,15]],[]],
  walkie1:[4,674,1093,119,262,60,[[32,258,15],[87,258,14]],[]],
  cuffs1:[4,1254,821,140,262,70,[[35,258,22],[105,258,15]],[]],
  plum1:[4,1819,2985,122,170,61,[[23,166,16],[60,167,16],[98,166,16]],[]],
  yawn1:[4,1090,277,130,262,65,[[44,256,19],[85,258,19]],[]],
  pouch1:[4,1082,5,132,262,68,[[41,255,21],[95,258,15]],[]],
  sprawl1:[4,1721,3179,122,105,61,[[49,103,6],[59,103,6]],[]],
  marshal1:[4,1423,2985,122,181,61,[[43,178,13],[82,178,8]],[]],
  geode0:[4,1510,1365,139,262,71,[[49,253,20],[93,258,14]],[]],
  shaft0:[4,1808,1365,145,262,72,[[42,258,15],[101,258,14]],[]],
  optics0:[4,5,2181,158,262,90,[[71,253,17],[108,258,17]],[]],
  memo0:[4,463,1637,211,262,106,[[80,244,14],[155,258,24]],[]],
  buff0:[4,312,2181,159,262,82,[[60,255,20],[104,258,14]],[]],
  pom0:[4,1170,1637,145,262,82,[[67,258,15],[97,258,15]],[]],
  coat0:[4,1230,1365,129,262,64,[[32,257,16],[96,258,13]],[]],
  crouch0:[4,1325,3179,122,112,61,[[17,110,8],[85,105,10],[108,109,10]],[]],
  tap1:[4,1659,1365,139,262,76,[[54,253,21],[97,258,15]],[]],
  praise1:[4,1943,2725,79,184,38,[[20,180,13],[56,182,8]],[]],
  shadow1:[4,5,2985,101,184,38,[[21,180,9],[55,181,14]],[]],
  stepstone1:[4,1555,2985,122,179,61,[[35,173,29],[105,176,12]],[]],
  bandana1:[4,317,1637,136,262,70,[[44,254,20],[95,258,14]],[]],
  wool1:[4,1086,2181,119,262,56,[[27,258,17],[84,259,13]],[]],
  study1:[4,1369,1365,131,262,63,[[41,253,20],[84,258,15]],[]],
  squat1:[4,1061,3179,122,126,61,[[54,119,13],[96,124,10]],[]],
  sandal0:[4,116,2985,107,184,62,[[45,180,13],[78,182,10]],[]],
  palms0:[4,5,3179,122,164,61,[[44,161,8],[80,161,10]],[]],
  tent0:[4,153,1909,219,262,110,[[42,254,30],[108,257,30],[173,252,30]],[]],
  wrist0:[4,1470,1637,135,262,69,[[41,257,23],[96,258,14]],[]],
  foldout0:[4,233,2985,104,184,63,[[49,179,12],[77,181,12]],[]],
  ship0:[4,5,3353,122,103,61,[[12,100,9],[56,99,11],[82,100,11],[107,97,11]],[]],
  shoe0:[4,665,3179,122,149,61,[[56,147,6],[67,147,6]],[]],
  stone0:[4,797,3179,122,139,61,[[37,135,13],[111,137,7]],[]],
  sack1:[4,146,821,143,262,72,[[43,258,23],[100,258,14]],[]],
  coach1:[4,137,3179,122,161,61,[[64,157,14],[99,158,9]],[]],
  sleep1:[4,1853,3179,122,104,61,[[18,101,13],[47,101,13],[76,100,13],[105,97,13]],[]],
  mat1:[4,870,1365,137,262,55,[[27,258,11],[82,258,21]],[]],
  breadbag1:[4,692,1909,123,262,68,[[44,256,22],[92,258,15]],[]],
  flute1:[4,382,1909,141,262,67,[[45,255,20],[88,258,20]],[]],
  bobber1:[4,1457,3179,122,111,61,[[26,106,12],[54,108,12],[82,105,12]],[]],
  shell1:[4,347,2985,86,184,47,[[30,180,14],[63,181,10]],[]],
  sandwich0:[4,825,1909,121,262,55,[[34,256,19],[76,258,19]],[]],
  pouchbelt0:[4,1677,1909,137,262,72,[[42,257,22],[102,258,12]],[]],
  antenna0:[4,443,2985,89,184,43,[[28,181,13],[58,182,9]],[]],
  pin0:[4,969,2453,134,262,70,[[47,257,21],[92,258,15]],[]],
  sock0:[4,1193,3179,122,125,61,[[30,120,13],[60,122,13],[103,119,15]],[]],
  leap0:[4,542,2985,112,184,51,[[14,181,11],[87,181,8]],[]],
  stretchout0:[4,664,2985,101,184,58,[[40,180,13],[75,182,10]],[]],
  sidebend0:[4,775,2985,106,184,59,[[27,181,11],[91,180,10]],[]],
  water1:[4,891,2985,103,184,52,[[37,181,13],[67,181,8]],[]],
  finder1:[4,1615,1637,176,262,88,[[52,258,18],[110,258,11]],[]],
  portrait1:[4,5,1909,138,262,67,[[43,257,21],[90,258,15]],[]],
  marker1:[4,1824,1909,121,262,63,[[39,256,20],[87,258,13]],[]],
  sketch1:[4,1017,1365,203,262,102,[[72,258,38],[155,256,38]],[]],
  glider1:[4,533,3179,122,151,61,[[26,148,12],[92,149,7]],[]],
  shrug1:[4,1398,2453,155,262,75,[[54,255,19],[96,258,19]],[]],
  karate1:[4,1004,2985,81,184,41,[[44,182,4],[51,182,4]],[]],
  windtest0:[4,955,2181,121,262,58,[[38,255,18],[77,258,18]],[]],
  huddle0:[4,1503,2181,129,262,57,[[40,258,16],[74,259,16]],[]],
  wall0:[4,1095,2985,93,184,62,[[6,179,3],[51,181,9],[72,180,7]],[]],
  rollneck0:[4,1215,2181,138,262,71,[[47,258,20],[94,258,17]],[]],
  flake0:[4,1788,2181,150,262,80,[[54,256,21],[105,258,14]],[]],
  gog0:[4,397,2453,132,262,64,[[39,256,22],[89,258,15]],[]],
  whisk0:[4,501,2725,237,233,119,[[67,229,31],[153,227,27],[214,222,12]],[]],
  signalcloth0:[4,1198,2985,103,184,39,[[24,181,8],[54,181,7]],[]],
  fleece1:[4,1642,2181,136,262,70,[[44,255,22],[96,258,13]],[]],
  crampon1:[4,151,2453,236,262,118,[[77,258,29],[149,250,22],[212,244,9]],[]],
  shovel1:[4,1311,2985,102,184,53,[[34,180,14],[71,181,8]],[]],
  calm1:[4,5,2453,136,262,69,[[39,258,17],[98,257,14]],[]],
  clamp1:[4,824,2453,135,262,72,[[45,256,21],[99,259,16]],[]],
  earmuff1:[4,956,1909,137,262,70,[[44,256,21],[95,258,14]],[]],
  mask1:[4,1029,1637,131,262,67,[[22,258,17],[111,258,15]],[]],
  fistup1:[4,539,2453,131,262,65,[[31,258,13],[99,258,12]],[]],
  towel0:[3,1317,5,116,262,60,[[46,258,15],[74,258,15]],[]],
  clip0:[3,129,381,112,262,50,[[27,256,20],[73,258,11]],[]],
  tuck0:[3,902,925,107,262,50,[[25,258,20],[74,258,14]],[]],
  thumb0:[3,612,381,115,262,56,[[38,256,16],[73,258,16]],[]],
  hush1:[3,471,5,133,262,70,[[52,257,16],[87,258,16]],[]],
  listen1:[3,378,381,107,262,50,[[28,255,20],[71,258,20]],[]],
  whistle1:[3,251,381,117,262,53,[[28,257,20],[78,258,16]],[]],
  arm1:[3,852,381,126,262,67,[[41,258,21],[92,258,16]],[]],
  beanie0:[3,1294,653,124,262,61,[[40,255,20],[81,258,14]],[]],
  rope0:[3,495,381,107,262,48,[[28,255,18],[67,258,18]],[]],
  pebble0:[3,1458,381,117,262,52,[[31,255,19],[72,259,19]],[]],
  pockets0:[3,1428,653,100,262,46,[[36,258,11],[56,258,11]],[]],
  radio1:[3,1343,381,105,262,46,[[27,255,17],[65,259,17]],[]],
  cone1:[3,1420,925,134,262,60,[[40,255,18],[79,258,18]],[]],
  headlamp1:[3,1585,381,132,262,76,[[51,256,21],[100,259,13]],[]],
  chocolate1:[3,760,5,119,262,52,[[31,256,21],[73,258,14]],[]],
  gaiter0:[3,1591,5,191,262,96,[[41,258,29],[126,254,23],[171,245,10]],[]],
  twig0:[3,687,925,205,262,103,[[80,258,21],[120,258,21]],[]],
  lunch0:[3,685,653,217,262,109,[[64,258,37],[145,257,37]],[]],
  artist0:[3,5,925,202,262,101,[[72,258,32],[138,255,25]],[]],
  lock1:[3,207,653,206,262,103,[[71,250,29],[140,258,17]],[]],
  temple1:[3,5,653,192,262,96,[[41,258,34],[137,258,45]],[]],
  knees1:[3,912,653,218,262,109,[[48,258,40],[138,244,20]],[]],
  lens1:[3,1012,5,187,262,94,[[48,258,39],[133,258,39]],[]],
  jacket0:[3,423,653,95,262,40,[[25,258,15],[55,258,15]],[]],
  feather0:[3,846,1469,110,238,59,[[40,236,16],[77,236,12]],[]],
  biscuit0:[3,614,5,136,262,72,[[49,258,15],[95,258,14]],[]],
  relax0:[3,737,381,105,262,47,[[30,257,16],[64,258,16]],[]],
  glove1:[3,988,381,113,262,52,[[28,256,21],[76,258,14]],[]],
  balance1:[3,1191,1469,150,230,78,[[24,228,10],[131,228,15]],[]],
  pennant1:[3,329,925,142,262,80,[[63,257,15],[96,258,15]],[]],
  meter1:[3,1538,653,127,262,63,[[37,256,20],[89,258,14]],[]],
  collar0:[3,1291,925,119,262,52,[[32,254,18],[71,259,18]],[]],
  cover0:[3,143,1197,129,262,57,[[32,258,18],[82,257,13]],[]],
  drawstring0:[3,1485,1197,111,262,57,[[30,258,14],[84,259,12]],[]],
  brace0:[3,666,1197,148,262,92,[[62,258,23],[121,256,21]],[]],
  zip1:[3,282,1197,115,262,64,[[37,258,16],[91,258,12]],[]],
  wrap1:[3,263,1469,117,262,62,[[41,257,20],[82,259,13]],[]],
  palm1:[3,1443,5,138,262,75,[[54,258,19],[95,258,19]],[]],
  clean1:[3,824,1197,119,262,57,[[36,257,19],[77,259,19]],[]],
  drybag0:[3,407,1197,120,262,64,[[38,256,21],[89,258,13]],[]],
  axe0:[3,535,1469,161,262,73,[[19,259,15],[127,259,15]],[]],
  wood0:[3,1209,5,98,262,50,[[29,252,19],[70,258,19]],[]],
  teeth0:[3,135,1469,118,262,62,[[30,258,19],[93,259,11]],[]],
  cough1:[3,1351,1197,124,262,68,[[40,257,22],[95,258,13]],[]],
  neck1:[3,217,925,102,262,51,[[23,256,18],[78,258,11]],[]],
  goggles1:[3,5,1197,128,262,70,[[46,256,21],[94,259,12]],[]],
  ribbon1:[3,390,1469,135,262,80,[[60,256,18],[100,259,18]],[]],
  dust0:[3,953,1197,124,262,62,[[39,255,21],[84,259,16]],[]],
  foam0:[3,1606,1197,136,262,69,[[46,257,21],[92,259,15]],[]],
  tripod0:[3,1220,1197,121,262,56,[[33,258,21],[79,258,14]],[]],
  tree0:[3,1564,925,155,262,95,[[74,257,19],[115,258,19]],[]],
  flask1:[3,537,1197,119,262,58,[[38,255,18],[77,258,18]],[]],
  brush1:[3,5,1469,120,262,60,[[35,258,19],[85,259,14]],[]],
  signal1:[3,706,1469,130,262,73,[[50,259,19],[96,258,15]],[]],
  roof1:[3,1087,1197,123,262,65,[[44,256,19],[85,258,19]],[]],
  flower0:[3,966,1469,103,238,54,[[40,236,15],[67,236,15]],[]],
  harmonica0:[3,1168,925,113,262,54,[[29,254,20],[78,258,13]],[]],
  banner0:[3,1079,1469,102,238,47,[[21,236,16],[72,235,13]],[]],
  mist0:[3,889,5,113,262,63,[[45,258,16],[80,259,16]],[]],
  chart1:[3,1019,925,139,262,79,[[57,258,20],[100,257,20]],[]],
  knot1:[3,5,381,114,262,58,[[34,253,22],[82,258,16]],[]],
  glasses1:[3,1140,653,144,262,68,[[45,255,22],[91,258,16]],[]],
  marmot1:[3,528,653,147,262,82,[[56,257,20],[108,259,12]],[]],
  top1:[3,481,925,196,262,98,[[93,258,23],[161,259,13]],[]],
  kettle1:[3,1351,1469,254,216,127,[[45,208,36],[129,208,27],[188,212,27]],[[47,175]]],
  feed1:[3,1111,381,222,262,111,[[43,255,20],[130,252,26],[183,258,19]],[]],
  cedar:[3,5,5,456,366,228,[[74,352,33],[128,348,32],[223,348,30],[332,352,38],[411,362,28]],[]],
  hips0:[2,627,697,127,262,61,[[25,258,21],[96,255,16]],[]],
  breath0:[2,1412,425,158,262,86,[[66,257,18],[106,258,18]],[]],
  stretch0:[2,393,969,74,242,38,[[20,237,17],[56,240,12]],[]],
  down0:[2,1401,5,131,262,79,[[59,258,18],[98,258,18]],[]],
  hips1:[2,477,969,114,242,55,[[22,240,20],[88,236,14]],[]],
  breath1:[2,601,969,141,242,71,[[60,230,20],[89,240,19]],[]],
  stretch1:[2,1302,5,89,262,46,[[25,256,18],[67,258,12]],[]],
  down1:[2,752,969,116,242,58,[[52,240,16],[85,238,15]],[]],
  staff0:[2,878,969,102,242,46,[[5,238,2],[26,240,18],[65,238,16]],[]],
  apple0:[2,990,969,93,242,44,[[27,236,13],[60,240,16]],[]],
  pour0:[2,1121,425,132,262,68,[[45,255,21],[90,259,15]],[]],
  lamp0:[2,1263,425,139,262,72,[[50,259,20],[93,257,20]],[]],
  staff1:[2,862,425,117,262,54,[[31,258,21],[76,256,17]],[]],
  apple1:[2,1093,969,96,242,45,[[29,236,13],[61,240,16]],[]],
  pour1:[2,1199,969,118,242,57,[[37,238,20],[77,240,15]],[]],
  lamp1:[2,1327,969,119,242,58,[[37,240,20],[78,239,14]],[]],
  laces0:[2,341,1493,158,188,79,[[27,186,24],[88,186,20],[145,184,8]],[]],
  lowcam0:[2,134,425,200,262,100,[[64,258,28],[125,257,28]],[]],
  inspect0:[2,509,1493,158,158,79,[[86,150,14],[115,156,20]],[]],
  unpack0:[2,5,1493,158,223,79,[[39,217,34],[80,214,17],[118,221,12],[145,213,11]],[]],
  laces1:[2,344,425,221,262,111,[[40,257,34],[126,258,31],[200,255,15]],[]],
  lowcam1:[2,173,1493,158,217,79,[[56,215,26],[105,212,19]],[]],
  inspect1:[2,131,969,252,252,126,[[14,243,10],[44,238,3],[169,248,40]],[]],
  unpack1:[2,902,697,190,262,95,[[33,255,24],[86,255,24],[140,258,15],[173,249,10]],[]],
  sky0:[2,253,697,105,262,51,[[28,258,20],[74,256,14]],[]],
  selfie0:[2,125,697,118,262,59,[[33,259,12],[85,256,17]],[]],
  compass0:[2,5,425,119,262,58,[[44,258,14],[72,258,14]],[]],
  win0:[2,1456,969,115,242,59,[[19,240,18],[99,239,13]],[]],
  sky1:[2,5,1241,96,242,46,[[24,240,19],[68,238,12]],[]],
  selfie1:[2,111,1241,102,242,49,[[24,240,12],[73,240,16]],[]],
  compass1:[2,223,1241,105,242,58,[[45,240,18],[71,239,6]],[]],
  win1:[2,764,697,128,262,68,[[27,258,20],[109,258,15]],[]],
  wind0:[2,1449,697,131,262,70,[[38,259,21],[101,258,17]],[]],
  warm0:[2,1211,697,110,262,53,[[38,258,15],[68,258,15]],[]],
  fold0:[2,338,1241,92,242,42,[[23,237,19],[61,240,16]],[]],
  poles0:[2,440,1241,112,242,61,[[8,237,2],[33,235,17],[69,240,2],[89,238,11]],[]],
  wind1:[2,562,1241,110,242,57,[[29,240,20],[85,238,15]],[]],
  warm1:[2,682,1241,98,242,38,[[27,239,11],[49,240,19]],[]],
  fold1:[2,1331,697,108,262,48,[[27,256,19],[68,259,19]],[]],
  poles1:[2,491,697,126,262,68,[[11,256,4],[39,256,18],[74,258,4],[97,258,14]],[]],
  journal0:[2,790,1241,97,242,45,[[25,237,18],[65,240,13]],[]],
  shade0:[2,897,1241,95,242,45,[[27,236,19],[63,240,15]],[]],
  bend0:[2,989,425,122,262,63,[[27,258,16],[98,257,12]],[]],
  echo0:[2,575,425,129,262,68,[[29,254,21],[106,258,18]],[]],
  journal1:[2,1542,5,113,262,52,[[29,254,21],[74,259,15]],[]],
  shade1:[2,368,697,113,262,54,[[33,254,19],[74,258,19]],[]],
  bend1:[2,1002,1241,103,242,51,[[20,240,13],[81,239,12]],[]],
  echo1:[2,1115,1241,116,242,59,[[22,236,20],[96,240,16]],[]],
  scarf0:[2,1102,697,99,262,40,[[25,258,16],[55,258,16]],[]],
  visor0:[2,1241,1241,99,242,54,[[4,238,2],[29,240,18],[79,239,14]],[]],
  gps0:[2,5,697,110,262,49,[[25,255,20],[72,258,13]],[]],
  scope0:[2,1350,1241,98,242,53,[[32,240,19],[74,238,15]],[]],
  scarf1:[2,1458,1241,86,242,31,[[17,236,10],[44,240,17]],[]],
  visor1:[2,714,425,138,262,74,[[46,256,22],[80,257,3],[102,259,13]],[]],
  gps1:[2,1554,1241,95,242,43,[[22,238,18],[63,240,13]],[]],
  scope1:[2,5,969,116,262,64,[[42,259,20],[86,257,17]],[]],
  fasten:[2,5,5,305,410,153,[[47,404,36],[112,401,26],[194,397,27],[240,406,31]],[]],
  plan:[2,320,5,294,410,147,[[45,406,25],[115,402,26],[171,402,25],[245,406,23]],[]],
  refill:[2,624,5,350,410,175,[[72,406,34],[120,401,29],[226,399,32],[286,406,30]],[[181,144]]],
  duoPhoto:[2,984,5,308,410,154,[[34,405,22],[112,404,29],[175,403,28],[244,406,20]],[]],
  step0:[0,1321,5,131,242,68,[[30,231,16],[106,240,11]],[]],
  idle0:[0,5,277,85,242,44,[[23,240,21],[64,239,16]],[]],
  indicate0:[0,100,277,131,242,80,[[51,239,19],[108,239,14]],[]],
  view0:[0,665,5,117,262,60,[[27,257,20],[92,258,15]],[[19,25]]],
  step1:[0,241,277,127,242,66,[[29,226,17],[102,239,10]],[]],
  idle1:[0,268,5,105,262,50,[[26,258,21],[73,257,17]],[]],
  indicate1:[0,515,5,140,262,74,[[47,258,18],[101,258,12]],[]],
  view1:[0,378,277,100,242,51,[[21,240,19],[81,239,12]],[[15,27]]],
  pack0:[0,5,5,121,262,53,[[27,258,22],[79,252,13]],[]],
  drink0:[0,136,5,122,262,55,[[40,258,15],[70,258,15]],[]],
  wave0:[0,488,277,109,242,54,[[36,237,18],[71,240,19]],[]],
  hood0:[0,607,277,132,242,60,[[5,239,3],[114,240,19]],[]],
  pack1:[0,749,277,102,242,44,[[23,240,22],[65,233,12]],[]],
  drink1:[0,861,277,104,242,42,[[52,240,22],[31,234,9]],[]],
  wave1:[0,1182,5,129,262,70,[[50,258,18],[89,259,18]],[]],
  hood1:[0,975,277,132,242,59,[[5,239,3],[113,240,18]],[]],
  photo0:[0,1117,277,102,242,53,[[34,240,21],[72,237,15]],[[24,27]]],
  time0:[0,383,5,122,262,56,[[36,255,18],[75,258,18]],[[39,76]]],
  map0:[0,792,5,128,262,63,[[41,255,21],[84,259,16]],[]],
  mug0:[0,1229,277,93,242,42,[[24,236,19],[60,240,16]],[[25,62]]],
  photo1:[0,1049,5,123,262,68,[[46,258,20],[89,258,20]],[[30,29]]],
  time1:[0,1332,277,106,242,51,[[32,238,20],[69,240,15]],[[26,63]]],
  map1:[0,5,529,108,242,50,[[30,237,18],[69,240,15]],[]],
  mug1:[0,930,5,109,262,49,[[28,255,19],[69,259,19]],[[30,80]]],
  fireside:[1,769,570,456,384,228,[[44,342,34],[119,366,31],[233,378,73],[346,363,30],[410,342,40]],[[236,300],[169,134],[301,134]]],
  overlook:[1,5,150,391,410,196,[[80,406,34],[179,402,25],[265,405,31],[361,403,23]],[]],
  highfive:[1,406,150,358,410,179,[[33,405,27],[124,405,35],[223,403,31],[303,406,24]],[]],
  cheers:[1,774,150,347,410,174,[[53,406,26],[119,398,32],[213,396,31],[295,407,25]],[[151,84],[180,85]]],
  ridge:[1,1131,150,338,410,169,[[43,405,33],[144,404,24],[225,406,32],[295,404,25]],[]],
  summit:[1,5,570,320,410,160,[[41,404,23],[125,406,28],[189,406,28],[290,406,24]],[]],
  fire0:[1,880,990,252,213,126,[[28,208,22],[76,209,22],[124,205,22],[181,208,20],[225,207,20]],[[206,170]]],
  fire1:[1,5,990,296,248,148,[[56,243,54],[144,236,34],[201,244,30],[258,238,16]],[[57,205]]],
  flag0:[1,311,990,253,243,127,[[17,233,12],[73,236,24],[124,238,24],[184,234,3]],[[186,36]]],
  flag1:[1,1235,570,296,254,148,[[67,247,52],[186,247,29],[242,241,24],[263,244,13]],[[80,54]]],
  animal0:[1,1142,990,242,210,121,[[66,205,23],[115,204,23],[197,200,19]],[]],
  animal1:[1,574,990,296,231,148,[[43,219,21],[143,222,22],[200,227,35]],[]],
  squirrel:[1,5,1248,296,200,148,[[47,196,19],[88,191,20],[141,196,20],[203,191,21],[253,196,16]],[]],
  fist:[1,335,570,424,410,212,[[56,406,27],[140,400,37],[267,402,39],[360,406,27]],[]]
}
const clamp=v=>Math.min(1,Math.max(0,v))
const mix=(a,b,t)=>a+(b-a)*t
// Remove small isolated flecks without eroding straps, hair, poles or fingers.
function isolate(d,w,x,y,sw,sh){
 const marked=new Uint8Array(sw*sh),stack=new Int32Array(marked.length)
 for(let start=0;start<marked.length;start++){
   if(marked[start])continue
   const i=start%sw,j=(start/sw)|0
   if(d[((j+y)*w+i+x)*4+3]<38)continue
   let count=1
   marked[start]=1;stack[0]=start
   for(let cursor=0;cursor<count;cursor++){
     const n=stack[cursor],u=n%sw,v=(n/sw)|0
     for(let r=Math.max(0,v-1);r<=Math.min(v+1,sh-1);r++){
       for(let q=Math.max(0,u-1);q<=Math.min(sw-1,u+1);q++){
         const a=r*sw+q
         if(!marked[a]&&d[((y+r)*w+x+q)*4+3]>=38){
           marked[a]=1;stack[count++]=a
         }
       }
     }
   }
   if(count<Math.max(6,sw*sh*.00036)){
     for(let n=0;n<count;n++){
       const a=stack[n]
       d[((y+((a/sw)|0))*w+x+a%sw)*4+3]=0
     }
   }
 }
}

// Paint each *placed* illustration in map space. The screen transform only
// scales the result. Panning and pinch zoom never change a shadow or a seam.
const {abs,min,max,round,exp,sin}=Math
const lenses={"lamp0":[17,74],"headlamp1":[42,28]}
// Exact row origins in full-resolution atlas coordinates (including gutters).
const rows=[[0,272,524],[0,146,565,985,1243],[0,420,692,964,1236,1488],
 [0,376,648,920,1192,1464],[0,272,544,816,1088,1360,1632,1904,2176,2448,2720,2980,3174,3348]]
function stripe(name){
 const [id,,sy]=frames[name]
 const top=rows[id].filter(y=>y<=sy).pop()
 return id+'-'+top
}
const keys=Object.fromEntries(Object.keys(frames).map(n=>[n,stripe(n)]))
function prepare(tiles,make,season,env){return {tiles,cache:new Map(),make,season,env}}
// Leave the contacts under the boots fixed. Give upright figures more leg
// length without distorting faces, seated groups, crouches or their props.
function stance(name){
 const h=frames[name][4]
 if(!/[01]$/.test(name)||h<170||/^(?:fire|kettle|animal|feed|mist|lens|gaiter|twig|lunch|artist|lock|temple|knees|laces|lowcam|inspect|unpack|geologist|ridgeLace|roll1|berry0|carpet|soup|utensil|case|plum|booklet|crouch|squat|sleep|sketch|tent|ship|bobber|whisk|crampon|lamp|headlamp)/.test(name))return 1
 return 1.125
}
function groundType(x,y,season){
 if(y>879&&y<1039&&x>194&&x<490||y>1745&&y<1822&&x>310&&x<513)return 'deck'
 if(y>1145&&y<=1198&&x<610&&x>425)return 'stone'
 if(y<128&&season!=='winter')return 'stone'
 return season==='winter'?'snow':'trail'
}
function bundle(theme,name,x,y,h,flip){
 const [id,sx,sy,sw,sh,pivot,feet,tips]=frames[name]
 const {tiles,make,season,env}=theme.people
 // Shade each walking pose once per direction during a replay. Rebuilding
 // the shadow at every fractional coordinate stalls the camera on phones.
 const walking=theme.motion?.walk&&name.startsWith('step')
 const cache=walking?theme.motion.walk:theme.people.cache
 const {img:sheet,top:offset}=tiles.get(keys[name])
 const kind=groundType(x,y,season)
 const bank=theme.lit||[1,1,1,1]
 const index=y<800?2:y>1300?0:1
 const lit=bank[index]>.45
 const key=walking?name+'/'+flip:[name,flip,round(x*4),round(y*4),round(h*4),lit].join('/')
 if(cache.has(key)){
   const hit=cache.get(key)
   cache.delete(key);cache.set(key,hit)
   return walking?{...hit,unit:h/sh}:hit
 }
 const [night=0,over=0,dusk=0,,,,,mist=0,storm=0,dawn=0]=env
 const dark=clamp(night+.35*storm),cloud=clamp(over+.55*storm)
 const direct=(1-dark)*(1-.88*cloud),snow=kind==='snow'
 const fire=name.startsWith('fire')||name==='kettle1'
 const cave=!!lenses[name]
 const photo=name==='duoPhoto'||name==='selfie0'
 const salt=sw*.07+sh*.11
 // Use the painted detail at close range. Never oversample a small pose.
 const stretch=stance(name)
 const H=round(sh*stretch),W=sw,unit=h/sh
 const anchor=(flip?sw-pivot:pivot)*W/sw
 const pad=round(H*.09)+4
 const w=W+pad*2,v=H+pad*2
 const body=make(w,v),ctx=body.getContext('2d',{willReadFrequently:true})
 ctx.save()
 ctx.translate(flip?pad+W:pad,pad)
 if(flip)ctx.scale(-1,1)
 ctx.imageSmoothingQuality='high'
 const sy0=sy-offset
 if(stretch===1)ctx.drawImage(sheet,sx,sy0,sw,sh,0,0,W,H)
 else{
   const hips=round(sh*.53),ankle=round(sh*.91),leg=ankle-hips
   ctx.drawImage(sheet,sx,sy0,sw,hips,0,0,W,hips)
   ctx.drawImage(sheet,sx,sy0+hips,sw,leg,0,hips,W,leg+H-sh)
   ctx.drawImage(sheet,sx,sy0+ankle,sw,sh-ankle,0,ankle+H-sh,W,sh-ankle)
 }
 ctx.restore()
 const img=ctx.getImageData(0,0,w,v),data=img.data
 isolate(data,w,pad,pad,W,H)
 const ground=theme.masks?.field
 const l=round(x-(anchor+pad)*unit)-4,t=round(y-h*1.29)-5
 const cols=round(unit*w+h*.74)+10,rows=round(h*1.66)+12
 const terrain=ground?.getImageData(l,t,cols,rows).data
 function sample(i,j){
   const u=round(x+(i-anchor-pad)*unit)-l,r=round(y+(j-H-pad)*unit)-t
   if(!terrain||u<0||u>=cols||r<0||r>=rows)return -1
   const pixel=4*(u+r*cols)
   return terrain[pixel+3]===0?-1:pixel
 }
 let R=0,G=0,B=0,num=0
 for(let j=H+pad-H*.042;j<=H+pad+H*.027;j+=2){
   for(let i=pad+anchor-H*.16;i<pad+anchor+H*.16;i+=3){
     const n=sample(i,j)
     if(n<0)continue
     R+=terrain[n];G+=terrain[n+1];B+=terrain[n+2];num++
   }
 }
 if(num){R/=num;G/=num;B/=num}else{R=140;G=153;B=168}
 const lum=.25*R+.61*G+.14*B
 const exposed=clamp((lum-83+dark*75+cloud*38)/129)
 const ray=direct*(.46+.54*exposed)
 // The sun is above the left ridge even when a figure turns. The cabin,
 // shelter and lodge instead light the side facing their windows.
 const lamps=lit?[[226,1611,145],[524,1118,139],[552,458,160]]:[]
 let warm=0,direction=0
 for(const [u,z,r] of lamps){
   const k=clamp(1-Math.hypot(x-u,y-h*.56-z)/(r*1.35))
   if(k>warm){warm=k;direction=u<x?-1:1}
 }
 warm*=clamp(.17+.86*dark+.34*dusk+.17*cloud)
 const lens=fire?tips[0]:lenses[name]||[0,0]
 const lampX=pad+(flip?sw-lens[0]:lens[0])*W/sw
 const lampY=pad+lens[1]*H/sh
 const contact=feet.map(([u,j,r])=>[pad+(flip?sw-u:u)*W/sw,pad+j+H-sh,max(1.2,r*W/sw)])
 const edge=new Int16Array(w).fill(-1)
 const support=new Float32Array(w)
 const base=H+pad
 for(let i=pad;i<pad+W;i++){
   for(let j=base-1;j>=base-H*.18;j--){
     const k=4*(i+w*j)
     if(data[k+3]<102)continue
     for(const [u,z,r] of contact){
       if(abs(i-u)>r*1.35+2||abs(j-z)>max(4,H*.045))continue
       edge[i]=j
       support[i]=max(support[i],clamp(r/(H*.044)))
     }
     if(edge[i]<0&&j>=base-H*.024){edge[i]=j;support[i]=.6}
     break
   }
 }
 const alpha=new Uint8ClampedArray(w*v)
 for(let k=0;k<alpha.length;k++)alpha[k]=data[4*k+3]
 const delta=max(2,round(H*.023)),up=w*delta
 const cool=clamp(.22+.58*dark+.22*cloud+(snow?.13:0))
 const reflected=(snow?.205:.12)*(.48+.52*exposed)*(1-.62*dark)
 const fog=clamp(mist*.15+cloud*.038+(y>840&&y<1060?.042:0))
 for(let j=pad;j<base;j++)for(let i=pad;i<pad+W;i++){
   const n=j*w+i,k=n*4
   if(alpha[n]<28){data[k+3]=0;continue}
   let r=data[k],g=data[k+1],b=data[k+2]
   if(alpha[n]<210){
     let a=0,red=0,green=0,blue=0
     for(const q of [-1,1,-w,w])if(alpha[n+q]>214){
       a++;red+=data[k+4*q];green+=data[k+4*q+1];blue+=data[k+4*q+2]
     }
     if(a){
       const f=1-alpha[n]/270
       r=mix(r,red/a,f);g=mix(g,green/a,f);b=mix(b,blue/a,f)
     }
   }
   const z=.25*r+.61*g+.14*b,low=(j-pad)/H,shadow=1-z/255
   const left=1-(alpha[n-delta]+alpha[n-up-delta])/(2*255)
   const right=1-(alpha[n+delta]+alpha[n-up+delta])/(2*255)
   const top=1-alpha[n-up]/255
   const edgeLight=clamp(.56*left+.36*top+.08*right)
   // Pick up coloured light from the actual snow bank, rock or sky behind
   // the outside edge of each painted form, including gaps between arms.
   const rim=max(left,right,top)
   if(rim>.03&&terrain){
     const u=left>right?-delta:delta
     const n0=sample(i+u,j-delta*top),n1=sample(i+u*2,j+delta)
     if(n0>=0&&n1>=0){
       const backscatter=rim*(.053+.091*shadow)*(1-.26*dark)
       r=mix(r,(terrain[n0]+terrain[n1])*.5,backscatter)
       g=mix(g,(terrain[n0+1]+terrain[n1+1])*.5,backscatter)
       b=mix(b,(terrain[n0+2]+terrain[n1+2])*.5,backscatter)
     }
   }
   const ember=fire||cave?clamp(1-Math.hypot(i-lampX,j-lampY)/((fire?.69:name==='lamp0'?.43:.19)*H))**1.4:0
   const glow=warm*(.26+1.26*(direction===1?right:left)+.3*top)*(1-.84*low)+(fire?1.12:.9)*ember
   const warmth=ray*(.30+.34*dusk+.15*dawn)*edgeLight*(1-.46*low)
   const fill=reflected*(.15+.77*low*low+.30*right)*shadow
   const shade=clamp(.41*cloud+dark*.23)
   const strength=1-.11*(1-exposed)-.14*cloud
   // In the lake portrait the screen faces the hikers. Its diffuse light
   // reaches their faces and hands but falls away above the waist.
   const screen=photo?dark*clamp(1-Math.hypot((i-anchor-pad)/W*.88,(low-.145)*2.1)*1.95):0
   const moon=clamp(dark*.90)*(fire?.63:cave?.93:1)*(1-.98*ember)*(1-.38*screen)
   const lift=clamp(.82*right+.6*top)
   const blueSky=dark*(.077+.79*lift)+screen*.47
   const tint=warmth+glow*.91
   // At phone scale the snow light can wash out both coat colours. Return
   // local contrast only to saturated cloth, preserving the unlit shadow.
   const fabric=moon*clamp((max(r,g,b)-min(r,g,b)-24)/76)*clamp((.77-low)*6)
   const rr=mix((mix(r,z,shade)-8)*1.045*strength,2+r*.35+z*.026,moon)+fabric*r*.26
   const gg=mix((mix(g,z,shade)-6)*1.035*strength,4+g*.415+z*.047,moon)+fabric*g*.27
   const bb=mix((mix(b,z,shade)-8)*1.032*strength,12+b*.47+z*.094,moon)+fabric*b*.16
   // Light wraps onto the lit edge. Snow and sunlit dirt return different
   // coloured light to boots, trouser folds and the underside of a backpack.
   data[k]=mix(rr*(1-.055*cool)+fill*(22+R*.26)+tint*(153-.43*rr)+blueSky*24,R,fog)
   data[k+1]=mix(gg+fill*(47+G*.27)+tint*(88-.28*gg)+blueSky*36,G,fog)
   data[k+2]=mix(bb+fill*(74+B*.34)+tint*(27-.17*bb)+blueSky*51+cool*shadow*6,B,fog)
 }

 // Compress soft snow beneath each support. Only the very bottom contour
 // is covered. A heel, a thin pole and a pack leave different depressions.
 const line=new Float32Array(w).fill(-1)
 const bed=kind==='deck'||kind==='stone'
 for(let i=pad;i<w-pad;i++){
   if(edge[i]<0)continue
   const grit=sin(i*.59+salt)*.22+sin(i*.24)*.46+.085*sin(i*1.35)
   const depth=(snow?.019:bed?.001:.004)*H*(.42+.58*support[i])
   const lip=edge[i]-max(0,depth*(1+grit*.58))
   line[i]=lip
   for(let j=round(edge[i]-H*.052);j<=edge[i];j++){
     const k=(i+j*w)*4
     const amount=clamp(1-abs(lip-j)/(H*.05))*.32
     data[k]*=1-amount;data[k+1]*=1-amount*.9;data[k+2]*=1-amount*.66
   }
   if(bed)continue
   const seed=sample(i,edge[i]+3)
   const feather=max(1,H*.008)
   for(let j=Math.floor(lip-feather*1.9);j<=edge[i];j++){
     const k=(i+j*w)*4
     if(!data[k+3])continue
     const f=clamp(.53+(lip-j)/feather)
     data[k+3]*=f
     if(seed<0)continue
     const scatter=(snow?.32:.12)*clamp(1.02-(lip-j)/(1.55*feather))
     for(let q=0;q<3;q++)data[k+q]=mix(data[k+q]*.77,terrain[seed+q]*.81,scatter)
   }
 }
 // Keep fine jacket and face detail. Preserve the source alpha contour.
 ctx.putImageData(img,0,0)
 const reach=fire?.065:kind==='deck'?.18:(.34+.29*dusk+.125*dawn)*(.62+.38*ray)
 const drop=fire?.04:kind==='deck'?.067:.102+.044*dusk
 const start=round(H*.24),height=start+round(H*.29),width=w+Math.ceil(reach*H)+4
 const shadow=make(width,height),ink=shadow.getContext('2d',{willReadFrequently:true})
 ink.save()
 // Ground each part of the projected shape at the local contact height.
 // Blending between the nearest supports also handles two seated people.
 const anchors=contact.map(([u,j,r])=>{
   let top=-1
   for(let i=round(u-r);i<=u+r;i++)top=max(top,line[i]??-1)
   return [u,top>=0?top:j]
 }).sort((a,b)=>a[0]-b[0])
 for(let i=pad;i<pad+W;i+=3){
   const next=anchors.findIndex(a=>a[0]>i+1.5)
   const lower=next<=0?anchors[next===0?0:anchors.length-1]:anchors[next-1]
   const higher=next<=0?lower:anchors[next]
   const sole=mix(lower[1],higher[1],clamp((i+1.5-lower[0])/max(.01,higher[0]-lower[0])))
   ink.setTransform(1,0,-reach,-drop,reach*sole,start+sole*(1+drop)-base)
   ink.drawImage(body,i,pad,3,H,i,pad,3,H)
 }
 ink.restore()
 const shade=ink.getImageData(0,0,width,height),d=shade.data
 // The projected silhouette softens with distance from the feet. Its colour
 // follows the light in the local patch, retaining the grain of the trail.
 const a=new Float32Array(width*height),b=new Float32Array(a.length)
 for(let n=0;n<a.length;n++)a[n]=d[4*n+3]/255
 function blur(u,z,len,count,delta,jump,radius){
   const divisor=1/(radius*2+1)
   for(let q=0,j=0;q<count;q++,j+=jump){
     let sum=0
     for(let r=0;r<radius;r++)sum+=u[j+r*delta]
     for(let i=0,k=j;i<len;i++,k+=delta){
       if(i+radius<len)sum+=u[k+radius*delta]
       if(i>radius)sum-=u[k-(radius+1)*delta]
       z[k]=sum*divisor
     }
   }
 }
 for(let pass=0;pass<2;pass++){
   blur(a,b,width,height,1,width,max(2,round(H*.022)))
   blur(b,a,height,width,width,1,max(1,round(H*.012)))
 }
 const density=fire?.055:(.09+ray*.38+dark*.082)*(bed?.74:1)
 for(let j=0;j<height;j++)for(let i=0;i<width;i++){
   const k=i+j*width,px=k*4
   const n=sample(i,j+base-start)
   const level=n>=0?.25*terrain[n]+.61*terrain[n+1]+.14*terrain[n+2]:lum
   const distance=clamp((j-start)/H/drop)
   const visible=clamp(.37+(level-lum*.54)/114)
   d[px]=snow?14:28;d[px+1]=snow?48:32;d[px+2]=snow?110:48
   d[px+3]=255*a[k]*density*visible*(1-distance*.44)
 }
 // Integrate near-field occlusion along the measured outsole and pole tips.
 // Use the entire span for indirect shade and the contour for direct contact.
 const weights=new Float32Array(a.length),radius=round(H*.091),dy=round(H*.079)
 // The horizontal kernel is identical at every contact column.
 const kernels=Array.from({length:radius+1},(_,n)=>{
   const q=(n/H)**2
   return [exp(-q*2970)*.48/(.034*H),exp(-q*446)*.32/(.085*H),exp(-q*1230)*.48/(.051*H)]
 })
 for(let i=0;i<w;i++){
   if(line[i]<0)continue
   const lip=line[i]+start-base-.32,sizes=.46+support[i]*.54
   for(let j=max(0,round(lip)-dy);j<=min(height-1,round(lip)+dy);j++){
     const q=((j-lip)/H)**2
     const a=exp(-q*13700)*sizes,b=exp(-q*622)*sizes,c=exp(-q*3410)*sizes
     for(let u=max(-radius,-i);u<=min(radius,width-1-i);u++){
       const kernel=kernels[abs(u)]
       weights[i+u+j*width]+=kernel[0]*a+kernel[1]*b+kernel[2]*c
     }
   }
 }
 for(let k=0;k<weights.length;k++){
   const occlusion=clamp(weights[k]*(snow?.84:.93))
   if(!occlusion)continue
   const i=k*4
   d[i]=mix(d[i],snow?16:13,occlusion)
   d[i+1]=mix(d[i+1],snow?31:22,occlusion)
   d[i+2]=mix(d[i+2],snow?60:34,occlusion)
   d[i+3]+=occlusion*((snow?194:212)-d[i+3])
 }
 ink.putImageData(shade,0,0)
 const out={paint:body,shadow,unit,origin:anchor+pad,base,start}
 if(cache.size>=10){
   const oldest=cache.keys().next().value
   const tile=cache.get(oldest)
   tile.paint.width=tile.shadow.width=1
   cache.delete(oldest)
 }
 cache.set(key,out)
 return out
}
function draw(c,theme,name,x,y,h,flip=false,opacity=1){
 const [,,,,v,pivot,,tips]=frames[name]
 const s=h/v,dir=flip?-1:1
 const events=tips.map(([px,py])=>[x+dir*s*(px-pivot),y+s*(py-v)])
 if(lenses[name]){
   const [u,j]=lenses[name]
   events.push([x+dir*s*(u-pivot),y+s*(j-v)])
 }
 if(opacity<=.002||!theme.people.tiles.has(keys[name]))return events
 const {unit,origin,base,start,paint,shadow}=bundle(theme,name,x,y,h,flip)
 const alpha=c.globalAlpha*opacity
 function layer(tile,anchor){
   c.save();c.globalAlpha=alpha
   c.drawImage(tile,x-origin*unit,y-anchor*unit,tile.width*unit,tile.height*unit)
   c.restore()
 }
 layer(shadow,start)
 if(theme.foreground)theme.foreground.push(()=>layer(paint,base))
 else layer(paint,base)
 return events
}
return {frames,keys,prepare,draw,stance}
})()
if(typeof module!=='undefined')module.exports=Brothers
