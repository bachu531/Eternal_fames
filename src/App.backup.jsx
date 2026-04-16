import { useState, useEffect, useRef } from 'react'
import { createClient } from '@supabase/supabase-js'

const supabase = createClient(
  'https://zphekgubehkbrjdlvakb.supabase.co',
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InpwaGVrZ3ViZWhrYnJqZGx2YWtiIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzU1NzM3ODcsImV4cCI6MjA5MTE0OTc4N30.oovdtdvNupCtxtfyKCbgOgobo14SYQmgQmoR8kxqbu4'
)

const BUCKET = 'media'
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

  /* GRID — 2 col */
  .grid{display:grid;grid-template-columns:repeat(2,1fr);gap:12px;padding:0 12px 100px;}

  /* CARD */
  .card{
    position:relative;border-radius:24px;overflow:hidden;cursor:pointer;
    background:rgba(255,255,255,0.5);
    backdrop-filter:blur(16px);-webkit-backdrop-filter:blur(16px);
    border:2px solid rgba(255,255,255,0.85);
    box-shadow:0 8px 24px rgba(180,100,200,0.15),inset 0 1px 0 rgba(255,255,255,0.95);
    transition:transform 0.35s cubic-bezier(0.34,1.56,0.64,1), box-shadow 0.35s ease;
    will-change:transform;
    transform:scale(1) translateY(0px);
  }
  .card.hovered{
    transform:scale(1.07) translateY(-6px);
    box-shadow:0 28px 50px rgba(180,100,200,0.35),inset 0 1px 0 rgba(255,255,255,0.95);
    z-index:10;
  }

  /* MEDIA AREA */
  .card-media{position:relative;width:100%;aspect-ratio:3/4;overflow:hidden;background:#e8d5f0;}
  .card-media img{
    position:absolute;inset:0;width:100%;height:100%;object-fit:cover;
    transition:opacity 0.5s ease;z-index:1;
  }
  .card-media video{
    position:absolute;inset:0;width:100%;height:100%;object-fit:cover;
    opacity:0;transition:opacity 0.5s ease;z-index:2;
  }
  .card.hovered .card-media img{opacity:0;}
  .card.hovered .card-media video{opacity:1;}

  .play-pill{
    position:absolute;bottom:10px;left:50%;transform:translateX(-50%);
    background:rgba(255,255,255,0.85);backdrop-filter:blur(8px);
    border-radius:50px;padding:5px 14px;
    display:flex;align-items:center;gap:5px;
    font-size:11px;font-weight:700;color:#9c27b0;
    box-shadow:0 4px 12px rgba(150,80,200,0.2);
    z-index:3;transition:opacity 0.3s;
    white-space:nowrap;
  }
  .card.hovered .play-pill{opacity:0;}

  .card-info{padding:10px 12px 12px;}
  .card-badge{
    display:inline-flex;align-items:center;
    font-size:8px;font-weight:800;letter-spacing:1.5px;
    text-transform:uppercase;padding:3px 10px;
    border-radius:50px;margin-bottom:6px;
  }
  .card-title{font-family:'Fraunces',serif;font-size:13px;color:#2d2d3a;font-style:italic;line-height:1.3;}
  .card-sub{font-size:9px;font-weight:700;color:rgba(100,60,150,0.4);letter-spacing:1px;text-transform:uppercase;margin-top:3px;}
  .card-del{
    position:absolute;top:10px;right:10px;z-index:20;
    width:26px;height:26px;border-radius:50%;
    background:rgba(255,255,255,0.85);border:1.5px solid rgba(220,100,150,0.3);
    color:rgba(200,50,100,0.7);font-size:10px;cursor:pointer;
    display:flex;align-items:center;justify-content:center;
    box-shadow:0 2px 8px rgba(200,50,100,0.15);
  }

  /* BROKEN IMG fallback */
  img[src=""],img:not([src]){display:none;}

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
  .thumb-status{
    padding:10px 16px;border-radius:16px;
    background:rgba(255,255,255,0.5);border:2px solid rgba(255,255,255,0.8);
    font-size:12px;font-weight:600;color:rgba(100,60,150,0.6);
    display:flex;align-items:center;gap:8px;margin-bottom:18px;
  }
`

// ── CARD ──────────────────────────────────────────────────────────────────────
function Card({ t, onClick, onDelete }) {
  const isVid    = t.category.includes('video')
  const b        = BADGE[t.category]
  const thumbUrl = getUrl(t.thumbnail_key || t.file_key)
  const vidUrl   = isVid ? getUrl(t.file_key) : null
  const vidRef   = useRef(null)
  const holdRef  = useRef(null)
  const [hovered, setHovered] = useState(false)

  function activate() {
    setHovered(true)
    if (vidRef.current) {
      vidRef.current.currentTime = 0
      vidRef.current.play().catch(() => {})
    }
  }

  function deactivate() {
    setHovered(false)
    if (vidRef.current) {
      vidRef.current.pause()
      vidRef.current.currentTime = 0
    }
  }

  // Scrub frames like PH — jump to % of duration
  useEffect(() => {
    if (!hovered || !isVid || !vidRef.current) return
    const vid = vidRef.current
    const jumps = [0.05, 0.15, 0.25, 0.4, 0.55, 0.7, 0.85]
    let i = 0
    const iv = setInterval(() => {
      if (vid.duration && !isNaN(vid.duration)) {
        vid.currentTime = vid.duration * jumps[i % jumps.length]
        i++
      }
    }, 700)
    return () => clearInterval(iv)
  }, [hovered, isVid])

  return (
    <div
      className={`card${hovered ? ' hovered' : ''}`}
      onClick={() => { deactivate(); onClick() }}
      // Desktop
      onMouseEnter={activate}
      onMouseLeave={deactivate}
      // Mobile — hold to preview
      onTouchStart={() => { holdRef.current = setTimeout(activate, 350) }}
      onTouchEnd={() => {
        clearTimeout(holdRef.current)
        if (!hovered) onClick()
        else setTimeout(deactivate, 1000)
      }}
      onTouchCancel={() => { clearTimeout(holdRef.current); deactivate() }}
    >
      <div className="card-media">
        {/* Thumbnail */}
        <img src={thumbUrl} alt={t.name} loading="lazy"/>
        {/* Video preview — only render for videos */}
        {isVid && (
          <video
            ref={vidRef}
            src={vidUrl}
            muted playsInline preload="none"
          />
        )}
        {isVid && (
          <div className="play-pill">▶ {CAT_LABEL[t.category]}</div>
        )}
      </div>
      <div className="card-info">
        <div className="card-badge" style={{ background: b.bg, color: b.color }}>{b.label}</div>
        <div className="card-title">{t.name}</div>
        <div className="card-sub">{CAT_LABEL[t.category]}</div>
      </div>
      <button className="card-del" onClick={e => { e.stopPropagation(); onDelete(t) }}>✕</button>
    </div>
  )
}

// ── UPLOAD MODAL ──────────────────────────────────────────────────────────────
function UploadModal({ onClose, onUploaded }) {
  const [name, setName]       = useState('')
  const [tags, setTags]       = useState('')
  const [cat, setCat]         = useState('')
  const [file, setFile]       = useState(null)
  const [thumb, setThumb]     = useState(null)
  const [thumbUrl, setThumbUrl] = useState(null)
  const [prev, setPrev]       = useState(null)
  const [prog, setProg]       = useState(0)
  const [status, setStatus]   = useState('idle')
  const [err, setErr]         = useState('')
  const [thumbReady, setThumbReady] = useState(false)
  const fRef   = useRef()
  const tRef   = useRef()
  const vidRef = useRef()
  const isVid  = file?.type?.startsWith('video/')

  // Auto-generate thumbnail from video using canvas
  function generateThumb() {
    const vid = vidRef.current
    if (!vid || !vid.videoWidth) return
    try {
      const canvas = document.createElement('canvas')
      canvas.width  = vid.videoWidth
      canvas.height = vid.videoHeight
      canvas.getContext('2d').drawImage(vid, 0, 0)
      canvas.toBlob(blob => {
        if (!blob) return
        const f = new File([blob], 'thumbnail.jpg', { type: 'image/jpeg' })
        setThumb(f)
        setThumbUrl(URL.createObjectURL(blob))
        setThumbReady(true)
      }, 'image/jpeg', 0.9)
    } catch(e) {}
  }

  function onVideoMeta() {
    if (!vidRef.current) return
    vidRef.current.currentTime = 1.5
  }
  function onVideoSeeked() { generateThumb() }

  function pick(e) {
    const f = e.target.files[0]; if (!f) return
    setFile(f)
    setPrev(URL.createObjectURL(f))
    setThumb(null); setThumbUrl(null); setThumbReady(false)
    if (!name) setName(f.name.replace(/\.[^.]+$/, '').replace(/[-_]/g, ' '))
  }

  async function submit() {
    if (!file || !name || !cat) { setErr('Please select category, file and name.'); return }
    setErr(''); setStatus('uploading'); setProg(10)
    try {
      const ext = file.name.split('.').pop()
      const fk  = `${cat}/${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`
      setProg(20)
      const { error: e1 } = await supabase.storage.from(BUCKET).upload(fk, file, { contentType: file.type })
      if (e1) throw e1
      setProg(60)
      let tk = null
      if (thumb) {
        tk = `thumbnails/${Date.now()}.jpg`
        await supabase.storage.from(BUCKET).upload(tk, thumb, { contentType: 'image/jpeg' })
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
    <div className="modal-back" onClick={e => e.target === e.currentTarget && onClose()}>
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
                  onLoadedMetadata={onVideoMeta}
                  onSeeked={onVideoSeeked}
                />
              : <img src={prev} style={{maxWidth:'100%',maxHeight:140,borderRadius:12,objectFit:'contain'}}/>
            : <>
                <div className="drop-icon">☁️</div>
                <div className="drop-text">Tap to choose image or video</div>
                <div className="drop-hint">or drag & drop here</div>
              </>
          }
        </div>

        {/* Thumbnail preview */}
        {isVid && (
          <div>
            <span className="mlabel">Thumbnail</span>
            <div className="thumb-status">
              <span>{thumbReady ? '✅ Thumbnail ready' : '⏳ Generating from video…'}</span>
              <span style={{marginLeft:'auto',fontSize:10,opacity:0.5,cursor:'pointer',textDecoration:'underline'}}
                onClick={() => tRef.current.click()}>Change</span>
              <input ref={tRef} type="file" accept="image/*" style={{display:'none'}}
                onChange={e => {
                  const f = e.target.files[0]
                  if (f) { setThumb(f); setThumbUrl(URL.createObjectURL(f)); setThumbReady(true) }
                }}/>
            </div>
            {thumbUrl && (
              <img src={thumbUrl}
                style={{width:'100%',height:90,objectFit:'cover',borderRadius:12,marginBottom:18,border:'2px solid rgba(255,255,255,0.8)'}}/>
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

// ── MAIN ──────────────────────────────────────────────────────────────────────
export default function App() {
  const [templates, setTemplates] = useState([])
  const [filtered,  setFiltered]  = useState([])
  const [search,    setSearch]    = useState('')
  const [cat,       setCat]       = useState('')
  const [selected,  setSelected]  = useState(null)
  const [upload,    setUpload]    = useState(false)
  const [loading,   setLoading]   = useState(true)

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

  async function del(t) {
    if (!confirm(`Delete "${t.name}"?`)) return
    await supabase.storage.from(BUCKET).remove([t.file_key])
    if (t.thumbnail_key) await supabase.storage.from(BUCKET).remove([t.thumbnail_key])
    await supabase.from('templates').delete().eq('id',t.id)
    setTemplates(p => p.filter(x => x.id!==t.id))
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
            <button className="upload-btn" onClick={() => setUpload(true)}>✦ Upload</button>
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
          <Card key={t.id} t={t} onClick={()=>setSelected(t)} onDelete={del}/>
        ))}
      </div>

      {selected && <Fullscreen t={selected} onClose={()=>setSelected(null)}/>}
      {upload   && <UploadModal onClose={()=>setUpload(false)} onUploaded={t=>setTemplates(p=>[t,...p])}/>}
    </>
  )
}