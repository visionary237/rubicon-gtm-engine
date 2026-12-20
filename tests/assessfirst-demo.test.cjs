'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const {config,data,run}=require('../examples/assessfirst/demo.cjs');
test('AssessFirst fixture: 10 distinct accounts, all output rows traceable',()=>{
 const {out,rows,csv}=run();
 assert.equal(new Set(data.accounts.map(a=>a.id)).size,10);
 assert.equal(rows.length,10);
 assert.equal(out.accounts.eligible.length,6);
 assert.equal(out.accounts.validation.length,2);
 assert.equal(out.accounts.excluded.length,2);
 assert.equal(csv.trim().split('\n').length,11);
 assert(rows.every(r=>r.synthetic && r.human_review_required && !r.approved_for_execution));
});
test('AssessFirst fixture: promises, capacity, missing evidence and opt-out',()=>{
 const {out,rows}=run();
 assert.equal(out.assignments.length,3);
 assert.equal(out.assignments[0].accountId,'a01');
 assert.equal(out.assignments[0].priority,88.17);
 assert.equal(out.assignments.find(a=>a.accountId==='a03').repId,'r-b');
 assert.equal(rows.find(r=>r.account_id==='a03').missing_offer_evidence,'problem_evidence');
 assert.equal(rows.find(r=>r.account_id==='a10').recommendation,'do_not_contact');
 assert(!out.assignments.some(a=>a.accountId==='a10'));
});
test('AssessFirst fixture: zero external operations, no spending, deterministic output',()=>{
 const {out}=run();
 assert.equal(config.mode,'mock');
 assert.deepEqual(run(),run());
 assert(out.quotes.every(q=>!q.executionAllowed));
 assert(out.quotes.filter(q=>q.targets).every(q=>q.state==='insufficient_balance'));
 for(const k of ['externalCalls','externalWrites','spendCents','messagesSent'])assert.equal(out.guarantees[k],0);
});
