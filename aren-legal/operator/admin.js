(() => {
 const language=document.getElementById('safety-admin-language'),copy=()=>ArenSafetyCopy[language.value],root=document.getElementById('safety-admin-root');let me=null,selected=null;
 const el=(tag,text)=>{const n=document.createElement(tag);if(text)n.textContent=text;return n;};
 const status=document.getElementById('safety-admin-status');
 function error(e){status.textContent=e?.code==='SAFETY_UNAVAILABLE'?copy().unavailable:copy().failed;}
 function button(text,fn){const b=el('button',text);b.type='button';b.onclick=fn;return b;}
 async function act(action,data){try{await ArenSafety.act(action,data,me.userId);status.textContent=copy().decisionSaved;await load();}catch(e){error(e);}}
 function label(item){const c=copy(),state={needs_verification:c.statusNeeds,verified:c.statusVerified,approved:c.statusApproved,executing:c.statusExecuting,warned:c.noticeWarned,restricted:c.noticeRestricted,open:c.reportTitle,dismissed:c.decisionSaved}[item.status]||c.pending;return item.reason?(c.reasons[item.reason]||c.reportTitle)+' · '+state:state;}
 function detail(item,kind){selected=item;const c=copy(),box=document.getElementById('safety-admin-detail');box.replaceChildren(el('h2',item.id),el('p',label(item)),el('p',item.details||item.owner_id));
  if(kind==='report'){const note=el('textarea');note.maxLength=500;note.setAttribute('aria-label',c.note);box.append(el('label',c.note),note);if(item.status==='open'){for(const decision of ['dismiss','warn','restrict'])if(decision!=='restrict'||me.supervisor)box.append(button(c[decision],()=>act('admin_report',{id:item.id,decision,note:note.value})));}else if(me.supervisor&&['warned','restricted'].includes(item.status))box.append(button(c.reopen,()=>act('admin_appeal',{id:item.id,note:note.value})));}
  else if(me.supervisor){const input=el('input');input.type='text';input.setAttribute('aria-label',c.confirmId);box.append(el('p',c.confirmId),input);if(item.status==='verified')box.append(button(c.approve,()=>act('admin_deletion_approve',{id:item.id,confirm:input.value})));}
 }
 async function load(){try{me=await ArenSafety.status();if(!me.enabled||!me.staff){status.textContent=me.enabled?copy().auth:copy().unavailable;root.replaceChildren();return;}const data=await ArenSafety.act('admin_queue',{},me.userId);root.replaceChildren();for(const [kind,items]of [['report',data.reports],['deletion',data.deletions]])for(const item of items){const row=el('article');row.className='panel';row.append(el('p',label(item)),button(item.id,()=>detail(item,kind)));root.append(row);}if(!root.children.length)root.append(el('p',copy().noItems));}catch(e){error(e);}}
 function render(){document.documentElement.lang=language.value;document.getElementById('safety-admin-title').textContent=copy().admin;document.getElementById('safety-admin-refresh').textContent=copy().queue;root.replaceChildren();document.getElementById('safety-admin-detail').replaceChildren();status.textContent='';me=null;selected=null;}
 language.onchange=render;document.getElementById('safety-admin-refresh').onclick=load;render();
})();
