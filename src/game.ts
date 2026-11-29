export type Answer = { id: string; label: string; aliases?: string[]; points?: number; value?: number };
type Base = { id: string; category: string; prompt: string; instruction: string; fact: string; source: string; seconds: 20 };
export type Question = Base & (
  | { kind: 'gems'; answers: Answer[] }
  | { kind: 'bullseye'; target: number; unit: string; answers: Answer[] }
  | { kind: 'estimate'; reference: number; unit: string; tolerance: number }
);
export type Verdict = { status: 'scored' | 'unresolved' | 'skipped'; points: number; canonical?: string; explanation: string; corrected: boolean };

const nasaPlanets = 'https://science.nasa.gov/solar-system/planets/planet-sizes-and-locations-in-our-solar-system/';
const nasaMoon = 'https://science.nasa.gov/moon/by-the-numbers/';
const nasaDwarfs = 'https://science.nasa.gov/dwarf-planets/';
const iupac = 'https://iupac.org/what-we-do/periodic-table-of-elements/';
const planets: Answer[] = [
  ['Mercury',58],['Venus',108],['Earth',149.7],['Mars',227.9],['Jupiter',778],['Saturn',1400],['Uranus',2900],['Neptune',4500],
].map(([label,value]) => ({ id: String(label).toLowerCase(), label: String(label), value: Number(value) }));

export const questions: Question[] = [
  { id:'element-letter',kind:'gems',category:'Little things',prompt:'Name an element with a one-letter symbol.',instruction:'Any verified element scores. Less obvious ones climb higher.',seconds:20,source:iupac,fact:'Only fourteen element symbols are a single letter.',answers:[
    ['Hydrogen','H',25],['Carbon','C',25],['Oxygen','O',25],['Nitrogen','N',30],['Sulfur','S',40],['Phosphorus','P',45],['Boron','B',50],['Fluorine','F',55],['Potassium','K',65],['Vanadium','V',70],['Iodine','I',75],['Yttrium','Y',85],['Tungsten','W',95],['Uranium','U',100],
  ].map(([label,symbol,points])=>({id:String(symbol),label:String(label),aliases:[String(symbol)],points:Number(points)}))},
  { id:'moon-distance',kind:'estimate',category:'Space oddities',prompt:'How far away is the Moon on average?',instruction:'Estimate in kilometres. Closer guesses earn more, up to 100.',seconds:20,source:nasaMoon,fact:'The Moon is about 384,400 km from Earth on average.',reference:384400,unit:'km',tolerance:.55},
  { id:'planet-600',kind:'bullseye',category:'Solar system',prompt:'Name a planet about 600 million km from the Sun.',instruction:'Every real planet scores. Closest average distance wins 100.',seconds:20,source:nasaPlanets,fact:'Jupiter averages about 778 million km from the Sun.',target:600,unit:'million km',answers:planets},
  { id:'dwarf-planets',kind:'gems',category:'Far out',prompt:'Name a recognized dwarf planet.',instruction:'Every recognized dwarf planet scores. A less obvious name climbs higher.',seconds:20,source:nasaDwarfs,fact:'The five recognized dwarf planets are Ceres, Pluto, Haumea, Makemake and Eris.',answers:[
    ['Pluto',25],['Ceres',55],['Eris',70],['Haumea',85],['Makemake',100],
  ].map(([label,points])=>({id:String(label).toLowerCase(),label:String(label),points:Number(points)}))},
  { id:'moon-diameter',kind:'estimate',category:'Big or small?',prompt:'What is the Moon’s diameter?',instruction:'Estimate in kilometres. You get partial credit for a close guess.',seconds:20,source:'https://science.nasa.gov/wp-content/uploads/2024/01/62217main-moon-lithograph.pdf',fact:'The Moon is about 3,475 km across.',reference:3475,unit:'km',tolerance:.6},
  { id:'planet-200',kind:'bullseye',category:'Solar system',prompt:'Name a planet about 200 million km from the Sun.',instruction:'Every real planet scores. Closest average distance wins 100.',seconds:20,source:nasaPlanets,fact:'Mars averages about 227.9 million km from the Sun.',target:200,unit:'million km',answers:planets},
  { id:'ring-planets',kind:'gems',category:'Sky secrets',prompt:'Name a planet with rings.',instruction:'Any ringed planet scores. The less obvious rings are worth more.',seconds:20,source:'https://science.nasa.gov/learn/basics-of-space-flight/chapter1-2/',fact:'Jupiter, Saturn, Uranus and Neptune all have rings.',answers:[
    ['Saturn',25],['Jupiter',60],['Uranus',80],['Neptune',100],
  ].map(([label,points])=>({id:String(label).toLowerCase(),label:String(label),points:Number(points)}))},
  { id:'earth-year',kind:'estimate',category:'Everyday cosmos',prompt:'How many days does Earth take to orbit the Sun?',instruction:'Estimate in days. You can use a decimal.',seconds:20,source:'https://science.nasa.gov/earth/facts/',fact:'An Earth year lasts about 365.25 days.',reference:365.25,unit:'days',tolerance:.5},
];

export function normalize(raw: string) {
  return raw.normalize('NFKC').normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().replace(/[’‘]/g,"'").replace(/[^\p{L}\p{N}]+/gu,' ').trim().replace(/\s+/g,' ');
}

function distance(a:string,b:string) {
  const rows=Array.from({length:a.length+1},(_,i)=>Array.from({length:b.length+1},(_,j)=>i*j===0?i+j:0));
  for(let i=1;i<=a.length;i++) for(let j=1;j<=b.length;j++) {
    rows[i][j]=Math.min(rows[i-1][j]+1,rows[i][j-1]+1,rows[i-1][j-1]+Number(a[i-1]!==b[j-1]));
    if(i>1&&j>1&&a[i-1]===b[j-2]&&a[i-2]===b[j-1]) rows[i][j]=Math.min(rows[i][j],rows[i-2][j-2]+1);
  }
  return rows[a.length][b.length];
}

export function resolveTerms(answers:Answer[],raw:string) {
  const input=normalize(raw);
  const entries=answers.flatMap(answer=>[answer.label,...(answer.aliases??[])].map(term=>({answer,term:normalize(term)})));
  const exact=entries.find(entry=>entry.term===input);
  if(exact) return {answer:exact.answer,corrected:false};
  if(input.length<6) return null;
  const candidates=new Set(entries.filter(entry=>entry.term.length>=5&&distance(input,entry.term)===1).map(entry=>entry.answer));
  return candidates.size===1?{answer:[...candidates][0],corrected:true}:null;
}
export function resolve(question: Extract<Question,{answers:Answer[]}>,raw:string) { return resolveTerms(question.answers,raw); }

export function parseNumber(raw:string,unit:string) {
  const cleaned=raw.trim().toLowerCase().replace(/,/g,'').replace(/\s+/g,' ');
  const match=cleaned.match(/^([0-9]+(?:\.[0-9]+)?)\s*(km|kilometres?|kilometers?|miles?|mi|days?|d|million km)?$/);
  if(!match) return null;
  let value=Number(match[1]);
  const suffix=match[2]??'';
  if(!Number.isFinite(value)||value<0) return null;
  if(unit==='km'&&['mile','miles','mi'].includes(suffix)) value*=1.609344;
  if(unit==='million km'&&['km','kilometre','kilometres','kilometer','kilometers'].includes(suffix)) value/=1_000_000;
  if(unit==='days'&&suffix&&!['d','day','days'].includes(suffix)) return null;
  if(unit==='million km'&&['mile','miles','mi'].includes(suffix)) value*=1.609344/1_000_000;
  return value;
}

export function score(question:Question,raw:string):Verdict {
  if(!raw.trim()) return {status:'skipped',points:0,explanation:'You skipped this question.',corrected:false};
  if(question.kind==='estimate') {
    const value=parseNumber(raw,question.unit);
    if(value===null) return {status:'unresolved',points:0,explanation:`Enter a number in ${question.unit}.`,corrected:false};
    const error=Math.abs(value-question.reference)/question.reference;
    const points=Math.max(0,Math.round(100*(1-error/question.tolerance)));
    return {status:'scored',points,canonical:`${Number(value.toFixed(2))} ${question.unit}`,explanation:`Reference: ${question.reference.toLocaleString()} ${question.unit}. Your guess was ${Math.round(error*100)}% away.`,corrected:false};
  }
  const resolved=resolve(question,raw);
  if(!resolved) return {status:'unresolved',points:0,explanation:'Not in this prototype’s verified set. Try another answer.',corrected:false};
  const {answer,corrected}=resolved;
  const points=question.kind==='gems'?answer.points!:Math.max(25,Math.round(100-Math.abs(answer.value!-question.target)/question.target*100));
  return {status:'scored',points,canonical:answer.label,explanation:question.kind==='gems'?`${answer.label} earns an editorial ${points}-point tier.`:`${answer.label}: ${answer.value} ${question.unit} from the Sun, versus a ${question.target} ${question.unit} target.`,corrected};
}

export function validateContent(bank:Question[]) {
  if(bank.length!==8) throw new Error('A challenge needs exactly eight questions.');
  const ids=new Set<string>();
  for(const q of bank) {
    if(ids.has(q.id)||!q.prompt||!q.instruction||!q.source||q.seconds!==20) throw new Error(`Invalid question ${q.id}`);
    ids.add(q.id);
    if(q.kind!=='estimate') {
      if(!q.answers.length) throw new Error(`Empty answers ${q.id}`);
      const terms=new Set<string>();
      for(const answer of q.answers) {
        for(const term of [answer.label,...(answer.aliases??[])]) { const key=normalize(term);if(terms.has(key)) throw new Error(`Conflicting alias ${q.id}: ${term}`);terms.add(key); }
        if(q.kind==='gems'&&(answer.points===undefined||answer.points<25||answer.points>100)) throw new Error(`Invalid points ${q.id}`);
        if(q.kind==='bullseye'&&answer.value===undefined) throw new Error(`Missing value ${q.id}`);
      }
    } else if(q.reference<=0||q.tolerance<=0) throw new Error(`Invalid estimate ${q.id}`);
  }
}
validateContent(questions);
