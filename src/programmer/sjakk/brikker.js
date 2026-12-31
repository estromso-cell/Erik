// Eigne brikker. Same omriss for begge fargar.
const shapes = {
 p:'<path d="M30 80 Q30 66 40 58L42 49A16 16 0 1 1 58 49L60 58Q70 66 70 80Z"/><path d="M37 53H63"/>',
 r:'<path d="M26 80L32 43 22 35V16H34V26H44V16H56V26H66V16H78V35L68 43 74 80Z"/><path d="M26 36H74M32 44H68M28 70H72"/>',
 n:'<path d="M26 80Q27 64 46 49L48 42 28 54Q19 59 14 46L34 20 33 10 47 16Q83 18 79 80Z"/><path d="M48 16Q69 31 65 57M34 33L39 31M22 46L23 45"/>',
 b:'<circle cx="50" cy="15" r="6"/><path d="M24 80Q42 71 39 59Q17 45 50 20Q83 45 61 59Q58 71 76 80Z"/><path d="M35 60H65M37 67H63M41 31L52 44"/>',
 q:'<path d="M26 80L13 31 35 52 30 22 45 47 50 15 55 47 70 22 65 52 87 31 74 80Z"/><path d="M24 64Q50 55 76 64M26 71Q50 62 74 71"/>'+[[13,30],[30,22],[50,15],[70,22],[87,30]].map(([x,y])=>'<circle cx="'+x+'" cy="'+y+'" r="5"/>').join(''),
 k:'<path d="M50 8V30M40 16H60"/><path d="M26 80L25 63C-4 37 30 23 44 44Q35 26 50 25Q65 26 56 44C70 23 104 37 75 63L74 80Z"/><path d="M44 44L50 58 56 44M25 63Q50 55 75 63M26 71Q50 63 74 71"/>'
}
export function piece({type,color}){
 const white=color==='w', base=type==='p'?26:19
 const body=shapes[type]+'<path d="M'+base+' 88Q'+base+' 77 '+(base+6)+' 77H'+(94-base)+'Q'+(100-base)+' 77 '+(100-base)+' 88Z"/>'
 const fill=white?'#fffdf7':'#172239'
 return '<svg viewBox="0 0 100 100" aria-hidden="true" stroke-linejoin="round" stroke-linecap="round" fill="'+fill+'"><g stroke="#111b2f" stroke-width="5">'+body+'</g><g stroke="'+(white?'#172239':'#c1cde0')+'" stroke-width="'+(white?3.7:1.6)+'">'+body+'</g></svg>'
}
