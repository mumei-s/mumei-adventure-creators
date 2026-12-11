if(new URLSearchParams(location.search).get('demo')==='1')(()=>{
'use strict';
const clone=x=>JSON.parse(JSON.stringify(x));
let demoSettings={title:$('brand').textContent,headline:$('headline').textContent,description:$('description').textContent,requirements:'同期・先輩サポーターの参加を歓迎します。',official_name:'',announcement:'',theme:'purple',section_order:'maker,join,directory',host_link:$('hostLink').href,hero_url:'',join_url:'',maker_url:'',mako_embed_url:'https://mumei-s.github.io/mumei-adventure-creators/halloween-exhibition/autumn-suki-exhibit/news/',magazine_embed_url:'https://mumei-s.github.io/mumei-adventure-creators/halloween/project-directory.html#pp-operated-magazines',site_options:clone(siteDefaults)};
let demoRows=[],demoAdmins=[{note_id:'ss_yr',role:'owner'},{note_id:'demo_organizer_1',role:'organizer'},{note_id:'demo_organizer_2',role:'organizer'}];
const makeMember=(id,name,approved,role)=>({note_id:id,display_name:name,approved,participation_role:role,generation_name:'',article_1:null,article_2:null,created_at:'2026-12-11T00:00:00Z'});
demoRows=[{...makeMember('ss_yr','無名S note',true,'support'),article_1:'https://note.com/ss_yr/n/n60c07768f8e0',sample_article_title:'『スキのお釣り、出すぎました。』',sample_profile_image:'https://assets.st-note.com/production/uploads/images/255342149/d492f1dc65f895a462e4c7b5e87d16f4.jpg?quality=90&width=480',sample_profile_description:'医療・福祉・子育てなどを中心に活動する支援型noter。',sample_article_image:'https://assets.st-note.com/production/uploads/images/337095980/rectangle_large_type_2_6be2a9a753f509975a2bfc6131bd7576.png?width=320'}];
let selectedId='',gateOpen=false,lastRoute='home';const demoPasswords=new Map([['ss_yr','demo1234']]);
const gate=$('previewGate');
function sampleStatus(msg){text('adminStatus','お試し：'+msg+'（本番には保存されません）')}
function localSettings(){settings=clone(demoSettings);applySettings(settings);const form=$('settingsForm');for(const el of form.elements)if(el.name&&Object.hasOwn(settings,el.name))el.value=settings[el.name]??'';fillExtraEditor(settings)}
function localDirectory(){entries=clone(demoRows.filter(x=>x.approved));adminEntries=clone(demoRows);render();if(adminRole)renderAdmin()}
loadSettings=async()=>localSettings();
loadDirectory=async()=>localDirectory();
loadIdentity=async()=>{if(adminRole==='owner')await loadOwners()};
refreshRole=async()=>{};
adminApi=async(action,data={})=>{
 if(!gateOpen)throw Error('管理室の入口を開いてください。');
 if(action==='role')return {role:'owner'};
 if(action==='settings'){demoSettings={...demoSettings,...clone(data)};return {ok:true}}
 if(action==='members')return clone(demoRows.slice(data.offset||0,(data.offset||0)+500));
 if(action==='member_update'){const row=demoRows.find(x=>x.note_id===data.note_id);if(!row)return {ok:false};Object.assign(row,clone(data));return {ok:true}}
 if(action==='member_delete'){demoPasswords.delete(data.note_id);demoRows=demoRows.filter(x=>x.note_id!==data.note_id);if(selectedId===data.note_id)selectedId='';return {ok:true}}
 if(action==='reset_password'){const ok=demoRows.some(x=>x.note_id===data.note_id);if(ok&&data.new_password)demoPasswords.set(data.note_id,data.new_password);return {ok}};
 if(action==='owners')return clone(demoAdmins);
 if(action==='owner_remove'){demoAdmins=demoAdmins.filter(x=>x.role==='owner'||x.note_id!==data.note_id);return {ok:true}}
 if(action==='owner_add'){if(demoAdmins.length>=3||demoAdmins.some(x=>x.note_id===data.note_id))return {ok:false};demoAdmins.push({note_id:data.note_id,role:'organizer'});return {ok:true}}
 throw Error('お試し対象外です。');
};
const sections=['account','join','directory','maker','support','related','admin'];
function route(){let target=location.hash.slice(1)||'home';if(target==='admin-login')target='admin';if(target==='makoBlock'||target==='magazineBlock')target='related';if(target==='activate')target='account';if(target==='admin'&&!gateOpen){target=lastRoute==='admin'?'home':lastRoute;$('previewPass').value='';text('previewGateStatus','');if(!gate.open)gate.showModal()}if(!sections.includes(target))target='home';lastRoute=target;$('portalHome').hidden=target!=='home';document.querySelector('.hero').hidden=target!=='home';$('backHome').hidden=target==='home';$('announce').classList.toggle('not-home',target!=='home');for(const id of sections)$(id).hidden=id!==target&&!(id==='maker'&&target==='home');if(target==='maker')$('makerPocket').open=true;else if(target==='home')$('makerPocket').open=false;window.scrollTo(0,0)}
function memberUI(){const row=demoRows.find(x=>x.note_id===selectedId);own=row||null;$('noteid').readOnly=!!row;$('leave').hidden=!row;$('saveMember').textContent=row?'変更を保存する':'お試し登録';$('joinHeading').textContent=row?'登録内容・紹介記事の編集':'自分で名簿に登録';$('join').classList.toggle('member-editing',!!row);$('finishMemberEdit').hidden=!row;text('myStatus',row?'お試し登録済み｜紹介記事を編集できます。':'見本用のパスワードを設定して登録を試せます。');$('existingMemberLink').hidden=!!row;$('newPasswordFields').hidden=!!row;for(const id of ['newPassword','newPasswordConfirm']){$(id).required=!row;$(id).disabled=!!row}$('issuedBox').hidden=true;$('codeLoginBox').hidden=!!row;$('signedIn').hidden=!row;text('loginName',row?row.display_name:'');if(row)fillOwn()}
$('demoNotice').hidden=false;$('demoReset').onclick=()=>location.reload();
$('activationDetails').hidden=true;$('codeHelp').textContent='見本では実際のパスワードを使わず、任意の見本用パスワードを設定してください。見本の無名S noteは note ID：ss_yr、パスワード：demo1234 で編集できます。';$('account').querySelector('p.muted').textContent='見本の無名S note：note ID は ss_yr、パスワードは demo1234。変更はこのページ内だけです。';$('agree').parentElement.lastChild.textContent='お試しデータの表示に同意する';$('registration').querySelector('p.muted').textContent='紹介記事は1本。入力内容はこのページ内のみで使用します。';
document.querySelector('nav a[href="#account"]').textContent='ログイン';
$('admin').querySelector('p.muted').textContent='共有用のお試し管理画面です。操作は公開データに反映されません。';
$('adminStatus').nextElementSibling.textContent='お試しモード：設定、参加者、管理者の追加・解除を確認できます。実際の権限やパスワードは変更されません。';
$('saveSettings').textContent='お試し設定を反映';
$('settingsForm').addEventListener('submit',()=>{setTimeout(()=>{if($('adminStatus').textContent==='公開設定を保存しました。')sampleStatus('設定を反映しました。')},50)});
$('codeLoginForm').onsubmit=e=>{e.preventDefault();const id=normalizeId($('codeNoteId').value),p=$('codeInput').value;if(demoPasswords.get(id)!==p||!demoRows.some(x=>x.note_id===id)){text('authStatus','見本のIDまたはパスワードが違います。');return}selectedId=id;$('codeInput').value='';memberUI();location.hash='join';text('result','見本の紹介記事を編集できます。')};
$('logout').onclick=()=>{selectedId='';own=null;$('registration').reset();memberUI();updateArticlePreviews();text('authStatus','見本の編集を終了しました。')};
$('registration').onsubmit=e=>{e.preventDefault();try{const id=normalizeId($('noteid').value);const d=memberData(id,$('name').value,$('role').value,$('proposal').value,$('url1').value);let row=demoRows.find(x=>x.note_id===id);if(row&&id!==selectedId)throw Error('見本名簿に登録済みです。パスワードで編集してください。');if(row){if(row.article_1!==d.article_1){delete row.sample_article_title;delete row.sample_article_image;}Object.assign(row,d)}else{const p=checkPassword($('newPassword').value,$('newPasswordConfirm').value);demoPasswords.set(id,p);row={...makeMember(id,d.display_name,false,d.participation_role),...d};demoRows.push(row)}selectedId=id;$('newPassword').value='';$('newPasswordConfirm').value='';memberUI();localDirectory();text('result','お試し登録・更新しました。本番には保存されません。')}catch(x){text('result',err(x))}};
$('leave').onclick=()=>{if(!selectedId||!confirm('お試し登録を取り消しますか？'))return;demoRows=demoRows.filter(x=>x.note_id!==selectedId);demoPasswords.delete(selectedId);selectedId='';own=null;$('registration').reset();memberUI();updateArticlePreviews();localDirectory();text('result','お試し登録を取り消しました。')};
const cancel=()=>{if(gate.open)gate.close();history.replaceState(null,'','#'+lastRoute);route()};
$('previewCancel').onclick=cancel;gate.addEventListener('cancel',e=>{e.preventDefault();cancel()});
$('previewGateForm').onsubmit=e=>{e.preventDefault();if($('previewPass').value!=='0000'){text('previewGateStatus','パスコードが違います。');return}gateOpen=true;adminRole='owner';gate.close();$('ownerTab').hidden=false;localSettings();localDirectory();loadOwners();sampleStatus('管理室を開きました。');route()};
document.querySelector('.main-menu a[href="#maker"]').addEventListener('click',()=>$('makerPocket').open=true);window.addEventListener('hashchange',route);
memberUI();localSettings();localDirectory();route();
text('connection','共有用お試しモード｜本番の登録・変更は行いません。');
})()