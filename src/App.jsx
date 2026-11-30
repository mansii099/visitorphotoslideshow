import React, { useEffect, useMemo, useState } from 'react';
import { Aperture, ArrowRight, CheckCircle2, ChevronLeft, ChevronRight, Clock3, ImagePlus, MonitorPlay, ShieldCheck, Trash2, UploadCloud, Users, X } from 'lucide-react';
import { getPhotos, removePhoto, submitPhotos, watchPhotos, supabase } from './lib/storage';
import { validateUpload } from './lib/validation';

const visitorKey = 'gather-visitor-id';
function getVisitorId() {
  let id = localStorage.getItem(visitorKey);
  if (!id) { id = crypto.randomUUID(); localStorage.setItem(visitorKey, id); }
  return id;
}
const duration = Number(import.meta.env.VITE_SLIDE_DURATION_MS) || 7000;

export default function App() {
  const [page, setPage] = useState('upload');
  const [photos, setPhotos] = useState([]);
  const [name, setName] = useState('');
  const [files, setFiles] = useState([]);
  const [consent, setConsent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');
  const [slide, setSlide] = useState(0);
  const [visitorId] = useState(getVisitorId);
  const [showAdmin, setShowAdmin] = useState(false);

  async function refresh() {
    try { setPhotos(await getPhotos()); } catch (e) { setError(`Could not load photos: ${e.message}`); }
  }
  useEffect(() => {
    refresh();
    const stop = watchPhotos(refresh);
    const poll = setInterval(refresh, 12000);
    return () => { stop(); clearInterval(poll); };
  }, []);
  useEffect(() => {
    if (page !== 'slideshow' || photos.length < 2) return;
    const timer = setInterval(() => setSlide(s => (s + 1) % photos.length), duration);
    return () => clearInterval(timer);
  }, [page, photos.length]);
  useEffect(() => { if (slide >= photos.length) setSlide(0); }, [photos.length, slide]);

  const myPhotos = useMemo(() => photos.filter(p => p.visitor_id === visitorId), [photos, visitorId]);
  const previousVisitor = myPhotos.length > 0;
  const selectedNames = files.map(f => f.name);

  async function handleSubmit(e) {
    e.preventDefault(); setError(''); setNotice('');
    const validation = validateUpload(name, files, consent);
    if (validation) { setError(validation); return; }
    setBusy(true);
    try {
      await submitPhotos(name, files, visitorId);
      await refresh();
      setFiles([]); setConsent(false);
      setNotice(`Thanks, ${name.trim()}! Your ${files.length} photo${files.length > 1 ? 's are' : ' is'} now in the slideshow.`);
      setPage('upload');
    } catch (e) { setError(`Upload failed: ${e.message}. Please try again.`); }
    finally { setBusy(false); }
  }
  async function deletePhoto(photo) {
    if (!window.confirm('Remove this photo from the slideshow?')) return;
    try { await removePhoto(photo); await refresh(); }
    catch (e) { setError(`Could not remove photo: ${e.message}`); }
  }

  return <div className="app-shell">
    <header className="topbar">
      <button className="brand" onClick={() => setPage('upload')}><span className="brand-mark"><Aperture size={21}/></span><span>gather<span className="brand-dot">.</span></span></button>
      <nav>
        <button className={page === 'upload' ? 'nav-link active' : 'nav-link'} onClick={() => setPage('upload')}>Share photos</button>
        <button className={page === 'slideshow' ? 'nav-link active' : 'nav-link'} onClick={() => setPage('slideshow')}>Photo wall</button>
        <button className="nav-cta" onClick={() => setShowAdmin(v => !v)}>{showAdmin ? 'Close manager' : 'Manage photos'}</button>
      </nav>
    </header>

    {showAdmin ? <main className="admin-page">
      <div className="eyebrow"><ShieldCheck size={15}/> PHOTO MANAGER</div>
      <h1>Keep the wall <em>welcoming.</em></h1>
      <p className="subhead">Review the photos currently approved for the shared display. Remove anything that should not be shown.</p>
      <div className="admin-stats"><div><strong>{photos.length}</strong><span>Photos on wall</span></div><div><strong>{new Set(photos.map(p => p.visitor_id)).size}</strong><span>Visitors</span></div><div><strong>{myPhotos.length}</strong><span>Your uploads</span></div></div>
      <div className="admin-grid">{photos.map(p => <article className="admin-photo" key={p.id}><img src={p.url} alt={`Uploaded by ${p.visitor_name}`} /><div><b>{p.visitor_name}</b><small>{p.file_name}</small></div><button className="icon-button danger" onClick={() => deletePhoto(p)} aria-label="Delete photo"><Trash2 size={17}/></button></article>)}</div>
    </main> : page === 'slideshow' ? <main className="slideshow-page">
      <div className="slide-top"><div><div className="eyebrow"><span className="live-dot"/> LIVE COMMUNITY WALL</div><h1>Moments, <em>together.</em></h1></div><div className="slide-count">{photos.length ? `${String(slide + 1).padStart(2,'0')} / ${String(photos.length).padStart(2,'0')}` : '00 / 00'}</div></div>
      {photos.length ? <div className="stage">
        <img className="hero-photo" src={photos[slide]?.url} alt={`Photo shared by ${photos[slide]?.visitor_name || 'a visitor'}`} />
        <div className="photo-caption"><span>SHARED BY</span><strong>{photos[slide]?.visitor_name}</strong></div>
        <button className="slide-arrow prev" onClick={() => setSlide(s => (s - 1 + photos.length) % photos.length)} aria-label="Previous photo"><ChevronLeft/></button>
        <button className="slide-arrow next" onClick={() => setSlide(s => (s + 1) % photos.length)} aria-label="Next photo"><ChevronRight/></button>
      </div> : <div className="empty-wall"><ImagePlus size={38}/><h2>Your wall is waiting.</h2><p>Be the first to share a moment.</p><button className="primary-button" onClick={() => setPage('upload')}>Share a photo <ArrowRight size={17}/></button></div>}
      <div className="slide-footer"><span><Clock3 size={15}/> Changes appear automatically · {Math.round(duration/1000)} sec per photo</span><span>{photos.length} moments shared</span></div>
    </main> : <main className="upload-layout">
      <section className="intro">
        <div className="eyebrow"><span className="live-dot"/> THE COMMUNITY PHOTO WALL</div>
        <h1>Every visit has<br/>a story. <em>Share yours.</em></h1>
        <p className="intro-copy">Add your favourite moments to our shared photo wall. Your photos will join the slideshow for everyone to enjoy.</p>
        <div className="trust-row"><span><ShieldCheck size={17}/> Consent-first sharing</span><span><MonitorPlay size={17}/> Live photo wall</span></div>
        <div className="mini-wall">
          <div className="mini-heading"><span>RECENT MOMENTS</span><span>{photos.length} PHOTOS</span></div>
          <div className="mini-photos">{photos.slice(-4).reverse().map(p => <img key={p.id} src={p.url} alt={`Shared by ${p.visitor_name}`}/>)}
            {photos.length === 0 && <div className="mini-empty">Your photo could be the first <Aperture size={18}/></div>}
          </div>
        </div>
      </section>
      <section className="form-card">
        <div className="form-heading"><div className="form-icon"><UploadCloud size={22}/></div><div><h2>Share your photos</h2><p>A few details, then you're on the wall.</p></div></div>
        {previousVisitor && <div className="returning-note"><CheckCircle2 size={17}/> Welcome back! Your previous photos are included in the wall.</div>}
        {notice && <div className="success-message"><CheckCircle2 size={18}/>{notice}</div>}
        {error && <div className="error-message"><X size={17}/>{error}</div>}
        <form onSubmit={handleSubmit}>
          <label className="field-label" htmlFor="visitor-name">Your name</label>
          <input id="visitor-name" className="text-input" value={name} onChange={e => setName(e.target.value)} placeholder="e.g. Alex Morgan" maxLength={80} />
          <div className="field-between"><label className="field-label">Your photos</label><span className="field-hint">Up to 8 · 8 MB each</span></div>
          <label className="dropzone">
            <input type="file" accept="image/jpeg,image/png,image/webp" multiple onChange={e => { setFiles(Array.from(e.target.files || [])); setError(''); }} />
            <span className="upload-symbol"><ImagePlus size={23}/></span>
            <strong>Click to choose photos</strong><span>JPG, PNG or WebP · Max 8 MB per photo</span>
          </label>
          {selectedNames.length > 0 && <div className="selected-files">{selectedNames.map((n,i) => <div key={`${n}-${i}`}><span>{n}</span><button type="button" onClick={() => setFiles(f => f.filter((_,j) => j !== i))}><X size={14}/></button></div>)}</div>}
          <label className="consent-row"><input type="checkbox" checked={consent} onChange={e => setConsent(e.target.checked)}/><span>I confirm I have permission to share these photos and consent to their display on a public screen. I understand they may be visible to other visitors.</span></label>
          <button className="primary-button submit-button" type="submit" disabled={busy}>{busy ? 'Uploading…' : 'Add to the photo wall'} <ArrowRight size={17}/></button>
          <p className="privacy-note"><ShieldCheck size={14}/> Please only upload photos you have the right to share. Ask anyone pictured for permission.</p>
        </form>
      </section>
    </main>}
    <footer className="footer"><span>gather. <span className="footer-muted">A little space for shared memories.</span></span><span><Users size={14}/> {new Set(photos.map(p => p.visitor_id)).size} visitors · {supabase ? 'Cloud sync enabled' : 'Local demo mode'}</span></footer>
  </div>;
}