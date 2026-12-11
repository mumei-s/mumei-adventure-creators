import assert from 'node:assert/strict';
import fs from 'node:fs';
const app=fs.readFileSync('halloween-exhibition/autumn-suki-exhibit/app.js','utf8');
const match=app.match(/const BASE='([^']+)', KEY='([^']+)'/);assert.ok(match,'public endpoint');
const [,base,key]=match;
const headers={apikey:key,'Content-Type':'application/json',Origin:'https://mumei-s.github.io'};
const query=new URL(base+'/functions/v1/golden2026-note-card');
query.searchParams.set('id','ss_yr');query.searchParams.set('article','https://note.com/ss_yr/n/n60c07768f8e0');
let r=await fetch(query,{headers,signal:AbortSignal.timeout(20000)});assert.equal(r.status,200,'note metadata HTTP status');const card=await r.json();
console.log('portal metadata:',{profileUrl:card.profileUrl,profileTitle:!!card.profile?.title,profileImage:!!card.profile?.image,profileDescription:!!card.profile?.description,articleTitle:!!card.article?.title,articleImage:!!card.article?.image});
assert.equal(card.profileUrl,'https://note.com/ss_yr/portal');
assert.ok(card.profile?.title&&card.profile?.image,'actual note profile metadata missing');
assert.ok(card.article?.title&&card.article?.image,'actual article metadata missing');
async function auth(action,fields){const r=await fetch(base+'/functions/v1/golden2026-auth',{method:'POST',headers,body:JSON.stringify({action,note_id:'ss_yr',...fields}),signal:AbortSignal.timeout(30000)});return {status:r.status,body:await r.json()}}
const ch=await auth('start',{});assert.equal(ch.status,200,'challenge endpoint');assert.match(ch.body.proof,/^WK-[A-F0-9]{16}$/);assert.match(ch.body.challenge_token,/^[0-9a-f]{64}$/);
const reject=await auth('verify',{token:ch.body.challenge_token,passcode:'000000'});console.log('profile verification negative test:',reject.status,reject.body.error);assert.equal(reject.body.error,'profile_code_missing','actual note profile lookup or verification failed');
console.log('Production metadata and verification endpoint passed');