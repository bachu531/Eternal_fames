import { useState, useEffect, useRef } from 'react'
import { createClient } from '@supabase/supabase-js'

const supabase = createClient(
  import.meta.env.VITE_SUPABASE_URL,
  import.meta.env.VITE_SUPABASE_KEY
)

const BUCKET   = 'media'
const PASSWORD = import.meta.env.VITE_ADMIN_PASSWORD // ← change this to whatever you want
  
const CATEGORIES = [
  { label:'All', value:'' },
  { label:'Invite Cards', value:'invitation-card' },
  { label:'Invite Videos', value:'invitation-video' },
  { label:'Wedding Films', value:'wedding-video' },
]
const UPLOAD_CATS = CATEGORIES.slice(1)
const CAT_LABEL = {
  'invitation-card':'Invitation Card',
  'invitation-video':'Invitation Video',
  'wedding-video':'Wedding Video',
}
const BADGE = {
  'invitation-card':  { label:'Card',  bg:'#ffb3c6', color:'#7a0030' },
  'invitation-video': { label:'Video', bg:'#b5e8ff', color:'#00527a' },
  'wedding-video':    { label:'Film',  bg:'#c8f5c2', color:'#1a5c15' },
}

function getUrl(key) {
  if (!key) return ''
  return supabase.storage.from(BUCKET).getPublicUrl(key).data.publicUrl
}

const css = `
  @import url('https://fonts.googleapis.com/css2?family=Nunito:wght@400;500;600;700;800&family=Fraunces:ital,wght@0,300;0,400;1,300;1,400&display=swap');
  *{margin:0;padding:0;box-sizing:border-box;-webkit-tap-highlight-color:transparent}
  html,body,#root{min-height:100%}
  body{
    background:linear-gradient(135deg,#fce4ec 0%,#f8bbd0 25%,#e1bee7 50%,#bbdefb 75%,#b2ebf2 100%);
    background-attachment:fixed;
    font-family:'Nunito',sans-serif;
    color:#2d2d3a;overflow-x:hidden;min-height:100vh;
  }
  ::-webkit-scrollbar{width:0}

  /* HEADER */
  .header{position:sticky;top:0;z-index:100;padding:16px 16px 0;}
  .header-inner{
    background:rgba(255,255,255,0.6);backdrop-filter:blur(24px);-webkit-backdrop-filter:blur(24px);
    border-radius:28px;border:2px solid rgba(255,255,255,0.85);
    box-shadow:0 8px 32px rgba(180,120,200,0.18),inset 0 1px 0 rgba(255,255,255,0.95);
    padding:14px 16px 0;margin-bottom:10px;
  }
  .header-top{display:flex;align-items:center;justify-content:space-between;margin-bottom:14px;}
  .logo-main{
    font-family:'Fraunces',serif;font-size:26px;font-weight:400;font-style:italic;
    background:linear-gradient(135deg,#c2185b,#7b1fa2,#1565c0);
    -webkit-background-clip:text;-webkit-text-fill-color:transparent;letter-spacing:0.5px;
  }
  .logo-sub{font-size:9px;font-weight:700;color:rgba(100,60,120,0.5);letter-spacing:3px;text-transform:uppercase;margin-top:1px;}
  .upload-btn{
    display:flex;align-items:center;gap:6px;
    background:linear-gradient(135deg,#e91e8c,#9c27b0);
    color:#fff;border:none;padding:10px 18px;border-radius:50px;
    font-family:'Nunito',sans-serif;font-size:12px;font-weight:700;
    cursor:pointer;box-shadow:0 4px 15px rgba(233,30,140,0.35);transition:all 0.2s;
  }
  .upload-btn:active{transform:scale(0.96)}
  .search-wrap{
    display:flex;align-items:center;gap:10px;
    background:rgba(255,255,255,0.5);border-radius:50px;
    border:2px solid rgba(255,255,255,0.8);padding:10px 16px;margin-bottom:12px;
  }
  .search-sym{font-size:16px;color:rgba(150,80,180,0.5);flex-shrink:0}
  .search-input{
    flex:1;background:transparent;border:none;outline:none;
    color:#2d2d3a;font-size:14px;font-family:'Nunito',sans-serif;font-weight:500;
  }
  .search-input::placeholder{color:rgba(100,60,150,0.3)}
  .tabs-wrap{display:flex;gap:6px;overflow-x:auto;scrollbar-width:none;padding-bottom:14px;}
  .tab{
    padding:7px 16px;border-radius:50px;
    font-family:'Nunito',sans-serif;font-size:11px;font-weight:700;
    color:rgba(100,60,150,0.5);background:rgba(255,255,255,0.35);
    cursor:pointer;white-space:nowrap;flex-shrink:0;
    border:1.5px solid rgba(255,255,255,0.6);transition:all 0.2s;
  }
  .tab.on{
    background:linear-gradient(135deg,#e91e8c,#9c27b0);
    color:#fff;border-color:transparent;
    box-shadow:0 4px 12px rgba(233,30,140,0.3);
  }
  .meta-bar{padding:4px 16px 8px;font-size:11px;font-weight:700;color:rgba(100,60,150,0.45);letter-spacing:2px;text-transform:uppercase;}

  /* GRID — responsive like YouTube */
  .grid{
    display:grid;
    grid-template-columns:repeat(2,1fr);
    gap:10px;
    padding:0 12px 100px;
  }
  @media(min-width:600px){.grid{grid-template-columns:repeat(3,1fr);gap:12px;}}
  @media(min-width:900px){.grid{grid-template-columns:repeat(4,1fr);gap:14px;padding:0 20px 100px;}}
  @media(min-width:1200px){.grid{grid-template-columns:repeat(5,1fr);gap:16px;padding:0 28px 100px;}}

  /* CARD */
  .card{
    position:relative;border-radius:18px;overflow:hidden;cursor:pointer;
    background:rgba(255,255,255,0.5);
    backdrop-filter:blur(16px);-webkit-backdrop-filter:blur(16px);
    border:2px solid rgba(255,255,255,0.85);
    box-shadow:0 4px 16px rgba(180,100,200,0.12),inset 0 1px 0 rgba(255,255,255,0.95);
    transition:box-shadow 0.2s ease;
  }
  .card:hover{box-shadow:0 8px 28px rgba(180,100,200,0.22),inset 0 1px 0 rgba(255,255,255,0.95);}
  .card:active{opacity:0.92;}

  /* MEDIA */
  .card-media{
    position:relative;width:100%;
    aspect-ratio:9/13;
    overflow:hidden;background:#e8d5f0;
  }
  .card-media img{width:100%;height:100%;object-fit:cover;display:block;}

  /* Video cards — show video on hover (desktop only) */
  .card-media video{
    position:absolute;inset:0;width:100%;height:100%;
    object-fit:cover;opacity:0;transition:opacity 0.4s ease;
    pointer-events:none;
  }
  @media(hover:hover){
    .card:hover .card-media video{opacity:1;}
    .card:hover .card-media img{opacity:0;}
    .card:hover .play-pill{opacity:0;}
  }
  .card-media img{transition:opacity 0.4s ease;}

  .play-pill{
    position:absolute;bottom:8px;left:50%;transform:translateX(-50%);
    background:rgba(255,255,255,0.88);backdrop-filter:blur(6px);
    border-radius:50px;padding:4px 12px;
    display:flex;align-items:center;gap:5px;
    font-size:10px;font-weight:700;color:#9c27b0;
    box-shadow:0 2px 8px rgba(150,80,200,0.2);
    z-index:3;transition:opacity 0.3s;white-space:nowrap;
  }

  .card-info{padding:8px 10px 10px;}
  .card-badge{
    display:inline-flex;align-items:center;
    font-size:7px;font-weight:800;letter-spacing:1.5px;
    text-transform:uppercase;padding:2px 8px;
    border-radius:50px;margin-bottom:5px;
  }
  .card-title{
    font-family:'Fraunces',serif;
    font-size:12px;color:#2d2d3a;font-style:italic;line-height:1.3;
  }
  @media(min-width:900px){.card-title{font-size:13px;}}
  .card-sub{font-size:8px;font-weight:700;color:rgba(100,60,150,0.4);letter-spacing:1px;text-transform:uppercase;margin-top:2px;}

  /* Delete btn — only shown to admin */
  .card-del{
    position:absolute;top:8px;right:8px;z-index:20;
    width:24px;height:24px;border-radius:50%;
    background:rgba(255,255,255,0.85);border:1.5px solid rgba(220,100,150,0.3);
    color:rgba(200,50,100,0.7);font-size:9px;cursor:pointer;
    display:flex;align-items:center;justify-content:center;
    box-shadow:0 2px 8px rgba(200,50,100,0.15);
  }

  .empty{
    grid-column:1/-1;text-align:center;padding:80px 20px;
    font-family:'Fraunces',serif;font-size:20px;
    font-style:italic;color:rgba(150,80,180,0.3);
  }

  /* FULLSCREEN */
  .fs{
    position:fixed;inset:0;z-index:500;
    background:rgba(240,220,255,0.92);backdrop-filter:blur(30px);-webkit-backdrop-filter:blur(30px);
    display:flex;flex-direction:column;animation:fsIn 0.25s ease;
  }
  @keyframes fsIn{from{opacity:0;transform:translateY(30px)}to{opacity:1;transform:translateY(0)}}
  .fs-topbar{display:flex;align-items:center;justify-content:space-between;padding:16px 16px 12px;}
  .fs-label{font-family:'Fraunces',serif;font-size:20px;font-style:italic;color:#7b1fa2;}
  .fs-close{
    width:36px;height:36px;border-radius:50%;
    background:rgba(255,255,255,0.7);border:2px solid rgba(255,255,255,0.9);
    color:#c2185b;font-size:16px;cursor:pointer;
    display:flex;align-items:center;justify-content:center;
    box-shadow:0 4px 12px rgba(180,100,200,0.2);
  }
  .fs-media{flex:1;display:flex;align-items:center;justify-content:center;padding:0 16px 16px;}
  .fs-media img,.fs-media video{max-width:100%;max-height:100%;object-fit:contain;border-radius:20px;box-shadow:0 20px 60px rgba(150,80,200,0.25);}
  .fs-footer{
    padding:16px 20px 40px;
    background:rgba(255,255,255,0.55);backdrop-filter:blur(20px);
    border-top:2px solid rgba(255,255,255,0.8);border-radius:28px 28px 0 0;
  }
  .fs-name{font-family:'Fraunces',serif;font-size:24px;color:#2d2d3a;font-style:italic;font-weight:300;}
  .fs-meta{font-size:10px;font-weight:700;color:rgba(150,80,180,0.5);letter-spacing:2px;text-transform:uppercase;margin-top:4px;}
  .fs-btns{display:flex;gap:10px;margin-top:14px;}
  .fs-btn1{
    padding:11px 22px;border:none;border-radius:50px;
    background:linear-gradient(135deg,#e91e8c,#9c27b0);color:#fff;
    font-family:'Nunito',sans-serif;font-size:12px;font-weight:700;cursor:pointer;
    box-shadow:0 4px 15px rgba(233,30,140,0.3);
  }
  .fs-btn2{
    padding:11px 22px;border-radius:50px;
    border:2px solid rgba(180,100,200,0.3);background:rgba(255,255,255,0.5);
    color:#9c27b0;font-family:'Nunito',sans-serif;font-size:12px;font-weight:700;cursor:pointer;
  }

  /* PASSWORD MODAL */
  .pw-back{
    position:fixed;inset:0;z-index:700;
    background:rgba(200,150,220,0.5);backdrop-filter:blur(12px);
    display:flex;align-items:center;justify-content:center;padding:20px;
    animation:fsIn 0.2s ease;
  }
  .pw-box{
    background:rgba(255,245,255,0.95);backdrop-filter:blur(30px);
    border:2px solid rgba(255,255,255,0.9);border-radius:28px;
    padding:32px 24px;width:100%;max-width:340px;
    box-shadow:0 20px 60px rgba(180,100,200,0.25);text-align:center;
  }
  .pw-icon{font-size:40px;margin-bottom:12px;}
  .pw-title{font-family:'Fraunces',serif;font-size:22px;color:#7b1fa2;font-style:italic;margin-bottom:6px;}
  .pw-sub{font-size:12px;color:rgba(100,60,150,0.5);margin-bottom:20px;font-weight:500;}
  .pw-input{
    width:100%;padding:13px 16px;border-radius:16px;
    background:rgba(255,255,255,0.7);border:2px solid rgba(255,255,255,0.9);
    color:#2d2d3a;font-size:16px;font-family:'Nunito',sans-serif;
    outline:none;text-align:center;letter-spacing:4px;margin-bottom:14px;
    box-shadow:inset 0 2px 8px rgba(180,100,200,0.1);
  }
  .pw-btn{
    width:100%;padding:13px;border:none;border-radius:50px;
    background:linear-gradient(135deg,#e91e8c,#9c27b0);color:#fff;
    font-family:'Nunito',sans-serif;font-size:13px;font-weight:800;
    cursor:pointer;box-shadow:0 4px 16px rgba(233,30,140,0.3);
  }
  .pw-err{font-size:12px;color:#e91e63;margin-bottom:10px;font-weight:600;}
  .pw-cancel{
    margin-top:12px;font-size:12px;color:rgba(100,60,150,0.4);
    cursor:pointer;font-weight:600;background:none;border:none;
    font-family:'Nunito',sans-serif;
  }

  /* MODAL */
  .modal-back{
    position:fixed;inset:0;z-index:600;
    background:rgba(200,150,220,0.4);backdrop-filter:blur(10px);
    display:flex;align-items:flex-end;animation:fsIn 0.2s ease;
  }
  .modal-box{
    width:100%;background:rgba(255,245,255,0.95);backdrop-filter:blur(30px);
    border-top:2px solid rgba(255,255,255,0.9);border-radius:28px 28px 0 0;
    padding:20px 18px 50px;max-height:93vh;overflow-y:auto;
    box-shadow:0 -8px 40px rgba(180,100,200,0.2);
  }
  .modal-handle{width:40px;height:4px;border-radius:2px;background:rgba(150,80,180,0.2);margin:0 auto 18px;}
  .modal-title{font-family:'Fraunces',serif;font-size:24px;color:#7b1fa2;font-style:italic;font-weight:300;margin-bottom:20px;}
  .mlabel{font-size:9px;font-weight:800;color:rgba(150,80,180,0.5);letter-spacing:3px;text-transform:uppercase;display:block;margin-bottom:8px;}
  .minput{
    width:100%;padding:13px 16px;background:rgba(255,255,255,0.7);
    border:2px solid rgba(255,255,255,0.9);border-radius:16px;
    color:#2d2d3a;font-size:14px;font-weight:500;outline:none;
    font-family:'Nunito',sans-serif;box-sizing:border-box;margin-bottom:18px;
    box-shadow:inset 0 2px 8px rgba(180,100,200,0.08);
  }
  .minput::placeholder{color:rgba(100,60,150,0.25)}
  .cat-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-bottom:18px;}
  .cat-btn{
    padding:14px 6px;border-radius:20px;border:2px solid rgba(255,255,255,0.8);
    background:rgba(255,255,255,0.5);color:rgba(100,60,150,0.4);
    font-size:8px;font-weight:800;letter-spacing:1px;text-transform:uppercase;
    cursor:pointer;font-family:'Nunito',sans-serif;text-align:center;
    box-shadow:0 4px 12px rgba(180,100,200,0.1);transition:all 0.2s;
  }
  .cat-btn.on{
    background:linear-gradient(135deg,#f48fb1,#ce93d8);color:#fff;
    border-color:transparent;box-shadow:0 4px 16px rgba(180,100,200,0.3);transform:translateY(-2px);
  }
  .cat-icon{font-size:22px;display:block;margin-bottom:6px;}
  .drop{
    border:2px dashed rgba(180,100,200,0.25);border-radius:20px;padding:28px 16px;
    text-align:center;cursor:pointer;margin-bottom:18px;
    background:rgba(255,255,255,0.4);transition:all 0.2s;
  }
  .drop.has{border:2px solid rgba(180,100,200,0.4);background:rgba(255,255,255,0.6);}
  .drop-icon{font-size:28px;color:rgba(150,80,180,0.3);margin-bottom:8px;}
  .drop-text{font-size:12px;font-weight:600;color:rgba(100,60,150,0.4);}
  .drop-hint{font-size:10px;color:rgba(100,60,150,0.25);margin-top:4px;}
  .prog-wrap{height:6px;border-radius:3px;background:rgba(180,100,200,0.1);margin-bottom:16px;overflow:hidden;}
  .prog-fill{height:100%;border-radius:3px;background:linear-gradient(90deg,#e91e8c,#9c27b0);transition:width 0.3s;}
  .err{font-size:12px;font-weight:600;color:#e91e63;margin-bottom:12px;}
  .sub-btn{
    width:100%;padding:15px;border:none;border-radius:50px;
    background:linear-gradient(135deg,#e91e8c,#9c27b0);color:#fff;
    font-family:'Nunito',sans-serif;font-size:13px;font-weight:800;
    letter-spacing:1px;cursor:pointer;
    box-shadow:0 6px 20px rgba(233,30,140,0.35);transition:all 0.2s;
  }
  .sub-btn:active{transform:scale(0.98);}
  .thumb-row{
    display:flex;align-items:center;gap:10px;
    padding:10px 14px;border-radius:16px;margin-bottom:18px;
    background:rgba(255,255,255,0.5);border:2px solid rgba(255,255,255,0.8);
    font-size:12px;font-weight:600;color:rgba(100,60,150,0.6);
  }
`

// ── PASSWORD GATE ─────────────────────────────────────────────────────────────
function PasswordModal({ onSuccess, onCancel }) {
  const [val, setVal] = useState('')
  const [err, setErr] = useState('')

  function check() {
    if (val === PASSWORD) { onSuccess() }
    else { setErr('Wrong password. Try again.'); setVal('') }
  }

  return (
    <div className="pw-back" onClick={e => e.target === e.currentTarget && onCancel()}>
      <div className="pw-box">
        <div className="pw-icon">🔐</div>
        <div className="pw-title">Admin Access</div>
        <div className="pw-sub">Enter password to continue</div>
        {err && <div className="pw-err">{err}</div>}
        <input
          className="pw-input" type="password" value={val}
          onChange={e => setVal(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && check()}
          placeholder="••••••••" autoFocus
        />
        <button className="pw-btn" onClick={check}>Unlock</button>
        <br/>
        <button className="pw-cancel" onClick={onCancel}>Cancel</button>
      </div>
    </div>
  )
}

// ── CARD ──────────────────────────────────────────────────────────────────────
function Card({ t, isAdmin, onClick, onDelete }) {
  const isVid  = t.category.includes('video')
  const b      = BADGE[t.category]
  const thumb  = getUrl(t.thumbnail_key || t.file_key)
  const vidUrl = isVid ? getUrl(t.file_key) : null
  const vidRef = useRef(null)

  // Desktop hover — play video preview
  function onEnter() {
    if (!vidRef.current) return
    vidRef.current.currentTime = 0
    vidRef.current.play().catch(() => {})
  }
  function onLeave() {
    if (!vidRef.current) return
    vidRef.current.pause()
    vidRef.current.currentTime = 0
  }

  return (
    <div
      className="card"
      onClick={onClick}
      onMouseEnter={onEnter}
      onMouseLeave={onLeave}
    >
      <div className="card-media">
        <img src={thumb} alt={t.name} loading="lazy"/>
        {isVid && (
          <video ref={vidRef} src={vidUrl} muted playsInline preload="none"/>
        )}
        {isVid && <div className="play-pill">▶ Play</div>}
      </div>
      <div className="card-info">
        <div className="card-badge" style={{ background:b.bg, color:b.color }}>{b.label}</div>
        <div className="card-title">{t.name}</div>
        <div className="card-sub">{CAT_LABEL[t.category]}</div>
      </div>
      {isAdmin && (
        <button className="card-del" onClick={e => { e.stopPropagation(); onDelete(t) }}>✕</button>
      )}
    </div>
  )
}

// ── UPLOAD MODAL ──────────────────────────────────────────────────────────────
function UploadModal({ onClose, onUploaded }) {
  const [name, setName]           = useState('')
  const [tags, setTags]           = useState('')
  const [cat, setCat]             = useState('')
  const [file, setFile]           = useState(null)
  const [thumb, setThumb]         = useState(null)
  const [thumbUrl, setThumbUrl]   = useState(null)
  const [thumbReady, setThumbReady] = useState(false)
  const [prev, setPrev]           = useState(null)
  const [prog, setProg]           = useState(0)
  const [status, setStatus]       = useState('idle')
  const [err, setErr]             = useState('')
  const fRef   = useRef()
  const tRef   = useRef()
  const vidRef = useRef()
  const isVid  = file?.type?.startsWith('video/')

  function generateThumb() {
    const vid = vidRef.current
    if (!vid || !vid.videoWidth) return
    try {
      const canvas  = document.createElement('canvas')
      canvas.width  = vid.videoWidth
      canvas.height = vid.videoHeight
      canvas.getContext('2d').drawImage(vid, 0, 0)
      canvas.toBlob(blob => {
        if (!blob) return
        const f = new File([blob], 'thumbnail.jpg', { type:'image/jpeg' })
        setThumb(f)
        setThumbUrl(URL.createObjectURL(blob))
        setThumbReady(true)
      }, 'image/jpeg', 0.92)
    } catch(e) { console.warn('thumb gen failed', e) }
  }

  function pick(e) {
    const f = e.target.files[0]; if (!f) return
    setFile(f); setPrev(URL.createObjectURL(f))
    setThumb(null); setThumbUrl(null); setThumbReady(false)
    if (!name) setName(f.name.replace(/\.[^.]+$/, '').replace(/[-_]/g, ' '))
  }

  async function submit() {
    if (!file || !name || !cat) { setErr('Please fill all fields.'); return }
    setErr(''); setStatus('uploading'); setProg(10)
    try {
      const ext = file.name.split('.').pop()
      const fk  = `${cat}/${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`
      setProg(20)
      const { error: e1 } = await supabase.storage.from(BUCKET).upload(fk, file, { contentType: file.type })
      if (e1) throw e1
      setProg(55)
      let tk = null
      if (thumb) {
        tk = `thumbnails/${Date.now()}.jpg`
        await supabase.storage.from(BUCKET).upload(tk, thumb, { contentType:'image/jpeg' })
      }
      setProg(80)
      const { data, error: e2 } = await supabase.from('templates')
        .insert({ name, category: cat, file_key: fk, thumbnail_key: tk, tags })
        .select().single()
      if (e2) throw e2
      setProg(100); setStatus('done')
      setTimeout(() => { onUploaded(data); onClose() }, 400)
    } catch(e) { setStatus('error'); setErr('Upload failed: ' + e.message) }
  }

  return (
    <div className="modal-back" onClick={e => e.target===e.currentTarget && onClose()}>
      <div className="modal-box">
        <div className="modal-handle"/>
        <div className="modal-title">Upload Template ✨</div>

        <span className="mlabel">Category</span>
        <div className="cat-grid">
          {UPLOAD_CATS.map(c => (
            <button key={c.value} className={`cat-btn${cat===c.value?' on':''}`} onClick={() => setCat(c.value)}>
              <span className="cat-icon">{c.value==='invitation-card'?'🖼️':c.value==='invitation-video'?'🎬':'🎥'}</span>
              {c.label}
            </button>
          ))}
        </div>

        <span className="mlabel">File</span>
        <div className={`drop${file?' has':''}`}
          onClick={() => fRef.current.click()}
          onDragOver={e => e.preventDefault()}
          onDrop={e => { e.preventDefault(); const f=e.dataTransfer.files[0]; if(f){setFile(f);setPrev(URL.createObjectURL(f))} }}>
          <input ref={fRef} type="file" accept="image/*,video/*" style={{display:'none'}} onChange={pick}/>
          {prev
            ? isVid
              ? <video
                  ref={vidRef} src={prev} muted playsInline
                  style={{maxWidth:'100%',maxHeight:140,borderRadius:12}}
                  onLoadedMetadata={() => { if(vidRef.current) vidRef.current.currentTime = 1.5 }}
                  onSeeked={generateThumb}
                />
              : <img src={prev} style={{maxWidth:'100%',maxHeight:140,borderRadius:12,objectFit:'contain'}}/>
            : <>
                <div className="drop-icon">☁️</div>
                <div className="drop-text">Tap to choose image or video</div>
                <div className="drop-hint">or drag & drop here</div>
              </>
          }
        </div>

        {isVid && (
          <div>
            <span className="mlabel">Thumbnail</span>
            <div className="thumb-row">
              <span>{thumbReady ? '✅ Auto-generated' : '⏳ Generating…'}</span>
              <span style={{marginLeft:'auto',fontSize:11,opacity:0.5,cursor:'pointer',textDecoration:'underline'}}
                onClick={() => tRef.current.click()}>Change</span>
              <input ref={tRef} type="file" accept="image/*" style={{display:'none'}}
                onChange={e => {
                  const f = e.target.files[0]
                  if(f){ setThumb(f); setThumbUrl(URL.createObjectURL(f)); setThumbReady(true) }
                }}/>
            </div>
            {thumbUrl && (
              <img src={thumbUrl} style={{width:'100%',height:80,objectFit:'cover',borderRadius:12,marginBottom:18,border:'2px solid rgba(255,255,255,0.8)'}}/>
            )}
          </div>
        )}

        <span className="mlabel">Template Name</span>
        <input className="minput" value={name} onChange={e=>setName(e.target.value)} placeholder="Rose Garden Elegance"/>

        <span className="mlabel">Tags</span>
        <input className="minput" value={tags} onChange={e=>setTags(e.target.value)} placeholder="floral, elegant, outdoor"/>

        {status==='uploading' && <div className="prog-wrap"><div className="prog-fill" style={{width:prog+'%'}}/></div>}
        {err && <div className="err">{err}</div>}

        <button className="sub-btn" style={{opacity:status==='uploading'?0.6:1}}
          onClick={submit} disabled={status==='uploading'}>
          {status==='uploading'?`Uploading ${prog}%`:status==='done'?'✓ Done!':'Upload Template'}
        </button>
      </div>
    </div>
  )
}

// ── FULLSCREEN ────────────────────────────────────────────────────────────────
function Fullscreen({ t, onClose }) {
  const isVid = t.category.includes('video')
  const url   = getUrl(t.file_key)
  return (
    <div className="fs">
      <div className="fs-topbar">
        <span className="fs-label">Preview</span>
        <button className="fs-close" onClick={onClose}>✕</button>
      </div>
      <div className="fs-media">
        {isVid
          ? <video src={url} controls autoPlay playsInline style={{maxWidth:'100%',maxHeight:'100%'}}/>
          : <img src={url} alt={t.name} style={{maxWidth:'100%',maxHeight:'100%',objectFit:'contain'}}/>
        }
      </div>
      <div className="fs-footer">
        <div className="fs-name">{t.name}</div>
        <div className="fs-meta">{CAT_LABEL[t.category]}{t.tags?' · '+t.tags:''}</div>
        <div className="fs-btns">
          <button className="fs-btn1" onClick={()=>{navigator.clipboard.writeText(url);alert('Link copied!')}}>Copy Link</button>
          <button className="fs-btn2" onClick={()=>window.open(url,'_blank')}>Open Full</button>
        </div>
      </div>
    </div>
  )
}

// ── MAIN APP ──────────────────────────────────────────────────────────────────
export default function App() {
  const [templates,  setTemplates]  = useState([])
  const [filtered,   setFiltered]   = useState([])
  const [search,     setSearch]     = useState('')
  const [cat,        setCat]        = useState('')
  const [selected,   setSelected]   = useState(null)
  const [upload,     setUpload]     = useState(false)
  const [loading,    setLoading]    = useState(true)
  const [isAdmin,    setIsAdmin]    = useState(false)
  const [showPw,     setShowPw]     = useState(false)
  const [pwAction,   setPwAction]   = useState(null) // 'upload' | 'delete'
  const [pendingDel, setPendingDel] = useState(null)

  async function load() {
    setLoading(true)
    const { data } = await supabase.from('templates').select('*').order('created_at',{ascending:false})
    setTemplates(data||[]); setLoading(false)
  }

  useEffect(() => { load() }, [])

  useEffect(() => {
    const q = search.toLowerCase()
    setFiltered(templates.filter(t => {
      const mc = !cat || t.category===cat
      const ms = !q || t.name.toLowerCase().includes(q)||(t.tags||'').toLowerCase().includes(q)
      return mc && ms
    }))
  }, [templates, search, cat])

  function requireAdmin(action, payload) {
    if (isAdmin) {
      if (action === 'upload') setUpload(true)
      if (action === 'delete') doDelete(payload)
    } else {
      setPwAction(action)
      setPendingDel(payload)
      setShowPw(true)
    }
  }

  function onPasswordSuccess() {
    setIsAdmin(true)
    setShowPw(false)
    if (pwAction === 'upload') setUpload(true)
    if (pwAction === 'delete' && pendingDel) doDelete(pendingDel)
    setPwAction(null); setPendingDel(null)
  }

  async function doDelete(t) {
    if (!confirm(`Delete "${t.name}"?`)) return
    await supabase.storage.from(BUCKET).remove([t.file_key])
    if (t.thumbnail_key) await supabase.storage.from(BUCKET).remove([t.thumbnail_key])
    await supabase.from('templates').delete().eq('id', t.id)
    setTemplates(p => p.filter(x => x.id !== t.id))
  }

  return (
    <>
      <style>{css}</style>

      <div className="header">
        <div className="header-inner">
          <div className="header-top">
            <div>
              <div className="logo-main">Eternal Frames</div>
              <div className="logo-sub">Wedding Templates</div>
            </div>
            <button className="upload-btn" onClick={() => requireAdmin('upload')}>
              {isAdmin ? '✦ Upload' : '🔐 Upload'}
            </button>
          </div>
          <div className="search-wrap">
            <span className="search-sym">🔍</span>
            <input className="search-input" value={search}
              onChange={e=>setSearch(e.target.value)} placeholder="Search templates…"/>
          </div>
          <div className="tabs-wrap">
            {CATEGORIES.map(c => (
              <button key={c.value} className={`tab${cat===c.value?' on':''}`}
                onClick={()=>setCat(c.value)}>{c.label}</button>
            ))}
          </div>
        </div>
      </div>

      <div className="meta-bar">
        {loading?'Loading…':`${filtered.length} Template${filtered.length!==1?'s':''}`}
      </div>

      <div className="grid">
        {!loading && filtered.length===0 && (
          <div className="empty">
            {templates.length===0?'Upload your first template ✨':'No templates found'}
          </div>
        )}
        {filtered.map(t => (
          <Card
            key={t.id} t={t} isAdmin={isAdmin}
            onClick={() => setSelected(t)}
            onDelete={t => requireAdmin('delete', t)}
          />
        ))}
      </div>

      {selected  && <Fullscreen t={selected} onClose={() => setSelected(null)}/>}
      {upload    && <UploadModal onClose={() => setUpload(false)} onUploaded={t => setTemplates(p=>[t,...p])}/>}
      {showPw    && <PasswordModal onSuccess={onPasswordSuccess} onCancel={() => setShowPw(false)}/>}
    </>
  )
}