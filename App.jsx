import { useState, useRef } from "react";

// ── Data ─────────────────────────────────────────────────────────
const INIT_BAGS = [
  { id:1, name:"50L  縦走ザック",   maker:"Gregory",        volume:"50L", type:"縦走",   photo:null },
  { id:2, name:"25L  日帰りザック", maker:"Osprey",         volume:"26L", type:"日帰り", photo:null },
  { id:3, name:"15L  デイパック",   maker:"The North Face", volume:"15L", type:"デイ",   photo:null },
];
const INIT_SHOES = [
  { id:1, name:"トレッキングシューズ", maker:"Salomon",     model:"X Ultra 4",  type:"トレッキング", photo:null },
  { id:2, name:"アルパインブーツ",     maker:"La Sportiva", model:"Nepal Cube",  type:"アルパイン",   photo:null },
];
const INIT_CRAMPONS = [
  { id:1, name:"12本爪アイゼン", maker:"GRIVEL", model:"G12", type:"12本爪", photo:null },
];
const CATS = [
  { key:"safety", label:"安全装備"     },
  { key:"wear",   label:"服装"         },
  { key:"food",   label:"食料・水"     },
  { key:"lodge",  label:"泊装備"       },
  { key:"camp",   label:"キャンプ道具" },
];
const INIT_GEAR = [
  { id:1,  cat:"safety", name:"熊鈴",                 brand:"ISUKA",            photo:null, weight:"60g"   },
  { id:2,  cat:"safety", name:"ファーストエイドキット",brand:"Adventure Medical",photo:null, weight:"210g"  },
  { id:3,  cat:"safety", name:"ホイッスル",            brand:"Fox 40",           photo:null, weight:"12g"   },
  { id:4,  cat:"safety", name:"エマージェンシーシート",brand:"SOL",              photo:null, weight:"43g"   },
  { id:5,  cat:"safety", name:"ヘッドランプ",          brand:"PETZL Actik Core", photo:null, weight:"87g"   },
  { id:6,  cat:"wear",   name:"レインジャケット",      brand:"mont-bell",        photo:null, weight:"290g"  },
  { id:7,  cat:"wear",   name:"レインパンツ",          brand:"mont-bell",        photo:null, weight:"180g"  },
  { id:8,  cat:"wear",   name:"ミッドレイヤー",        brand:"Patagonia",        photo:null, weight:"340g"  },
  { id:9,  cat:"wear",   name:"グローブ",              brand:"Black Diamond",    photo:null, weight:"60g"   },
  { id:10, cat:"wear",   name:"帽子",                  brand:"Columbia",         photo:null, weight:"80g"   },
  { id:11, cat:"food",   name:"水筒 1.0L",             brand:"Nalgene",          photo:null, weight:"180g"  },
  { id:12, cat:"food",   name:"ソフトフラスク",        brand:"Salomon",          photo:null, weight:"57g"   },
  { id:13, cat:"food",   name:"行動食",                brand:"—",                photo:null, weight:"—"     },
  { id:14, cat:"food",   name:"コッヘル",              brand:"EVERNEW",          photo:null, weight:"135g"  },
  { id:15, cat:"food",   name:"バーナー",              brand:"SOTO WindMaster",  photo:null, weight:"67g"   },
  { id:16, cat:"lodge",  name:"シュラフ",              brand:"Montbell #3",      photo:null, weight:"690g"  },
  { id:17, cat:"lodge",  name:"スリーピングマット",    brand:"Therm-a-Rest",     photo:null, weight:"410g"  },
  { id:18, cat:"lodge",  name:"テント",                brand:"Hilleberg Akto",   photo:null, weight:"1800g" },
  { id:19, cat:"lodge",  name:"ランタン",              brand:"Snow Peak",        photo:null, weight:"76g"   },
  { id:20, cat:"lodge",  name:"トレッキングポール",    brand:"Black Diamond",    photo:null, weight:"450g"  },
  { id:21, cat:"camp",   name:"焚き火台",              brand:"Snow Peak",        photo:null, weight:"900g"  },
  { id:22, cat:"camp",   name:"チェア",                brand:"Helinox",          photo:null, weight:"490g"  },
  { id:23, cat:"camp",   name:"テーブル",              brand:"Snow Peak",        photo:null, weight:"510g"  },
  { id:24, cat:"camp",   name:"グリル",                brand:"LOGOS",            photo:null, weight:"350g"  },
  { id:25, cat:"camp",   name:"斧",                    brand:"Hultafors",        photo:null, weight:"600g"  },
];

function pickPhoto(cb) {
  const inp = document.createElement("input");
  inp.type = "file"; inp.accept = "image/*";
  inp.onchange = e => {
    const f = e.target.files[0]; if (!f) return;
    const r = new FileReader();
    r.onload = ev => cb(ev.target.result);
    r.readAsDataURL(f);
  };
  inp.click();
}

// ── App ──────────────────────────────────────────────────────────
export default function App() {
  const F = "'Helvetica Neue','Hiragino Kaku Gothic ProN',Arial,sans-serif";

  const [phase, setPhase]   = useState("bag");
  const [bags, setBags]     = useState(INIT_BAGS);
  const [shoes, setShoes]   = useState(INIT_SHOES);
  const [crampons, setCrampons] = useState(INIT_CRAMPONS);
  const [gear, setGear]     = useState(INIT_GEAR);
  const [bagId, setBagId]   = useState(null);
  const [shoeId, setShoeId] = useState(null);
  const [cramponId, setCramponId] = useState(null);
  const [selected, setSelected]   = useState(new Set());
  const [packed, setPacked]       = useState(new Set());
  const [packedShoe, setPackedShoe]       = useState(false);
  const [packedCrampon, setPackedCrampon] = useState(false);
  const [expandCat, setExpCat]    = useState(null);
  const [toast, setToast]         = useState(null);

  // Gear sort/edit
  const [sortMode, setSortMode]   = useState(false);
  const [editGearId, setEditGearId] = useState(null);
  const [editGearVal, setEditGearVal] = useState({ name:"", brand:"" });
  const longPressTimer = useRef(null);

  // Add gear modal
  const [addGearOpen, setAddGearOpen] = useState(false);
  const [addGearData, setAddGearData] = useState({ name:"", brand:"", weight:"", cat:"safety", photo:null });

  // Add item modal (bag/shoe/crampon) — manual only
  const [itemModal, setItemModal] = useState(null);
  const [itemData, setItemData]   = useState({ name:"", maker:"", volume:"", model:"", type:"" });

  const scrollRef = useRef(null);
  const catRefs   = useRef({});

  function notify(m) { setToast(m); setTimeout(()=>setToast(null), 2200); }

  function toggleSelect(id) {
    setSelected(s => { const n=new Set(s); n.has(id)?n.delete(id):n.add(id); return n; });
  }
  function togglePacked(id) {
    setPacked(s => { const n=new Set(s); n.has(id)?n.delete(id):n.add(id); return n; });
  }
  function resetAll() {
    setPacked(new Set()); setSelected(new Set());
    setPackedShoe(false); setPackedCrampon(false);
    setPhase("bag"); setBagId(null); setShoeId(null); setCramponId(null);
    notify("リセットしました");
  }

  function openCat(key) {
    const wasOpen = expandCat===key;
    setExpCat(wasOpen?null:key);
    if (!wasOpen) {
      setTimeout(()=>{
        const el = catRefs.current[key];
        if (el && scrollRef.current)
          scrollRef.current.scrollTo({ top:Math.max(el.offsetTop-108,0), behavior:"smooth" });
      },60);
    }
  }

  function lpStart(id) { longPressTimer.current = setTimeout(()=>setSortMode(true), 500); }
  function lpEnd()      { clearTimeout(longPressTimer.current); }

  function moveGear(id, dir) {
    setGear(prev => {
      const arr=[...prev], idx=arr.findIndex(x=>x.id===id), tgt=idx+dir;
      if (tgt<0||tgt>=arr.length||arr[idx].cat!==arr[tgt]?.cat) return prev;
      [arr[idx],arr[tgt]]=[arr[tgt],arr[idx]]; return arr;
    });
  }
  function deleteGear(id) {
    setGear(g=>g.filter(x=>x.id!==id));
    setSelected(s=>{ const n=new Set(s); n.delete(id); return n; });
    setPacked(p=>{ const n=new Set(p); n.delete(id); return n; });
  }

  function confirmAddItem() {
    const d = itemData;
    if (itemModal==="addBag")
      setBags(b=>[...b,{ id:Date.now(), name:d.name||"新しいザック", maker:d.maker||"—", volume:d.volume||"—", type:d.type||"—", photo:null }]);
    else if (itemModal==="addShoe")
      setShoes(s=>[...s,{ id:Date.now(), name:d.name||"新しい靴", maker:d.maker||"—", model:d.model||"—", type:d.type||"—", photo:null }]);
    else
      setCrampons(c=>[...c,{ id:Date.now(), name:d.name||"新しいアイゼン", maker:d.maker||"—", model:d.model||"—", type:d.type||"—", photo:null }]);
    notify(`"${d.name}" を追加しました`);
    setItemModal(null); setItemData({ name:"", maker:"", volume:"", model:"", type:"" });
  }

  function commitAddGear() {
    const item = { id:Date.now(), name:addGearData.name||"新しいギア", brand:addGearData.brand||"—",
      cat:addGearData.cat, weight:addGearData.weight||"—", photo:addGearData.photo||null };
    setGear(g=>[...g,item]); notify(`"${item.name}" を追加しました`);
    setAddGearOpen(false); setAddGearData({ name:"", brand:"", weight:"", cat:"safety", photo:null });
  }

  const bag     = bags.find(b=>b.id===bagId);
  const shoe    = shoes.find(s=>s.id===shoeId);
  const crampon = crampons.find(c=>c.id===cramponId);
  const selList = gear.filter(g=>selected.has(g.id));
  const totalPack = selected.size + (shoe?1:0) + (crampon?1:0);
  const donePack  = packed.size + (shoe&&packedShoe?1:0) + (crampon&&packedCrampon?1:0);

  const btnBlack  = { background:"#222",color:"#fff",border:"none",padding:"11px 16px",fontFamily:F,fontSize:13,letterSpacing:".05em",cursor:"pointer",width:"100%",textAlign:"center" };
  const btnOutline= { background:"transparent",color:"#222",border:"1.5px solid #222",padding:"10px 16px",fontFamily:F,fontSize:12,cursor:"pointer",width:"100%" };
  const inputLine = { width:"100%",border:"none",borderBottom:"1.5px solid #222",padding:"8px 2px",fontFamily:F,fontSize:14,outline:"none",background:"transparent",marginBottom:10 };
  const inputSm   = { width:"100%",border:"none",borderBottom:"1px solid #ddd",padding:"7px 2px",fontFamily:F,fontSize:13,outline:"none",background:"transparent",marginBottom:10 };

  function PackRow({ photo, icon, name, sub, sub2, done, onToggle }) {
    return (
      <div style={{ display:"flex",alignItems:"center",padding:"11px 14px",background:"#fff",borderBottom:"1px solid #eee",gap:11,cursor:"pointer",opacity:done?0.6:1 }}
        onClick={onToggle}>
        <div style={{ width:50,height:50,borderRadius:4,overflow:"hidden",flexShrink:0,background:"#e2e2e0",display:"flex",alignItems:"center",justifyContent:"center",fontSize:20 }}>
          {photo?<img src={photo} style={{ width:"100%",height:"100%",objectFit:"cover" }} alt=""/>:icon}
        </div>
        <div style={{ flex:1,minWidth:0 }}>
          <div style={{ fontSize:14,fontWeight:600,textDecoration:done?"line-through":"none",color:done?"#aaa":"#222",marginBottom:2 }}>{name}</div>
          {sub  && <div style={{ fontSize:11,color:"#aaa" }}>{sub}</div>}
          {sub2 && <div style={{ fontSize:10,color:"#ccc" }}>{sub2}</div>}
        </div>
        <div style={{ width:24,height:24,borderRadius:"50%",border:`1.5px solid ${done?"#5a8a5a":"#ccc"}`,background:done?"#5a8a5a":"transparent",display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0 }}>
          {done&&<span style={{ color:"#fff",fontSize:12,fontWeight:700 }}>✓</span>}
        </div>
      </div>
    );
  }

  return (
    <div style={{ fontFamily:F,background:"#f5f5f3",minHeight:"100vh",maxWidth:430,margin:"0 auto",display:"flex",flexDirection:"column" }}>
      <style>{`
        *{box-sizing:border-box;margin:0;padding:0;}
        ::-webkit-scrollbar{display:none;}
        .fi{animation:fi .2s ease;}
        @keyframes fi{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:translateY(0)}}
        .gear-img{width:100%;aspect-ratio:1;object-fit:cover;background:#e2e2e0;}
        .gear-grid{display:grid;grid-template-columns:1fr 1fr 1fr;gap:1px;background:#ddd;}
        .gear-cell{background:#fff;position:relative;overflow:hidden;}
        .gear-cell.sel{outline:2.5px solid #222;outline-offset:-2.5px;}
        .gear-info{padding:7px 8px 9px;}
        .cat-hdr{display:flex;justify-content:space-between;align-items:center;padding:13px 14px;cursor:pointer;background:#fff;}
        .cat-hdr:active{background:#f0f0ee;}
        .phase-tab{flex:1;padding:9px 4px;background:none;border:none;font-family:inherit;font-size:10px;letter-spacing:.06em;cursor:pointer;border-bottom:2px solid transparent;color:#aaa;}
        .phase-tab.on{color:#222;border-bottom-color:#222;}
        .bag-card{background:#fff;border:1.5px solid #e0e0de;padding:15px 14px;cursor:pointer;margin-bottom:8px;}
        .bag-card.sel{border-color:#222;}
        .shoe-card{background:#fff;border:1.5px solid #e0e0de;padding:14px;cursor:pointer;margin-bottom:8px;display:flex;align-items:center;gap:12px;}
        .shoe-card.sel{border-color:#222;}
        .bottom-bar{position:fixed;bottom:0;left:50%;transform:translateX(-50%);width:100%;max-width:430px;background:#fff;border-top:1px solid #e0e0de;display:flex;z-index:100;padding-bottom:env(safe-area-inset-bottom,0);}
        .toast{position:fixed;bottom:66px;left:50%;transform:translateX(-50%);background:#222;color:#fff;font-size:11px;letter-spacing:.06em;padding:8px 18px;white-space:nowrap;z-index:9999;animation:fi .2s ease;}
        .gear-name{font-size:11px;font-weight:600;line-height:1.3;margin-bottom:2px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}
        .gear-brand{font-size:9px;color:#888;}
        .edit-input{width:100%;border:1px solid #ccc;border-radius:3px;padding:5px 7px;font-family:inherit;font-size:12px;outline:none;margin-bottom:5px;}
        .sm-btn{background:none;border:1px solid #ccc;padding:5px 9px;font-family:inherit;font-size:10px;cursor:pointer;border-radius:3px;}
        .sm-btn.ok{border-color:#222;background:#222;color:#fff;}
        .sm-btn.del{border-color:#c00;color:#c00;}
        .sort-banner{background:#f0e8d0;border-bottom:1px solid #ddd;padding:9px 14px;display:flex;justify-content:space-between;align-items:center;}
        .modal-wrap{position:fixed;inset:0;background:rgba(0,0,0,.5);z-index:300;display:flex;align-items:flex-end;}
        .modal-box{background:#fff;width:100%;max-width:430px;margin:0 auto;border-radius:16px 16px 0 0;padding:20px 16px 36px;}
        .radio-circle{width:20px;height:20px;border:1.5px solid #222;border-radius:50%;background:transparent;display:flex;align-items:center;justify-content:center;flex-shrink:0;}
        .radio-circle.on{background:#222;}
      `}</style>

      {toast && <div className="toast">{toast}</div>}

      {/* ── Add Item Modal (bag/shoe/crampon) ── */}
      {itemModal && (
        <div className="modal-wrap" onClick={()=>{ setItemModal(null); setItemData({ name:"",maker:"",volume:"",model:"",type:"" }); }}>
          <div className="modal-box" onClick={e=>e.stopPropagation()}>
            <p style={{ fontSize:13,fontWeight:600,marginBottom:14 }}>
              {itemModal==="addBag"?"ザックを追加":itemModal==="addShoe"?"登山靴を追加":"アイゼンを追加"}
            </p>
            <input style={inputLine} placeholder="名前 *" value={itemData.name} onChange={e=>setItemData(d=>({...d,name:e.target.value}))} />
            <input style={inputSm} placeholder="メーカー" value={itemData.maker} onChange={e=>setItemData(d=>({...d,maker:e.target.value}))} />
            {itemModal==="addBag" && (
              <>
                <input style={inputSm} placeholder="容量（例：50L）" value={itemData.volume} onChange={e=>setItemData(d=>({...d,volume:e.target.value}))} />
                <input style={inputSm} placeholder="タイプ（縦走/日帰り/デイ）" value={itemData.type} onChange={e=>setItemData(d=>({...d,type:e.target.value}))} />
              </>
            )}
            {(itemModal==="addShoe"||itemModal==="addCrampon") && (
              <>
                <input style={inputSm} placeholder="モデル名" value={itemData.model} onChange={e=>setItemData(d=>({...d,model:e.target.value}))} />
                <input style={{ ...inputSm,marginBottom:16 }} placeholder={itemModal==="addShoe"?"タイプ（トレッキング/アルパイン）":"タイプ（6本爪/12本爪）"} value={itemData.type} onChange={e=>setItemData(d=>({...d,type:e.target.value}))} />
              </>
            )}
            <div style={{ display:"flex",gap:8,marginTop:4 }}>
              <button style={{ ...btnOutline,flex:1 }} onClick={()=>{ setItemModal(null); setItemData({ name:"",maker:"",volume:"",model:"",type:"" }); }}>キャンセル</button>
              <button style={{ ...btnBlack,flex:2,fontSize:12 }} disabled={!itemData.name.trim()} onClick={confirmAddItem}>追加する</button>
            </div>
          </div>
        </div>
      )}

      {/* ── Add Gear Modal ── */}
      {addGearOpen && (
        <div className="modal-wrap" onClick={()=>{ setAddGearOpen(false); setAddGearData({ name:"",brand:"",weight:"",cat:"safety",photo:null }); }}>
          <div className="modal-box" onClick={e=>e.stopPropagation()}>
            <p style={{ fontSize:13,fontWeight:600,marginBottom:14 }}>ギアを追加</p>
            {/* Photo */}
            <div onClick={()=>pickPhoto(d=>setAddGearData(g=>({...g,photo:d})))}
              style={{ width:"100%",height:90,background:"#f5f5f3",border:"1.5px dashed #ccc",borderRadius:8,display:"flex",alignItems:"center",justifyContent:"center",cursor:"pointer",marginBottom:12,overflow:"hidden" }}>
              {addGearData.photo
                ? <img src={addGearData.photo} style={{ width:"100%",height:"100%",objectFit:"cover" }} alt="" />
                : <span style={{ fontSize:12,color:"#aaa" }}>📷 写真を選ぶ</span>}
            </div>
            <input style={inputLine} placeholder="名前 *" value={addGearData.name} onChange={e=>setAddGearData(g=>({...g,name:e.target.value}))} />
            <input style={inputSm} placeholder="ブランド" value={addGearData.brand} onChange={e=>setAddGearData(g=>({...g,brand:e.target.value}))} />
            <input style={inputSm} placeholder="重量（例：120g）" value={addGearData.weight} onChange={e=>setAddGearData(g=>({...g,weight:e.target.value}))} />
            <select style={{ ...inputSm,marginBottom:16 }} value={addGearData.cat} onChange={e=>setAddGearData(g=>({...g,cat:e.target.value}))}>
              {CATS.map(c=><option key={c.key} value={c.key}>{c.label}</option>)}
            </select>
            <div style={{ display:"flex",gap:8 }}>
              <button style={{ ...btnOutline,flex:1 }} onClick={()=>{ setAddGearOpen(false); setAddGearData({ name:"",brand:"",weight:"",cat:"safety",photo:null }); }}>キャンセル</button>
              <button style={{ ...btnBlack,flex:2,fontSize:12 }} disabled={!addGearData.name.trim()} onClick={commitAddGear}>追加する</button>
            </div>
          </div>
        </div>
      )}

      {/* ── HEADER ── */}
      <div style={{ background:"#fff",borderBottom:"1px solid #e0e0de",padding:"14px 14px 0",flexShrink:0 }}>
        <div style={{ display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:10 }}>
          <span style={{ fontSize:11,letterSpacing:".12em" }}>Zackpack.</span>
          {phase!=="bag" && (
            <button style={{ background:"none",border:"none",fontSize:11,color:"#aaa",cursor:"pointer",fontFamily:F }}
              onClick={()=>{ setPhase("bag"); setBagId(null); setShoeId(null); setCramponId(null); }}>← ザック選択に戻る</button>
          )}
        </div>
        <div style={{ display:"flex",borderTop:"1px solid #eee" }}>
          {[{key:"bag",label:"01  ザック"},{key:"shoe",label:"02  靴"},{key:"gear",label:"03  ギア"},{key:"pack",label:"04  パック"}].map(t=>(
            <button key={t.key} className={`phase-tab ${phase===t.key?"on":""}`}
              onClick={()=>{ if(t.key==="bag"){setPhase("bag");return;} if(!bagId)return; setPhase(t.key); }}>
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* ── SCROLL ── */}
      <div ref={scrollRef} style={{ flex:1,overflowY:"auto",paddingBottom:56 }}>

        {/* ════ 01 ザック ════ */}
        {phase==="bag" && (
          <div className="fi" style={{ padding:"18px 14px 0" }}>
            <p style={{ fontSize:11,color:"#888",marginBottom:14 }}>今回持っていくザックを選んでください</p>
            {bags.map(b=>(
              <div key={b.id} className={`bag-card ${bagId===b.id?"sel":""}`} onClick={()=>setBagId(b.id===bagId?null:b.id)}>
                <div style={{ display:"flex",gap:12,alignItems:"center" }}>
                  <div style={{ width:48,height:48,background:"#eee",borderRadius:6,overflow:"hidden",flexShrink:0,cursor:"pointer" }}
                    onClick={e=>{ e.stopPropagation(); pickPhoto(d=>setBags(p=>p.map(x=>x.id===b.id?{...x,photo:d}:x))); }}>
                    {b.photo?<img src={b.photo} style={{ width:"100%",height:"100%",objectFit:"cover" }} alt=""/>
                      :<div style={{ width:"100%",height:"100%",display:"flex",alignItems:"center",justifyContent:"center",fontSize:20 }}>🎒</div>}
                  </div>
                  <div style={{ flex:1 }}>
                    <div style={{ fontSize:14,fontWeight:600,marginBottom:2 }}>{b.name}</div>
                    <div style={{ fontSize:11,color:"#888" }}>{b.maker}　{b.volume}　{b.type}</div>
                  </div>
                  <div className={`radio-circle ${bagId===b.id?"on":""}`}>
                    {bagId===b.id&&<span style={{ color:"#fff",fontSize:11 }}>✓</span>}
                  </div>
                </div>
              </div>
            ))}
            <div style={{ display:"flex",gap:8,marginTop:4,marginBottom:16 }}>
              <button style={{ ...btnOutline,flex:1,fontSize:12 }} onClick={()=>setItemModal("addBag")}>+ ザックを追加</button>
              {bagId&&<button style={{ ...btnBlack,flex:2,fontSize:12 }} onClick={()=>setPhase("shoe")}>靴を選ぶ →</button>}
            </div>
          </div>
        )}

        {/* ════ 02 靴 ════ */}
        {phase==="shoe" && (
          <div className="fi" style={{ padding:"18px 14px 0" }}>
            <div style={{ background:"#222",color:"#fff",padding:"9px 12px",marginBottom:14,display:"flex",alignItems:"center",gap:10,borderRadius:4 }}>
              <div style={{ width:28,height:28,borderRadius:4,overflow:"hidden",background:"rgba(255,255,255,.15)",flexShrink:0,display:"flex",alignItems:"center",justifyContent:"center" }}>
                {bag?.photo?<img src={bag.photo} style={{ width:"100%",height:"100%",objectFit:"cover" }} alt=""/>:<span style={{ fontSize:14 }}>🎒</span>}
              </div>
              <span style={{ fontSize:11 }}>{bag?.name}</span>
            </div>
            <p style={{ fontSize:11,color:"#888",marginBottom:12 }}>登山靴を選んでください</p>
            {shoes.map(s=>(
              <div key={s.id} className={`shoe-card ${shoeId===s.id?"sel":""}`} onClick={()=>setShoeId(s.id===shoeId?null:s.id)}>
                <div style={{ width:44,height:44,background:"#eee",borderRadius:6,overflow:"hidden",flexShrink:0,cursor:"pointer" }}
                  onClick={e=>{ e.stopPropagation(); pickPhoto(d=>setShoes(p=>p.map(x=>x.id===s.id?{...x,photo:d}:x))); }}>
                  {s.photo?<img src={s.photo} style={{ width:"100%",height:"100%",objectFit:"cover" }} alt=""/>:<span style={{ fontSize:18 }}>👟</span>}
                </div>
                <div style={{ flex:1 }}>
                  <div style={{ fontSize:14,fontWeight:600,marginBottom:2 }}>{s.name}</div>
                  <div style={{ fontSize:11,color:"#888" }}>{s.maker}　{s.model}</div>
                  <span style={{ fontSize:9,border:"1px solid #ddd",padding:"1px 6px",color:"#666" }}>{s.type}</span>
                </div>
                <div className={`radio-circle ${shoeId===s.id?"on":""}`}>
                  {shoeId===s.id&&<span style={{ color:"#fff",fontSize:11 }}>✓</span>}
                </div>
              </div>
            ))}
            <button style={{ ...btnOutline,marginBottom:16,fontSize:12 }} onClick={()=>setItemModal("addShoe")}>+ 登山靴を追加</button>
            <p style={{ fontSize:12,fontWeight:600,marginBottom:8 }}>アイゼン（任意）</p>
            {crampons.map(c=>(
              <div key={c.id} className={`shoe-card ${cramponId===c.id?"sel":""}`} onClick={()=>setCramponId(c.id===cramponId?null:c.id)}>
                <div style={{ width:44,height:44,background:"#eee",borderRadius:6,overflow:"hidden",flexShrink:0,cursor:"pointer" }}
                  onClick={e=>{ e.stopPropagation(); pickPhoto(d=>setCrampons(p=>p.map(x=>x.id===c.id?{...x,photo:d}:x))); }}>
                  {c.photo?<img src={c.photo} style={{ width:"100%",height:"100%",objectFit:"cover" }} alt=""/>:<span style={{ fontSize:18 }}>⛏️</span>}
                </div>
                <div style={{ flex:1 }}>
                  <div style={{ fontSize:14,fontWeight:600,marginBottom:2 }}>{c.name}</div>
                  <div style={{ fontSize:11,color:"#888" }}>{c.maker}　{c.model}</div>
                  <span style={{ fontSize:9,border:"1px solid #ddd",padding:"1px 6px",color:"#666" }}>{c.type}</span>
                </div>
                <div className={`radio-circle ${cramponId===c.id?"on":""}`} style={{ borderColor:"#ddd" }}>
                  {cramponId===c.id&&<span style={{ color:"#fff",fontSize:11 }}>✓</span>}
                </div>
              </div>
            ))}
            <button style={{ ...btnOutline,marginBottom:16,fontSize:12 }} onClick={()=>setItemModal("addCrampon")}>+ アイゼンを追加</button>
            <button style={{ ...btnBlack,marginBottom:20,fontSize:12 }} onClick={()=>setPhase("gear")}>ギアを選ぶ →</button>
          </div>
        )}

        {/* ════ 03 ギア選択 ════ */}
        {phase==="gear" && (
          <div className="fi">
            <div style={{ background:"#222",color:"#fff",padding:"9px 14px",display:"flex",justifyContent:"space-between",alignItems:"center" }}>
              <span style={{ fontSize:11 }}>{bag?.name}</span>
              <span style={{ fontSize:11,color:"#aaa" }}>{selected.size}点 選択中</span>
            </div>
            {sortMode && (
              <div className="sort-banner">
                <span style={{ fontSize:11,color:"#6a5000" }}>長押しモード：↑↓で並び替え・×で削除</span>
                <button style={{ background:"#222",color:"#fff",border:"none",padding:"5px 12px",fontSize:11,cursor:"pointer",fontFamily:F,borderRadius:3 }}
                  onClick={()=>setSortMode(false)}>完了</button>
              </div>
            )}
            {CATS.map(cat=>{
              const items=gear.filter(g=>g.cat===cat.key), open=expandCat===cat.key;
              const selCt=items.filter(g=>selected.has(g.id)).length;
              return (
                <div key={cat.key} ref={el=>catRefs.current[cat.key]=el} style={{ borderTop:"1px solid #222" }}>
                  <div className="cat-hdr" onClick={()=>openCat(cat.key)}>
                    <div>
                      <span style={{ fontSize:13,fontWeight:600 }}>{cat.label}</span>
                      {selCt>0&&<span style={{ marginLeft:8,fontSize:10,color:"#888" }}>{selCt}/{items.length}</span>}
                    </div>
                    <span style={{ fontSize:13,color:"#aaa" }}>{open?"−":"+"}</span>
                  </div>
                  {open && (
                    <div className="gear-grid">
                      {items.map(g=>{
                        const sel=selected.has(g.id), editing=editGearId===g.id;
                        return (
                          <div key={g.id} className={`gear-cell ${sel&&!editing&&!sortMode?"sel":""}`}
                            onMouseDown={()=>{ if(!editing) lpStart(g.id); }} onMouseUp={lpEnd} onMouseLeave={lpEnd}
                            onTouchStart={()=>{ if(!editing) lpStart(g.id); }} onTouchEnd={lpEnd}>
                            <div style={{ position:"relative" }} onClick={()=>{ if(editing||sortMode)return; toggleSelect(g.id); }}>
                              {g.photo
                                ?<img className="gear-img" src={g.photo} alt={g.name}/>
                                :<div className="gear-img" style={{ display:"flex",alignItems:"center",justifyContent:"center" }}>
                                  <span style={{ fontSize:18,opacity:.25 }}>📷</span></div>}
                              {sortMode && (
                                <div style={{ position:"absolute",inset:0,background:"rgba(0,0,0,.35)",display:"flex",alignItems:"center",justifyContent:"center",gap:6 }}>
                                  <button style={{ background:"rgba(255,255,255,.85)",border:"none",width:28,height:28,borderRadius:14,fontSize:14,cursor:"pointer" }}
                                    onClick={e=>{ e.stopPropagation(); moveGear(g.id,-1); }}>↑</button>
                                  <button style={{ background:"rgba(255,255,255,.85)",border:"none",width:28,height:28,borderRadius:14,fontSize:14,cursor:"pointer" }}
                                    onClick={e=>{ e.stopPropagation(); moveGear(g.id,1); }}>↓</button>
                                </div>
                              )}
                              {!editing&&!sortMode&&(
                                <div style={{ position:"absolute",top:5,right:5,width:18,height:18,borderRadius:"50%",background:sel?"#222":"rgba(0,0,0,.22)",display:"flex",alignItems:"center",justifyContent:"center",fontSize:10,color:"#fff",fontWeight:700 }}>
                                  {sel?"✓":""}
                                </div>
                              )}
                              {sortMode&&(
                                <button style={{ position:"absolute",top:4,right:4,width:20,height:20,borderRadius:"50%",background:"#c00",border:"none",color:"#fff",fontSize:12,cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center" }}
                                  onClick={e=>{ e.stopPropagation(); deleteGear(g.id); }}>×</button>
                              )}
                            </div>
                            {editing ? (
                              <div style={{ padding:"6px 8px" }}>
                                <input className="edit-input" value={editGearVal.name} onChange={e=>setEditGearVal(v=>({...v,name:e.target.value}))} />
                                <input className="edit-input" placeholder="ブランド" value={editGearVal.brand} onChange={e=>setEditGearVal(v=>({...v,brand:e.target.value}))} />
                                <div style={{ display:"flex",gap:4,flexWrap:"wrap" }}>
                                  <button className="sm-btn" onClick={()=>pickPhoto(d=>setGear(p=>p.map(x=>x.id===g.id?{...x,photo:d}:x)))}>📷</button>
                                  <button className="sm-btn ok" onClick={()=>{ setGear(p=>p.map(x=>x.id===g.id?{...x,name:editGearVal.name,brand:editGearVal.brand}:x)); setEditGearId(null); }}>保存</button>
                                  <button className="sm-btn del" onClick={()=>deleteGear(g.id)}>削除</button>
                                </div>
                              </div>
                            ) : (
                              <div className="gear-info">
                                <div className="gear-name">{g.name}</div>
                                <div className="gear-brand">{g.brand}</div>
                                {!sortMode&&(
                                  <button style={{ background:"none",border:"none",fontSize:9,color:"#bbb",cursor:"pointer",padding:"2px 0",fontFamily:F }}
                                    onClick={e=>{ e.stopPropagation(); setEditGearId(g.id); setEditGearVal({ name:g.name,brand:g.brand }); }}>編集</button>
                                )}
                              </div>
                            )}
                          </div>
                        );
                      })}
                      <div className="gear-cell" style={{ cursor:"pointer" }} onClick={()=>setAddGearOpen(true)}>
                        <div className="gear-img" style={{ display:"flex",alignItems:"center",justifyContent:"center",background:"#fafaf8" }}>
                          <span style={{ fontSize:22,opacity:.3 }}>＋</span>
                        </div>
                        <div className="gear-info"><div className="gear-name" style={{ color:"#aaa" }}>追加</div></div>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
            {selected.size>0&&(
              <div style={{ padding:14,position:"sticky",bottom:56,zIndex:50 }}>
                <button style={btnBlack} onClick={()=>setPhase("pack")}>{selected.size}点を持ち物リストへ →</button>
              </div>
            )}
          </div>
        )}

        {/* ════ 04 パッキング ════ */}
        {phase==="pack" && (
          <div className="fi">
            <div style={{ background:"#222",color:"#fff",padding:"10px 14px" }}>
              <div style={{ display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:7 }}>
                <div style={{ display:"flex",alignItems:"center",gap:10 }}>
                  <div style={{ width:28,height:28,borderRadius:4,overflow:"hidden",background:"rgba(255,255,255,.15)",flexShrink:0,display:"flex",alignItems:"center",justifyContent:"center" }}>
                    {bag?.photo?<img src={bag.photo} style={{ width:"100%",height:"100%",objectFit:"cover" }} alt=""/>:<span style={{ fontSize:14 }}>🎒</span>}
                  </div>
                  <div>
                    <div style={{ fontSize:11 }}>{bag?.name}</div>
                    {crampon&&(
                      <div style={{ display:"flex",alignItems:"center",gap:5,marginTop:3 }}>
                        <div style={{ width:22,height:22,borderRadius:3,overflow:"hidden",background:"rgba(255,255,255,.15)",flexShrink:0,display:"flex",alignItems:"center",justifyContent:"center" }}>
                          {crampon.photo?<img src={crampon.photo} style={{ width:"100%",height:"100%",objectFit:"cover" }} alt=""/>:<span style={{ fontSize:11 }}>⛏️</span>}
                        </div>
                        <span style={{ fontSize:9,color:"#ccc" }}>{crampon.name}　{crampon.type}</span>
                      </div>
                    )}
                  </div>
                </div>
                <span style={{ fontSize:11,color:"#aaa" }}>{donePack}/{totalPack} 完了</span>
              </div>
              <div style={{ height:2,background:"rgba(255,255,255,.2)",borderRadius:1 }}>
                <div style={{ height:2,background:"#fff",borderRadius:1,width:`${(donePack/Math.max(totalPack,1))*100}%`,transition:"width .35s" }} />
              </div>
            </div>

            {(shoe||crampon)&&(
              <div>
                <div style={{ padding:"9px 14px 5px",fontSize:10,letterSpacing:".10em",color:"#888",background:"#f5f5f3",borderBottom:"1px solid #e8e8e6",display:"flex",justifyContent:"space-between" }}>
                  <span>靴 / アイゼン</span>
                  <span>{(shoe&&packedShoe?1:0)+(crampon&&packedCrampon?1:0)}/{(shoe?1:0)+(crampon?1:0)}</span>
                </div>
                {shoe&&<PackRow photo={shoe.photo} icon="👟" name={shoe.name} sub={`${shoe.maker}　${shoe.model}`} sub2={shoe.type} done={packedShoe} onToggle={()=>setPackedShoe(s=>!s)} />}
                {crampon&&<PackRow photo={crampon.photo} icon="⛏️" name={crampon.name} sub={`${crampon.maker}　${crampon.model}`} sub2={crampon.type} done={packedCrampon} onToggle={()=>setPackedCrampon(s=>!s)} />}
              </div>
            )}

            {CATS.map(cat=>{
              const items=selList.filter(g=>g.cat===cat.key); if (!items.length) return null;
              const done=items.filter(g=>packed.has(g.id)).length;
              return (
                <div key={cat.key}>
                  <div style={{ padding:"9px 14px 5px",fontSize:10,letterSpacing:".10em",color:"#888",background:"#f5f5f3",borderBottom:"1px solid #e8e8e6",display:"flex",justifyContent:"space-between" }}>
                    <span>{cat.label}</span><span>{done}/{items.length}</span>
                  </div>
                  {items.map(g=>(
                    <PackRow key={g.id} photo={g.photo} icon="📷" name={g.name} sub={g.brand} sub2={g.weight} done={packed.has(g.id)} onToggle={()=>togglePacked(g.id)} />
                  ))}
                </div>
              );
            })}

            {donePack===totalPack&&totalPack>0&&(
              <div style={{ padding:"22px 14px",textAlign:"center" }}>
                <p style={{ fontSize:13,color:"#5a8a5a",letterSpacing:".10em",marginBottom:3 }}>すべての準備が完了しました</p>
                <p style={{ fontSize:11,color:"#aaa" }}>いってらっしゃい</p>
              </div>
            )}
            <div style={{ padding:"14px" }}>
              <button style={{ ...btnBlack,background:"#c00",fontSize:12 }} onClick={resetAll}>帰宅後リセット（全チェック一括解除）</button>
            </div>
          </div>
        )}

      </div>

      <div className="bottom-bar">
        {[{key:"bag",label:"ザック"},{key:"shoe",label:"靴"},{key:"gear",label:"ギア"},{key:"pack",label:"パック"}].map((t,i)=>(
          <button key={t.key} className={`phase-tab ${phase===t.key?"on":""}`}
            style={{ borderRight:i<3?"1px solid #eee":"none",fontSize:11 }}
            onClick={()=>{ if(t.key==="bag"){setPhase("bag");return;} if(!bagId)return; setPhase(t.key); }}>
            {t.label}
          </button>
        ))}
      </div>
    </div>
  );
}
