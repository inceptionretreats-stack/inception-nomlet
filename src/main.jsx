import React, { useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import './styles.css';
import './motion.css';
import ProductFilm from './ProductFilm.jsx';
import { MotionTitle, useSceneMotion } from './Motion.jsx';
import { AssetImage } from './AssetImage.jsx';

const photos = new Set(['chillies', 'crunch', 'dumplings', 'fried-rice', 'frying', 'garlic-noodles', 'garlic', 'glass-jar', 'green-chillies', 'jar-fill', 'noodle-lift', 'noodle-night', 'sesame']);
const image = name => `/assets/${name}.${photos.has(name) ? 'jpg' : 'webp'}`;
const PRODUCTS = [
  { color: '#ffd83d', ink: '#15110f', id: 'chilli-crisp', name: 'Chilli Crisp', heat: 4, price: 14, note: 'Crisp shallot, slow garlic and a generous Sichuan buzz.', ingredients: 'Rapeseed oil, Sichuan chilli, shallot, garlic, sesame, salt and spices.', pairing: 'Eggs, noodles, rice. Yes, all three.' },
  { color: '#f16422', ink: '#15110f', id: 'black-garlic', name: 'Black Garlic Crisp', heat: 1, price: 13, note: 'Deep, sweet black garlic with a quiet, warming hum.', ingredients: 'Rapeseed oil, black garlic, shallot, chilli, sesame and salt.', pairing: 'Butter noodles, roasted vegetables and dumplings.' },
  { color: '#263fc8', ink: '#fff', id: 'yuzu-oil', name: 'Yuzu Chilli Oil', heat: 2, price: 13, note: 'Bright citrus, a clean chilli warmth and a silky finish.', ingredients: 'Rapeseed oil, yuzu, chilli, garlic, sesame and salt.', pairing: 'Cold noodles, grilled fish and a very good salad.' },
  { color: '#17884d', ink: '#fff', id: 'gochujang', name: 'Gochujang Honey Sauce', heat: 3, price: 12, note: 'Sweet heat, fermented depth, spoon-again stickiness.', ingredients: 'Gochujang, honey, rice vinegar, garlic and sesame.', pairing: 'Crispy tofu, grilled chicken and roast carrots.' },
  { color: '#cf0b24', ink: '#fff', id: 'peanut-rayu', name: 'Smoky Peanut Rayu', heat: 2, price: 12, note: 'Toasty peanuts, smoky chilli and a serious crunch.', ingredients: 'Rapeseed oil, peanuts, chilli, garlic, sesame and salt.', pairing: 'Dumplings, cucumber and anything off the grill.' },
  { color: '#2a2520', ink: '#fff', id: 'sesame-crunch', name: 'Sesame Furikake Crunch', heat: 1, price: 9, note: 'Toasted sesame and savoury seaweed, with just a little heat.', ingredients: 'Sesame, nori, garlic, shallot, chilli and salt.', pairing: 'Rice bowls, avocado toast and the last bite.' },
];
const RECIPES = [
  { id: 'fried-rice', title: 'Crispy Egg Fried Rice', time: '15 min', serves: 'Serves 2', intro: 'Day-old rice, a hot pan and two spoons of crisp.', ingredients: ['2 cups cooked, cooled rice', '2 eggs', '2 spring onions', '2 tbsp Chilli Crisp', '1 tbsp soy sauce'], steps: ['Heat a wide pan with a little oil. Fry the eggs until their edges are crisp, then set aside.', 'Add the rice and spring onions. Toss over a high heat until the grains are hot and separated.', 'Fold in soy sauce and Chilli Crisp. Top with the fried eggs and one more spoonful.'] },
  { id: 'dumplings', title: 'Thirty Second Dumpling Dressing', time: '20 min', serves: 'Serves 2', intro: 'Frozen dumplings, pan-fried and dressed in thirty seconds.', ingredients: ['12 dumplings', '2 tbsp Chilli Crisp', '1 tbsp soy sauce', '1 tbsp rice vinegar', 'Spring onions to finish'], steps: ['Pan-fry your dumplings according to their packet instructions, until golden underneath.', 'Stir the crisp, soy sauce and vinegar together in a bowl.', 'Spoon over the hot dumplings. Finish with spring onions and eat straight away.'] },
  { id: 'garlic-noodles', title: 'Black Garlic Butter Noodles', time: '10 min', serves: 'Serves 1', intro: 'Ten minutes, one pan, and the darkest, sweetest garlic you have tasted.', ingredients: ['100 g noodles', '1 tbsp butter', '1 tbsp Black Garlic Crisp', '1 tsp soy sauce', 'Sesame and spring onions'], steps: ['Cook the noodles, saving a small cup of their cooking water.', 'Melt the butter in a pan. Stir through Black Garlic Crisp and a splash of soy sauce.', 'Toss in the noodles with a little cooking water until glossy. Finish with sesame and spring onions.'] },
];

function readCart() {
  try {
    const stored = JSON.parse(localStorage.getItem('nomlet-cart') || '[]');
    if (!Array.isArray(stored)) return [];
    const items = new Map();
    for (const item of stored) {
      if (!item || !PRODUCTS.some(product => product.id === item.id) || !Number.isInteger(item.qty) || item.qty < 1) continue;
      items.set(item.id, Math.min(20, (items.get(item.id) || 0) + item.qty));
    }
    return [...items].map(([id, qty]) => ({ id, qty }));
  } catch { return []; }
}

function Modal({ title, onClose, children, drawer = false, returnFocusRef }) {
  const ref = useRef(null);
  useEffect(() => {
    const dialog = ref.current;
    const previous = returnFocusRef?.current || document.activeElement;
    dialog.showModal();
    const oldOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { dialog.close(); document.body.style.overflow = oldOverflow; if (previous?.isConnected) previous.focus({ preventScroll: true }); };
  }, []);
  const keepFocus = event => {
    if (event.key !== 'Tab') return;
    const controls = [...event.currentTarget.querySelectorAll('a[href],button,input,select,textarea,summary,[tabindex]:not([tabindex="-1"])')]
      .filter(element => !element.disabled && element.getClientRects().length && getComputedStyle(element).visibility !== 'hidden');
    if (!controls.length) return;
    event.preventDefault();
    const current = controls.indexOf(document.activeElement);
    const next = (current + (event.shiftKey ? -1 : 1) + controls.length) % controls.length;
    controls[next].focus();
  };
  return <dialog ref={ref} className={`modal ${drawer ? 'drawer' : ''}`} aria-label={title} onKeyDown={keepFocus} onCancel={event => { event.preventDefault(); onClose(); }} onClick={event => { if (event.target === event.currentTarget) onClose(); }}>
    <div className="modal-shell"><div className="modal-top"><span>{title}</span><button className="close-button" onClick={onClose} aria-label={`Close ${title}`}>×</button></div>{children}</div>
  </dialog>;
}


function App() {
  const [cart, setCart] = useState(readCart);
  const [modal, setModal] = useState(null);
  const [productId, setProductId] = useState(PRODUCTS[0].id);
  const [heat, setHeat] = useState('all');
  const [quantity, setQuantity] = useState(1);
  useSceneMotion(heat);
  const [ingredientTab, setIngredientTab] = useState('ingredients');
  const [recipeId, setRecipeId] = useState(RECIPES[0].id);
  const [menu, setMenu] = useState(false);
  const menuToggle = useRef(null);
  const modalTrigger = useRef(null);
  const [toast, setToast] = useState('');
  const [subscribed, setSubscribed] = useState(false);
  const [order, setOrder] = useState(false);
  const product = PRODUCTS.find(p => p.id === productId) || PRODUCTS[0];
  const inBag = cart.find(item => item.id === product.id)?.qty || 0;
  const remaining = Math.max(0, 20 - inBag);
  const quantityLimit = Math.max(1, remaining);
  const selectedQuantity = Math.min(quantity, quantityLimit);
  const recipe = RECIPES.find(r => r.id === recipeId) || RECIPES[0];
  const count = cart.reduce((sum, item) => sum + item.qty, 0);
  const total = cart.reduce((sum, item) => sum + PRODUCTS.find(p => p.id === item.id).price * item.qty, 0);
  useEffect(() => { try { localStorage.setItem('nomlet-cart', JSON.stringify(cart)); } catch { /* The cart also works without persistent storage. */ } }, [cart]);
  useEffect(() => { const open = event => openModal('ingredients', event.detail?.trigger); addEventListener('nomlet:ingredients', open); return () => removeEventListener('nomlet:ingredients', open); }, []);
  useEffect(() => {
    if (!menu) return;
    const escape = event => { if (event.key === 'Escape') { event.preventDefault(); setMenu(false); menuToggle.current?.focus({ preventScroll: true }); } };
    const outside = event => { if (!event.target.closest?.('#mobile-navigation,.mobile-menu')) setMenu(false); };
    document.addEventListener('keydown', escape);
    document.addEventListener('pointerdown', outside);
    return () => { document.removeEventListener('keydown', escape); document.removeEventListener('pointerdown', outside); };
  }, [menu]);
  useEffect(() => { if (!toast) return; const timer = setTimeout(() => setToast(''), 2500); return () => clearTimeout(timer); }, [toast]);
  const close = () => setModal(null);
  function openModal(type, trigger = document.activeElement) {
    if (trigger?.isConnected && !trigger.closest('dialog')) modalTrigger.current = trigger;
    setModal(type);
  }
  const openProduct = (id, trigger) => { setProductId(id); setQuantity(1); openModal('product', trigger); };
  const addToCart = () => {
    const amount = Math.min(selectedQuantity, remaining);
    if (!amount) return;
    setCart(items => { const found = items.find(item => item.id === product.id); return found ? items.map(item => item.id === product.id ? { ...item, qty: Math.min(20, item.qty + amount) } : item) : [...items, { id: product.id, qty: amount }]; });
    setToast(`${amount} ${amount === 1 ? 'jar' : 'jars'} added to your bag.`);
  };
  const updateQty = (id, amount) => setCart(items => items.map(item => item.id === id ? { ...item, qty: Math.min(20, item.qty + amount) } : item).filter(item => item.qty > 0));
  const openRecipe = (id, trigger) => { setRecipeId(id); openModal('recipe', trigger); };
  const nav = () => setMenu(false);
  return <>
    <a className="skip" href="#main">Skip to content</a>
    <header className="header"><nav className="desktop-nav" aria-label="Main"><a href="#shop">Shop</a><a href="#story">Story</a><a href="#journal">Journal</a></nav><button ref={menuToggle} className="mobile-menu" aria-expanded={menu} aria-controls="mobile-navigation" onClick={() => setMenu(!menu)}>{menu ? 'Close −' : 'Menu +'}</button><a className="wordmark" href="#top" aria-label="Nomlet home">NOMLET</a><nav className="right-nav" aria-label="Shop and contact"><a className="contact-nav" href="#contact">Contact</a><a className="buy-nav" href="#shop">Buy a jar</a><button className="bag-button" onClick={event => { setOrder(false); openModal('cart', event.currentTarget); }} aria-label={`Open bag, ${count} ${count === 1 ? 'jar' : 'jars'}`}>Bag <span>{count}</span></button></nav></header>
    {menu && <nav className="mobile-navigation" id="mobile-navigation" aria-label="Mobile"><a href="#shop" onClick={nav}>Shop</a><a href="#story" onClick={nav}>Story</a><a href="#journal" onClick={nav}>Journal</a><a href="#contact" onClick={nav}>Contact</a></nav>}
    <main id="main"><div id="top" /><ProductFilm />
      <section className="slow split" id="story"><div className="slow-copy"><MotionTitle lines={['Made the', 'slow way']} /><p className="large-copy">Every batch is fried in stages, strained by hand and jarred the same afternoon.</p><div className="slow-details">{[['chillies', 'Chilli, fried twice', 'Once for color, once for snap.'], ['garlic', 'Garlic, pulled early', 'Golden, never bitter.'], ['sesame', 'Sesame, toasted fresh', 'Roasted the morning we cook.']].map(([photo, title, text]) => <div key={title}><AssetImage src={image(photo)} alt="" loading="lazy" /><div><h3>{title}</h3><p>{text}</p></div></div>)}</div></div><AssetImage className="split-photo" src={image('noodle-lift')} alt="Chilli-coated noodles lifted from a bowl" loading="lazy" /></section>
      <section className="process yellow-section"><div className="process-title"><MotionTitle lines={['From wok', 'to jar']} /><p className="large-copy">Three steps, one afternoon, no shortcuts between them.</p></div><div className="process-steps">{[['frying', 'Fry', 'Shallots, garlic and chilli, each pulled the second it turns.'], ['chillies', 'Fold', 'Spices folded into warm oil, never boiling.'], ['jar-fill', 'Fill', 'Cooled, jarred and sealed the same day.']].map(([photo, title, text]) => <article key={title}><AssetImage src={image(photo)} alt={title === 'Fry' ? 'Flames rising from a hot wok' : title === 'Fold' ? 'A pile of dried red chillies' : 'Freshly filled glass jar of chilli sauce'} loading="lazy" /><div><h3>{title}</h3><p>{text}</p></div></article>)}</div></section>
      <section className="features yellow-section"><div className="feature-heading"><MotionTitle lines={['Heat you can', 'count on']} /><p className="large-copy">Honest numbers on every lid, from a warm hum to the one you tell friends about.</p></div><div className="feature-badges"><span>↗ Fried twice</span><span>✳ No palm oil</span><span>♨ Heat 0 to 5</span></div><div className="feature-grid">{[['crunch', 'Crunch that lasts', 'Still snaps a month after you open it.'], ['green-chillies', 'Heat on the lid', 'Every jar carries an honest number.'], ['glass-jar', 'Glass, not plastic', 'Wash it, refill it, keep it for buttons.']].map(([photo, title, text]) => <article key={title}><AssetImage src={image(photo)} alt="" loading="lazy" /><h3>{title}</h3><p>{text}</p></article>)}</div></section>
      <section className="shop" id="shop"><div className="section-heading"><MotionTitle lines={['Pick your', 'heat']} /><button className="button white" onClick={() => setHeat('all')}>See every jar <span>↗</span></button></div><div className="heat-options" aria-label="Filter jars by heat">{[['all', 'All heat'], ['mild', 'A warm hum · 1–2'], ['hot', 'Bring the heat · 3–4']].map(([id, label]) => <button key={id} aria-pressed={heat === id} onClick={() => setHeat(id)}>{label}</button>)}</div><div className="product-grid">{PRODUCTS.filter(p => heat === 'all' || (heat === 'mild' ? p.heat <= 2 : p.heat >= 3)).map(p => <button className="product-card" style={{ '--card-color': p.color, '--card-ink': p.ink }} key={p.id} onClick={event => openProduct(p.id, event.currentTarget)} aria-label={`Choose ${p.name}`}><div className="product-photo"><AssetImage src={image(p.id)} alt={`Jar of Nomlet ${p.name}`} loading="lazy" /><span className="product-plus">↗</span></div><div className="product-name"><h3>{p.name}</h3><span>${p.price}</span></div><div className="heat-meter">Heat <span className="heat-dots" aria-hidden="true">{[1, 2, 3, 4, 5].map(n => <i key={n} className={n <= p.heat ? 'active' : ''} />)}</span>{p.heat}/5</div></button>)}</div></section>
      <section className="noodle-night" style={{ backgroundImage: `linear-gradient(90deg,rgba(0,0,0,.55),rgba(0,0,0,.08)),url(${image('noodle-night')})` }}><MotionTitle lines={['Built for', 'noodle night']} /><a className="button yellow" href="#shop">Find your jar <span>↗</span></a></section>
      <section className="journal" id="journal"><div className="section-heading"><MotionTitle lines={['Cook with', 'it tonight']} /><a className="button outline" href="#recipes">All recipes <span>↗</span></a></div><div className="recipe-grid" id="recipes">{RECIPES.map(r => <button className="recipe-card" key={r.id} onClick={event => openRecipe(r.id, event.currentTarget)}><div className="recipe-photo"><AssetImage src={image(r.id)} alt={r.title} loading="lazy" /><span>Read recipe ↗</span></div><div className="recipe-meta"><span>{r.time}</span><span>{r.serves}</span></div><h3>{r.title}</h3><p>{r.intro}</p></button>)}</div></section>
      <section className="newsletter" id="contact"><div className="newsletter-copy"><MotionTitle lines={['Get the', 'first spoon']} /><p>New flavors, restocks and recipes, twice a month. Nothing else.</p><form onSubmit={event => { event.preventDefault(); setSubscribed(true); }}><label htmlFor="newsletter-email">Email address</label><div className="newsletter-field"><input id="newsletter-email" name="email" type="email" placeholder="Your email address" required autoComplete="email" /><button type="submit" aria-label="Sign me up">Sign me up</button></div><p className="newsletter-note" role="status">{subscribed ? 'You’re on the demo list. No email was sent.' : 'A little heat. A lot of good food.'}</p></form></div><div className="newsletter-jar"><AssetImage src={image('yuzu-oil')} alt="Nomlet Yuzu Chilli Oil jar on red" loading="lazy" /><div className="round-stamp" aria-hidden="true">SMALL BATCH<br /><span>N</span><br />FRIED SLOW</div></div></section>
      <div className="brand-marquee" aria-label="Small batch. Fried slow."><div className="marquee-track" aria-hidden="true">{[0,1,2,3].map(i => <span key={i}>SMALL BATCH · FRIED SLOW · SPOON IT ON EVERYTHING · </span>)}</div></div>
    </main>
    <footer><div className="footer-top"><div className="footer-jar"><AssetImage src={image('chilli-crisp')} alt="Large jar of Nomlet Chilli Crisp on yellow" loading="lazy" /><div className="round-stamp">SMALL BATCH<br /><span>N</span><br />FRIED SLOW</div></div><div className="footer-links"><a className="footer-logo" href="#top">NOMLET</a><nav aria-label="Footer"><a href="#shop">Shop</a><a href="#story">Story</a><a href="#journal">Journal</a><a href="#contact">Contact</a><button onClick={event => openModal('ingredients', event.currentTarget)}>What’s inside</button></nav><div className="footer-contact"><div><h4>Say hello</h4><a href="mailto:hello@nomlet.co">hello@nomlet.co</a><p>Wholesale and stockists</p></div><div><h4>One more spoon?</h4><a href="#shop">Find your heat ↗</a></div></div><div className="copyright"><span>© 2026 Nomlet Foods</span><button onClick={event => openModal('privacy', event.currentTarget)}>Privacy</button></div></div></div><div className="giant-word" aria-hidden="true">NOMLET</div></footer>
    <button className="inside-tab" onClick={event => openModal('ingredients', event.currentTarget)}>What’s inside <span>+</span></button>
    <div className={`toast ${toast ? 'visible' : ''}`} role="status">{toast}</div>

    {modal === 'ingredients' && <Modal returnFocusRef={modalTrigger} title="What’s inside" onClose={close} drawer><h2>Three things.<br />No filler.</h2><div className="panel-tabs" role="group" aria-label="Label information">{['ingredients', 'allergens', 'storage'].map(tab => <button key={tab} aria-pressed={ingredientTab === tab} onClick={() => setIngredientTab(tab)}>{tab}</button>)}</div>{ingredientTab === 'ingredients' ? <><div className="label-ingredients">{[['chillies', 'Sichuan chilli', 'Warm, fragrant heat. Fried twice for color and snap.'], ['garlic', 'Slow garlic', 'Pulled when golden. Never bitter.'], ['sesame', 'Toasted sesame', 'Freshly toasted for a nutty finish.']].map(([photo, title, text]) => <article key={title}><AssetImage src={image(photo)} alt="" /><div><h3>{title}</h3><p>{text}</p></div></article>)}</div><p>Rapeseed oil, Sichuan chilli, shallot, garlic, sesame, salt and spices.</p></> : ingredientTab === 'allergens' ? <div className="label-text"><h3>Read your jar.</h3><p>Chilli Crisp contains sesame. Other varieties include peanuts, soy or wheat. Select a jar in the shop to see its ingredient summary.</p><p>For food allergies, always check the physical product label before eating.</p></div> : <div className="label-text"><h3>Keep the crunch.</h3><p>Store in a cool, dry place away from direct sunlight. Use a clean, dry spoon and close the lid after every good spoonful.</p><p>Stir before serving. The good stuff settles.</p></div>}<button className="button dark" onClick={() => { close(); document.querySelector('#shop').scrollIntoView({ behavior: 'smooth' }); }}>Find your jar <span>↗</span></button></Modal>}
    {modal === 'product' && <Modal returnFocusRef={modalTrigger} title="Pick your jar" onClose={close}><div className="product-detail"><div className="detail-photo"><AssetImage src={image(product.id)} alt={`Jar of ${product.name}`} /></div><div className="detail-copy"><p className="eyebrow">Small batch · Fried slow</p><h2>{product.name}</h2><p>{product.note}</p><label htmlFor="jar-variant">Choose your flavor</label><select id="jar-variant" value={productId} onChange={event => { setProductId(event.target.value); setQuantity(1); }}>{PRODUCTS.map(p => <option value={p.id} key={p.id}>{p.name} — Heat {p.heat}/5</option>)}</select><div className="detail-meta"><span>200 g</span><span>Heat {product.heat}/5</span><span>${product.price}</span></div><div className="add-row"><div className="quantity"><button onClick={() => setQuantity(Math.max(1, selectedQuantity - 1))} aria-label="Decrease quantity" disabled={selectedQuantity === 1}>−</button><output aria-label="Quantity">{selectedQuantity}</output><button onClick={() => setQuantity(Math.min(quantityLimit, selectedQuantity + 1))} aria-label="Increase quantity" disabled={selectedQuantity === quantityLimit}>+</button></div><button className="button yellow" onClick={addToCart} disabled={!remaining}>{remaining ? `Add to bag · ${product.price * selectedQuantity}` : '20 jars in bag'}</button></div><button className="view-bag" onClick={() => { setOrder(false); setModal('cart'); }}>View bag ({count}) ↗</button><details><summary>Ingredients</summary><p>{product.ingredients}</p><p>Always check the physical label for allergens.</p></details><details><summary>Spoon it on</summary><p>{product.pairing}</p></details></div></div></Modal>}
    {modal === 'cart' && <Modal returnFocusRef={modalTrigger} title="Your bag" onClose={close} drawer>{order ? <div className="empty-bag"><span className="big-symbol">✓</span><h2>Good taste.<br />Great choice.</h2><p>Your demo order is complete. No payment was taken and no order was submitted.</p><button className="button dark" onClick={close}>Keep exploring ↗</button></div> : cart.length ? <><h2>A good<br />little haul.</h2><div className="cart-items">{cart.map(item => { const p = PRODUCTS.find(p => p.id === item.id); return <article className="cart-item" key={item.id}><AssetImage src={image(item.id)} alt={p.name} /><div><h3>{p.name}</h3><p>Heat {p.heat}/5 · ${p.price}</p><div className="quantity"><button onClick={() => updateQty(item.id, -1)} aria-label={`Remove one ${p.name}`}>−</button><output>{item.qty}</output><button onClick={() => updateQty(item.id, 1)} aria-label={`Add one ${p.name}`} disabled={item.qty === 20}>+</button></div></div><strong>${p.price * item.qty}</strong></article>; })}</div><div className="cart-total"><span>Subtotal</span><span>${total}</span></div><p className="demo-note">Local demo checkout. No payment or order will be submitted.</p><button className="button dark full" onClick={() => setModal('checkout')}>Checkout · ${total} <span>↗</span></button><button className="text-button" onClick={close}>One more look around</button></> : <div className="empty-bag"><span className="big-symbol">✳</span><h2>Needs a<br />little heat.</h2><p>Your bag is empty. Let’s fix that.</p><a className="button dark" href="#shop" onClick={close}>Find your jar ↗</a></div>}</Modal>}
    {modal === 'checkout' && <Modal returnFocusRef={modalTrigger} title="Demo checkout" onClose={close} drawer><h2>The last<br />little step.</h2><p className="demo-note">This checkout runs locally. No payment is collected and no order is sent.</p><form className="checkout-form" onSubmit={event => { event.preventDefault(); setCart([]); setOrder(true); setModal('cart'); }}><label htmlFor="checkout-name">Your name</label><input id="checkout-name" name="name" required autoComplete="name" placeholder="Name" /><label htmlFor="checkout-email">Email address</label><input id="checkout-email" name="email" type="email" required autoComplete="email" placeholder="you@example.com" /><div className="checkout-summary">{cart.map(item => <p key={item.id}><span>{item.qty} × {PRODUCTS.find(p => p.id === item.id).name}</span><span>${PRODUCTS.find(p => p.id === item.id).price * item.qty}</span></p>)}</div><div className="cart-total"><span>Total</span><span>${total}</span></div><button className="button dark full" type="submit">Complete demo order <span>↗</span></button><button className="text-button" type="button" onClick={() => setModal('cart')}>Back to your bag</button></form></Modal>}
    {modal === 'recipe' && <Modal returnFocusRef={modalTrigger} title="Cook with Nomlet" onClose={close}><article className="recipe-detail"><AssetImage src={image(recipe.id)} alt={recipe.title} /><div className="recipe-detail-copy"><div className="recipe-meta"><span>{recipe.time}</span><span>{recipe.serves}</span></div><h2>{recipe.title}</h2><p>{recipe.intro}</p><h3>What you need</h3><ul>{recipe.ingredients.map(item => <li key={item}>{item}</li>)}</ul><h3>Let’s cook</h3><ol>{recipe.steps.map(step => <li key={step}>{step}</li>)}</ol><button className="button yellow" onClick={() => openProduct(recipe.id === 'garlic-noodles' ? 'black-garlic' : 'chilli-crisp')}>Get the good stuff ↗</button></div></article></Modal>}
    {modal === 'privacy' && <Modal returnFocusRef={modalTrigger} title="Privacy" onClose={close}><div className="privacy-copy"><h2>Your data.<br />Your business.</h2><p>This independent portfolio demo keeps your bag in this browser’s local storage. Checkout and newsletter forms are local demonstrations and do not send your details to a server.</p><p>Remove saved bag data at any time with the button below.</p><button className="button yellow" onClick={() => { setCart([]); setToast('Saved bag cleared.'); }}>Clear saved bag</button></div></Modal>}
  </>;
}

createRoot(document.getElementById('root')).render(<App />);
