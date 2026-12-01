export type CubieCube = { cp:number[]; co:number[]; ep:number[]; eo:number[] };
const cf=[[8,9,20],[6,18,38],[0,36,47],[2,45,11],[29,26,15],[27,44,24],[33,53,42],[35,17,51]], cc=[['U','R','F'],['U','F','L'],['U','L','B'],['U','B','R'],['D','F','R'],['D','L','F'],['D','B','L'],['D','R','B']];
const ef=[[5,10],[7,19],[3,37],[1,46],[32,16],[28,25],[30,43],[34,52],[23,12],[21,41],[50,39],[48,14]], ec=[['U','R'],['U','F'],['U','L'],['U','B'],['D','R'],['D','F'],['D','L'],['D','B'],['F','R'],['F','L'],['B','L'],['B','R']];
type Turn={cp:number[];co:number[];ep:number[];eo:number[]};
const turns:Turn[]=[
{cp:[3,0,1,2,4,5,6,7],co:[0,0,0,0,0,0,0,0],ep:[3,0,1,2,4,5,6,7,8,9,10,11],eo:Array(12).fill(0)},
{cp:[4,1,2,0,7,5,6,3],co:[2,0,0,1,1,0,0,2],ep:[8,1,2,3,11,5,6,7,4,9,10,0],eo:Array(12).fill(0)},
{cp:[1,5,2,3,0,4,6,7],co:[1,2,0,0,2,1,0,0],ep:[0,9,2,3,4,8,6,7,1,5,10,11],eo:[0,1,0,0,0,1,0,0,1,1,0,0]},
{cp:[0,1,2,3,5,6,7,4],co:Array(8).fill(0),ep:[0,1,2,3,5,6,7,4,8,9,10,11],eo:Array(12).fill(0)},
{cp:[0,2,6,3,4,1,5,7],co:[0,1,2,0,0,2,1,0],ep:[0,1,10,3,4,5,9,7,8,2,6,11],eo:Array(12).fill(0)},
{cp:[0,1,3,7,4,5,2,6],co:[0,0,1,2,0,0,2,1],ep:[0,1,2,11,4,5,6,10,8,9,3,7],eo:[0,0,0,1,0,0,0,1,0,0,1,1]}];
export function parseFacelets(s:string):CubieCube|null {
if(s.length!==54||!/^[URFDLB]{54}$/.test(s))return null;
for(let f=0;f<6;f++){if(s[f*9+4]!=='URFDLB'[f])return null;let n=0;for(const c of s)if(c==='URFDLB'[f])n++;if(n!==9)return null;}
const cp=Array(8).fill(-1),co=Array(8).fill(0),ep=Array(12).fill(-1),eo=Array(12).fill(0);
for(let p=0;p<8;p++){let o=0;while(o<3&&s[cf[p][o]]!=='U'&&s[cf[p][o]]!=='D')o++;if(o===3)return null;const a=s[cf[p][(o+1)%3]],b=s[cf[p][(o+2)%3]],c=cc.findIndex(x=>x[1]===a&&x[2]===b);if(c<0||cp.includes(c))return null;cp[p]=c;co[p]=o;}
for(let p=0;p<12;p++){const a=s[ef[p][0]],b=s[ef[p][1]];let c=ec.findIndex(x=>x[0]===a&&x[1]===b),o=0;if(c<0){c=ec.findIndex(x=>x[0]===b&&x[1]===a);o=1;}if(c<0||ep.includes(c))return null;ep[p]=c;eo[p]=o;}
if(co.reduce((a,b)=>a+b,0)%3||eo.reduce((a,b)=>a+b,0)%2||parity(cp)!==parity(ep))return null;return{cp,co,ep,eo};}
function parity(p:number[]):number{let n=0;for(let i=0;i<p.length;i++)for(let j=i+1;j<p.length;j++)if(p[i]>p[j])n++;return n%2;}
export function applyMove(c:CubieCube,face:number,power:number):CubieCube{
if(!Number.isInteger(face)||face<0||face>5||!Number.isInteger(power)||power<0||power>2)throw new RangeError('Invalid face or power');let o={cp:c.cp.slice(),co:c.co.slice(),ep:c.ep.slice(),eo:c.eo.slice()};
for(let n=0;n<=power;n++){const t=turns[face];o={cp:t.cp.map(i=>o.cp[i]),co:t.cp.map((i,p)=>(o.co[i]+t.co[p])%3),ep:t.ep.map(i=>o.ep[i]),eo:t.ep.map((i,p)=>(o.eo[i]+t.eo[p])%2)};}return o;}
export function isSolved(c:CubieCube):boolean{return c.cp.every((v,i)=>v===i)&&c.co.every(v=>v===0)&&c.ep.every((v,i)=>v===i)&&c.eo.every(v=>v===0);}
export function moveName(m:number):string{if(!Number.isInteger(m)||m<0||m>17)throw new RangeError('Invalid move');return 'URFDLB'[Math.floor(m/3)]+['','2',"'"][m%3];}
