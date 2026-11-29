import { normalize, resolveTerms } from './game.js';
import type { Answer } from './game.js';

export type FunQuestion={id:string;category:string;prompt:string;rule:string;answers:Answer[]};
function make(id:string,category:string,prompt:string,rows:[string,number,string?][]):FunQuestion{
  return {id,category,prompt,rule:'Any real attempt earns 15 m. Unexpected curated answers fly farther. Matching a friend splits the lift.',answers:rows.map(([label,points,aliases])=>({id:normalize(label),label,points,aliases:aliases?.split('|')}))};
}
export const funQuestions:FunQuestion[]=[
  make('moon-bag','MOON BAG','Name something ridiculous you would pack for a trip to the Moon.',[
    ['Toothbrush',25],['Snacks',25],['Phone',25],['Camera',30],['Sunglasses',35],['Pillow',40],['Plant',45],['Umbrella',55],['Bicycle',60],['Skateboard',70],['Kite',80],['Rubber duck',90],['Disco ball',100],
  ]),
  make('tiny-kingdom','TINY KINGDOM','Name an animal you would elect mayor of a tiny town.',[
    ['Dog',25],['Cat',25],['Horse',30],['Owl',40],['Fox',45],['Penguin',50],['Duck',55],['Otter',65],['Capybara',70],['Raccoon',80],['Axolotl',90],['Platypus',100],
  ]),
  make('escape-plan','ESCAPE PLAN','Name something you would use to escape a castle without a door.',[
    ['Rope',25],['Ladder',25],['Window',25],['Tunnel',35],['Horse',40],['Balloon',55],['Catapult',65],['Dragon',75],['Giant bird',85],['Teleportation',100,'teleport'],
  ]),
  make('weird-pet','WEIRD PET','Name an everyday object that would make a surprisingly good pet.',[
    ['Lamp',25],['Pillow',30],['Rock',35],['Spoon',40],['Vacuum cleaner',50,'vacuum'],['Toaster',60],['Cactus',70],['Rubber duck',80],['Roomba',90,'robot vacuum'],['Traffic cone',100],
  ]),
  make('secret-talent','SECRET TALENT','Name a skill a superhero would be embarrassed to reveal.',[
    ['Cooking',25],['Singing',30],['Dancing',35],['Knitting',45],['Juggling',50],['Whistling',60],['Origami',70],['Speed knitting',85],['Talking to pigeons',100],
  ]),
  make('cloud-cafe','CLOUD CAFÉ','Name something you should never serve at a café in the clouds.',[
    ['Soup',25],['Coffee',25],['Ice cream',30],['Spaghetti',40],['Hot sauce',50],['Watermelon',60],['Fondue',70],['Popcorn',80],['Bubble tea',90],['A whole wedding cake',100,'wedding cake'],
  ]),
  make('lost-in-time','TIME MACHINE','Name something you would show a medieval knight to confuse them.',[
    ['Phone',25],['Car',25],['Television',30,'tv'],['Airplane',40],['Microwave',50],['Electric toothbrush',65],['Drone',70],['3D printer',85],['Selfie stick',95],['QR code',100],
  ]),
  make('final-lift','FINAL LIFT','Name one thing that could carry your whole team into the sky.',[
    ['Airplane',25],['Helicopter',30],['Rocket',35],['Hot air balloon',45,'balloon'],['Dragon',55],['Giant bird',60],['Flying carpet',70],['Jetpack',75],['Cloud',85],['A million balloons',100,'million balloons'],
  ]),
];

export type FunVerdict={raw:string;canonical:string|null;points:number;base:number;matches:number;corrected:boolean;message:string};
export function scoreFun(question:FunQuestion,rawAnswers:readonly string[]):FunVerdict[]{
  const resolved=rawAnswers.map(raw=>resolveTerms(question.answers,raw));
  const counts=new Map<string,number>();for(const match of resolved)if(match)counts.set(match.answer.id,(counts.get(match.answer.id)??0)+1);
  return rawAnswers.map((raw,index)=>{
    const match=resolved[index];if(!raw.trim())return {raw,canonical:null,points:0,base:0,matches:0,corrected:false,message:'No answer entered.'};
    if(!match)return {raw,canonical:null,points:15,base:15,matches:1,corrected:false,message:'Imagination lift. This answer has no curated bonus yet.'};
    const base=match.answer.points!,matches=counts.get(match.answer.id)!;
    const points=Math.max(15,Math.floor(base/matches));
    return {raw,canonical:match.answer.label,points,base,matches,corrected:match.corrected,message:matches>1?`Shared answer: ${base} m split between ${matches} players.`:match.corrected?'Spelling corrected quietly. Rare idea bonus!':'Unique idea bonus!'};
  });
}
