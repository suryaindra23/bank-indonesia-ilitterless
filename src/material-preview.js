import {escapeHTML as e} from './participation-ui.js';
import {isPDFMaterial} from './pdf-reader-ui.js';
export function materialPreview(lesson){
 if(isPDFMaterial(lesson))return `<figure class="material-preview" data-material-preview="${e(lesson.fileId)}"><canvas hidden role="img" aria-label="Halaman pertama ${e(lesson.t)}"></canvas><figcaption role="status">Memuat halaman pertama…</figcaption></figure>`;
 const body=Array.isArray(lesson.body)?lesson.body.join('\n\n'):lesson.body;
 return body?`<div class="material-excerpt"><p class="s">Pratinjau materi</p><p>${e(body)}</p></div>`:lesson.fileId?'<p class="s">Pratinjau halaman tersedia untuk PDF. Buka materi untuk melihat berkas ini.</p>':'';
}
export function mountMaterialPreviews(root){
 let disposed=false;const cleanups=[];
 const observer=new IntersectionObserver(entries=>{for(const entry of entries){if(!entry.isIntersecting)continue;observer.unobserve(entry.target);const node=entry.target;import('./pdf-reader.js').then(({mountPDFPreview})=>{if(!disposed&&node.isConnected)cleanups.push(mountPDFPreview(node));}).catch(()=>{if(!disposed)node.querySelector('figcaption').textContent='Pratinjau belum dapat dimuat. Gunakan Buka materi.';});}},{rootMargin:'100px'});
 root.querySelectorAll('[data-material-preview]').forEach(node=>observer.observe(node));
 return ()=>{disposed=true;observer.disconnect();cleanups.forEach(cleanup=>cleanup());};
}
