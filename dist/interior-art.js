import {PLANETS} from './world.js';
import {crafts} from './interiors.js';

// Each layer is also a selectable piece on the workbench, in the same 80-unit space.
const pieces={
 box:'<path fill="#bd6237" d="M5 45H75L69 73H11Z"/><path fill="#ffbc63" d="M3 40H77V51H3Z"/><path d="M13 61H67M24 52V72M56 52V72"/>',
 soil:'<path fill="#875239" d="M6 42Q13 31 24 35Q35 24 47 33Q62 29 74 42Z"/><path stroke="#f5be70" d="M21 39h3m14-4h4m11 4h4"/>',
 buds:'<path fill="#67ae61" d="M40 42Q4 44 6 21Q31 20 40 42Q50 13 75 22Q74 44 40 42Z"/><path d="M40 40V14M28 41L17 24M53 41L63 24"/>'+
  [17,40,63].map((x,i)=>`<g transform="translate(${x} ${i===1?14:23})"><path fill="${i===1?'#ffdf62':'#ff7b71'}" d="M-5-6C-5-15 6-15 6-6C16-7 15 5 7 5C9 14-3 15-3 7C-14 12-15-2-8-3Z"/><circle fill="#fff4bc" r="4"/></g>`).join(''),
 frame:'<path d="M28 13Q40-7 52 13M40 64V78M34 76L40 64L46 76"/><ellipse cx="40" cy="38" rx="32" ry="25" fill="#ffeab2"/><ellipse cx="40" cy="38" rx="17" ry="25"/><path d="M8 38H72M40 14V63"/><path fill="#f7bb4f" d="M25 8H55V16H25ZM25 60H55V68H25Z"/>',
 paper:'<rect x="7" y="16" width="66" height="44" rx="20" fill="#f45e42"/><ellipse cx="40" cy="38" rx="21" ry="22" fill="#ff9442"/><ellipse cx="40" cy="38" rx="9" ry="22" fill="#ffd474"/>',
 light:'<circle cx="40" cy="38" r="20" fill="#ffea68" opacity=".72" stroke="none"/><path fill="#fffce0" stroke="#ffe083" d="M40 20L45 33L58 38L45 43L40 56L35 43L22 38L35 33Z"/>',
 pole:'<path fill="#c17a3c" d="M14 8H21V74H14Z"/><circle fill="#ffce52" cx="17.5" cy="8" r="6"/><path fill="#e99b4c" d="M5 69H30V76H5Z"/>',
 cloth:'<path fill="#ef5c42" d="M21 14Q36 8 50 16T77 17L65 34L77 50Q65 58 50 50T21 47Z"/><circle fill="#ffdc5a" cx="39" cy="31" r="9"/><path stroke="#ffce6d" d="M53 23L65 27M53 44L65 47"/>',
 cord:'<path stroke="#7b4430" stroke-width="7" d="M11 18L26 15M11 46L26 43M16 47L6 56M16 47L18 59"/><path stroke="#ffe290" stroke-width="3" d="M11 18L26 15M11 46L26 43M16 47L6 56M16 47L18 59"/>'
};
const ink='stroke="#613c30" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round" fill="none"';
function assembled(project,step){
 return crafts[project].slice(0,step).map(([id])=>pieces[id]).join('');
}
// Loose supplies are easier to recognise before they are tied or fitted.
const loose={
 light:'<path fill="#ffda5f" d="M29 54C29 45 17 43 17 28A23 23 0 0 1 63 28C63 43 51 45 51 54Z"/><path fill="#fff9bf" d="M40 12L45 23L56 28L45 33L40 44L35 33L24 28L35 23Z"/><path fill="#85b8ac" d="M29 54H51V69H29Z"/><path d="M29 61H51M35 73H45"/>',
 cord:'<path fill="#ba6534" d="M16 9H64V17H58V62H64V70H16V62H22V17H16Z"/><rect fill="#ffd977" x="18" y="17" width="44" height="45" rx="5"/><path d="M18 27H62M18 37H62M18 47H62M18 57H62M27 17Q27 38 59 49Q72 51 70 65"/>',
 soil:'<path fill="#eda755" d="M28 20L21 5H59L52 20Q91 70 51 72H29Q-11 70 28 20Z"/><path stroke-width="5" d="M26 20H54"/><path fill="#825036" d="M16 58Q35 27 48 43Q58 45 63 58Z"/><path stroke="#f6cf74" d="M31 51h3m4-5h3m6 6h4"/>'
};
export function itemArt(id){
 return `<svg viewBox="0 0 80 80" aria-hidden="true" ${ink}>${loose[id]||pieces[id]||assembled(id,3)}</svg>`;
}

const shelf={
 books:'<path fill="#ec6650" d="M0 0V-46H14V0Z"/><path fill="#87cabe" d="M14 0V-52H29V0Z"/><path fill="#e4aa4c" d="M29-41L44-45L55-4L40 0Z"/><path stroke="#fff1bb" d="M4-36H10M18-41H25M4-8H10M18-8H25M36-34L43-36"/>',
 boat:'<path fill="#db6645" d="M-5-13H64L51 0H8Z"/><path fill="#fff4c5" d="M27-15V-59L-2-15ZM32-50V-15H57Z"/><path stroke="#e68746" d="M8-8H52"/>',
 pot:'<path fill="#398880" d="M-2-31Q-1 0 15 0H45Q61-2 62-31Z"/><path fill="#72c7b0" d="M-5-31Q27-55 65-31Z"/><path d="M24-45H35M0-24H-8M62-24H70" stroke-width="6"/><path d="M6-24H54" stroke="#ffc85e"/>',
 planet:'<circle fill="#5da2c4" cx="29" cy="-28" r="26"/><path fill="#93ce74" d="M7-40L28-41L18-25L32-19L18-5ZM53-38L37-35L41-19L54-23Z"/><ellipse transform="rotate(-26 29 -28)" cx="29" cy="-28" rx="40" ry="9" stroke="#ffde72" stroke-width="4"/>',
 fruit:'<circle fill="#e97831" cx="29" cy="-39" r="14"/><circle fill="#ffba3e" cx="11" cy="-28" r="13"/><circle fill="#f08639" cx="48" cy="-28" r="13"/><circle fill="#e45536" cx="29" cy="-24" r="14"/><path fill="#ffcc79" d="M-4-21H63L54 0H4Z"/><path d="M4-11H54M14-20L17-1M30-20V-1M46-20L43-1"/>',
 plants:`<g transform="translate(-5 -65) scale(.85)">${assembled('flowers',3)}</g>`,
 tools:'<path fill="#ffcc78" d="M6-53L21-56L32-9H17Z"/><path d="M9-46L16-48M11-39L18-41M14-32L20-34"/><path fill="#df7653" d="M29-18L46-55L54-50L37-11Z"/><path fill="#52aea0" d="M4-26H55L50 0H10Z"/>'
};
const decor={house:'pot',school:'books',library:'books',centre:'planet',garden:'plants',greenhouse:'plants',
 pond:'boat',plaza:'pot',hall:'plants',market:'fruit',workshop:'tools',dock:'boat',station:'planet'};

export function roomArt(planet,type,project,step){
 const land=PLANETS[planet],sky={earth:'#90d7db',moon:'#645b9f',mars:'#ee9c79'}[planet];
 const prop=decor[type],accent={books:'#27786e',planet:'#495582',boat:'#3a7b98',plants:'#55834c',pot:'#a94a3d',fruit:'#cb6341',tools:'#87523d'}[prop];
 return `<svg class="room-scene" viewBox="0 0 520 246" aria-hidden="true" ${ink}>
 <defs>
  <linearGradient id="roomWall" x2="0" y2="1"><stop stop-color="#c48751"/><stop offset=".5" stop-color="#ffdb96"/><stop offset="1" stop-color="#df9454"/></linearGradient>
  <radialGradient id="roomLight"><stop stop-color="#fff6ad"/><stop offset="1" stop-color="#fffac2" stop-opacity="0"/></radialGradient>
 </defs>
 <rect width="520" height="246" fill="url(#roomWall)"/>
 <path stroke="#955330" opacity=".22" d="${Array.from({length:14},(_,i)=>'M'+i*40+' 0v170').join('')}"/>
 <path fill="#9d5533" d="M0 165H520V244H0ZM0 0H520V17H0ZM0 0H18V166H0ZM502 0H520V166H502Z"/>
 <path fill="#ffbe6c" d="M0 154H520V166H0Z"/>
 <rect x="153" y="20" width="214" height="126" rx="12" fill="#904f33"/>
 <rect x="163" y="30" width="194" height="106" rx="6" fill="${sky}"/>
 <g stroke="none">
  <circle cx="306" cy="64" r="21" fill="#fff4ab"/>
  <path fill="#fff8d7" d="M174 74Q174 62 189 62C195 36 228 42 230 60Q249 58 249 74Z"/>
  <path fill="${land.light}" d="M164 101Q208 59 263 104Q323 72 356 86V134H164Z"/>
  <path fill="${land.colour}" d="M164 121Q212 91 273 115Q328 91 356 102V134H164Z"/>
  <path fill="white" opacity=".25" d="M212 32H236L183 133H165ZM244 32H253L205 133H196Z"/>
 </g>
 <path stroke="#945031" stroke-width="8" d="M260 30V136M163 84H357"/>
 <path fill="${accent}" d="M132 14H207Q203 62 170 93L185 149H130ZM388 14H313Q317 62 350 93L335 149H390Z"/>
 <path stroke="#ffdc83" stroke-width="7" d="M134 89L169 95M386 89L351 95"/>
 <rect x="135" y="136" width="250" height="12" rx="4" fill="#ffbb64"/>
 <path d="M35 113H132V124H35ZM48 124L63 139V124ZM105 124V139L120 124Z" fill="#b76b38"/>
 <g transform="translate(55 112)">${shelf[prop]}</g>
 <path d="M445 0V46" stroke-width="4"/>
 <circle cx="445" cy="80" r="69" fill="url(#roomLight)" stroke="none"/>
 <path fill="${accent}" d="M402 80L431 43H458L487 80Z"/><path fill="#ffed98" d="M426 81Q445 115 464 81Z"/>
 <path fill="#a85b39" d="M0 187H520V245H0Z"/>
 <path fill="#f3b466" d="M47 161H473L523 225H-3Z"/>
 <path stroke="#c08047" d="M32 181H488M14 205H507"/>
 <rect y="223" width="520" height="10" fill="#df894b"/>
 <path fill="${accent}" d="M180 161H340L383 247H137Z"/>
 <path stroke="#ffda84" d="M151 241L188 165H332L369 241M161 230H359"/>
 <g transform="translate(65 188) scale(.92)">${shelf[prop==='plants'?'fruit':'plants']}</g>
 <g transform="translate(398 190) scale(.86)">${shelf[prop==='tools'?'books':'tools']}</g>
 <ellipse cx="260" cy="199" rx="64" ry="10" fill="#4c251c" opacity=".28" stroke="none"/>
 ${project&&step?`<g transform="translate(196 80) scale(1.6)">${assembled(project,step)}</g>`:
 '<path fill="#fff3c7" d="M197 170Q231 157 260 169Q289 157 323 170L336 199Q293 188 260 203Q227 188 184 199Z"/><path d="M260 169V201M210 175H241M205 183H237M278 175H309M281 183H314" stroke="#b78956"/>'}
 </svg>`;
}
