import { useEffect, useMemo, useRef, useState } from 'react'
import { BrowserRouter, NavLink, Route, Routes, useLocation, useNavigate } from 'react-router-dom'
import {
  Apple, Bell, Camera, Check, ChevronRight, CircleUserRound,
  CookingPot, Heart, Home, MessageCircleMore, Plus, Search, ShoppingBasket,
  Sparkles, Trash2, Upload, X, Refrigerator, Leaf, Clock3, ArrowUpRight,
  Carrot, Milk, Fish, Beef, Egg, CupSoda, Croissant, Snowflake, Package,
  CalendarDays, ChefHat, CircleCheck, ListChecks
} from 'lucide-react'
import { motion, AnimatePresence, MotionConfig, useMotionValue, useReducedMotion, useSpring, useTransform } from 'framer-motion'
import './App.css'

const CATEGORIES = ['Vegetables','Fruits','Meat','Fish','Dairy','Eggs','Drinks','Bakery','Frozen food','Other']
const UNITS = ['pieces','kg','g','liters','packs']
const APP_DATE = new Date()
const RECIPE_PHOTOS = [
  'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=1000&q=82',
  'https://images.unsplash.com/photo-1547592180-85f173990554?auto=format&fit=crop&w=1000&q=82',
  'https://images.unsplash.com/photo-1490645935967-10de6ba17061?auto=format&fit=crop&w=1000&q=82',
]

const read = (key, fallback) => {
  try { return JSON.parse(localStorage.getItem(key)) ?? fallback } catch { return fallback }
}
const write = (key, value) => localStorage.setItem(key, JSON.stringify(value))
const today = () => new Date().toISOString().slice(0, 10)
const daysFrom = (date) => date ? Math.ceil((new Date(date + 'T23:59:59') - new Date()) / 86400000) : null
const uid = () => crypto.randomUUID?.() || String(Date.now())

function handleCardPointer(event) {
  if (event.pointerType !== 'mouse' || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
  const { left, top, width, height } = event.currentTarget.getBoundingClientRect()
  if (!width || !height) return
  const x = Math.max(0, Math.min(1, (event.clientX - left) / width))
  const y = Math.max(0, Math.min(1, (event.clientY - top) / height))
  const dx = (x - 0.5) * 2
  const dy = (y - 0.5) * 2
  const angle = Math.min(Math.hypot(dx, dy) * 2.1, 2.2)
  const axisLength = Math.hypot(dx, dy) || 1
  const axisX = dy / axisLength
  const axisY = -dx / axisLength
  const style = event.currentTarget.style
  style.setProperty('--light-x', `${x * 100}%`)
  style.setProperty('--light-y', `${y * 100}%`)
  style.setProperty('--card-tilt-axis', `${axisX} ${axisY} 0`)
  style.setProperty('--card-tilt-angle', `${angle}deg`)
}

function resetCardPointer(event) {
  const style = event.currentTarget.style
  style.removeProperty('--light-x')
  style.removeProperty('--light-y')
  style.removeProperty('--card-tilt-axis')
  style.removeProperty('--card-tilt-angle')
}

function useStored(key, fallback) {
  const [value, setValue] = useState(() => read(key, fallback))
  useEffect(() => write(key, value), [key, value])
  return [value, setValue]
}

function statusFor(date) {
  const days = daysFrom(date)
  if (days === null) return { label: 'No date', tone: 'neutral' }
  if (days < 0) return { label: 'Expired', tone: 'danger' }
  if (days === 0) return { label: 'Expires today', tone: 'today' }
  if (days <= 3) return { label: `${days} days left`, tone: 'warning' }
  return { label: `${days} days left`, tone: 'fresh' }
}

function CategoryIcon({category, size = 22}) {
  const icons = {
    Vegetables: Carrot, Fruits: Apple, Meat: Beef, Fish, Dairy: Milk,
    Eggs: Egg, Drinks: CupSoda, Bakery: Croissant,
    'Frozen food': Snowflake, Other: Package,
  }
  const Icon = icons[category] || Package
  return <Icon size={size} strokeWidth={1.7}/>
}

function AnimatedNumber({value}) {
  const reduceMotion = useReducedMotion()
  const number = useMotionValue(0)
  const spring = useSpring(number, {stiffness: 110, damping: 22})
  const rounded = useTransform(spring, current => Math.round(current))
  useEffect(() => { number.set(value) }, [number, value])
  return reduceMotion ? <strong>{value}</strong> : <motion.strong>{rounded}</motion.strong>
}

function AssistantOrb({state = 'idle', compact = false}) {
  return <div className={`assistant-orb ${compact ? 'compact' : ''} state-${state}`} aria-hidden="true">
    <span className="orb-aura"/>
    <span className="orb-ring ring-one"/>
    <span className="orb-ring ring-two"/>
    <span className="orb-core"><Sparkles size={compact ? 17 : 25}/></span>
    <i className="orb-particle particle-one"/>
    <i className="orb-particle particle-two"/>
  </div>
}

function BottomNav() {
  const items = [
    ['/','Home',Home], ['/fridge','My Fridge',Apple], ['/recipes','Recipes',CookingPot],
    ['/assistant','AI Assistant',MessageCircleMore], ['/profile','Profile',CircleUserRound]
  ]
  return <nav className="bottom-nav">
    {items.map(([to,label,Icon]) => <NavLink key={to} to={to} end={to === '/'} className={({isActive}) => isActive ? 'nav-item active' : 'nav-item'}>
      {({isActive}) => <>{isActive&&<motion.i className="nav-active-indicator" layoutId="bottom-nav-indicator" transition={{type:'spring',stiffness:420,damping:32}}/>}<Icon size={20} strokeWidth={1.8}/><span>{label === 'AI Assistant' ? 'AI' : label}</span></>}
    </NavLink>)}
  </nav>
}

function Page({children, title, action}) {
  const reduceMotion = useReducedMotion()
  const pageName = title ? title.toLowerCase().replace(/\s+/g, '-') : 'home'
  return <motion.main className="page" data-page={pageName} initial={reduceMotion ? false : {opacity:0,y:6}} animate={{opacity:1,y:0}} transition={{duration:.18}}>
    {(title || action) && <header className="page-header"><h1>{title}</h1>{action}</header>}
    {children}
  </motion.main>
}

function Onboarding({onDone, profile}) {
  const reduceMotion = useReducedMotion()
  const [step, setStep] = useState(0)
  const [name, setName] = useState(profile.name || '')
  const [language, setLanguage] = useState(profile.language || 'English')
  const [household, setHousehold] = useState(profile.household || 1)
  const [prefs, setPrefs] = useState(profile.preferences || [])
  const next = () => step < 3 ? setStep(step + 1) : onDone({ ...profile, name, language, household, preferences: prefs, onboardingDone:true })
  const option = (value) => prefs.includes(value) ? setPrefs(prefs.filter(v => v !== value)) : setPrefs([...prefs, value])
  return <div className="onboarding">
    <div className="onboarding-brand"><div className="brand-mark"><Refrigerator size={25}/></div><span>Fridge <b>AI</b></span></div>
    <div className="onboarding-main">
      <div className="onboard-art"><span className="art-spark"><Sparkles size={19}/></span><Leaf className="art-leaf" size={76} strokeWidth={1.3}/><Apple className="art-apple" size={48} strokeWidth={1.35}/></div>
      <div className="progress" aria-label={`Step ${step+1} of 4`}>{[0,1,2,3].map(i => <i key={i} className={i <= step ? 'on' : ''}/>)}</div>
      <AnimatePresence mode="wait">
        <motion.div key={step} initial={reduceMotion ? false : {opacity:0,y:8}} animate={{opacity:1,y:0}} exit={reduceMotion ? undefined : {opacity:0,y:-5}} transition={{duration:reduceMotion ? 0 : .18}}>
          {step === 0 && <><span className="eyebrow">Your kitchen, thoughtfully organized</span><h1>Fresh ideas.<br/><em>Less waste.</em></h1><p>Keep track of what’s fresh and find something lovely to make.</p></>}
          {step === 1 && <><span className="eyebrow">A little more personal</span><h1>Choose your<br/><em>language.</em></h1><div className="choice-grid">{['Uzbek','Russian','English'].map(v => <button key={v} className={language === v ? 'choice selected' : 'choice'} onClick={() => setLanguage(v)}>{v}</button>)}</div></>}
          {step === 2 && <><span className="eyebrow">So recipes fit your table</span><h1>How many<br/><em>people?</em></h1><p>We’ll size recipe servings to your household.</p><div className="stepper"><button onClick={() => setHousehold(Math.max(1, household-1))}>−</button><strong>{household}</strong><button onClick={() => setHousehold(household+1)}>+</button></div></>}
          {step === 3 && <><span className="eyebrow">Optional preferences</span><h1>Your kind of<br/><em>good food.</em></h1><p>Choose any that sound right. You can change these later.</p><div className="choice-grid">{['Vegetarian','Healthy','Quick meals','Low carb','No preferences'].map(v => <button key={v} className={prefs.includes(v) ? 'choice selected' : 'choice'} onClick={() => option(v)}>{v}</button>)}</div></>}
        </motion.div>
      </AnimatePresence>
      {step === 0 && <label className="field">What should we call you?<input value={name} onChange={e => setName(e.target.value)} placeholder="Your name"/></label>}
      <button className="primary full" onClick={next}>{step === 3 ? 'Let’s get started' : 'Continue'}<ChevronRight size={18}/></button>
      {step > 0 && <button className="text-button" onClick={() => setStep(step-1)}>Back</button>}
    </div>
    <span className="onboarding-foot">A calmer, fresher kitchen starts here.</span>
  </div>
}

function HomePage({products, profile}) {
  const navigate = useNavigate()
  const reduceMotion = useReducedMotion()
  const expiring = products.filter(p => { const d = daysFrom(p.expiry); return d >= 0 && d <= 3 })
  const expired = products.filter(p => daysFrom(p.expiry) < 0)
  const recently = [...products].sort((a,b) => (b.createdAt||'').localeCompare(a.createdAt||'')).slice(0,3)
  const recipe = read('fridge-recipes', [])[0]
  const date = new Intl.DateTimeFormat(profile.language === 'Uzbek' ? 'uz-UZ' : profile.language === 'Russian' ? 'ru-RU' : 'en-US', {weekday:'long', month:'long', day:'numeric'}).format(APP_DATE)
  return <Page>
    <div className="home-top"><div><p className="date-label">{date}</p><h1>Good food starts<br/>with a little <em>care.</em></h1><span className="greeting-name">Welcome back, {profile.name || 'friend'}</span></div><button className="icon-button profile-shortcut" onClick={() => navigate('/profile')} aria-label="Open profile"><CircleUserRound/></button></div>
    <div className="dashboard-hero interactive-surface" onPointerMove={handleCardPointer} onPointerLeave={resetCardPointer}>
      <div className="hero-copy"><span className="hero-kicker"><Sparkles size={14}/> YOUR KITCHEN TODAY</span><strong>{products.length ? `${products.length} good things` : 'A fresh start'}</strong><p>{expiring.length ? `${expiring.length} ${expiring.length === 1 ? 'item needs' : 'items need'} a little attention soon.` : 'Your fridge, recipes, and little wins—all in one place.'}</p><button onClick={() => navigate('/fridge')}>Explore my fridge <ArrowUpRight size={16}/></button></div>
      <div className="hero-illustration" aria-hidden="true">
        <div className="hero-sun"/>
        <div className="hero-leaf leaf-one"><Leaf/></div>
        <div className="hero-leaf leaf-two"><Leaf/></div>
        <div className="hero-fridge"><div className="fridge-door fridge-main"><span/></div><div className="fridge-door fridge-freezer"><span/></div><i>F</i></div>
        <span className="hero-food food-apple"><Apple size={19}/></span>
        <span className="hero-food food-carrot"><Carrot size={19}/></span>
        <span className="hero-food food-milk"><Milk size={17}/></span>
      </div>
    </div>
    <div className="stats-grid">
      <motion.button whileTap={reduceMotion ? undefined : {scale:.98}} className="stat-card green interactive-surface" onPointerMove={handleCardPointer} onPointerLeave={resetCardPointer} onClick={() => navigate('/fridge')}><span><Refrigerator size={16}/> In your fridge</span><AnimatedNumber value={products.length}/><small>items tracked <ArrowUpRight size={13}/></small></motion.button>
      <div className="stat-stack">
        <motion.button whileTap={reduceMotion ? undefined : {scale:.98}} className="stat-card amber interactive-surface" onPointerMove={handleCardPointer} onPointerLeave={resetCardPointer} onClick={() => navigate('/fridge?filter=expiring')}><span><Clock3 size={15}/> Use soon</span><AnimatedNumber value={expiring.length}/><small>in the next 3 days</small></motion.button>
        <motion.button whileTap={reduceMotion ? undefined : {scale:.98}} className="stat-card red interactive-surface" onPointerMove={handleCardPointer} onPointerLeave={resetCardPointer} onClick={() => navigate('/fridge?filter=expired')}><span><CalendarDays size={15}/> Past date</span><AnimatedNumber value={expired.length}/><small>check these items</small></motion.button>
      </div>
    </div>
    <div className="section-heading"><div><span className="eyebrow">A small shortcut</span><h2>What would you like to do?</h2></div></div>
    <div className="quick-grid">
      {[['Scan food',Camera,'/scan','quick-lilac'],['Add to fridge',Plus,'/fridge?action=add','quick-peach'],['Ask your AI',Sparkles,'/assistant','quick-mint'],['Find a recipe',CookingPot,'/recipes','quick-yellow'],['Shopping list',ListChecks,'/shopping','quick-sage']].map(([label,Icon,to,tone],i) => <motion.button whileTap={reduceMotion ? undefined : {scale:.96}} initial={reduceMotion ? false : {opacity:0,y:8}} animate={{opacity:1,y:0}} transition={{delay:reduceMotion ? 0 : i*.035}} className={`${tone} interactive-surface`} onPointerMove={handleCardPointer} onPointerLeave={resetCardPointer} key={label} onClick={() => navigate(to)}><span><Icon size={20}/></span><strong>{label}<ArrowUpRight size={13}/></strong></motion.button>)}
    </div>
    <div className="section-heading section-gap"><div><span className="eyebrow">{expiring.length ? 'Worth using first' : 'Stay ahead'}</span><h2>Coming up soon</h2></div><button className="text-link" onClick={() => navigate('/fridge?filter=expiring')}>See all <ChevronRight size={15}/></button></div>
    {expiring.length ? <div className="expiring-strip">{expiring.slice(0,3).map(p => <ProductMini key={p.id} product={p}/>)}</div> : <div className="gentle-note"><div><Leaf size={19}/></div><p><strong>Nothing urgent in the fridge.</strong><br/>We’ll let you know when something needs using.</p><span>✓</span></div>}
    <div className="section-heading section-gap"><div><span className="eyebrow">Just brought home</span><h2>Recently added</h2></div><button className="text-link" onClick={() => navigate('/fridge')}>View fridge <ChevronRight size={15}/></button></div>
    {recently.length ? <div className="recent-list">{recently.map(p => <ProductMini key={p.id} product={p}/>)}</div> : <EmptyState icon={Apple} title="Your fridge is ready" text="Add your first product and start making the most of what you have." action="Add a product" onClick={() => navigate('/fridge?action=add')}/>}
    <section className="recipe-feature interactive-surface" onPointerMove={handleCardPointer} onPointerLeave={resetCardPointer}>
      <div className="recipe-feature-art"><img src={recipe?.image || RECIPE_PHOTOS[0]} alt="Fresh meal inspiration" loading="lazy" onError={e=>{e.currentTarget.style.display='none'}}/><span className="feature-photo-caption"><Sparkles size={12}/> FOOD FOR THOUGHT</span><span className="art-orbit orbit-a"/><span className="art-orbit orbit-b"/><CookingPot size={46}/><Sparkles className="feature-spark" size={18}/></div>
      <div className="recipe-feature-copy"><span className="eyebrow">A little inspiration</span><h2>{recipe?.name || 'Something lovely for dinner'}</h2><p>{recipe?.description || 'Let AI find a fresh idea with the ingredients you already have.'}</p><button onClick={() => navigate('/recipes')}>{recipe ? 'See the recipe' : 'Find my next meal'} <ChevronRight size={16}/></button></div>
    </section>
    <div className="waste-note"><div><Leaf size={19}/></div><p><strong>Make every ingredient count.</strong><br/>Using soon-to-expire food is a simple way to waste less.</p><span>{expiring.length} to use</span></div>
  </Page>
}

function ProductMini({product}) {
  const s = statusFor(product.expiry)
  return <div className="product-mini"><div className={`food-emoji ${product.category.toLowerCase().replace(' ','-')}`}>{product.image ? <img src={product.image} alt=""/> : <CategoryIcon category={product.category}/>}</div><div><strong>{product.name}</strong><small>{product.quantity} {product.unit}</small></div><span className={`status ${s.tone}`}>{s.label}</span></div>
}

function EmptyState({icon:Icon,title,text,action,onClick}) {
  return <div className="empty-state"><div><Icon size={28}/></div><h3>{title}</h3><p>{text}</p>{action && <button className="primary" onClick={onClick}>{action}</button>}</div>
}

function FridgePage({products,setProducts}) {
  const [search,setSearch] = useState('')
  const [category,setCategory] = useState('All')
  const [sort,setSort] = useState('expiry')
  const [editing,setEditing] = useState(() => new URLSearchParams(window.location.search).get('action') === 'add' ? {} : null)
  const [expiryFilter,setExpiryFilter] = useState(() => new URLSearchParams(window.location.search).get('filter') || 'all')
  const filtered = useMemo(() => products.filter(p =>
    p.name.toLowerCase().includes(search.toLowerCase()) && (category === 'All' || p.category === category) &&
    (expiryFilter === 'all' || (expiryFilter === 'expiring' && daysFrom(p.expiry) >= 0 && daysFrom(p.expiry) <= 3) || (expiryFilter === 'expired' && daysFrom(p.expiry) < 0))
  ).sort((a,b) => sort === 'expiry' ? (a.expiry||'9999').localeCompare(b.expiry||'9999') : (b.createdAt||'').localeCompare(a.createdAt||'')), [products,search,category,sort,expiryFilter])
  const save = (product) => {
    if (product.id) setProducts(prev => prev.map(p => p.id === product.id ? product : p))
    else setProducts(prev => [{...product,id:uid(),createdAt:new Date().toISOString()},...prev])
    setEditing(null)
  }
  const remove = (id) => setProducts(prev => prev.filter(p => p.id !== id))
  const consume = (id) => setProducts(prev => prev.filter(p => p.id !== id))
  return <Page title="My Fridge" action={<button className="add-button" onClick={() => setEditing({})}><Plus size={19}/>Add</button>}>
    <div className="search-box"><Search size={18}/><input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search your fridge"/></div>
    <div className="expiry-tabs">{[['all','Everything'],['expiring','Use soon'],['expired','Past date']].map(([value,label])=><button key={value} className={expiryFilter===value?'selected':''} onClick={()=>setExpiryFilter(value)}>{label}{value==='expiring'&&<span>{products.filter(p=>daysFrom(p.expiry)>=0&&daysFrom(p.expiry)<=3).length}</span>}</button>)}</div>
    <div className="filter-row">
      <select value={category} onChange={e => setCategory(e.target.value)} aria-label="Filter category"><option>All</option>{CATEGORIES.map(c => <option key={c}>{c}</option>)}</select>
      <select value={sort} onChange={e => setSort(e.target.value)} aria-label="Sort products"><option value="expiry">Expiration date</option><option value="recent">Recently added</option></select>
    </div>
    {filtered.length ? <div className="product-list"><AnimatePresence initial={false}>{filtered.map(p => <ProductCard key={p.id} product={p} onEdit={() => setEditing(p)} onRemove={() => remove(p.id)} onConsume={() => consume(p.id)}/>)}</AnimatePresence></div> :
      <EmptyState icon={Apple} title={products.length ? 'No matching products' : 'Your fridge is empty'} text={products.length ? 'Try another search or filter.' : 'Add food manually or scan a photo.'} action="Add product" onClick={() => setEditing({})}/>}
    <AnimatePresence>{editing && <ProductSheet product={editing} onClose={() => setEditing(null)} onSave={save}/>}</AnimatePresence>
  </Page>
}

function ProductCard({product,onEdit,onRemove,onConsume}) {
  const reduceMotion = useReducedMotion()
  const s = statusFor(product.expiry)
  return <motion.article layout initial={reduceMotion ? false : {opacity:0,y:8}} animate={{opacity:1,y:0}} exit={reduceMotion ? undefined : {opacity:0,scale:.98}} transition={{type:'spring',stiffness:340,damping:30}} className="product-card interactive-surface" onPointerMove={handleCardPointer} onPointerLeave={resetCardPointer}>
    <div className={`product-visual category-${product.category.toLowerCase().replaceAll(' ','-')}`}>{product.image ? <img src={product.image} alt={product.name}/> : <CategoryIcon category={product.category} size={29}/>}</div>
    <div className="product-info"><div><strong>{product.name}</strong><button onClick={onEdit} aria-label={`Edit ${product.name}`}>Edit</button></div><p>{product.category} <span>·</span> {product.quantity} {product.unit}</p><span className={`status ${s.tone}`}><i/>{s.label}</span></div>
    <div className="card-actions"><button onClick={onConsume} title="Mark consumed" aria-label={`Mark ${product.name} consumed`}><CircleCheck size={17}/></button><button onClick={onRemove} title="Delete" aria-label={`Delete ${product.name}`}><Trash2 size={16}/></button></div>
  </motion.article>
}

function ProductSheet({product,onClose,onSave}) {
  const reduceMotion = useReducedMotion()
  const [form,setForm] = useState({name:'',category:'Vegetables',quantity:1,unit:'pieces',purchase:today(),expiry:'',storage:'Fridge',notes:'',...product})
  const set = (key,value) => setForm(v => ({...v,[key]:value}))
  const submit = e => { e.preventDefault(); if(form.name.trim()) onSave(form) }
  return <motion.div className="sheet-backdrop" initial={reduceMotion ? false : {opacity:0}} animate={{opacity:1}} exit={reduceMotion ? undefined : {opacity:0}} onMouseDown={onClose}>
    <motion.form className="sheet" initial={reduceMotion ? false : {y:'100%'}} animate={{y:0}} exit={reduceMotion ? undefined : {y:'100%'}} onSubmit={submit} onMouseDown={e => e.stopPropagation()}>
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
  const galleryRef = useRef()
  const reduceMotion = useReducedMotion()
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
  return <Page title="Scan food" action={<button className="icon-button" onClick={()=>galleryRef.current?.click()} aria-label="Choose image from library" title="Choose image from library"><Upload size={20}/></button>}>
    <input ref={inputRef} type="file" accept="image/*" capture="environment" hidden onChange={e=>scan(e.target.files?.[0])}/>
    <input ref={galleryRef} type="file" accept="image/*" hidden onChange={e=>scan(e.target.files?.[0])}/>
    <div className={`scan-stage ${loading?'is-scanning':''}`}>
      <div className="scan-corners" aria-hidden="true"><i/><i/><i/><i/></div>
      {preview ? <><div className="scan-preview"><img src={preview} alt="Selected food to scan"/>{loading&&!reduceMotion&&<motion.div className="scan-line" initial={{top:'8%'}} animate={{top:'92%'}} transition={{duration:1.8,repeat:Infinity,ease:'linear',repeatType:'reverse'}}/>}<button className="scan-close" onClick={()=>{setPreview('');setDetected([])}} aria-label="Clear selected image"><X/></button></div>{loading&&<div className="scan-status"><span className="scan-pulse"/><Sparkles size={15}/> Gemini is looking closely…</div>}</> :
        <div className="scan-empty"><div className="scan-radar"><span className="radar-ring ring-one"/><span className="radar-ring ring-two"/><div className="scan-orb"><Refrigerator size={35}/><Sparkles className="orb-sparkle" size={14}/></div><span className="radar-dot dot-one"/><span className="radar-dot dot-two"/></div><span className="eyebrow">AI food scanner</span><h2>Bring your ingredients<br/>into focus.</h2><p>Take a photo or choose one from your library. You’ll review every result before saving.</p></div>}
    </div>
    <div className="scan-controls"><button className="scan-camera-action" onClick={()=>inputRef.current?.click()}><Camera size={20}/><span>Take a photo</span></button><button className="scan-gallery-action" onClick={()=>galleryRef.current?.click()}><Upload size={19}/><span>Choose from library</span></button></div>
    {error && <div className="error-box">{error}</div>}
    {detected.length>0&&<><div className="section-heading"><div><span className="eyebrow">Gemini vision</span><h2>Check what we found</h2></div><small>Review before adding</small></div><div className="detected-list"><AnimatePresence initial={false}>{detected.map((p,i)=><motion.label layout initial={reduceMotion ? false : {opacity:0,y:12,scale:.98}} animate={{opacity:1,y:0,scale:1}} exit={reduceMotion ? undefined : {opacity:0,scale:.98}} transition={{delay:reduceMotion ? 0 : i*.045}} className="detected-card interactive-surface" onPointerMove={handleCardPointer} onPointerLeave={resetCardPointer} key={i}><input type="checkbox" checked={p.selected} onChange={e=>setDetected(v=>v.map((x,j)=>j===i?{...x,selected:e.target.checked}:x))}/><div><input className="plain-input" value={p.name} onChange={e=>setDetected(v=>v.map((x,j)=>j===i?{...x,name:e.target.value}:x))}/><div className="mini-fields"><select value={p.category} onChange={e=>setDetected(v=>v.map((x,j)=>j===i?{...x,category:e.target.value}:x))}>{CATEGORIES.map(c=><option key={c}>{c}</option>)}</select><input type="date" value={p.expiry} onChange={e=>setDetected(v=>v.map((x,j)=>j===i?{...x,expiry:e.target.value}:x))}/></div></div></motion.label>)}</AnimatePresence></div><button className="primary full" onClick={saveDetected}>Add selected to fridge</button></>}
  </Page>
}

function AssistantPage({products,profile}) {
  const navigate = useNavigate()
  const reduceMotion = useReducedMotion()
  const [messages,setMessages]=useStored('fridge-chat',[])
  const [input,setInput]=useState('')
  const [loading,setLoading]=useState(false)
  const [orbState,setOrbState]=useState('idle')
  const [error,setError]=useState('')
  const end=useRef()
  const orbTimer=useRef()
  useEffect(()=>()=>window.clearTimeout(orbTimer.current),[])
  useEffect(()=>{ end.current?.scrollIntoView({behavior:reduceMotion ? 'auto' : 'smooth'}) },[messages,loading,reduceMotion])
  const send=async text=>{
    const content=(text||input).trim(); if(!content||loading)return
    const next=[...messages,{role:'user',content}]
    setMessages(next); setInput(''); setLoading(true); setError('')
    window.clearTimeout(orbTimer.current)
    setOrbState('thinking')
    try{
      const res=await fetch('/api/ai/chat',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({messages:next,products,profile})})
      const data=await res.json(); if(!res.ok)throw new Error(data.error||'The assistant is unavailable')
      setMessages([...next,{role:'assistant',content:data.reply}])
      setOrbState('responding')
      orbTimer.current=window.setTimeout(()=>setOrbState('idle'),900)
    }catch(e){setOrbState('idle');setError(e.message)}finally{setLoading(false)}
  }
  return <Page title="AI kitchen companion" action={<button className="icon-button" onClick={()=>setMessages([])} aria-label="Clear conversation"><Trash2 size={18}/></button>}>
    <div className="assistant-intro interactive-surface" onPointerMove={handleCardPointer} onPointerLeave={resetCardPointer}><AssistantOrb state={orbState} compact/><div><strong>Here for your next good meal</strong><span>Knows what’s in your fridge</span></div><span className="online-dot"/></div>
    <div className="chat-list">{messages.length===0&&<div className="chat-welcome"><AssistantOrb state={orbState}/><span className="eyebrow">Your kitchen, meet your co-pilot</span><h2>What sounds good<br/>right now?</h2><p>I can help you use what you have, plan a meal, or keep ingredients fresh.</p><div className="chips">{['What can I cook tonight?','What expires soon?','A healthy breakfast idea'].map(q=><button key={q} onClick={()=>send(q)}><Sparkles size={13}/>{q}</button>)}</div></div>}
      {messages.map((m,i)=><motion.div key={i} initial={reduceMotion ? false : {opacity:0,y:8}} animate={{opacity:1,y:0}} className={`chat-message ${m.role}`}><div>{m.role==='assistant'&&<span className="bubble-avatar"><Sparkles size={13}/></span>}<p>{m.content}</p>{m.role==='assistant'&&products.length>0&&i===messages.length-1&&<button className="chat-recipes-link" onClick={()=>navigate('/recipes')}><CookingPot size={14}/> Explore a recipe</button>}</div></motion.div>)}
      {loading&&<div className="chat-message assistant"><div className="typing"><i/><i/><i/></div></div>}
      <div ref={end}/>
    </div>
    {error&&<div className="error-toast">{error}</div>}
    <form className="chat-composer" onSubmit={e=>{e.preventDefault();send()}}><span className="composer-spark"><Sparkles size={17}/></span><input value={input} onChange={e=>setInput(e.target.value)} placeholder="Ask about food or recipes"/><button type="submit" disabled={loading} aria-label="Send message"><ChevronRight/></button></form>
  </Page>
}

function RecipesPage({products,profile}) {
  const reduceMotion = useReducedMotion()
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
    <div className="recipe-filter">
      <select value={meal} onChange={e=>setMeal(e.target.value)}><option>Breakfast</option><option>Lunch</option><option>Dinner</option><option>Snack</option></select>
      <select value={time} onChange={e=>setTime(e.target.value)}><option value="15">15 min</option><option value="30">30 min</option><option value="60">60 min</option></select>
    </div>
    <button className="cook-button" onClick={generate} disabled={loading}><Sparkles/><span><strong>Cook with what I have</strong><small>Generate ideas from your fridge</small></span><ChevronRight/></button>
    {error&&<div className="error-box">{error}</div>}
    {loading&&<div className="recipe-skeleton"><i/><i/><i/></div>}
    {recipes.length>0&&<>
      <div className="section-heading"><div><span className="eyebrow">Made for your fridge</span><h2>Suggested for you</h2></div></div>
      <div className="recipe-grid">
        {recipes.map((r,i)=><motion.article
          initial={reduceMotion ? false : {opacity:0,y:12}}
          animate={{opacity:1,y:0}}
          transition={{delay:reduceMotion ? 0 : i*.04}}
          className="recipe-card interactive-surface"
          onPointerMove={handleCardPointer}
          onPointerLeave={resetCardPointer}
          key={r.id}
        >
          <button className="favorite" onClick={()=>toggleFavorite(r)} aria-label={`Save ${r.name}`}><Heart size={18} fill={favorites.some(f=>f.id===r.id)?'currentColor':'none'}/></button>
          <div className={`recipe-art recipe-art-${i%3}`}>
            <img className="recipe-photo" src={r.image||RECIPE_PHOTOS[i%RECIPE_PHOTOS.length]} alt={r.image?r.name:`Food inspiration for ${r.name}`} loading="lazy" onError={e=>{e.currentTarget.style.display='none'}}/>
            <span className="recipe-photo-scrim" aria-hidden="true"/>
            <span className="recipe-art-kicker"><Sparkles size={13}/> FOOD INSPIRATION</span>
            <div className="recipe-dish"><CookingPot size={37}/><span>{r.name?.slice(0,1)||'R'}</span></div>
            <i className="recipe-art-leaf"><Leaf size={30}/></i>
          </div>
          <div className="recipe-card-copy">
            <span className="recipe-meta-line"><Clock3 size={13}/>{r.preparationTime||time+' min'} <i/> {r.difficulty||'Easy'}</span>
            <h3>{r.name}</h3><p>{r.description}</p>
            <div className="recipe-card-bottom">
              <span><Check size={13}/>{r.availableIngredients?.length||0} ingredients ready</span>
              <button onClick={()=>setActive(r)}>View recipe <ChevronRight size={15}/></button>
            </div>
          </div>
        </motion.article>)}
      </div>
    </>}
    {recipes.length===0&&!loading&&<EmptyState icon={CookingPot} title="No recipes yet" text="Generate a recipe using the food in your fridge." action="Generate recipe" onClick={generate}/>}
    <AnimatePresence>{active&&<RecipeSheet recipe={active} onClose={()=>setActive(null)}/>}</AnimatePresence>
  </Page>
}

function RecipeSheet({recipe,onClose}) {
  const reduceMotion = useReducedMotion()
  return <motion.div className="sheet-backdrop" initial={reduceMotion ? false : {opacity:0}} animate={{opacity:1}} exit={reduceMotion ? undefined : {opacity:0}} onMouseDown={onClose}><motion.div className="sheet recipe-sheet" initial={reduceMotion ? false : {y:'100%'}} animate={{y:0}} exit={reduceMotion ? undefined : {y:'100%'}} onMouseDown={e=>e.stopPropagation()}><div className="sheet-grip"/><div className="recipe-detail-art"><img src={recipe.image||RECIPE_PHOTOS[0]} alt={recipe.image?recipe.name:'Food inspiration'} onError={e=>{e.currentTarget.style.display='none'}}/><span><ChefHat size={46}/></span><i><Leaf/></i></div><div className="sheet-heading"><h2>{recipe.name}</h2><button onClick={onClose} aria-label="Close recipe"><X/></button></div><p className="recipe-description">{recipe.description}</p><div className="recipe-meta"><span><Clock3 size={14}/> Prep {recipe.preparationTime||'—'}</span><span><CookingPot size={14}/> Cook {recipe.cookingTime||'—'}</span><span><CircleUserRound size={14}/> {recipe.servings||1} servings</span></div><h3>Ingredients</h3><ul className="ingredient-list">{(recipe.ingredients||[]).map((x,i)=><motion.li key={i} initial={reduceMotion ? false : {opacity:0,x:-8}} animate={{opacity:1,x:0}} transition={{delay:reduceMotion ? 0 : i*.035}}><span className="ingredient-check"><Check size={13}/></span>{typeof x==='string'?x:x.name}</motion.li>)}</ul>{recipe.missingIngredients?.length>0&&<><h3>Not in your fridge yet</h3><div className="missing-ingredients">{recipe.missingIngredients.map(x=><span key={x}><Plus size={12}/>{x}</span>)}</div></>}<h3>Let’s make it</h3><ol className="instruction-list">{(recipe.instructions||[]).map((x,i)=><motion.li key={i} initial={reduceMotion ? false : {opacity:0,y:8}} animate={{opacity:1,y:0}} transition={{delay:reduceMotion ? 0 : i*.04}}><span>{i+1}</span>{x}</motion.li>)}</ol></motion.div></motion.div>
}

function ShoppingPage() {
  const [items,setItems]=useStored('fridge-shopping',[])
  const [name,setName]=useState('')
  const [category,setCategory]=useState('Other')
  const add=e=>{e.preventDefault();if(!name.trim())return;setItems(v=>[...v,{id:uid(),name:name.trim(),category,quantity:'1',unit:'pieces',purchased:false}]);setName('')}
  const update=(id,key,value)=>setItems(v=>v.map(i=>i.id===id?{...i,[key]:value}:i))
  const remove=id=>setItems(v=>v.filter(i=>i.id!==id))
  const grouped=CATEGORIES.map(c=>[c,items.filter(i=>i.category===c)]).filter(([,v])=>v.length)
  const purchasedCount=items.filter(i=>i.purchased).length
  const progress=items.length?Math.round(purchasedCount/items.length*100):0
  return <Page title="Shopping list" action={<span className="count-badge">{items.filter(i=>!i.purchased).length}</span>}>
    <form className="add-shopping" onSubmit={add}><input value={name} onChange={e=>setName(e.target.value)} placeholder="Add an item"/><select value={category} onChange={e=>setCategory(e.target.value)}>{CATEGORIES.map(c=><option key={c}>{c}</option>)}</select><button><Plus/></button></form>
    {items.length>0&&<div className="shopping-progress"><div><span>Shopping progress</span><strong>{purchasedCount} of {items.length} picked up</strong></div><div className="progress-track"><span style={{width:`${progress}%`}}/></div></div>}
    {items.length?<div className="shopping-groups">{grouped.map(([cat,list])=><section key={cat}><h2>{cat}</h2>{list.map(i=><div className={`shopping-item ${i.purchased?'purchased':''} interactive-surface`} onPointerMove={handleCardPointer} onPointerLeave={resetCardPointer} key={i.id}><button className="check-circle" onClick={()=>update(i.id,'purchased',!i.purchased)}>{i.purchased&&<Check size={14}/>}</button><div><strong>{i.name}</strong><small><input value={i.quantity} onChange={e=>update(i.id,'quantity',e.target.value)} aria-label="Quantity"/> {i.unit}</small></div><button onClick={()=>remove(i.id)}><Trash2 size={16}/></button></div>)}</section>)}</div>:<EmptyState icon={ShoppingBasket} title="Your list is empty" text="Add ingredients you need for your next meal."/>}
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
    <div className="profile-card interactive-surface" onPointerMove={handleCardPointer} onPointerLeave={resetCardPointer}><div className="avatar">{name ? name[0].toUpperCase() : 'F'}</div><div><strong>{name||'Fridge owner'}</strong><p>{products.length} products</p></div></div>
    <section className="settings-section"><h2>Personal details</h2><label className="field">Name<input value={name} onChange={e=>setName(e.target.value)}/></label><label className="field">Language<select value={profile.language||'English'} onChange={e=>setProfile({...profile,language:e.target.value})}><option>English</option><option>Uzbek</option><option>Russian</option></select></label><label className="field">Theme<select value={profile.theme||'Dark'} onChange={e=>{setProfile({...profile,theme:e.target.value});document.documentElement.dataset.theme=e.target.value.toLowerCase()}}><option>Dark</option><option>Light</option></select></label></section>
    <section className="settings-section"><h2>Household & allergies</h2><div className="stepper small"><button onClick={()=>setProfile({...profile,household:Math.max(1,(profile.household||1)-1)})}>−</button><strong>{profile.household||1}</strong><button onClick={()=>setProfile({...profile,household:(profile.household||1)+1})}>+</button></div><label className="field">Add allergy<input value={allergyText} onChange={e=>setAllergyText(e.target.value)} onKeyDown={e=>{if(e.key==='Enter'){e.preventDefault();setAllergies(v=>[...v,allergyText]);setAllergyText('')}}} placeholder="Press Enter to add"/></label><div className="tag-list">{allergies.map(a=><button key={a} onClick={()=>setAllergies(v=>v.filter(x=>x!==a))}>{a}<X size={12}/></button>)}</div></section>
    <section className="settings-section"><h2>Notifications</h2><button className="setting-button interactive-surface" onPointerMove={handleCardPointer} onPointerLeave={resetCardPointer} onClick={requestNotifications}><Bell/><span><strong>Expiration reminders</strong><small>{profile.notifications?'Enabled':'Allow browser notifications'}</small></span><ChevronRight/></button></section>
    <button className="primary full" onClick={save}>Save changes</button><button className="danger-button" onClick={clear}>Clear all local data</button>
  </Page>
}

function App() {
  const [products,setProducts]=useStored('fridge-products',[])
  const [profile,setProfile]=useStored('fridge-profile',{onboardingDone:false,language:'English',household:1,preferences:[],allergies:[],theme:'Dark'})

  useEffect(()=>{document.documentElement.dataset.theme=(profile.theme||'Dark').toLowerCase()},[profile.theme])

  if(!profile.onboardingDone){
    return <Onboarding profile={profile} onDone={value=>setProfile({...value,theme:value.theme||'Dark'})}/>
  }

  return <BrowserRouter><MotionConfig reducedMotion="user"><AppShell products={products} setProducts={setProducts} profile={profile} setProfile={setProfile}/></MotionConfig></BrowserRouter>
}

function AppShell({products,setProducts,profile,setProfile}) {
  const location=useLocation()
  return <div className="app-shell">
    <aside className="desktop-nav"><div className="brand"><div>F</div><span>Fridge AI</span></div>{[
      ['/','Home',Home],['/fridge','My Fridge',Apple],['/recipes','Recipes',CookingPot],['/assistant','AI Assistant',MessageCircleMore],['/shopping','Shopping',ShoppingBasket],['/profile','Profile',CircleUserRound]
    ].map(([to,label,Icon])=> <NavLink key={to} to={to} end={to==='/'} className={({isActive})=>isActive?'side-link active':'side-link'}><Icon/><span>{label}</span></NavLink>)}</aside>
    <div className="app-content">
      <AnimatePresence mode="wait" initial={false}>
        <motion.div key={location.pathname} className="route-transition" initial={{opacity:0,y:7}} animate={{opacity:1,y:0}} exit={{opacity:0,y:-4}} transition={{duration:.16,ease:'easeOut'}}>
          <Routes location={location}>
            <Route path="/" element={<HomePage products={products} profile={profile}/>}/>
            <Route path="/fridge" element={<FridgePage products={products} setProducts={setProducts}/>}/>
            <Route path="/scan" element={<ScannerPage products={products} setProducts={setProducts}/>}/>
            <Route path="/recipes" element={<RecipesPage products={products} profile={profile}/>}/>
            <Route path="/assistant" element={<AssistantPage products={products} profile={profile}/>}/>
            <Route path="/shopping" element={<ShoppingPage/>}/>
            <Route path="/profile" element={<ProfilePage profile={profile} setProfile={setProfile} products={products} setProducts={setProducts}/>}/>
          </Routes>
        </motion.div>
      </AnimatePresence>
    </div>
    <BottomNav/>
  </div>
}

export default App
