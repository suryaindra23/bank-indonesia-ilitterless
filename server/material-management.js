import {randomUUID} from 'node:crypto';
const fail=(status,message)=>{throw Object.assign(Error(message),{status});};
export function mountMaterialManagement(app,{db,read,transaction,requireRole,rolesFor,storage}){
 const context=(req,_res,next)=>['admin','superadmin'].includes(req.account.role)?next():next(Object.assign(Error('Buka halaman Petugas atau Super Admin.'),{status:403}));
 async function check(req,role){const actor=await db.prepare('SELECT id,email,role FROM accounts WHERE id=?').get(req.account.id);if(!actor||!(await rolesFor(actor)).some(value=>role==='superadmin'?value===role:['admin','superadmin'].includes(value)))fail(403,'Akses pengelolaan sudah dicabut.');}
 async function cleanup(id){const item=(await read()).materialCleanup?.find(item=>item.id===id);if(!item||item.status==='done')return item?.status||'not-required';let status='done';try{await storage.remove(item.key);}catch{status='pending';}await transaction('system','material.cleanup',state=>{const current=state.materialCleanup.find(entry=>entry.id===id);current.status=status;});return status;}
 app.get('/api/material-management',requireRole('admin','superadmin'),context,async(req,res)=>{const state=await read(),q=String(req.query.q||'').trim().toLowerCase().slice(0,100),status=String(req.query.status||''),page=Math.max(1,parseInt(req.query.page,10)||1),history=req.query.history==='true';const rows=history?(state.materialChanges||[]).slice().reverse():(state.lessons||[]).filter(lesson=>(!q||lesson.t.toLowerCase().includes(q))&&(!status||(status==='archived'?lesson.archived:!lesson.archived))).slice().reverse();res.json({rows:rows.slice((page-1)*12,page*12).map(row=>history?{...row,cleanupStatus:state.materialCleanup?.find(item=>item.id===row.id)?.status}:row),page,total:rows.length,pages:Math.max(1,Math.ceil(rows.length/12)),canDelete:req.account.role==='superadmin'});});
 app.post('/api/materials/:id/rename',requireRole('admin','superadmin'),context,async(req,res)=>{
  const title=typeof req.body.title==='string'?req.body.title.trim():'',reason=typeof req.body.reason==='string'?req.body.reason.trim():'';
  if(title.length<3||title.length>160)fail(400,'Tulis judul 3–160 karakter.');
  if(reason.length<5||reason.length>500)fail(400,'Tulis alasan 5–500 karakter.');
  await transaction(req.account.id,'material.rename',async state=>{await check(req,'admin');const lesson=state.lessons.find(item=>item.id===req.params.id);if(!lesson)fail(404,'Materi tidak ditemukan.');const previousTitle=lesson.t;lesson.t=lesson.title=title;state.materialChanges??=[];state.materialChanges.push({id:randomUUID(),lessonId:lesson.id,title,previousTitle,operation:'rename',reason,actor:req.account.email,created:new Date().toISOString()});});res.json({ok:true});
 });
 for(const operation of ['archive','restore','delete'])app.post('/api/materials/:id/'+operation,requireRole(...(operation==='delete'?['superadmin']:['admin','superadmin'])),context,async(req,res)=>{
  if(operation==='delete'&&req.account.role!=='superadmin')fail(403,'Hapus permanen hanya di halaman Super Admin.');
  const reason=typeof req.body.reason==='string'?req.body.reason.trim():'';if(reason.length<5||reason.length>500)fail(400,'Tulis alasan 5–500 karakter.');if(operation==='delete'&&req.body.confirmation!=='HAPUS')fail(400,'Ketik HAPUS untuk konfirmasi.');
  const result=await transaction(req.account.id,'material.'+operation,async state=>{await check(req,operation==='delete'?'superadmin':'admin');const lesson=state.lessons.find(item=>item.id===req.params.id);if(!lesson)fail(404,'Materi sudah dihapus atau tidak ditemukan.');if(operation!=='delete'&&!!lesson.archived===(operation==='archive'))return {changed:false};
   const id=randomUUID(),event={id,lessonId:lesson.id,title:lesson.t,operation,reason,actor:req.account.email,created:new Date().toISOString()};state.materialChanges??=[];state.materialChanges.push(event);
   if(operation==='delete'){
    state.lessons=state.lessons.filter(item=>item.id!==lesson.id);state.deletedMaterialClients??=[];if(lesson.clientId)state.deletedMaterialClients.push(lesson.clientId);
    const file=state.materialFiles?.find(file=>file.id===lesson.fileId);if(file&&!state.lessons.some(item=>item.fileId===file.id)){state.materialFiles=state.materialFiles.filter(item=>item.id!==file.id);state.uploads=(state.uploads||[]).filter(item=>item.filename!==file.filename);state.materialCleanup??=[];state.materialCleanup.push({id,key:'materials/'+file.filename,status:'pending'});}
   }else lesson.archived=operation==='archive';return {changed:true,id};
  });if(operation==='delete'&&result.id)result.cleanupStatus=await cleanup(result.id);res.json(result);
 });
 app.post('/api/material-management/cleanup/:id',requireRole('superadmin'),context,async(req,res)=>{if(req.account.role!=='superadmin')fail(403,'Buka halaman Super Admin.');await check(req,'superadmin');if(!(await read()).materialCleanup?.some(item=>item.id===req.params.id))fail(404,'Riwayat berkas tidak ditemukan.');res.json({cleanupStatus:await cleanup(req.params.id)});});
}
