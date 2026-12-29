import { useEffect, useMemo, useRef, useState } from 'react'
import { BrowserRouter, NavLink, Route, Routes, useNavigate } from 'react-router-dom'
import {
  Apple, Bell, Camera, Check, ChevronRight, CircleUserRound,
  CookingPot, Heart, Home, MessageCircleMore, Plus,
  Search, ShoppingBasket, Sparkles, Trash2, Upload, X
} from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import './App.css'

const CATEGORIES = ['Vegetables','Fruits','Meat','Fish','Dairy','Eggs','Drinks','Bakery','Frozen food','Other']
const UNITS = ['pieces','kg','g','liters','packs']

const read = (key, fallback) => {
  try { return JSON.parse(localStorage.getItem(key)) ?? fallback } catch { return fallback }
}
const write = (key, value) => localStorage.setItem(key, JSON.stringify(value))
const today = () => new Date().toISOString().slice(0, 10)
const daysFrom = (date) => date ? Math.ceil((new Date(date + 'T23:59:59') - new Date()) / 86400000) : null
const uid = () => crypto.randomUUID?.() || String(Date.now())

function useStored(key, fallback) {
  const [value, setValue] = useState(() => read(key, fallback))
  useEffect(() => write(key, value), [key, value])
  return [value, setValue]
}

function statusFor(date) {
  const days = daysFrom(date)
  if (days === null) return { label: 'No date', tone: 'neutral' }
  if (days < 0) return { label: 'Expired', tone: 'danger' }
  if (days === 0) return { label: 'Expires today', tone: 'warning' }
  if (days <= 3) return { label: `${days} days left`, tone: 'warning' }
  return { label: `${days} days left`, tone: 'fresh' }
}

function BottomNav() {
  const items = [
    ['/','Home',Home], ['/fridge','My Fridge',Apple], ['/recipes','Recipes',CookingPot],
    ['/assistant','AI Assistant',MessageCircleMore], ['/profile','Profile',CircleUserRound]
  ]
  return <nav className="bottom-nav">
    {items.map(([to,label,Icon]) => <NavLink key={to} to={to} end={to === '/'} className={({isActive}) => isActive ? 'nav-item active' : 'nav-item'}>
      <Icon size={20} strokeWidth={2}/><span>{label === 'AI Assistant' ? 'AI' : label}</span>
    </NavLink>)}
  </nav>
}

function Page({children, title, action}) {
  return <motion.main className="page" initial={{opacity:0,y:8}} animate={{opacity:1,y:0}} transition={{duration:.22}}>
    {(title || action) && <header className="page-header"><h1>{title}</h1>{action}</header>}
    {children}
  </motion.main>
}

function Onboarding({onDone, profile}) {
  const [step, setStep] = useState(0)
  const [name, setName] = useState(profile.name || '')
  const [language, setLanguage] = useState(profile.language || 'English')
  const [household, setHousehold] = useState(profile.household || 1)
  const [prefs, setPrefs] = useState(profile.preferences || [])
  const next = () => step < 3 ? setStep(step + 1) : onDone({ ...profile, name, language, household, preferences: prefs, onboardingDone:true })
  const option = (value) => prefs.includes(value) ? setPrefs(prefs.filter(v => v !== value)) : setPrefs([...prefs, value])
  return <div className="onboarding">
    <div className="onboard-art"><Sparkles size={42}/></div>
    <div className="progress">{[0,1,2,3].map(i => <i key={i} className={i <= step ? 'on' : ''}/>)}</div>
    {step === 0 && <><span className="eyebrow">Welcome to</span><h1>Fridge AI</h1><p>Keep food fresh, waste less, and cook with confidence.</p></>}
    {step === 1 && <><h1>How should we speak?</h1><div className="choice-grid">{['Uzbek','Russian','English'].map(v => <button key={v} className={language === v ? 'choice selected' : 'choice'} onClick={() => setLanguage(v)}>{v}</button>)}</div></>}
    {step === 2 && <><h1>Your household</h1><p>How many people are you cooking for?</p><div className="stepper"><button onClick={() => setHousehold(Math.max(1, household-1))}>−</button><strong>{household}</strong><button onClick={() => setHousehold(household+1)}>+</button></div></>}
    {step === 3 && <><h1>Food preferences</h1><p>Optional—this helps personalize recipes.</p><div className="choice-grid">{['Vegetarian','Healthy','Quick meals','Low carb','No preferences'].map(v => <button key={v} className={prefs.includes(v) ? 'choice selected' : 'choice'} onClick={() => option(v)}>{v}</button>)}</div></>}
    {step === 0 && <label className="field">Your name<input value={name} onChange={e => setName(e.target.value)} placeholder="Enter your name"/></label>}
    <button className="primary full" onClick={next}>{step === 3 ? 'Start using Fridge AI' : 'Continue'}<ChevronRight size={18}/></button>
    {step > 0 && <button className="text-button" onClick={() => setStep(step-1)}>Back</button>}
  </div>
}

function HomePage({products, profile}) {
  const navigate = useNavigate()
  const expiring = products.filter(p => { const d = daysFrom(p.expiry); return d >= 0 && d <= 3 })
  const expired = products.filter(p => daysFrom(p.expiry) < 0)
  const recently = [...products].sort((a,b) => (b.createdAt||'').localeCompare(a.createdAt||'')).slice(0,3)
  const date = new Intl.DateTimeFormat(profile.language === 'Uzbek' ? 'uz-UZ' : profile.language === 'Russian' ? 'ru-RU' : 'en-US', {weekday:'long', month:'long', day:'numeric'}).format(new Date())
  return <Page>
    <div className="home-top"><div><p>{date}</p><h1>Hello, {profile.name || 'friend'} <span>👋</span></h1></div><button className="icon-button" onClick={() => navigate('/profile')}><CircleUserRound/></button></div>
    <div className="stats-grid">
      <button className="stat-card green" onClick={() => navigate('/fridge')}><span>In your fridge</span><strong>{products.length}</strong><small>products</small></button>
      <button className="stat-card amber" onClick={() => navigate('/fridge?filter=expiring')}><span>Expiring soon</span><strong>{expiring.length}</strong><small>attention needed</small></button>
      <button className="stat-card red" onClick={() => navigate('/fridge?filter=expired')}><span>Expired</span><strong>{expired.length}</strong><small>check freshness</small></button>
    </div>
    <h2 className="section-title">Quick actions</h2>
    <div className="quick-grid">
      {[['Scan food',Camera,'/scan'],['Add product',Plus,'/fridge?action=add'],['Ask AI',Sparkles,'/assistant'],['Find recipe',CookingPot,'/recipes']].map(([label,Icon,to]) => <button key={label} onClick={() => navigate(to)}><Icon/><span>{label}</span></button>)}
    </div>
    <div className="section-heading"><h2>Recently added</h2><button onClick={() => navigate('/fridge')}>View all</button></div>
    {recently.length ? <div className="recent-list">{recently.map(p => <ProductMini key={p.id} product={p}/>)}</div> : <EmptyState icon={Apple} title="Your fridge is empty" text="Add your first product to get started." action="Add product" onClick={() => navigate('/fridge?action=add')}/>}
  </Page>
}

function ProductMini({product}) {
  const s = statusFor(product.expiry)
  return <div className="product-mini"><div className={`food-emoji ${product.category.toLowerCase().replace(' ','-')}`}>{product.category === 'Fruits' ? '🍎' : product.category === 'Vegetables' ? '🥬' : product.category === 'Dairy' ? '🥛' : product.category === 'Meat' ? '🥩' : '🥣'}</div><div><strong>{product.name}</strong><small>{product.quantity} {product.unit}</small></div><span className={`status ${s.tone}`}>{s.label}</span></div>
}

function EmptyState({icon:Icon,title,text,action,onClick}) {
  return <div className="empty-state"><div><Icon size={28}/></div><h3>{title}</h3><p>{text}</p>{action && <button className="primary" onClick={onClick}>{action}</button>}</div>
}

function FridgePage({products,setProducts}) {
  const [search,setSearch] = useState('')
  const [category,setCategory] = useState('All')
  const [sort,setSort] = useState('expiry')
  const [editing,setEditing] = useState(() => new URLSearchParams(window.location.search).get('action') === 'add' ? {} : null)
  const filtered = useMemo(() => products.filter(p =>
    p.name.toLowerCase().includes(search.toLowerCase()) && (category === 'All' || p.category === category)
  ).sort((a,b) => sort === 'expiry' ? (a.expiry||'9999').localeCompare(b.expiry||'9999') : (b.createdAt||'').localeCompare(a.createdAt||'')), [products,search,category,sort])
  const save = (product) => {
    if (product.id) setProducts(prev => prev.map(p => p.id === product.id ? product : p))
    else setProducts(prev => [{...product,id:uid(),createdAt:new Date().toISOString()},...prev])
    setEditing(null)
  }
  const remove = (id) => setProducts(prev => prev.filter(p => p.id !== id))
  const consume = (id) => setProducts(prev => prev.filter(p => p.id !== id))
  return <Page title="My Fridge" action={<button className="add-button" onClick={() => setEditing({})}><Plus size={19}/>Add</button>}>
    <div className="search-box"><Search size={18}/><input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search your fridge"/></div>
    <div className="filter-row">
      <select value={category} onChange={e => setCategory(e.target.value)} aria-label="Filter category"><option>All</option>{CATEGORIES.map(c => <option key={c}>{c}</option>)}</select>
      <select value={sort} onChange={e => setSort(e.target.value)} aria-label="Sort products"><option value="expiry">Expiration date</option><option value="recent">Recently added</option></select>
    </div>
    {filtered.length ? <div className="product-list">{filtered.map(p => <ProductCard key={p.id} product={p} onEdit={() => setEditing(p)} onRemove={() => remove(p.id)} onConsume={() => consume(p.id)}/>)}</div> :
      <EmptyState icon={Apple} title={products.length ? 'No matching products' : 'Your fridge is empty'} text={products.length ? 'Try another search or filter.' : 'Add food manually or scan a photo.'} action="Add product" onClick={() => setEditing({})}/>}
    <AnimatePresence>{editing && <ProductSheet product={editing} onClose={() => setEditing(null)} onSave={save}/>}</AnimatePresence>
  </Page>
}

function ProductCard({product,onEdit,onRemove,onConsume}) {
  const s = statusFor(product.expiry)
  return <article className="product-card">
    <div className="product-visual">🥣</div>
    <div className="product-info"><div><strong>{product.name}</strong><button onClick={onEdit} aria-label="Edit">Edit</button></div><p>{product.category} · {product.quantity} {product.unit}</p><span className={`status ${s.tone}`}>{s.label}</span></div>
    <div className="card-actions"><button onClick={onConsume} title="Mark consumed"><Check size={16}/></button><button onClick={onRemove} title="Delete"><Trash2 size={16}/></button></div>
  </article>
}

function ProductSheet({product,onClose,onSave}) {
  const [form,setForm] = useState({name:'',category:'Vegetables',quantity:1,unit:'pieces',purchase:today(),expiry:'',storage:'Fridge',notes:'',...product})
  const set = (key,value) => setForm(v => ({...v,[key]:value}))
  const submit = e => { e.preventDefault(); if(form.name.trim()) onSave(form) }
  return <motion.div className="sheet-backdrop" initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}} onMouseDown={onClose}>
    <motion.form className="sheet" initial={{y:'100%'}} animate={{y:0}} exit={{y:'100%'}} onSubmit={submit} onMouseDown={e => e.stopPropagation()}>
      <div className="sheet-grip"/><div className="sheet-heading"><h2>{product.id ? 'Edit product' : 'Add product'}</h2><button type="button" onClick={onClose}><X/></button></div>
      <label className="field">Product name<input required value={form.name} onChange={e=>set('name',e.target.value)} placeholder="e.g. Tomatoes"/></label>
      <div className="field-grid"><label className="field">Category<select value={form.category} onChange={e=>set('category',e.target.value)}>{CATEGORIES.map(c=><option key={c}>{c}</option>)}</select></label><label className="field">Storage<select value={form.storage} onChange={e=>set('storage',e.target.value)}><option>Fridge</option><option>Freezer</option><option>Pantry</option></select></label></div>
      <div className="field-grid"><label className="field">Quantity<input type="number" min="0" step="0.1" value={form.quantity} onChange={e=>set('quantity',e.target.value)}/></label><label className="field">Unit<select value={form.unit} onChange={e=>set('unit',e.target.value)}>{UNITS.map(u=><option key={u}>{u}</option>)}</select></label></div>
      <div className="field-grid"><label className="field">Purchase date<input type="date" value={form.purchase} onChange={e=>set('purchase',e.target.value)}/></label><label className="field">Expiration date<input type="date" value={form.expiry} onChange={e=>set('expiry',e.target.value)}/></label></div>
      <label className="field">Notes<textarea value={form.notes} onChange={e=>set('notes',e.target.value)} placeholder="Optional notes"/></label>
      <button className="primary full" type="submit">{product.id ? 'Save changes' : 'Add to fridge'}</button>
    </motion.form>
  </motion.div>
}

function ScannerPage({setProducts}) {
  const [preview,setPreview] = useState('')
  const [loading,setLoading] = useState(false)
  const [error,setError] = useState('')
  const [detected,setDetected] = useState([])
  const inputRef = useRef()
  const fileToData = file => new Promise((resolve,reject) => { const r=new FileReader(); r.onload=()=>resolve(r.result); r.onerror=reject; r.readAsDataURL(file) })
  const scan = async file => {
    if(!file) return
    setError(''); setLoading(true); setDetected([])
    const dataUrl=await fileToData(file); setPreview(dataUrl)
    try {
      const res=await fetch('/api/ai/scan',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({image:dataUrl,mimeType:file.type})})
      const data=await res.json(); if(!res.ok) throw new Error(data.error||'Could not scan this image')
      setDetected((data.products||[]).map(p=>({...p,quantity:p.quantity||1,unit:p.unit||'pieces',category:CATEGORIES.includes(p.category)?p.category:'Other',expiry:'',selected:true})))
    } catch(e){setError(e.message)} finally{setLoading(false)}
  }
  const saveDetected = () => {
    const selected=detected.filter(p=>p.selected)
    setProducts(prev=>[...selected.map(p=>({...p,id:uid(),createdAt:new Date().toISOString(),purchase:today()})),...prev])
  }
  return <Page title="Scan food" action={<button className="icon-button" onClick={()=>inputRef.current?.click()}><Upload size={20}/></button>}>
    <input ref={inputRef} type="file" accept="image/*" capture="environment" hidden onChange={e=>scan(e.target.files?.[0])}/>
    {!preview ? <div className="scan-empty"><div className="scan-ring"><Camera size={34}/></div><h2>What do you have?</h2><p>Take a photo or upload an image. You’ll review every result before saving.</p><button className="primary" onClick={()=>inputRef.current?.click()}><Camera size={18}/>Open camera</button></div> :
      <><div className="scan-preview"><img src={preview} alt="Scanned food"/><button onClick={()=>{setPreview('');setDetected([])}}><X/></button></div>{loading && <div className="loading"><Sparkles/>Analyzing image…</div>}{error && <div className="error-box">{error}</div>}{detected.length>0 && <><div className="section-heading"><h2>Detected products</h2><small>Review before adding</small></div><div className="detected-list">{detected.map((p,i)=><label className="detected-card" key={i}><input type="checkbox" checked={p.selected} onChange={e=>setDetected(v=>v.map((x,j)=>j===i?{...x,selected:e.target.checked}:x))}/><div><input className="plain-input" value={p.name} onChange={e=>setDetected(v=>v.map((x,j)=>j===i?{...x,name:e.target.value}:x))}/><div className="mini-fields"><select value={p.category} onChange={e=>setDetected(v=>v.map((x,j)=>j===i?{...x,category:e.target.value}:x))}>{CATEGORIES.map(c=><option key={c}>{c}</option>)}</select><input type="date" value={p.expiry} onChange={e=>setDetected(v=>v.map((x,j)=>j===i?{...x,expiry:e.target.value}:x))}/></div></div></label>)}</div><button className="primary full" onClick={saveDetected}>Add selected to fridge</button></>}</>}
  </Page>
}

function AssistantPage({products,profile}) {
  const [messages,setMessages]=useStored('fridge-chat',[])
  const [input,setInput]=useState('')
  const [loading,setLoading]=useState(false)
  const [error,setError]=useState('')
  const end=useRef()
  useEffect(()=>end.current?.scrollIntoView({behavior:'smooth'}),[messages,loading])
  const send=async text=>{
    const content=(text||input).trim(); if(!content||loading)return
    const next=[...messages,{role:'user',content}]
    setMessages(next); setInput(''); setLoading(true); setError('')
    try{
      const res=await fetch('/api/ai/chat',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({messages:next,products,profile})})
      const data=await res.json(); if(!res.ok)throw new Error(data.error||'The assistant is unavailable')
      setMessages([...next,{role:'assistant',content:data.reply}])
    }catch(e){setError(e.message)}finally{setLoading(false)}
  }
  return <Page title="AI Assistant" action={<button className="icon-button" onClick={()=>setMessages([])}><Trash2 size={18}/></button>}>
    <div className="chat-list">{messages.length===0&&<div className="chat-welcome"><div><Sparkles/></div><h2>What would you like to cook?</h2><p>I can use the food currently in your fridge.</p><div className="chips">{['What can I cook tonight?','Which food expires soon?','Give me a healthy breakfast'].map(q=><button key={q} onClick={()=>send(q)}>{q}</button>)}</div></div>}
      {messages.map((m,i)=><div key={i} className={`chat-message ${m.role}`}><div>{m.content}</div></div>)}
      {loading&&<div className="chat-message assistant"><div className="typing"><i/><i/><i/></div></div>}
      <div ref={end}/>
    </div>
    {error&&<div className="error-toast">{error}</div>}
    <form className="chat-composer" onSubmit={e=>{e.preventDefault();send()}}><input value={input} onChange={e=>setInput(e.target.value)} placeholder="Ask about food or recipes"/><button type="submit" disabled={loading}><ChevronRight/></button></form>
  </Page>
}

function RecipesPage({products,profile}) {
  const [recipes,setRecipes]=useStored('fridge-recipes',[])
  const [favorites,setFavorites]=useStored('fridge-favorites',[])
  const [loading,setLoading]=useState(false)
  const [error,setError]=useState('')
  const [meal,setMeal]=useState('Dinner')
  const [time,setTime]=useState('30')
  const [active,setActive]=useState(null)
  const generate=async()=>{
    setLoading(true);setError('')
    try{
      const res=await fetch('/api/ai/recipes',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({products,profile,meal,time})})
      const data=await res.json();if(!res.ok)throw new Error(data.error||'Could not generate recipes')
      setRecipes([...(data.recipes||[]).map(r=>({...r,id:r.id||uid()})), ...recipes])
    }catch(e){setError(e.message)}finally{setLoading(false)}
  }
  const toggleFavorite=r=>setFavorites(v=>v.some(f=>f.id===r.id)?v.filter(f=>f.id!==r.id):[...v,r])
  return <Page title="Recipes" action={<button className="icon-button" onClick={()=>generate()}><Sparkles size={20}/></button>}>
    <div className="recipe-filter"><select value={meal} onChange={e=>setMeal(e.target.value)}><option>Breakfast</option><option>Lunch</option><option>Dinner</option><option>Snack</option></select><select value={time} onChange={e=>setTime(e.target.value)}><option value="15">15 min</option><option value="30">30 min</option><option value="60">60 min</option></select></div>
    <button className="cook-button" onClick={generate} disabled={loading}><Sparkles/><span><strong>Cook with what I have</strong><small>Generate ideas from your fridge</small></span><ChevronRight/></button>
    {error&&<div className="error-box">{error}</div>}
    {loading&&<div className="recipe-skeleton"><i/><i/><i/></div>}
    {recipes.length>0&&<><div className="section-heading"><h2>Suggested for you</h2></div><div className="recipe-grid">{recipes.map(r=><article className="recipe-card" key={r.id}><button className="favorite" onClick={()=>toggleFavorite(r)}><Heart size={18} fill={favorites.some(f=>f.id===r.id)?'currentColor':'none'}/></button><div className="recipe-art">{r.name?.split(' ')[0]?.toLowerCase().includes('salad')?'🥗':'🍲'}</div><div><span>{r.preparationTime||time+' min'} · {r.difficulty||'Easy'}</span><h3>{r.name}</h3><p>{r.description}</p><button onClick={()=>setActive(r)}>View recipe <ChevronRight size={16}/></button></div></article>)}</div></>}
    {recipes.length===0&&!loading&&<EmptyState icon={CookingPot} title="No recipes yet" text="Generate a recipe using the food in your fridge." action="Generate recipe" onClick={generate}/>}
    <AnimatePresence>{active&&<RecipeSheet recipe={active} onClose={()=>setActive(null)}/>}</AnimatePresence>
  </Page>
}

function RecipeSheet({recipe,onClose}) {
  return <motion.div className="sheet-backdrop" initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}} onMouseDown={onClose}><motion.div className="sheet recipe-sheet" initial={{y:'100%'}} animate={{y:0}} exit={{y:'100%'}} onMouseDown={e=>e.stopPropagation()}><div className="sheet-grip"/><div className="sheet-heading"><h2>{recipe.name}</h2><button onClick={onClose}><X/></button></div><p className="recipe-description">{recipe.description}</p><div className="recipe-meta"><span>{recipe.preparationTime||'—'}</span><span>{recipe.cookingTime||'—'}</span><span>{recipe.servings||1} servings</span></div><h3>Ingredients</h3><ul className="ingredient-list">{(recipe.ingredients||[]).map((x,i)=><li key={i}>{typeof x==='string'?x:x.name}</li>)}</ul>{recipe.missingIngredients?.length>0&&<><h3>Additional ingredients</h3><p>{recipe.missingIngredients.join(', ')}</p></>}<h3>Instructions</h3><ol className="instruction-list">{(recipe.instructions||[]).map((x,i)=><li key={i}><span>{i+1}</span>{x}</li>)}</ol></motion.div></motion.div>
}

function ShoppingPage() {
  const [items,setItems]=useStored('fridge-shopping',[])
  const [name,setName]=useState('')
  const [category,setCategory]=useState('Other')
  const add=e=>{e.preventDefault();if(!name.trim())return;setItems(v=>[...v,{id:uid(),name:name.trim(),category,quantity:'1',unit:'pieces',purchased:false}]);setName('')}
  const update=(id,key,value)=>setItems(v=>v.map(i=>i.id===id?{...i,[key]:value}:i))
  const remove=id=>setItems(v=>v.filter(i=>i.id!==id))
  const grouped=CATEGORIES.map(c=>[c,items.filter(i=>i.category===c)]).filter(([,v])=>v.length)
  return <Page title="Shopping list" action={<span className="count-badge">{items.filter(i=>!i.purchased).length}</span>}>
    <form className="add-shopping" onSubmit={add}><input value={name} onChange={e=>setName(e.target.value)} placeholder="Add an item"/><select value={category} onChange={e=>setCategory(e.target.value)}>{CATEGORIES.map(c=><option key={c}>{c}</option>)}</select><button><Plus/></button></form>
    {items.length?<div className="shopping-groups">{grouped.map(([cat,list])=><section key={cat}><h2>{cat}</h2>{list.map(i=><div className={`shopping-item ${i.purchased?'purchased':''}`} key={i.id}><button className="check-circle" onClick={()=>update(i.id,'purchased',!i.purchased)}>{i.purchased&&<Check size={14}/>}</button><div><strong>{i.name}</strong><small><input value={i.quantity} onChange={e=>update(i.id,'quantity',e.target.value)} aria-label="Quantity"/> {i.unit}</small></div><button onClick={()=>remove(i.id)}><Trash2 size={16}/></button></div>)}</section>)}</div>:<EmptyState icon={ShoppingBasket} title="Your list is empty" text="Add ingredients you need for your next meal."/>}
  </Page>
}

function ProfilePage({profile,setProfile,products,setProducts}) {
  const [name,setName]=useState(profile.name||'')
  const [allergies,setAllergies]=useState(profile.allergies||[])
  const [allergyText,setAllergyText]=useState('')
  const save=()=>setProfile({...profile,name,allergies})
  const clear=()=>{if(confirm('Clear all local data? This cannot be undone.')){localStorage.clear();setProducts([]);setProfile({onboardingDone:false,language:'English',household:1,preferences:[]});location.reload()}}
  const requestNotifications=async()=>{
    if(!('Notification' in window)){alert('Browser notifications are not supported here.') ;return}
    const permission=await Notification.requestPermission()
    setProfile({...profile,notifications:permission==='granted'})
  }
  return <Page title="Profile">
    <div className="profile-card"><div className="avatar">{name ? name[0].toUpperCase() : 'F'}</div><div><strong>{name||'Fridge owner'}</strong><p>{products.length} products</p></div></div>
    <section className="settings-section"><h2>Personal details</h2><label className="field">Name<input value={name} onChange={e=>setName(e.target.value)}/></label><label className="field">Language<select value={profile.language||'English'} onChange={e=>setProfile({...profile,language:e.target.value})}><option>English</option><option>Uzbek</option><option>Russian</option></select></label><label className="field">Theme<select value={profile.theme||'Light'} onChange={e=>{setProfile({...profile,theme:e.target.value});document.documentElement.dataset.theme=e.target.value.toLowerCase()}}><option>Light</option><option>Dark</option></select></label></section>
    <section className="settings-section"><h2>Household & allergies</h2><div className="stepper small"><button onClick={()=>setProfile({...profile,household:Math.max(1,(profile.household||1)-1)})}>−</button><strong>{profile.household||1}</strong><button onClick={()=>setProfile({...profile,household:(profile.household||1)+1})}>+</button></div><label className="field">Add allergy<input value={allergyText} onChange={e=>setAllergyText(e.target.value)} onKeyDown={e=>{if(e.key==='Enter'){e.preventDefault();setAllergies(v=>[...v,allergyText]);setAllergyText('')}}} placeholder="Press Enter to add"/></label><div className="tag-list">{allergies.map(a=><button key={a} onClick={()=>setAllergies(v=>v.filter(x=>x!==a))}>{a}<X size={12}/></button>)}</div></section>
    <section className="settings-section"><h2>Notifications</h2><button className="setting-button" onClick={requestNotifications}><Bell/><span><strong>Expiration reminders</strong><small>{profile.notifications?'Enabled':'Allow browser notifications'}</small></span><ChevronRight/></button></section>
    <button className="primary full" onClick={save}>Save changes</button><button className="danger-button" onClick={clear}>Clear all local data</button>
  </Page>
}

function App() {
  const [products,setProducts]=useStored('fridge-products',[])
  const [profile,setProfile]=useStored('fridge-profile',{onboardingDone:false,language:'English',household:1,preferences:[],allergies:[]})

  useEffect(()=>{document.documentElement.dataset.theme=(profile.theme||'Light').toLowerCase()},[profile.theme])

  if(!profile.onboardingDone){
    return <Onboarding profile={profile} onDone={value=>setProfile(value)}/>
  }

  return <BrowserRouter><div className="app-shell">
    <aside className="desktop-nav"><div className="brand"><div>F</div><span>Fridge AI</span></div>{[
      ['/','Home',Home],['/fridge','My Fridge',Apple],['/recipes','Recipes',CookingPot],['/assistant','AI Assistant',MessageCircleMore],['/shopping','Shopping',ShoppingBasket],['/profile','Profile',CircleUserRound]
    ].map(([to,label,Icon])=> <NavLink key={to} to={to} end={to==='/'} className={({isActive})=>isActive?'side-link active':'side-link'}><Icon/><span>{label}</span></NavLink>)}</aside>
    <div className="app-content">
      <Routes>
        <Route path="/" element={<HomePage products={products} profile={profile}/>}/>
        <Route path="/fridge" element={<FridgePage products={products} setProducts={setProducts}/>}/>
        <Route path="/scan" element={<ScannerPage products={products} setProducts={setProducts}/>}/>
        <Route path="/recipes" element={<RecipesPage products={products} profile={profile}/>}/>
        <Route path="/assistant" element={<AssistantPage products={products} profile={profile}/>}/>
        <Route path="/shopping" element={<ShoppingPage/>}/>
        <Route path="/profile" element={<ProfilePage profile={profile} setProfile={setProfile} products={products} setProducts={setProducts}/>}/>
      </Routes>
    </div>
    <BottomNav/>
  </div></BrowserRouter>
}

export default App
