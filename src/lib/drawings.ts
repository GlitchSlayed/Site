import { assemblies } from './assemblyDrawings';
/** Author-made illustrative plates. These are not measured data or fabrication drawings. */
export type DrawingKind = 'airfoils' | 'bwb' | 'uki' | 'gofr' | 'rocket' | 'wing' | 'orbit' | 'code' | 'bracket' | keyof typeof assemblies;
export const drawingInfo: Record<DrawingKind, {title:string; caption:string; label:string}> = {
  printer: {title:'Layer by layer',label:'Manufacturing / Additive process',caption:'Illustrative deposition of a ring, independent of any specific production process.'},
  rotor: {title:'Inside a rotary assembly',label:'Mechanisms / Rotor',caption:'Illustrative exploded view of a triangular rotor and side plates.'},
  strata: {title:'Strata desktop',label:'Strata / Compositor',caption:'Exploded view of the shell, application windows and display output.'},
  bearing: {title:'Bearing assembly',label:'Mechanisms / Bearing',caption:'Outer race, rolling elements and inner race shown separately.'},
  circuit: {title:'Controller board',label:'Electronics / Board layout',caption:'Illustrative processor package and signal traces.'},
  satellite: {title:'Orbital platform',label:'Space systems / Satellite',caption:'Schematic spacecraft with two deployed solar arrays.'},
  airfoils: {title:'Three sections, one comparison',caption:'Illustrative section comparison. Geometry and mounting are still to be finalized.',label:'Airfoil experiment / Section study'},
  bwb: {title:'Lift and structure share the same airframe',caption:'Conceptual planform and cabin-section sketch. No aircraft dimensions or results are implied.',label:'Blended wing body / Configuration study'},
  uki: {title:'One image, a recoverable transition',caption:'UKI assembly and trial-boot concept, based on the project description.',label:'RustyUKI / Boot architecture'},
  gofr: {title:'Fedora system layers',caption:'Desktop and user tools sit above the boot system and Fedora base.',label:'GOFR / System layers'},
  rocket: {title:'A flight vehicle, taken apart',caption:'Illustrative assembly study. Not a built vehicle, trajectory solution, or manufacturing drawing.',label:'Flight hardware / Assembly sketch'},
  wing: {title:'Planform, section, reference',caption:'Illustrative wing study. No analysis results or dimensions are implied.',label:'Aerodynamics / Geometry study'},
  orbit: {title:'A path defined by its assumptions',caption:'Illustrative orbital geometry. Not an integrated trajectory.',label:'Flight mechanics / Geometry sketch'},
  code: {title:'Inputs, transformation, checks',caption:'Illustrative software structure. Not a benchmark or live system trace.',label:'Software / Interface study'},
  bracket: {title:'One bracket, two load paths',caption:'Downward bearing vs lateral weak-axis bending and fillet blend sensitivity.',label:'Aerospace bracket / FEA & root study'},
};
const descriptions: Record<DrawingKind,string> = {
  printer: 'A moving print head traces the upper layer of a ring on a build platform.',
  rotor: 'A triangular rotor with a toothed hub sits between two separated end plates.',
  strata: 'Three separated planes show the desktop shell above overlapping windows and the display output.',
  bearing: 'Two bearing races flank a circular row of balls on one axis.',
  circuit: 'Traces fan out from a square processor mounted in the middle of a circuit board.',
  satellite: 'A central instrument and antenna sit between two wings of solar panels.',
  airfoils: 'A symmetric NACA 0012, cambered 4412 and flat plate aligned on a common chord.',
  bwb: 'Two swept wings blend into a wide central body with the cabin highlighted.',
  wing: 'A swept wing planform with a reference chord.',
  bracket: 'Downward and lateral loads on a mounting lug, with a detail comparing three root fillets.',
  orbit: 'An elliptical path around a central body with position and velocity vectors.',
  rocket: 'From top to bottom, the separated nose, payload, airframe, fins and nozzle.',
  code: 'Inputs pass through a transformation and checks, with a feedback loop for revisions.',
  uki: 'Boot components are combined in one EFI image for a trial boot with a recovery path.',
  gofr: 'A Fedora base supports the boot and kernel layer, user tools and desktop.',
};
const text=(x:number,y:number,label:string,cls='label')=>`<text class="${cls}" x="${x}" y="${y}">${label}</text>`;
const path=(d:string,cls='line')=>`<path class="${cls}" d="${d}"/>`;
const rect=(x:number,y:number,w:number,h:number,cls='line')=>`<rect class="${cls}" x="${x}" y="${y}" width="${w}" height="${h}"/>`;
const arrow=(x:number,y:number)=>path(`M${x-5} ${y-4}l5 4-5 4`,'accent');
export function datum(x:number,y:number){return path(`M${x-7} ${y}h14M${x} ${y-7}v14`,'faint');}
function frame(width:number,height:number){return [path(`M24 40V24h16M${width-40} 24h16v16M24 ${height-40}v16h16M${width-40} ${height-24}h16v-16`,'faint'),...Array.from({length:9},(_,i)=>path(`M${80+i*(width-160)/8} ${height-24}v-5`,'faint'))].join('');}
/** NACA four-digit section coordinates; closed trailing edge (-0.1036 x^4).
 * Unit chord, cosine spacing, camber-normal thickness. Illustration only.
 */
export function airfoilCoordinates(m=0,p=.4,t=.12){
 const upper:Array<[number,number]>=[],lower:Array<[number,number]>=[],camber:Array<[number,number]>=[];
 for(let i=0;i<=80;i++){
  const x=(1-Math.cos(Math.PI*i/80))/2;
  const yt=5*t*(.2969*Math.sqrt(x)-.126*x-.3516*x*x+.2843*x*x*x-.1036*x*x*x*x);
  const yc=m===0?0:x<p?m/(p*p)*(2*p*x-x*x):m/((1-p)**2)*(1-2*p+2*p*x-x*x);
  const slope=m===0?0:x<p?2*m/(p*p)*(p-x):2*m/((1-p)**2)*(p-x);
  const theta=Math.atan(slope);
  upper.push([x-yt*Math.sin(theta),yc+yt*Math.cos(theta)]);
  lower.push([x+yt*Math.sin(theta),yc-yt*Math.cos(theta)]);camber.push([x,yc]);
 }
 return {upper,lower,camber};
}
function sectionPath(m:number,baseline:number,camberOnly=false){
 const data=airfoilCoordinates(m);
 const points=camberOnly?data.camber:[...data.upper,...data.lower.slice().reverse()];
 return points.map(([x,y],i)=>`${i?'L':'M'}${(150+x*505).toFixed(2)} ${(baseline-y*505).toFixed(2)}`).join(' ')+(camberOnly?'':'Z');
}
function airfoils(){return `
${text(54,65,'01 / SECTION COMPARISON','small')}
${path('M150 102V375M655 102V375','datum')}
${path(sectionPath(0,169),'body')}
${path('M150 169H670','datum')}${text(54,163,'0012','number')}${text(54,185,'SYMMETRIC','small')}
${path(sectionPath(.04,263),'body')}
${path('M150 263H670','datum')}${path(sectionPath(.04,263,true),'accent-dash')}${text(54,257,'4412','number')}${text(54,279,'CAMBERED','small')}
${rect(150,346,505,5,'body')}${text(54,341,'PLATE','number')}${text(54,363,'REFERENCE','small')}
${path('M150 394H655M150 387v14M655 387v14','line')}${text(325,418,'COMMON CHORD / c','small')}
${path('M480 249l103-48h100','faint')}${text(586,191,'CAMBER LINE','small')}
${text(54,450,'Comparing shape, alignment, and the limits of a prediction.','caption')}`;}
function bwb(){return `
${text(54,65,'02 / PLANFORM + CABIN SECTION','small')}
${path('M325 80V366M84 318H568','datum')}
${path('M325 94 C345 115 352 150 372 174 L558 291 L558 312 L414 282 Q383 291 357 280 L325 302 L293 280 Q267 291 236 282 L92 312 L92 291 L278 174 C298 150 305 115 325 94Z','body')}
${path('M325 94L345 176 355 259 325 283 295 259 305 176Z','accent-fill')}
${path('M278 174L293 280M372 174L357 280M180 248L236 282M470 248L414 282','faint')}
${path('M92 340H558M92 333v14M558 333v14','line')}${text(292,365,'SPAN / b','small')}
${path('M352 202H609V170','faint')}${text(596,126,'CABIN','small')}${text(596,146,'SECTION','small')}
${path('M587 218Q587 188 635 188H685Q733 188 733 218V236H587Z','body')}
${path('M598 217H722M620 194V235M648 190V235M676 190V235M704 194V235','faint')}
${path('M603 258v-14m-5 7 5-7 5 7M654 258v-14m-5 7 5-7 5 7M708 258v-14m-5 7 5-7 5 7','accent')}
${text(585,291,'NONCIRCULAR','small')}${text(585,310,'PRESSURE VESSEL','small')}
${text(54,412,'Less drag. More structure?','caption')}${text(54,445,'The tradeoff matters more than the silhouette.','small')}`;}
function uki(){return `
${text(54,65,'03 / IMAGE ASSEMBLY','small')}
${rect(70,114,154,48,'body')}${text(87,144,'LINUX KERNEL')}
${rect(70,184,154,48,'body')}${text(87,214,'INITRAMFS')}
${rect(70,254,154,48,'body')}${text(87,284,'COMMAND LINE')}
${path('M224 138H265V208H310M224 208H310M224 278H265V208','line')}${arrow(310,208)}
${rect(325,109,202,207,'body')}${rect(339,123,174,179,'faint')}${text(355,153,'.efi','number')}${text(355,182,'UNIFIED KERNEL','small')}${text(355,201,'IMAGE','small')}
${path('M355 226H493M355 243H466M355 260H483','faint')}
${path('M527 208H586','accent')}${arrow(586,208)}
${rect(601,178,141,60,'body')}${text(618,203,'BootNext')}${text(618,223,'ONE-TIME TRIAL','small')}
${path('M672 238V364H427V331','accent-dash')}${text(455,387,'PROMOTE AFTER SUCCESS','small')}
${rect(70,354,257,45,'faint')}${text(85,382,'EXISTING DEFAULT RETAINED','small')}
${text(54,450,'Build with dracut + ukify. Keep a way back.','caption')}`;}
function gofr(){return `
${text(54,65,'04 / SYSTEM STACK','small')}
${path('M180 105V382M575 105V382','datum')}
${path('M180 119L462 89 575 132 293 164Z','body')}${path('M180 119v26l113 45 282-31v-27','line')}
${path('M180 199L462 169 575 212 293 244Z','body')}${path('M180 199v26l113 45 282-31v-27','line')}
${path('M180 279L462 249 575 292 293 324Z','accent-fill')}${path('M180 279v26l113 45 282-31v-27','accent')}
${path('M180 359L462 329 575 372 293 404Z','body')}
${path('M526 119H622M526 199H622M526 279H622M526 359H622','faint')}
${text(630,116,'DESKTOP','small')}${text(630,134,'GNOME / WAYLAND','small')}
${text(630,196,'USER TOOLS','small')}${text(630,214,'BRUSH / ZOXIDE','small')}
${text(630,276,'BOOT + KERNEL','small')}${text(630,294,'UKI / SYSTEMD','small')}
${text(630,356,'FOUNDATION','small')}${text(630,374,'FEDORA / RPM','small')}
${text(54,450,'Stay close to upstream. Make each change earn its place.','caption')}`;}
function rocket(){return `
${text(45,65,'FLIGHT HARDWARE','small')}${text(45,94,'An assembly study','caption')}
${path('M318 115V616','datum')}
${path('M318 120Q286 152 284 195H352Q350 152 318 120Z','body')}
${path('M318 130V186M291 182H345','faint')}
${rect(284,223,68,107,'body')}${path('M284 229H352M284 324H352','line')}${rect(295,239,46,65,'faint')}${path('M295 250H341M303 239V304M333 239V304','faint')}
${path('M284 354H352V490H284Z','body')}${path('M284 361H352M284 483H352','line')}${path('M297 365H339V479H297Z','faint')}${path('M297 379H339M297 465H339','faint')}
${path('M284 439L247 494V530L284 504M352 439L389 494V530L352 504','body')}
${path('M299 520H337L329 545 349 575H287L307 545Z','accent-fill')}
${path('M299 520L310 545 299 565M337 520L326 545 337 565','faint')}${path('M292 570h52M296 563h8M332 563h8','faint')}
${path('M284 195V223M352 195V223M284 330V354M352 330V354M299 490V520M337 490V520','datum')}
${path('M351 169H430L453 146H581M352 269H461M352 394H461M389 482H461M348 566H461','faint')}
${text(462,139,'01 / NOSE','small')}${text(470,263,'02 / PAYLOAD','small')}${text(470,388,'03 / AIRFRAME','small')}${text(470,476,'04 / FINS','small')}${text(470,560,'05 / NOZZLE','small')}
${path('M211 120V575M204 120h14M204 575h14','line')}
${text(45,323,'EXPLODED','small')}${text(45,342,'VIEW','small')}
${path('M77 561v-54m-5 8 5-8 5 8M77 561h54m-8-5 8 5-8 5','line')}${text(70,494,'x','small')}${text(141,566,'y','small')}
${text(45,657,'Geometry → loads → materials → verification','caption')}${text(45,686,'SCHEMATIC / NOT TO SCALE','small')}`;}
function orbit(){return `${text(54,65,'REFERENCE FRAME / FLIGHT MECHANICS','small')}${path('M350 100V375M100 240H680','datum')}<ellipse class="line" cx="350" cy="240" rx="253" ry="119" transform="rotate(-14 350 240)"/><circle class="body" cx="270" cy="260" r="43"/>${path('M270 260L559 150','accent')}${path('M559 150l-45-53','line')}<circle class="accent-fill" cx="559" cy="150" r="6"/>${text(408,230,'r','number')}${text(505,91,'v','number')}${text(54,436,'Position needs a reference frame.','caption')}`;}
function code(){return `${text(54,65,'SOFTWARE / CONTRACTS + CHECKS','small')}${rect(70,145,166,165,'body')}${rect(316,145,166,165,'body')}${rect(562,145,166,165,'body')}${text(89,179,'INPUT')}${text(335,179,'TRANSFORM')}${text(581,179,'CHECK')}${path('M89 202h121m-121 18h96m-96 18h112m-112 18h83M335 202h121m-121 18h96m-96 18h112m-112 18h83M581 202h121m-121 18h96m-96 18h112m-112 18h83','faint')}${path('M236 230H301M482 230H547','accent')}${arrow(301,230)}${arrow(547,230)}${path('M645 310V371H153V325','datum')}${text(283,397,'REPRODUCE / INSPECT / REVISE','small')}${text(54,450,'Make the behavior inspectable.','caption')}`;}
function bracket(id:string,card=false){return `
${card?'<g transform="translate(-16 -28) scale(1.1)">':text(54,65,'01 / LOAD PATH + ROOT GEOMETRY','small')}
<path class="body" d="M71.87 316.91 L357.02 398.09 L357.02 379.75 L71.87 298.58 Z"/>
<path class="body" d="M357.02 398.09 L468.13 323.09 L468.13 304.75 L357.02 379.75 Z"/>
<path class="body" d="M71.87 298.58 L357.02 379.75 L468.13 304.75 L182.98 223.58 Z"/>
<path class="bore" d="M134.02 298.50 L134.43 298.20 L134.78 297.89 L135.09 297.57 L135.35 297.24 L135.55 296.91 L135.70 296.56 L135.79 296.22 L135.83 295.87 L135.81 295.53 L135.73 295.18 L135.60 294.84 L135.42 294.50 L135.18 294.17 L134.89 293.85 L134.54 293.53 L134.15 293.23 L133.71 292.94 L133.23 292.67 L132.70 292.41 L132.13 292.17 L131.52 291.94 L130.88 291.74 L130.21 291.56 L129.51 291.39 L128.79 291.25 L128.04 291.14 L127.28 291.04 L126.51 290.97 L125.72 290.92 L124.93 290.90 L124.14 290.90 L123.35 290.93 L122.57 290.98 L121.79 291.06 L121.03 291.16 L120.29 291.28 L119.57 291.42 L118.88 291.59 L118.21 291.78 L117.58 291.98 L116.98 292.21 L116.42 292.46 L115.90 292.72 L115.42 292.99 L114.99 293.29 L114.61 293.59 L114.27 293.90 L113.99 294.23 L113.76 294.56 L113.59 294.90 L113.47 295.24 L113.40 295.59 L113.39 295.94 L113.44 296.28 L113.54 296.63 L113.70 296.97 L113.91 297.30 L114.18 297.63 L114.49 297.95 L114.86 298.25 L115.28 298.55 L115.74 298.83 L116.25 299.10 L116.80 299.35 L117.38 299.58 L118.01 299.80 L118.66 299.99 L119.35 300.16 L120.06 300.31 L120.80 300.44 L121.55 300.55 L122.32 300.63 L123.10 300.69 L123.89 300.73 L124.68 300.74 L125.47 300.72 L126.26 300.68 L127.04 300.62 L127.80 300.53 L128.56 300.42 L129.29 300.29 L129.99 300.13 L130.67 299.96 L131.33 299.76 L131.94 299.54 L132.52 299.30 L133.06 299.05 L133.56 298.78 L134.02 298.50 Z"/>
<path class="faint" d="M110.35 291.76 L138.87 299.88"/>
<path class="faint" d="M115.35 302.07 L133.87 289.57"/>
<path class="bore" d="M208.09 248.50 L208.50 248.20 L208.86 247.89 L209.16 247.57 L209.42 247.24 L209.62 246.91 L209.77 246.56 L209.86 246.22 L209.90 245.87 L209.88 245.53 L209.80 245.18 L209.67 244.84 L209.49 244.50 L209.25 244.17 L208.96 243.85 L208.62 243.53 L208.22 243.23 L207.78 242.94 L207.30 242.67 L206.77 242.41 L206.20 242.17 L205.60 241.94 L204.96 241.74 L204.28 241.56 L203.58 241.39 L202.86 241.25 L202.11 241.14 L201.35 241.04 L200.58 240.97 L199.79 240.92 L199.00 240.90 L198.21 240.90 L197.42 240.93 L196.64 240.98 L195.86 241.06 L195.11 241.16 L194.36 241.28 L193.64 241.42 L192.95 241.59 L192.28 241.78 L191.65 241.98 L191.05 242.21 L190.49 242.46 L189.97 242.72 L189.49 242.99 L189.06 243.29 L188.68 243.59 L188.34 243.90 L188.06 244.23 L187.83 244.56 L187.66 244.90 L187.54 245.24 L187.47 245.59 L187.46 245.94 L187.51 246.28 L187.61 246.63 L187.77 246.97 L187.98 247.30 L188.25 247.63 L188.57 247.95 L188.93 248.25 L189.35 248.55 L189.81 248.83 L190.32 249.10 L190.87 249.35 L191.46 249.58 L192.08 249.79 L192.74 249.99 L193.42 250.16 L194.13 250.31 L194.87 250.44 L195.62 250.55 L196.39 250.63 L197.17 250.69 L197.96 250.73 L198.75 250.74 L199.54 250.72 L200.33 250.68 L201.11 250.62 L201.88 250.53 L202.63 250.42 L203.36 250.29 L204.06 250.13 L204.75 249.96 L205.40 249.76 L206.01 249.54 L206.59 249.30 L207.14 249.05 L207.63 248.78 L208.09 248.50 Z"/>
<path class="faint" d="M184.42 241.76 L212.94 249.88"/>
<path class="faint" d="M189.42 252.07 L207.94 239.57"/>
<path class="bore" d="M350.73 360.19 L351.14 359.89 L351.50 359.58 L351.80 359.26 L352.06 358.94 L352.26 358.60 L352.41 358.26 L352.50 357.91 L352.54 357.57 L352.52 357.22 L352.45 356.87 L352.32 356.53 L352.13 356.19 L351.89 355.86 L351.60 355.54 L351.26 355.23 L350.86 354.93 L350.43 354.64 L349.94 354.36 L349.41 354.10 L348.84 353.86 L348.24 353.64 L347.60 353.43 L346.93 353.25 L346.23 353.09 L345.50 352.95 L344.76 352.83 L343.99 352.73 L343.22 352.66 L342.43 352.62 L341.64 352.60 L340.85 352.60 L340.06 352.62 L339.28 352.68 L338.51 352.75 L337.75 352.85 L337.01 352.97 L336.29 353.12 L335.59 353.28 L334.92 353.47 L334.29 353.68 L333.69 353.91 L333.13 354.15 L332.61 354.41 L332.13 354.69 L331.70 354.98 L331.32 355.28 L330.98 355.60 L330.70 355.92 L330.47 356.26 L330.30 356.59 L330.18 356.94 L330.11 357.28 L330.10 357.63 L330.15 357.98 L330.25 358.32 L330.41 358.66 L330.62 359.00 L330.89 359.32 L331.21 359.64 L331.57 359.95 L331.99 360.24 L332.45 360.53 L332.96 360.79 L333.51 361.04 L334.10 361.28 L334.72 361.49 L335.38 361.68 L336.06 361.86 L336.78 362.01 L337.51 362.14 L338.26 362.24 L339.03 362.33 L339.81 362.39 L340.60 362.42 L341.39 362.43 L342.18 362.42 L342.97 362.38 L343.75 362.31 L344.52 362.23 L345.27 362.12 L346.00 361.98 L346.71 361.83 L347.39 361.65 L348.04 361.45 L348.66 361.23 L349.24 361.00 L349.78 360.74 L350.28 360.47 L350.73 360.19 Z"/>
<path class="faint" d="M327.06 353.45 L355.58 361.57"/>
<path class="faint" d="M332.06 363.76 L350.58 351.26"/>
<path class="bore" d="M424.80 310.19 L425.21 309.89 L425.57 309.58 L425.88 309.26 L426.13 308.93 L426.33 308.60 L426.48 308.26 L426.57 307.91 L426.61 307.57 L426.59 307.22 L426.52 306.87 L426.39 306.53 L426.20 306.19 L425.96 305.86 L425.67 305.54 L425.33 305.23 L424.94 304.93 L424.50 304.64 L424.01 304.36 L423.48 304.10 L422.91 303.86 L422.31 303.64 L421.67 303.43 L421.00 303.25 L420.30 303.09 L419.57 302.95 L418.83 302.83 L418.07 302.73 L417.29 302.66 L416.51 302.62 L415.72 302.60 L414.92 302.60 L414.13 302.62 L413.35 302.68 L412.58 302.75 L411.82 302.85 L411.08 302.97 L410.36 303.12 L409.66 303.28 L409.00 303.47 L408.36 303.68 L407.76 303.91 L407.20 304.15 L406.68 304.41 L406.20 304.69 L405.77 304.98 L405.39 305.28 L405.06 305.60 L404.77 305.92 L404.54 306.26 L404.37 306.59 L404.25 306.94 L404.18 307.28 L404.17 307.63 L404.22 307.98 L404.32 308.32 L404.48 308.66 L404.69 309.00 L404.96 309.32 L405.28 309.64 L405.65 309.95 L406.06 310.24 L406.52 310.53 L407.03 310.79 L407.58 311.04 L408.17 311.27 L408.79 311.49 L409.45 311.68 L410.13 311.86 L410.85 312.01 L411.58 312.14 L412.34 312.24 L413.10 312.33 L413.88 312.39 L414.67 312.42 L415.46 312.43 L416.26 312.42 L417.04 312.38 L417.82 312.31 L418.59 312.23 L419.34 312.12 L420.07 311.98 L420.78 311.83 L421.46 311.65 L422.11 311.45 L422.73 311.23 L423.31 311.00 L423.85 310.74 L424.35 310.47 L424.80 310.19 Z"/>
<path class="faint" d="M401.13 303.45 L429.65 311.57"/>
<path class="faint" d="M406.13 313.76 L424.65 301.26"/>
<path class="side" d="M319.62 139.55 L319.62 307.62 L319.60 308.68 L319.54 309.76 L319.43 310.86 L319.28 311.97 L319.09 313.10 L318.86 314.23 L318.58 315.35 L318.27 316.47 L317.93 317.58 L317.55 318.66 L317.13 319.73 L316.68 320.77 L316.21 321.78 L315.70 322.75 L315.17 323.68 L314.62 324.56 L314.05 325.39 L313.46 326.17 L312.86 326.90 L312.25 327.56 L311.62 328.16 L311.00 328.69 L310.36 329.15 L343.70 306.65 L343.70 306.65 L343.06 307.04 L342.43 307.36 L341.81 307.60 L341.20 307.77 L340.59 307.86 L340.01 307.87 L339.44 307.81 L338.88 307.67 L338.36 307.46 L337.85 307.17 L337.38 306.80 L336.93 306.37 L336.51 305.86 L336.13 305.29 L335.78 304.65 L335.47 303.95 L335.20 303.19 L334.97 302.38 L334.78 301.51 L334.63 300.60 L334.52 299.64 L334.46 298.65 L334.44 297.62 L334.44 129.55 Z"/>
<path class="body" d="M205.56 107.08 L319.62 139.55 L334.44 129.55 L220.38 97.08 Z"/>
<path class="body" d="M205.56 275.15 L319.62 307.62 L319.62 139.55 L205.56 107.08 Z"/>
<defs>
<clipPath id="${id}-bracket-hole"><path d="M279.70 183.19 L279.66 181.88 L279.53 180.56 L279.32 179.22 L279.02 177.89 L278.65 176.55 L278.19 175.22 L277.65 173.91 L277.04 172.62 L276.36 171.36 L275.61 170.13 L274.80 168.94 L273.92 167.80 L272.99 166.71 L272.00 165.68 L270.97 164.72 L269.90 163.82 L268.79 162.99 L267.65 162.24 L266.48 161.57 L265.30 160.98 L264.10 160.48 L262.89 160.07 L261.69 159.75 L260.48 159.52 L259.29 159.39 L258.12 159.35 L256.96 159.40 L255.84 159.55 L254.75 159.79 L253.69 160.12 L252.68 160.55 L251.72 161.06 L250.82 161.66 L249.97 162.34 L249.19 163.11 L248.47 163.94 L247.83 164.85 L247.25 165.83 L246.76 166.87 L246.34 167.96 L246.00 169.11 L245.75 170.30 L245.58 171.54 L245.49 172.80 L245.49 174.10 L245.58 175.41 L245.75 176.74 L246.00 178.08 L246.34 179.42 L246.76 180.75 L247.25 182.07 L247.83 183.37 L248.47 184.65 L249.19 185.90 L249.97 187.10 L250.82 188.27 L251.72 189.38 L252.68 190.44 L253.69 191.44 L254.75 192.38 L255.84 193.24 L256.96 194.03 L258.12 194.74 L259.29 195.37 L260.48 195.91 L261.69 196.37 L262.89 196.74 L264.10 197.01 L265.30 197.19 L266.48 197.28 L267.65 197.27 L268.79 197.17 L269.90 196.98 L270.97 196.69 L272.00 196.31 L272.99 195.84 L273.92 195.28 L274.80 194.64 L275.61 193.92 L276.36 193.12 L277.04 192.24 L277.65 191.30 L278.19 190.29 L278.65 189.23 L279.02 188.10 L279.32 186.93 L279.53 185.72 L279.66 184.47 L279.70 183.19 Z"/></clipPath>
<clipPath id="${id}-web-mesh"><path d="M276.85 295.44 L319.62 307.62 L319.62 215.94 L276.85 203.77 Z"/></clipPath>
</defs>
<path class="bore" d="M279.70 183.19 L279.66 181.88 L279.53 180.56 L279.32 179.22 L279.02 177.89 L278.65 176.55 L278.19 175.22 L277.65 173.91 L277.04 172.62 L276.36 171.36 L275.61 170.13 L274.80 168.94 L273.92 167.80 L272.99 166.71 L272.00 165.68 L270.97 164.72 L269.90 163.82 L268.79 162.99 L267.65 162.24 L266.48 161.57 L265.30 160.98 L264.10 160.48 L262.89 160.07 L261.69 159.75 L260.48 159.52 L259.29 159.39 L258.12 159.35 L256.96 159.40 L255.84 159.55 L254.75 159.79 L253.69 160.12 L252.68 160.55 L251.72 161.06 L250.82 161.66 L249.97 162.34 L249.19 163.11 L248.47 163.94 L247.83 164.85 L247.25 165.83 L246.76 166.87 L246.34 167.96 L246.00 169.11 L245.75 170.30 L245.58 171.54 L245.49 172.80 L245.49 174.10 L245.58 175.41 L245.75 176.74 L246.00 178.08 L246.34 179.42 L246.76 180.75 L247.25 182.07 L247.83 183.37 L248.47 184.65 L249.19 185.90 L249.97 187.10 L250.82 188.27 L251.72 189.38 L252.68 190.44 L253.69 191.44 L254.75 192.38 L255.84 193.24 L256.96 194.03 L258.12 194.74 L259.29 195.37 L260.48 195.91 L261.69 196.37 L262.89 196.74 L264.10 197.01 L265.30 197.19 L266.48 197.28 L267.65 197.27 L268.79 197.17 L269.90 196.98 L270.97 196.69 L272.00 196.31 L272.99 195.84 L273.92 195.28 L274.80 194.64 L275.61 193.92 L276.36 193.12 L277.04 192.24 L277.65 191.30 L278.19 190.29 L278.65 189.23 L279.02 188.10 L279.32 186.93 L279.53 185.72 L279.66 184.47 L279.70 183.19 Z"/>
<path class="body" d="M294.52 173.19 L294.47 171.88 L294.35 170.56 L294.13 169.22 L293.84 167.89 L293.46 166.55 L293.00 165.22 L292.47 163.91 L291.86 162.62 L291.18 161.36 L290.43 160.13 L289.61 158.94 L288.73 157.80 L287.80 156.71 L286.82 155.68 L285.79 154.72 L284.71 153.82 L283.60 152.99 L282.46 152.24 L281.30 151.57 L280.11 150.98 L278.91 150.48 L277.71 150.07 L276.50 149.75 L275.30 149.52 L274.11 149.39 L272.93 149.35 L271.78 149.40 L270.65 149.55 L269.56 149.79 L268.51 150.12 L267.50 150.55 L266.54 151.06 L265.63 151.66 L264.79 152.34 L264.00 153.11 L263.29 153.94 L262.64 154.85 L262.07 155.83 L261.57 156.87 L261.15 157.96 L260.82 159.11 L260.56 160.30 L260.39 161.54 L260.31 162.80 L260.31 164.10 L260.39 165.41 L260.56 166.74 L260.82 168.08 L261.15 169.42 L261.57 170.75 L262.07 172.07 L262.64 173.37 L263.29 174.65 L264.00 175.90 L264.79 177.10 L265.63 178.27 L266.54 179.38 L267.50 180.44 L268.51 181.44 L269.56 182.38 L270.65 183.24 L271.78 184.03 L272.93 184.74 L274.11 185.37 L275.30 185.91 L276.50 186.37 L277.71 186.74 L278.91 187.01 L280.11 187.19 L281.30 187.28 L282.46 187.27 L283.60 187.17 L284.71 186.98 L285.79 186.69 L286.82 186.31 L287.80 185.84 L288.73 185.28 L289.61 184.64 L290.43 183.92 L291.18 183.12 L291.86 182.24 L292.47 181.30 L293.00 180.29 L293.46 179.23 L293.84 178.10 L294.13 176.93 L294.35 175.72 L294.47 174.47 L294.52 173.19 Z" clip-path="url(#${id}-bracket-hole)"/>
<path class="line" d="M279.70 183.19 L279.66 181.88 L279.53 180.56 L279.32 179.22 L279.02 177.89 L278.65 176.55 L278.19 175.22 L277.65 173.91 L277.04 172.62 L276.36 171.36 L275.61 170.13 L274.80 168.94 L273.92 167.80 L272.99 166.71 L272.00 165.68 L270.97 164.72 L269.90 163.82 L268.79 162.99 L267.65 162.24 L266.48 161.57 L265.30 160.98 L264.10 160.48 L262.89 160.07 L261.69 159.75 L260.48 159.52 L259.29 159.39 L258.12 159.35 L256.96 159.40 L255.84 159.55 L254.75 159.79 L253.69 160.12 L252.68 160.55 L251.72 161.06 L250.82 161.66 L249.97 162.34 L249.19 163.11 L248.47 163.94 L247.83 164.85 L247.25 165.83 L246.76 166.87 L246.34 167.96 L246.00 169.11 L245.75 170.30 L245.58 171.54 L245.49 172.80 L245.49 174.10 L245.58 175.41 L245.75 176.74 L246.00 178.08 L246.34 179.42 L246.76 180.75 L247.25 182.07 L247.83 183.37 L248.47 184.65 L249.19 185.90 L249.97 187.10 L250.82 188.27 L251.72 189.38 L252.68 190.44 L253.69 191.44 L254.75 192.38 L255.84 193.24 L256.96 194.03 L258.12 194.74 L259.29 195.37 L260.48 195.91 L261.69 196.37 L262.89 196.74 L264.10 197.01 L265.30 197.19 L266.48 197.28 L267.65 197.27 L268.79 197.17 L269.90 196.98 L270.97 196.69 L272.00 196.31 L272.99 195.84 L273.92 195.28 L274.80 194.64 L275.61 193.92 L276.36 193.12 L277.04 192.24 L277.65 191.30 L278.19 190.29 L278.65 189.23 L279.02 188.10 L279.32 186.93 L279.53 185.72 L279.66 184.47 L279.70 183.19 Z"/>
<g clip-path="url(#${id}-web-mesh)" opacity=".65">
<path class="mesh" d="M276.85 295.44 L276.85 203.77"/><path class="mesh" d="M285.40 297.88 L285.40 206.20"/><path class="mesh" d="M293.96 300.31 L293.96 208.64"/><path class="mesh" d="M302.51 302.75 L302.51 211.07"/><path class="mesh" d="M311.07 305.19 L311.07 213.51"/><path class="mesh" d="M319.62 307.62 L319.62 215.94"/><path class="mesh" d="M276.85 295.44 L319.62 307.62"/><path class="mesh" d="M276.85 295.44 L285.40 288.71"/><path class="mesh" d="M285.40 297.88 L293.96 291.15"/><path class="mesh" d="M293.96 300.31 L302.51 293.58"/><path class="mesh" d="M302.51 302.75 L311.07 296.02"/><path class="mesh" d="M311.07 305.19 L319.62 298.45"/><path class="mesh" d="M276.85 286.28 L319.62 298.45"/><path class="mesh" d="M276.85 286.28 L285.40 279.54"/><path class="mesh" d="M285.40 288.71 L293.96 281.98"/><path class="mesh" d="M293.96 291.15 L302.51 284.41"/><path class="mesh" d="M302.51 293.58 L311.07 286.85"/><path class="mesh" d="M311.07 296.02 L319.62 289.29"/><path class="mesh" d="M276.85 277.11 L319.62 289.29"/><path class="mesh" d="M276.85 277.11 L285.40 270.38"/><path class="mesh" d="M285.40 279.54 L293.96 272.81"/><path class="mesh" d="M293.96 281.98 L302.51 275.25"/><path class="mesh" d="M302.51 284.41 L311.07 277.68"/><path class="mesh" d="M311.07 286.85 L319.62 280.12"/><path class="mesh" d="M276.85 267.94 L319.62 280.12"/><path class="mesh" d="M276.85 267.94 L285.40 261.21"/><path class="mesh" d="M285.40 270.38 L293.96 263.64"/><path class="mesh" d="M293.96 272.81 L302.51 266.08"/><path class="mesh" d="M302.51 275.25 L311.07 268.51"/><path class="mesh" d="M311.07 277.68 L319.62 270.95"/><path class="mesh" d="M276.85 258.77 L319.62 270.95"/><path class="mesh" d="M276.85 258.77 L285.40 252.04"/><path class="mesh" d="M285.40 261.21 L293.96 254.48"/><path class="mesh" d="M293.96 263.64 L302.51 256.91"/><path class="mesh" d="M302.51 266.08 L311.07 259.35"/><path class="mesh" d="M311.07 268.51 L319.62 261.78"/><path class="mesh" d="M276.85 249.61 L319.62 261.78"/><path class="mesh" d="M276.85 249.61 L285.40 242.87"/><path class="mesh" d="M285.40 252.04 L293.96 245.31"/><path class="mesh" d="M293.96 254.48 L302.51 247.74"/><path class="mesh" d="M302.51 256.91 L311.07 250.18"/><path class="mesh" d="M311.07 259.35 L319.62 252.61"/><path class="mesh" d="M276.85 240.44 L319.62 252.61"/><path class="mesh" d="M276.85 240.44 L285.40 233.71"/><path class="mesh" d="M285.40 242.87 L293.96 236.14"/><path class="mesh" d="M293.96 245.31 L302.51 238.58"/><path class="mesh" d="M302.51 247.74 L311.07 241.01"/><path class="mesh" d="M311.07 250.18 L319.62 243.45"/><path class="mesh" d="M276.85 231.27 L319.62 243.45"/><path class="mesh" d="M276.85 231.27 L285.40 224.54"/><path class="mesh" d="M285.40 233.71 L293.96 226.97"/><path class="mesh" d="M293.96 236.14 L302.51 229.41"/><path class="mesh" d="M302.51 238.58 L311.07 231.84"/><path class="mesh" d="M311.07 241.01 L319.62 234.28"/><path class="mesh" d="M276.85 222.10 L319.62 234.28"/><path class="mesh" d="M276.85 222.10 L285.40 215.37"/><path class="mesh" d="M285.40 224.54 L293.96 217.81"/><path class="mesh" d="M293.96 226.97 L302.51 220.24"/><path class="mesh" d="M302.51 229.41 L311.07 222.68"/><path class="mesh" d="M311.07 231.84 L319.62 225.11"/><path class="mesh" d="M276.85 212.93 L319.62 225.11"/><path class="mesh" d="M276.85 212.93 L285.40 206.20"/><path class="mesh" d="M285.40 215.37 L293.96 208.64"/><path class="mesh" d="M293.96 217.81 L302.51 211.07"/><path class="mesh" d="M302.51 220.24 L311.07 213.51"/><path class="mesh" d="M311.07 222.68 L319.62 215.94"/><path class="mesh" d="M276.85 203.77 L319.62 215.94"/><path class="mesh" d="M276.85 203.77 L285.40 197.03"/><path class="mesh" d="M285.40 206.20 L293.96 199.47"/><path class="mesh" d="M293.96 208.64 L302.51 201.91"/><path class="mesh" d="M302.51 211.07 L311.07 204.34"/><path class="mesh" d="M311.07 213.51 L319.62 206.78"/>
</g>
<path class="accent-fill" d="M205.56 275.15 L205.54 276.21 L205.48 277.29 L205.37 278.39 L205.22 279.50 L205.03 280.63 L204.80 281.75 L204.53 282.88 L204.22 284.00 L203.87 285.11 L203.49 286.19 L203.07 287.26 L202.62 288.30 L202.15 289.31 L201.64 290.28 L201.12 291.21 L200.56 292.09 L199.99 292.92 L199.41 293.70 L198.80 294.43 L198.19 295.09 L197.57 295.69 L196.94 296.22 L196.30 296.68 L310.36 329.15 L311.00 328.69 L311.62 328.16 L312.25 327.56 L312.86 326.90 L313.46 326.17 L314.05 325.39 L314.62 324.56 L315.17 323.68 L315.70 322.75 L316.21 321.78 L316.68 320.77 L317.13 319.73 L317.55 318.66 L317.93 317.58 L318.27 316.47 L318.58 315.35 L318.86 314.23 L319.09 313.10 L319.28 311.97 L319.43 310.86 L319.54 309.76 L319.60 308.68 L319.62 307.62 Z"/>
<path class="mesh" d="M204.80 281.75 L318.86 314.23"/>
<path class="mesh" d="M202.62 288.30 L316.68 320.77"/>
<path class="mesh" d="M199.41 293.70 L313.46 326.17"/>
<path class="accent" d="M253.74 109.57 L253.74 164.57"/>
<path class="accent" d="M249.74 156.57 L253.74 164.57 L257.74 156.57"/>
${text(233.74,100.57,'Fz','axis-label')}
<path class="accent" d="M205.19 217.07 L251.48 185.82"/>
<path class="accent" d="M247.09 193.61 L251.48 185.82 L242.61 186.98"/>
${text(188.48,237.57,'Fy','axis-label')}
<path class="faint" d="M311.14 318.57 L484.00 287.00 L526.00 287.00"/>
<circle cx="311.14" cy="318.57" r="3" class="accent-dot"/>
${card?'</g><g transform="translate(-112 -30) scale(1.16)">'+text(554,145,'Fillet','callout'):text(548,145,'ROOT SECTION','small')}
<path class="line" d="M565 175V289H729"/>
<path class="faint" d="M580 175V274H729"/>
<path class="datum" d="M580 214 A60 60 0 0 0 640 274"/>
<path class="faint" d="M580 262 A12 12 0 0 0 592 274"/>
<path class="accent" d="M580 244 A30 30 0 0 0 610 274"/>
<path class="accent-fill" d="M580 244 A30 30 0 0 0 610 274 L580 274 Z"/>
${text(548,316,'r = 2 / 5 / 10 mm','small')}
${card?'</g>':text(548,339,'SAME LOAD.','small')}
${card?'':'<text class="small" x="548" y="356">DIFFERENT ROOT.</text>'}
${card?'<g visibility="hidden">':''}<path class="line" d="M57.06 326.91 L342.21 408.09"/>
<path class="line" d="M58.43 322.10 L55.69 331.72"/>
<path class="line" d="M343.58 403.28 L340.84 412.90"/>
${text(180.63,390.50,'100 mm','small')}
${card?'</g>':text(54,450,'One bracket. Two load paths.','caption')}`;}
export function isDrawingKind(value: string): value is DrawingKind {
  return Object.hasOwn(drawingInfo, value);
}

function wing() {
  return `
${text(54, 65, 'AERODYNAMICS / WING PLANFORM + SECTION', 'small')}
${path('M150 140V360M650 140V360', 'datum')}
${path('M150 160L450 200L650 230L650 270L450 280L150 320Z', 'body')}
${path('M150 160L450 200L450 280L150 320Z', 'accent-fill')}
${path('M150 160H650M150 320H650', 'faint')}
${path('M150 345H650M150 338v14M650 338v14', 'line')}
${text(360, 370, 'SEMI-SPAN / (b/2)', 'small')}
${path('M450 180v120M450 180h30M450 300h30', 'faint')}
${text(490, 245, 'MEAN CHORD', 'small')}
${text(54, 450, 'Planform, sweep, and aerodynamic reference area.', 'caption')}`;
}

export function drawingSvg(kind:DrawingKind,instance='plate', palette?: {paper:string;ink:string;accent:string;faint:string}, card=false) {
 const id='drawing-'+instance.replace(/[^a-zA-Z0-9_-]/g,'');
 const hero=kind==='rocket',width=hero?640:800,height=hero?720:480;
 const p=palette||{paper:'var(--plate-paper, #f2efe6)',ink:'var(--plate-ink, #383b36)',accent:'var(--plate-accent, #a4462b)',faint:'var(--plate-faint, #b6b4a8)'};
 const assembly = Object.hasOwn(assemblies,kind) ? assemblies[kind as keyof typeof assemblies] : undefined;
 const exploded = assembly && (card || !['airfoils','bwb','uki','gofr'].includes(kind));
 const alt = card && kind==='gofr' ? 'An open laptop running the GOFR Fedora desktop.' : card && kind==='airfoils' ? 'A row of airfoil ribs in perspective with a shared datum.' : drawingInfo[kind].title + '. ' + descriptions[kind];
 const content=exploded ? assembly() : kind==='airfoils'?airfoils():kind==='bwb'?bwb():kind==='wing'?wing():kind==='uki'?uki():kind==='gofr'?gofr():kind==='rocket'?rocket():kind==='orbit'?orbit():kind==='bracket'?bracket(id,card):code();
 return `<svg xmlns="http://www.w3.org/2000/svg" id="${id}" viewBox="0 0 ${width} ${height}" fill="none" role="img" aria-label="${alt}" focusable="false"><style>
 #${id} .fine{stroke:${p.ink};stroke-opacity:.65;stroke-width:1.25}
 #${id} .callout{font-size:20px;letter-spacing:0}
 #${id} .line,#${id} .body{stroke:${p.ink};stroke-width:1.5;stroke-linejoin:round}#${id} .body{fill:${p.paper};fill-opacity:${exploded?1:.72}}
 #${id} .side{stroke:${p.ink};stroke-width:1.5;stroke-linejoin:round;fill:${p.paper};fill-opacity:.85}
 #${id} .bore{stroke:${p.ink};stroke-width:1.5;stroke-linejoin:round;fill:${p.paper};fill-opacity:.55}
 #${id} .faint{stroke:${p.faint};stroke-width:1}#${id} .datum{stroke:${p.faint};stroke-width:1;stroke-dasharray:9 5 2 5}
 #${id} .mesh{stroke:${p.faint};stroke-width:.65;fill:none}
 #${id} .accent,#${id} .accent-dash,#${id} .accent-fill{stroke:${p.accent};stroke-width:1.5;stroke-linejoin:round}#${id} .accent-fill{fill:${p.accent};fill-opacity:.09}#${id} .accent-dash{stroke-dasharray:5 5}
 #${id} .accent-dot{fill:${p.accent};stroke:${p.accent}}
 #${id} text{fill:${p.ink};font-family:ui-monospace,monospace;font-size:13px;letter-spacing:.4px}#${id} .small{font-size:11px;letter-spacing:1px}#${id} .number{font-family:Georgia,serif;font-size:24px}#${id} .caption{font-family:Georgia,serif;font-size:19px;letter-spacing:0}
 #${id} .axis-label{font-family:Georgia,serif;font-size:19px;letter-spacing:0;fill:${p.accent};font-style:italic}
 ${card||exploded?`#${id} :is(.body,.line,.accent,.accent-fill,.side,.bore){stroke-width:2.2}#${id} .small{font-size:13px;letter-spacing:.5px}`:''}
 </style>${frame(width,height)}${content}</svg>`;
}
