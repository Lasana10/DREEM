import type {QuestionDraft} from "./questionBank";

export const topics = [
  ["Equal groups", "Groupes égaux"],
  ["Sharing", "Partage équitable"],
  ["Find a detail", "Repérer un détail"],
  ["Explain a cause", "Expliquer une cause"],
] as const;

const stories = [
  ["Awa", "books", "livres", "rain", "pluie"],
  ["Eric", "notebooks", "cahiers", "dust", "poussière"],
  ["Marie", "drawings", "dessins", "rain", "pluie"],
  ["Ali", "maps", "cartes", "dust", "poussière"],
] as const;

export function practice(outcomeId:string, language:QuestionDraft["language"], topic:number, variant:number, level:number):QuestionDraft {
  if(!outcomeId.trim() || ![topic,variant,level].every(Number.isInteger) ||
    topic<0 || topic>=topics.length || variant<0 || variant>11 || level<0 || level>3) throw new RangeError("Invalid practice selection");
  const fr=language==="fr";
  const groups=2+variant%4+level;
  const each=2+Math.floor(variant/4)+level*3;
  const total=groups*each;
  const [who,en,noun,weather,reason]=stories[variant%4];
  const count=variant+2+level*12;
  const share=topic===1;
  const cause=topic===3;
  const answerKey=topic<2?String(share?each:total):cause?
    (fr?"Pour les protéger de la "+reason:"To protect them from the "+weather):String(count);
  let questionText:string, markingGuide:string;
  if(topic<2){
    const task=share?
      (fr?"Répartis "+total+" graines à parts égales dans "+groups+" pots. Combien par pot ?":"Share "+total+" seeds equally among "+groups+" pots. How many per pot?"):
      (fr?"Il y a "+groups+" pots de "+each+" graines chacun. Combien de graines en tout ?":"There are "+groups+" pots with "+each+" seeds each. How many seeds altogether?");
    questionText=task+(fr?" Montre ta démarche.":" Show your reasoning.");
    const model=share?total+" ÷ "+groups+" = "+each:Array(groups).fill(each).join(" + ")+" = "+total;
    markingGuide=(fr?"1 pt pour une représentation correcte ou un calcul équivalent, 1 pt pour le résultat. ":"1 mark for a correct model or equivalent calculation, 1 for the result. ")+model+". "+groups+" × "+each+" = "+total+".";
  } else {
    const story=fr?who+" range "+count+" "+noun+" dans une boîte pour les protéger de la "+reason+". ":
      who+" puts "+count+" "+en+" in a box to protect them from the "+weather+". ";
    questionText=story+(cause?(fr?"Pourquoi utiliser la boîte ?":"Why use the box?"):(fr?"Combien de "+noun+" sont dans la boîte ?":"How many "+en+" are in the box?"))+
      (fr?" Cite les mots qui le montrent.":" Quote the words that show this.");
    const clue=cause?answerKey:(count+" "+(fr?noun:en));
    markingGuide=(fr?"1 pt pour le sens correct, 1 pt pour l’indice « ":"1 mark for the correct meaning, 1 for the clue “")+clue+(fr?" ».":"”.");
  }
  return {outcomeId, language, difficulty:level===0?"foundation":level===1?"intermediate":"advanced",
    questionType:"short_answer",questionText,answerKey,markingGuide,choices:[],points:2,
    sourceReference:["DREEM practice v1",language,topic,level,variant].join("/")};
}
