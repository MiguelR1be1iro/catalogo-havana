import { useEffect, useMemo, useState } from 'react'
import { categories, localProducts, restrictedCategories } from './data/catalog.js'
import { supabase, storageBucket } from './lib/supabase.js'

const logo = '/images/755105347.jpg'

function ProductCard({ product }) {
  return (
    <article className="product-card">
      <div className="product-image-wrap">
        <img src={product.image} alt={product.name} loading="lazy" />
        <span className="product-category">{categories.find((item) => item.id === product.category)?.label}</span>
      </div>
      <div className="product-info">
        <span className="product-brand">{product.brand || 'Havana'}</span>
        <h3>{product.name}</h3>
        <p>{product.description || 'Consulte opções disponíveis.'}</p>
      </div>
    </article>
  )
}

function AdminPanel({ onClose }) {
  const [session, setSession] = useState(null)
  const [email, setEmail] = useState('')
  const [message, setMessage] = useState('')
  const [saving, setSaving] = useState(false)
  const [form, setForm] = useState({ name: '', brand: '', category: 'sedas', description: '', image: null })

  useEffect(() => {
    if (!supabase) return
    supabase.auth.getSession().then(({ data }) => setSession(data.session))
    const { data: listener } = supabase.auth.onAuthStateChange((_event, nextSession) => setSession(nextSession))
    return () => listener.subscription.unsubscribe()
  }, [])

  async function signIn(event) {
    event.preventDefault()
    setMessage('Enviando link de acesso…')
    const { error } = await supabase.auth.signInWithOtp({ email, options: { emailRedirectTo: `${window.location.origin}/?admin=1` } })
    setMessage(error ? error.message : 'Confira seu e-mail para entrar no painel.')
  }

  async function saveProduct(event) {
    event.preventDefault()
    if (!form.image) return setMessage('Escolha uma foto para continuar.')
    setSaving(true)
    setMessage('Salvando produto e foto…')
    const extension = form.image.name.split('.').pop()?.toLowerCase() || 'jpg'
    const path = `${crypto.randomUUID()}.${extension}`
    const { error: uploadError } = await supabase.storage.from(storageBucket).upload(path, form.image, { upsert: false, contentType: form.image.type })
    if (uploadError) {
      setSaving(false)
      return setMessage(uploadError.message)
    }
    const { error: insertError } = await supabase.from('products').insert({
      name: form.name,
      brand: form.brand || null,
      category: form.category,
      description: form.description || null,
      image_path: path,
      active: true,
    })
    setSaving(false)
    if (insertError) return setMessage(insertError.message)
    setForm({ name: '', brand: '', category: 'sedas', description: '', image: null })
    setMessage('Produto salvo no catálogo.')
  }

  return (
    <div className="modal-backdrop" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <section className="admin-panel" role="dialog" aria-modal="true" aria-labelledby="admin-title">
        <button className="close-button" onClick={onClose} aria-label="Fechar painel">×</button>
        <span className="eyebrow">PAINEL HAVANA</span>
        <h2 id="admin-title">Gerenciar catálogo</h2>
        {!supabase ? (
          <div className="setup-note"><strong>Banco ainda não conectado.</strong><p>Configure as variáveis Supabase e aplique <code>supabase/schema.sql</code> para ativar login, cadastro e armazenamento de fotos.</p></div>
        ) : !session ? (
          <form className="admin-form" onSubmit={signIn}>
            <p>Entre com o e-mail autorizado no Supabase.</p>
            <label>E-mail<input type="email" value={email} onChange={(event) => setEmail(event.target.value)} required /></label>
            <button className="button button-primary" type="submit">Enviar link de acesso</button>
          </form>
        ) : (
          <>
            <form className="admin-form" onSubmit={saveProduct}>
              <label>Nome<input value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} required /></label>
              <div className="form-row">
                <label>Categoria<select value={form.category} onChange={(event) => setForm({ ...form, category: event.target.value })}>{categories.filter((item) => item.id !== 'todos').map((item) => <option key={item.id} value={item.id}>{item.label}</option>)}</select></label>
                <label>Marca<input value={form.brand} onChange={(event) => setForm({ ...form, brand: event.target.value })} /></label>
              </div>
              <label>Descrição<input value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} /></label>
              <label>Foto<input type="file" accept="image/*" onChange={(event) => setForm({ ...form, image: event.target.files?.[0] || null })} required /></label>
              <button className="button button-primary" type="submit" disabled={saving}>{saving ? 'Salvando…' : 'Salvar no catálogo'}</button>
            </form>
            <button className="text-button" onClick={() => supabase.auth.signOut()}>Sair do painel</button>
          </>
        )}
        {message && <p className="form-message" role="status">{message}</p>}
      </section>
    </div>
  )
}

export default function App() {
  const [activeCategory, setActiveCategory] = useState('todos')
  const [search, setSearch] = useState('')
  const [products, setProducts] = useState(localProducts)
  const [adminOpen, setAdminOpen] = useState(window.location.hash === '#admin' || new URLSearchParams(window.location.search).get('admin') === '1')
  const [loading, setLoading] = useState(Boolean(supabase))

  useEffect(() => {
    if (!supabase) return
    let alive = true
    supabase.from('products').select('id,name,brand,category,description,image_path').eq('active', true).order('sort_order').order('created_at', { ascending: false })
      .then(({ data, error }) => {
        if (!alive) return
        if (!error && data?.length) {
          setProducts(data.map((item) => ({ ...item, image: supabase.storage.from(storageBucket).getPublicUrl(item.image_path).data.publicUrl })))
        }
        setLoading(false)
      })
    return () => { alive = false }
  }, [])

  useEffect(() => {
    const onHash = () => setAdminOpen(window.location.hash === '#admin' || new URLSearchParams(window.location.search).get('admin') === '1')
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])

  const visibleProducts = useMemo(() => products.filter((product) => {
    const allowed = !restrictedCategories.has(product.category)
    const matchesCategory = activeCategory === 'todos' ? allowed : product.category === activeCategory && allowed
    const text = `${product.name} ${product.brand || ''} ${product.description || ''}`.toLocaleLowerCase('pt-BR')
    return matchesCategory && text.includes(search.toLocaleLowerCase('pt-BR'))
  }), [products, activeCategory, search])

  const categoryTitle = activeCategory === 'todos' ? 'Seleção Havana' : categories.find((item) => item.id === activeCategory)?.label

  return (
    <>
      <div className="announcement"><span>HAVANA TABACARIA & HEAD SHOP</span><span>EST. 2018 · FORTALEZA</span></div>
      <header className="site-header">
        <a className="brand" href="#top" aria-label="Havana, início"><img src={logo} alt="Havana Tabacaria e Head Shop" /><span>CATÁLOGO <i>·</i> FORTALEZA</span></a>
        <nav aria-label="Navegação principal"><a href="#catalogo">Catálogo</a><a href="https://www.instagram.com/havanatabacariathe/" target="_blank" rel="noreferrer">Instagram ↗</a></nav>
        <a className="admin-link" href="#admin">Área interna <span>↗</span></a>
      </header>

      <main id="top">
        <section className="hero">
          <div className="hero-copy">
            <span className="eyebrow"><span className="eyebrow-mark">✳</span> HAVANA · CATÁLOGO</span>
            <h1>O cuidado<br />está nos <em>detalhes.</em></h1>
            <p>Conheça uma seleção de acessórios e artigos da loja. Para disponibilidade e informações, fale com a equipe Havana.</p>
            <a className="button button-primary" href="#catalogo">Explorar catálogo <span>↓</span></a>
          </div>
          <div className="hero-art">
            <div className="hero-frame"><img src="/images/607843722.jpg" alt="Piteiras decoradas em diferentes cores" /></div>
            <div className="hero-stamp"><img src={logo} alt="" /><span>DESDE<br /><b>2018</b></span></div>
            <span className="hero-caption">PEÇAS · PAPÉIS · ACESSÓRIOS</span>
          </div>
          <span className="hero-index">01 / HAVANA</span>
        </section>

        <section id="catalogo" className="catalog-section">
          <div className="section-heading">
            <div><span className="eyebrow">A CASA HAVANA</span><h2>Encontre o que<br /><em>procura.</em></h2></div>
            <p>Explore as categorias e conheça os itens do catálogo. As fotos são uma seleção inicial; nomes e disponibilidade podem ser atualizados pela loja.</p>
          </div>
          <div className="catalog-tools">
            <div className="category-tabs" role="tablist" aria-label="Categorias do catálogo">
              {categories.map((category) => <button key={category.id} role="tab" aria-selected={activeCategory === category.id} className={activeCategory === category.id ? 'active' : ''} onClick={() => setActiveCategory(category.id)}>{category.label}</button>)}
            </div>
            <label className="search-box"><span aria-hidden="true">⌕</span><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Buscar item ou marca" aria-label="Buscar item ou marca" /></label>
          </div>
          {(activeCategory === 'tabaco' || activeCategory === 'charutos') ? (
            <div className="restricted-note"><span className="restricted-icon">✳</span><div><span className="eyebrow">CONSULTA PRESENCIAL</span><h3>{categoryTitle}</h3><p>Esta categoria não exibe produtos fumígenos neste catálogo online. Consulte a equipe na loja física.</p></div></div>
          ) : loading ? <div className="empty-state">Carregando catálogo…</div> : visibleProducts.length ? (
            <div className="product-grid">{visibleProducts.map((product) => <ProductCard key={product.id} product={product} />)}</div>
          ) : <div className="empty-state">Nenhum item encontrado. Tente outra busca.</div>}
          <div className="catalog-foot"><span>HAVANA · SELEÇÃO DA LOJA</span><span>ITENS E ESTOQUE SUJEITOS A ALTERAÇÃO</span></div>
        </section>

        <section className="visit-section">
          <div className="visit-mark">H</div>
          <div><span className="eyebrow">HAVANA TABACARIA & HEAD SHOP</span><h2>Uma boa conversa<br />começa <em>na Havana.</em></h2></div>
          <a href="https://www.instagram.com/havanatabacariathe/" target="_blank" rel="noreferrer" className="button button-outline">Acompanhe no Instagram <span>↗</span></a>
        </section>
      </main>

      <footer className="site-footer"><a href="#top"><img src={logo} alt="Havana" /></a><span>© 2026 HAVANA TABACARIA · FORTALEZA</span><a href="#admin">ACESSO INTERNO ↗</a></footer>
      {adminOpen && <AdminPanel onClose={() => { window.history.replaceState(null, '', window.location.pathname); setAdminOpen(false) }} />}
    </>
  )
}
