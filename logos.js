// Invented firm logos, drawn in code. None of these is a real company's mark.
// Agencies get a symbol from the first word of their name, networks one from what they do.
(function(){
const W='fill="#fff"', L='fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"';
const petals=(n,rx,ry,off)=>Array.from({length:n},(_,i)=>`<ellipse cx="32" cy="${32-off}" rx="${rx}" ry="${ry}" ${W} transform="rotate(${i*360/n} 32 32)"/>`).join('');
const core=(r,c)=>`<circle cx="32" cy="32" r="${r}" fill="${c}"/>`;
const AGENCY={
 Pepper:['#2b2d33',`<circle cx="24" cy="38" r="8" ${W}/><circle cx="41" cy="38" r="8" ${W}/><circle cx="32.5" cy="23" r="8" ${W}/>`],
 Lantern:['#c2571a',`<path d="M26 14h12M22 21h20l3 22H19z" ${L}/><circle cx="32" cy="33" r="4.5" ${W}/>`],
 Teal:['#0f7c80',`<path d="M12 27q10-10 20 0t20 0M12 41q10-10 20 0t20 0" ${L}/>`],
 Jacaranda:['#6a4fb0',petals(5,7,10,11)+core(5,'#6a4fb0')],
 Banyan:['#2f6b3f',`<circle cx="22" cy="27" r="10" ${W}/><circle cx="42" cy="27" r="10" ${W}/><circle cx="32" cy="21" r="10" ${W}/><path d="M32 30v21M24 34v13M40 34v13" ${L}/>`],
 Marigold:['#d98a00',petals(10,4.5,9,13)+`<circle cx="32" cy="32" r="8" ${W}/>`],
 Granite:['#565b66',`<path d="M10 47l15-26 9 15 6-9 14 20z" ${W}/>`],
 Saffron:['#c8431f',`<path d="M32 50V34M32 34q-13-3-14-19M32 34q13-3 14-19M32 34V14" ${L}/>`],
 Sandal:['#9a6a3c',`<circle cx="32" cy="32" r="18" ${L}/><circle cx="32" cy="32" r="7" ${L}/>`],
 Copper:['#a8512f',`<path d="M46 22a18 18 0 1 0 0 20" ${L} style="stroke-width:8"/>`],
 Tamarind:['#7a3f22',`<path d="M16 22q3 26 32 24" ${L} style="stroke-width:13"/><circle cx="19" cy="29" r="2.5" fill="#7a3f22"/><circle cx="26" cy="39" r="2.5" fill="#7a3f22"/><circle cx="37" cy="45" r="2.5" fill="#7a3f22"/>`],
 Paper:['#3f6fb5',`<path d="M19 13h18l9 9v29H19z" ${W}/><path d="M37 13v9h9z" fill="#a9c3e8"/><path d="M25 32h15M25 40h10" stroke="#3f6fb5" stroke-width="4" stroke-linecap="round"/>`],
 Kite:['#c22f5b',`<path d="M36 10l14 16-18 16-10-20z" ${W}/><path d="M32 42q-10 1-9 7t-9 4" ${L} style="stroke-width:4"/>`],
 Monsoon:['#33618c',`<path d="M20 36a8.5 8.5 0 0 1 1-17 12 12 0 0 1 23 2 7.5 7.5 0 0 1 0 15z" ${W}/><path d="M23 43l-3 7M33 43l-3 7M43 43l-3 7" ${L} style="stroke-width:4"/>`],
 Neem:['#4b8b2b',`<path d="M14 50C12 24 26 13 50 14 51 38 40 52 14 50z" ${W}/><path d="M14 50L38 26" stroke="#4b8b2b" stroke-width="4" stroke-linecap="round"/>`],
 Gulmohar:['#cf3a2b',petals(5,9,9,12)+core(6,'#cf3a2b')],
 Indigo:['#343c9b',`<rect x="19" y="19" width="26" height="26" ${L}/><rect x="19" y="19" width="26" height="26" ${L} transform="rotate(45 32 32)"/>`],
 Raintree:['#23806a',`<path d="M12 33a20 18 0 0 1 40 0z" ${W}/><path d="M32 33v18" ${L}/><circle cx="20" cy="42" r="3" ${W}/><circle cx="44" cy="42" r="3" ${W}/>`]
};
const NETWORK={
 photo:`<circle cx="32" cy="34" r="8" ${L}/><path d="M13 22h9l4-6h12l4 6h9v26H13z" ${L}/>`,
 video:`<path d="M12 21h26v22H12zM38 30l13-8v20l-13-8" ${L}/>`,
 dj:`<path d="M25 45V18l21-4v27" ${L}/><circle cx="20" cy="45" r="6" ${W}/><circle cx="41" cy="41" r="6" ${W}/>`,
 coord:`<path d="M15 33l11 11 23-25" ${L} style="stroke-width:8"/>`,
 design:`<path d="M16 48l4-13 22-22 9 9-22 22z" ${L}/><path d="M36 19l9 9" ${L}/>`,
 print:`<path d="M20 26V14h24v12M20 44h-8V26h40v18h-8M20 38h24v13H20z" ${L}/>`,
 consult:`<path d="M12 15h40v26H31l-10 9v-9h-9z" ${L}/><path d="M22 28h20" ${L}/>`,
 arch:`<path d="M12 50V32a20 20 0 0 1 40 0v18M24 50V33a8 8 0 0 1 16 0v17" ${L}/>`
};
const AREA=['#1d5c4a','#2d4f86','#7b3f73','#8a4b1f','#3c5a2a','#5b4a9c','#8c2f3f','#2a6f86'];
window.FL_LOGO=(p,h)=>{const a=p.kind==='agency'&&AGENCY[p.name.split(' ')[0]];
  const [bg,art]=a||[AREA[h%AREA.length],NETWORK[p.prof]];
  return `<rect width="64" height="64" fill="${bg}"/><g transform="translate(32 32) scale(.86) translate(-32 -32)">${art}</g>`;};
})();
