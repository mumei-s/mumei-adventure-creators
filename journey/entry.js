// Shared by the main gate, the participation guide and the standalone panel.
// Typing never looks up an account. Only the explicit submit opens the tower.
const root=new URL('../',import.meta.url);
export const panelURL=new URL('journey/join.html',root).href;
const tower=new URL('tower/',root);
export function account(raw){
  let id=raw.normalize('NFKC').trim().toLowerCase();
  if(!id)return '';
  if(/^(?:https?:\/\/)?(?:www\.)?note\.com\//.test(id)){
    id=id.replace(/^(?:https?:\/\/)?(?:www\.)?note\.com\//,'').split(/[?#]/)[0].replace(/\/$/,'');
  }
  id=id.replace(/^@/,'');
  return /^[a-z0-9_]{1,32}$/.test(id) ? id : null;
}
export function entry(target,{primary=false,embed=false}={}){
  target.classList.add('joinDesk');
  target.innerHTML=`<div class="joinLead">
   <small>全世代のクリエイターへ</small>
   <h2>アバターと部屋をつくる</h2>
   <p>入居すると、あなたの記事が部屋の本棚に並び、訪れた人とコラボ絵を作れます。</p>
  </div>
  <form class="deskForm" autocomplete="off">
   <label>note ID またはプロフィールURL
    <input name="creator" spellcheck="false" autocapitalize="none" inputmode="url" maxlength="240" placeholder="例　note.com/あなたのID">
   </label>
   <small class="joinError" role="alert" hidden></small>
   <button class="deskSubmit" type="submit">入居用プロンプトを開く　→</button>
   <div class="deskMore"><span>この時点では未登録です</span><a class="twoFiles">画像が2枚ある方　›</a></div>
  </form>`;
  const form=target.querySelector('form'), field=form.elements.creator, error=form.querySelector('.joinError');
  if(primary)form.querySelector('button').id='makeAvatar';
  const two=form.querySelector('a');
  two.href=new URL('#prompt-import',tower).href;
  if(embed){two.target='_blank';two.rel='noopener noreferrer'}
  field.oninput=()=>{error.hidden=true;field.removeAttribute('aria-invalid')};
  form.onsubmit=e=>{
    e.preventDefault();
    const id=account(field.value);
    if(id===null){
      error.textContent='記事のURLではなく、note IDかプロフィールのURLを入力してください。';
      error.hidden=false;field.setAttribute('aria-invalid','true');field.focus();return;
    }
    const next=new URL('#prompt-play',tower);
    if(id)next.searchParams.set('creator',id);
    if(embed)window.open(next.href,'_blank','noopener,noreferrer');
    else location.assign(next.href);
  };
  return target;
}
export function sharing(target){
  target.className='joinShare';
  target.innerHTML='<summary>入居パネルを紹介する</summary><p>noteの記事には、入力画面に直接つながるURLを貼れます。Webサイトには入力欄ごと設置できます。</p><div><button type="button">note用URLをコピー</button><button type="button">埋め込みコードをコピー</button></div><textarea readonly rows="3" aria-label="紹介用のリンクまたはコード" hidden></textarea><output role="status"></output>';
  const values=[panelURL,'<iframe title="魔法の入口 入居パネル" src="'+panelURL+'" width="100%" height="460" style="border:0" loading="lazy" referrerpolicy="no-referrer"></iframe>'];
  const box=target.querySelector('textarea'),status=target.querySelector('output');
  target.querySelectorAll('button').forEach((b,i)=>b.onclick=async()=>{
    box.hidden=true;
    try{await navigator.clipboard.writeText(values[i]);status.textContent=i?'埋め込みコードをコピーしました。':'入居パネルのURLをコピーしました。'}
    catch{box.value=values[i];box.hidden=false;box.focus();box.select();status.textContent='選択した内容をコピーしてください。'}
  });
  return target;
}
