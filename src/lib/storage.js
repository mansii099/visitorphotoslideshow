import { createClient } from '@supabase/supabase-js';

const url = import.meta.env.VITE_SUPABASE_URL;
const key = import.meta.env.VITE_SUPABASE_ANON_KEY;
export const supabase = url && key ? createClient(url, key) : null;
const DB_NAME = 'gather-photo-wall';
const STORE = 'photos';

function openDb() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, 1);
    request.onupgradeneeded = () => request.result.createObjectStore(STORE, { keyPath: 'id' });
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}
async function localAll() {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const req = db.transaction(STORE).objectStore(STORE).getAll();
    req.onsuccess = () => resolve(req.result.sort((a,b) => a.created_at.localeCompare(b.created_at)));
    req.onerror = () => reject(req.error);
  });
}
async function localPut(item) {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, 'readwrite');
    tx.objectStore(STORE).put(item);
    tx.oncomplete = resolve;
    tx.onerror = () => reject(tx.error);
  });
}
export async function getPhotos() {
  if (!supabase) return localAll();
  const { data, error } = await supabase.from('photos').select('*').eq('approved', true).order('created_at');
  if (error) throw error;
  return data.map(p => ({...p, url: supabase.storage.from('visitor-photos').getPublicUrl(p.storage_path).data.publicUrl}));
}
export async function submitPhotos(visitorName, files, visitorId) {
  const name = visitorName.trim();
  const created = [];
  if (!supabase) {
    for (const file of files) {
      const dataUrl = await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = reject;
        reader.readAsDataURL(file);
      });
      const item = { id: crypto.randomUUID(), visitor_id: visitorId, visitor_name: name,
        file_name: file.name, url: dataUrl, created_at: new Date().toISOString(), approved: true };
      await localPut(item);
      created.push(item);
    }
    return created;
  }
  for (const file of files) {
    const id = crypto.randomUUID();
    const path = `${visitorId}/${id}-${file.name.replace(/[^a-zA-Z0-9._-]/g, '_')}`;
    const { error: uploadError } = await supabase.storage.from('visitor-photos').upload(path, file, { contentType: file.type, upsert: false });
    if (uploadError) throw uploadError;
    const { data, error } = await supabase.from('photos').insert({
      id, visitor_id: visitorId, visitor_name: name, file_name: file.name, storage_path: path, approved: true
    }).select().single();
    if (error) throw error;
    created.push({...data, url: supabase.storage.from('visitor-photos').getPublicUrl(path).data.publicUrl});
  }
  return created;
}
export async function removePhoto(photo) {
  if (!supabase) {
    const db = await openDb();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE, 'readwrite');
      tx.objectStore(STORE).delete(photo.id);
      tx.oncomplete = resolve;
      tx.onerror = () => reject(tx.error);
    });
  }
  const { error } = await supabase.from('photos').delete().eq('id', photo.id);
  if (error) throw error;
  if (photo.storage_path) await supabase.storage.from('visitor-photos').remove([photo.storage_path]);
}
export function watchPhotos(onChange) {
  if (!supabase) return () => {};
  const channel = supabase.channel('public-photo-wall').on('postgres_changes',
    { event: '*', schema: 'public', table: 'photos' }, onChange).subscribe();
  return () => supabase.removeChannel(channel);
}