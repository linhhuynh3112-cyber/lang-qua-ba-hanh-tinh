// Local coordinates are shared by the tailor's swatches and the worn layers.
const shapes=[
 ['M7 50Q11 44 20 43Q25 13 48 13Q69 14 76 42Q92 45 94 51Q62 62 7 52Z','M14 51Q8 38 20 24Q31 10 61 13Q86 17 88 43L80 51Q52 37 18 57Z','M15 52Q18 19 44 10L51 4L56 12Q82 23 86 51Q50 43 15 54Z'],
 ['M8 29L27 18Q49 43 69 18L86 30L96 81Q73 89 54 75L46 82Q26 88 5 79Z','M9 26Q37 43 81 18L90 33L64 50L80 72L64 87L47 52Q22 53 8 39Z','M4 73Q7 38 26 23Q42 34 50 45Q62 32 72 22Q91 35 97 74L91 83H8Z'],
 ['M47 85L5 36Q39 -4 93 24L54 81L56 91L50 94Z','M38 11Q48 0 60 11L60 18Q94 29 81 62Q77 77 58 79L58 88H45L44 78Q17 73 16 49Q14 29 38 18Z','M25 38Q26 5 50 5Q73 6 76 38L83 40L88 82Q54 96 14 82L20 40ZM34 37H67Q65 14 50 14Q35 15 34 37Z']
];
const seams=[['M19 43Q48 32 76 42','M19 43Q34 20 64 19M40 44Q58 26 80 26','M20 46Q45 30 80 45'],['M27 20L47 55L50 75M69 20L50 52','M12 33Q44 52 83 25M61 54L70 74','M26 24Q27 46 46 53L50 45L55 54Q71 46 72 23'],['M15 35L50 77L33 22M50 77L58 19M50 77L79 23','M39 19Q27 48 43 74M59 19Q73 48 57 75M37 18H62M41 79H62','M20 49Q49 69 82 48M22 77Q50 85 81 75']];
const motifs=['M0-6Q2-10 5-7L5-3Q11-4 10 1L6 4Q8 10 3 10L0 6Q-4 12-7 8L-5 3Q-12 2-8-3L-3-3Z','M6-9A10 10 0 1 0 8 7Q-4 7 6-9Z','M-8 8Q-10-7 9-9Q9 6-8 8Z','M0-10L3-3L10 0L3 3L0 10L-3 3L-10 0L-3-3Z'];
let paintId=0;
export function garment(item,overlay=false){
 const key='fabric-'+(++paintId);
 const {slot,style,ink,trim,motif}=item;
 const at=[[52,30],[36,55],[52,44]][slot];
 return `<svg aria-hidden="true" class="garment ${overlay?'worn worn-'+slot:''}" viewBox="0 0 100 100"><defs><linearGradient id="${key}" x2=".85" y2="1" gradientUnits="objectBoundingBox"><stop stop-color="${trim}"/><stop offset=".27" stop-color="${ink}"/><stop offset=".73" stop-color="${ink}"/><stop offset="1" stop-color="#72573f"/></linearGradient><pattern id="${key}-weave" width="6" height="6" patternUnits="userSpaceOnUse"><path d="M1 2l2-1M4 5l1-.4" stroke="${trim}" opacity=".34" stroke-width=".7"/></pattern></defs><path d="${shapes[slot][style]}" fill="url(#${key})" fill-rule="evenodd" stroke="#614931" stroke-width="2.4" stroke-linejoin="round"/><path d="${shapes[slot][style]}" fill-rule="evenodd" fill="url(#${key}-weave)"/><path d="${seams[slot][style]}" fill="none" stroke="${trim}" stroke-width="2.5" stroke-linecap="round"/><path d="${motifs[motif]}" transform="translate(${at}) scale(.68)" fill="${trim}"/></svg>`;
}

const outlines=new Map();
function outline(d){
 if(!outlines.has(d))outlines.set(d,new Path2D(d));
 return outlines.get(d);
}
export function paintGarment(c,item,x,y,w,h){
 const {slot,style,ink,trim,motif}=item,shape=outline(shapes[slot][style]);
 c.save();c.translate(x,y);c.scale(w/100,h/100);
 c.fillStyle=ink;c.fill(shape,'evenodd');c.strokeStyle='#614931';c.lineWidth=2.4;c.stroke(shape);
 c.strokeStyle=trim;c.lineWidth=3;c.stroke(outline(seams[slot][style]));
 const [mx,my]=[[52,30],[36,55],[52,44]][slot];c.translate(mx,my);c.scale(.75,.75);
 c.fillStyle=trim;c.fill(outline(motifs[motif]));c.restore();
}
