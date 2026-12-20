'use strict';
// Independent portfolio fixture. No live integrations, no real people, no outreach.
// Reuses the existing engine; no duplicate implementation of scoring.
const R = require('../../engine/rubicon.cjs');
const fs = require('node:fs');
const path = require('node:path');
const W = 'assessfirst-independent-demo';
const offerId = 'talent-assessment';
const config = {
  $comment: 'Independent simulation inspired by public AssessFirst product description; all accounts, evidence, scores, reps and interactions are synthetic.',
  workspace: {id:W,name:'Independent demo · AssessFirst',companyName:'Fictional demo team',country:'FR',language:'fr',timezone:'Europe/Paris'},
  mode:'mock',runAt:'2026-12-21T07:00:00Z',ruleVersion:'1.0.0',
  weights:{opportunity:{icpFit:.45,personaFit:.25,intentTiming:.30},salesMatch:{offerExpertise:.55,industryExpertise:.30,taskPreference:.15},priority:{opportunity:.55,salesMatch:.30,dueBonus:15,overdueBonus:5,goalGapBonus:5},offerFit:{problem:.50,sector:.30,persona:.20}},
  thresholds:{minIcpFit:60,minOfferFit:50,minOfferExpertise:60,minOpportunityScore:45,maxContactsPerAccount:1,largeTeamThreshold:30,largeTeamContactCap:1,maxAttempts:3,attemptWindowDays:7,reactivationDays:90,firstBatchReviewSize:50},
  personaScores:{economic_buyer:90,decision_maker:85,champion:60,end_user:40,gatekeeper:20},
  signals:{maxAgeDays:120,weights:{hiring:20,expressed_interest:40,promised_follow_up:30}},
  schedule:{dayStart:'08:00',outboundStart:'09:00',dayEnd:'18:00',prospectingBlockMinutes:60,recoveryBlockMinutes:10,speechWordsPerSecond:3,durations:{callback:15,new_call:15,followup_email:10,prepare_meeting:20}},
  budget:{currency:'EUR',providers:{contact_extraction:{provider:'DISABLED-fixture',unitCents:100,balanceCents:0,expectedHitRate:0},mobile_enrichment:{provider:'DISABLED-fixture',unitCents:100,balanceCents:0,expectedHitRate:0}}},
  approvals:{accountReviewDone:true,approvedAccountIds:['a01','a02','a03','a04','a05','a10'],approvedQuoteIds:[]},
  dictionary:{ranks:{economic_buyer:['Directeur général'],decision_maker:['Directrice recrutement','Responsable recrutement']},exclude:[],excludeGeo:[],disabledRoles:[]},
  problemLabels:{evaluation_consistency:'Standardiser les évaluations des candidats'},
  offers:[{id:offerId,name:'Évaluation du potentiel des candidats',active:true,oneLiner:'Cette simulation illustre une solution d’évaluation de la personnalité, des motivations et du raisonnement.',meetingPurpose:'examiner vos critères d’évaluation et votre processus de recrutement',problemsSolved:['evaluation_consistency'],icpSectors:['staffing'],personas:['economic_buyer','decision_maker'],priceEUR:null,marginPct:null,salesCycleDays:null,complementary:[],socialProof:[],assets:[],objections:['Nous avons déjà un ATS.','Comment vérifier la pertinence des évaluations ?'],discoveryQuestions:['Quels critères sont utilisés pour évaluer les candidats ?','Comment mesurez-vous la qualité du recrutement ?']}],
  reps:[
    {id:'r-a',name:'Commercial A (fictif)',languages:['fr'],available:true,capacityMinutes:20,maxComplexity:3,offerExpertise:{[offerId]:95},industryExpertise:{staffing:90},taskPreferences:{followup_email:90},objectives:{qualifiedConversationsTarget:10,qualifiedConversationsDone:5}},
    {id:'r-b',name:'Commercial B (fictif)',languages:['fr'],available:true,capacityMinutes:30,maxComplexity:3,offerExpertise:{[offerId]:80},industryExpertise:{staffing:85},taskPreferences:{followup_email:75},objectives:{qualifiedConversationsTarget:10,qualifiedConversationsDone:4}}
  ]
};
// Ten DISTINCT fictional companies. ICP scores are human-style fixture inputs,
// not predictions. Simple rubric: sector 40 + size band 30 + repeated hiring 30.
// No real company or contact data is used; evidence URLs are reserved .example.
const cases=[
  ['a01','Cabinet Alpha (fictif)',40,30,30,'oui','Relance promise aujourd’hui','hiring'],
  ['a02','Cabinet Bravo (fictif)',40,30,25,'oui','Nouveau contact, signal de recrutement','hiring'],
  ['a03','Cabinet Charlie (fictif)',40,30,10,'oui','Nouveau contact, aucun signal récent',null],
  ['a04','Cabinet Delta (fictif)',40,20,20,'oui','Aucun décideur identifié',null],
  ['a05','Cabinet Echo (fictif)',40,20,15,'oui','Décideur connu, coordonnées absentes',null],
  ['a06','Cabinet Foxtrot (fictif)',40,15,10,'partiel','Activité mixte, validation requise',null],
  ['a07','Cabinet Golf (fictif)',null,null,null,'inconnu','Données insuffisantes',null],
  ['a08','Cabinet Hotel (fictif)',40,30,30,'oui','Concurrent fictif, exclusion',null],
  ['a09','Cabinet India (fictif)',40,5,5,'oui','Score ICP inférieur au seuil',null],
  ['a10','Cabinet Juliett (fictif)',40,30,25,'oui','Contact opposé à la prospection',null]
];
const accounts=cases.map(([id,name,sectorPts,sizePts,hiringPts,verdict,scenario,signal])=>{
  const source={id:'fixture-'+id,url:'https://'+id+'.example',checkedAt:'2026-12-20',synthetic:true};
  return {id,workspaceId:W,name,domain:source.url,sector:'staffing',location:'France (simulation)',customerType:'b2b',
    summary:id==='a07'?'inconnu':'Cabinet de recrutement B2B fictif',verdict,icpFit:sectorPts===null?null:sectorPts+sizePts+hiringPts,
    icpComponents:{sector:sectorPts,size:sizePts,recurringHiring:hiringPts},scenario,
    competitor:id==='a08',problems:['a01','a02','a05'].includes(id)?[{key:'evaluation_consistency',evidenceId:source.id}]:[],
    signals:signal?[{type:signal,date:'2026-12-18T07:00:00Z',label:'Signal généré pour le test',verified:true,sourceId:source.id}]:[],
    sources:id==='a07'?[]:[source]};
});
const contacts=['a01','a02','a03','a05','a10'].map((id,i)=>({
  id:'c'+id.slice(1),workspaceId:W,accountId:id,firstName:'Contact fictif',lastName:id.toUpperCase(),title:i===0?'Directeur général':'Directrice recrutement',
  profileUrl:'https://profiles.example/'+id,channel:id==='a05'?null:'email',email:id==='a05'?null:id+'@example.invalid',phone:null,optOut:id==='a10',complexity:1,
  sources:[{id:'fixture-'+id,url:'https://'+id+'.example',synthetic:true}],
  ...(id==='a01'?{ownerId:'r-a',followUp:{dueAt:'2026-12-21T09:00:00+01:00',channel:'email',offerId,promise:'envoyer un complément fictif',sourceId:'fixture-a01'},lastInteraction:{at:'2026-12-18T09:00:00+01:00',status:'Qualifié',summary:'Échange antérieur simulé'}}:{})
}));
const data={accounts,contacts,meetings:[],enrichmentLog:[]};
function exportRows(out, accounts, contacts) {
  return accounts.map(a=>{
    const action=out.actions.find(x=>x.accountId===a.id), match=out.offerMatches.find(x=>x.accountId===a.id);
    const assignment=out.assignments.find(x=>x.accountId===a.id);
    const quote=out.quotes.find(q=>q.targetIds.includes(a.id)||q.targetIds.includes(action?.contactId));
    const excluded=out.accounts.excluded.find(x=>x.id===a.id), validation=out.accounts.validation.find(x=>x.id===a.id);
    const lane=excluded?'excluded':validation?'review':'eligible';
    const contact=contacts.find(c=>c.accountId===a.id);
    return {synthetic:true,account_id:a.id,company:a.name,scenario:a.scenario,source:a.sources[0]?.url??null,icp_score:a.icpFit,icp_sector:a.icpComponents.sector,icp_size:a.icpComponents.size,icp_recurring_hiring:a.icpComponents.recurringHiring,
      lane,qualification_reason:excluded?.reason??validation?.reason??'approved_fixture',contact_role:contact?.title??null,
      offer_fit:match?.fits[0]?.score??null,missing_offer_evidence:(match?.fits[0]?.missing??[]).join("|"),opportunity_score:action?.opportunityScore??null,missing:(action?.missing??[]).join('|'),
      recommendation:action?.type??(quote?'identify_contact':excluded?'exclude':'manual_review'),
      reason:action?.reason??excluded?.reason??validation?.reason??quote?.state??'no_action',
      rep:assignment?.repName??null,priority:assignment?.priority??null,quote_state:quote?.state??null,human_review_required:true,approved_for_execution:false};
  });
}
function toCsv(rows) {
  const keys=Object.keys(rows[0]); const cell=v=>'"'+String(v??'').replace(/"/g,'""')+'"';
  return [keys.join(';'),...rows.map(r=>keys.map(k=>cell(r[k])).join(';'))].join('\n')+'\n';
}
function run() {
  const out=R.runDaily({config,data});
  const rows=exportRows(out,accounts,contacts);
  return {out,rows,csv:toCsv(rows)};
}
if(require.main===module){
  const destination=path.resolve(process.argv[2]||path.join(__dirname,'output'));fs.mkdirSync(destination,{recursive:true});
  const {out,rows,csv}=run();
  for(const [name,value] of Object.entries({'input.json':JSON.stringify({config,data},null,2),'decisions.json':JSON.stringify(out,null,2),'accounts.csv':csv,'roadmap.md':out.roadmapMarkdown}))fs.writeFileSync(path.join(destination,name),value);
  console.table(rows.map(({company,lane,icp_score,offer_fit,opportunity_score,recommendation,rep,quote_state})=>({company,lane,icp_score,offer_fit,opportunity_score,recommendation,rep,quote_state})));
  console.log(out.metrics,out.guarantees);
}
module.exports={config,data,run,exportRows,toCsv};
