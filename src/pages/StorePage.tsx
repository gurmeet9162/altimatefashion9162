import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { useCart } from '@/lib/cart';
import { useAuth } from '@/lib/auth';
import { CONTACT, STORE_NAME, formatPrice } from '@/lib/store-info';
import type { Brand, Order, OrderItem, Product } from '@/lib/types';
import {
  ShoppingBag, User as UserIcon, Menu, X, Star, Sparkles, Mail, Phone, MapPin,
  Check, ArrowRight, Plus, Minus, Trash2, Package, CreditCard, Lock, Gem, Truck
} from 'lucide-react';

type View = 'home' | 'orders';

interface Props {
  view: View;
  onNavigate: (view: View) => void;
  onCheckout: () => void;
}

const CATEGORIES = ['All', 'Women', 'Men', 'Accessories'];

export default function StorePage({ view, onNavigate, onCheckout }: Props) {
  const { items, count, total, addToCart, removeFromCart, updateQuantity } = useCart();
  const { user, signOut } = useAuth();
  const [products, setProducts] = useState<Product[]>([]);
  const [brands, setBrands] = useState<Brand[]>([]);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState('All');
  const [cartOpen, setCartOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [sizePicker, setSizePicker] = useState<string | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);

  useEffect(() => {
    const client = supabase;
    if (!client) {
      setLoadError('The store catalog is temporarily unavailable. Please check back shortly.');
      setLoading(false);
      return;
    }
    async function load(client: typeof supabase) {
      if (!client) return;
      const [productsRes, brandsRes] = await Promise.all([
        client.from('products').select('*').order('created_at'),
        client.from('brands').select('*').order('sort_order'),
      ]);
      if (productsRes.error || brandsRes.error) {
        console.error(productsRes.error ?? brandsRes.error);
        setLoadError('We could not load the catalog. Please refresh the page to try again.');
      }
      setProducts(productsRes.data ?? []);
      setBrands(brandsRes.data ?? []);
      setLoading(false);
    }
    load(client);
  }, []);

  const filtered = category === 'All' ? products : products.filter(p => p.category === category);

  return (
    <div className="min-h-screen bg-stone-50 text-stone-900">
      {/* Announcement bar */}
      <div className="bg-stone-900 text-stone-100 text-center text-xs sm:text-sm py-2 px-4 tracking-wide">
        Free shipping on orders over {formatPrice(5000)} · Collaborating with the world's biggest brands
      </div>

      {/* Header */}
      <header className="sticky top-0 z-40 bg-white/90 backdrop-blur border-b border-stone-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <a href="#" className="flex items-center gap-2" onClick={e => { e.preventDefault(); onNavigate('home'); setCategory('All'); }}>
            <span className="w-8 h-8 rounded-full bg-stone-900 text-white flex items-center justify-center">
              <Gem size={16} />
            </span>
            <span className="font-semibold tracking-[0.2em] text-sm sm:text-base">{STORE_NAME}</span>
          </a>

          <nav className="hidden md:flex items-center gap-6 text-sm">
            {['Women', 'Men', 'Accessories'].map(cat => (
              <button key={cat} onClick={() => setCategory(cat)} className="hover:text-amber-700 transition-colors">
                {cat}
              </button>
            ))}
            <button onClick={() => onNavigate('orders')} className="hover:text-amber-700 transition-colors">My Orders</button>
          </nav>

          <div className="flex items-center gap-2">
            {user ? (
              <button onClick={() => void signOut()} className="hidden sm:flex items-center gap-2 text-sm px-3 py-2 rounded-full border border-stone-300 hover:border-stone-900 transition-colors">
                <UserIcon size={14} /> Sign out
              </button>
            ) : (
              <a href="#signin" className="hidden sm:flex items-center gap-2 text-sm px-4 py-2 rounded-full bg-stone-900 text-white hover:bg-stone-700 transition-colors">
                <UserIcon size={14} /> Sign in
              </a>
            )}
            <button onClick={() => setCartOpen(true)} className="relative p-2 rounded-full hover:bg-stone-100 transition-colors" aria-label="Open cart">
              <ShoppingBag size={22} />
              {count > 0 && (
                <span className="absolute -top-1 -right-1 bg-amber-600 text-white text-[10px] font-bold rounded-full w-5 h-5 flex items-center justify-center">
                  {count}
                </span>
              )}
            </button>
            <button className="md:hidden p-2" onClick={() => setMenuOpen(o => !o)} aria-label="Menu">
              {menuOpen ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </div>

        {menuOpen && (
          <div className="md:hidden border-t border-stone-200 bg-white px-4 py-3 flex flex-col gap-2 text-sm">
            {['Women', 'Men', 'Accessories'].map(cat => (
              <button key={cat} onClick={() => { setCategory(cat); setMenuOpen(false); }} className="py-1.5 text-left">{cat}</button>
            ))}
            <button onClick={() => { onNavigate('orders'); setMenuOpen(false); }} className="py-1.5 text-left">My Orders</button>
            {user ? (
              <button onClick={() => void signOut()} className="py-1.5 text-left">Sign out</button>
            ) : (
              <a href="#signin" onClick={() => setMenuOpen(false)} className="py-1.5 text-left">Sign in to order</a>
            )}
          </div>
        )}
      </header>

      {view === 'orders' ? (
        <OrdersSection onBack={() => onNavigate('home')} />
      ) : (
        <main>
          {/* Hero */}
          <section className="relative bg-stone-900 text-white">
            <img
              src="https://images.pexels.com/photos/39873870/pexels-photo-39873870.jpeg?auto=compress&cs=tinysrgb&h=650&w=940"
              alt="Fashion editorial"
              className="absolute inset-0 w-full h-full object-cover opacity-40"
            />
            <div className="relative max-w-7xl mx-auto px-4 sm:px-6 py-24 sm:py-32">
              <p className="inline-flex items-center gap-2 text-xs tracking-[0.3em] uppercase text-amber-300 mb-4">
                <Sparkles size={14} /> New Season Collection
              </p>
              <h1 className="text-4xl sm:text-6xl font-semibold leading-tight max-w-2xl">
                Wear the world's finest labels.
              </h1>
              <p className="mt-4 text-stone-200 max-w-xl">
                Handpicked pieces from Zara, H&M, Nike, Adidas, Levi's and Gucci — shipped to your door with secure checkout.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <a href="#products" className="inline-flex items-center gap-2 bg-amber-600 hover:bg-amber-500 text-white px-6 py-3 rounded-full text-sm font-medium transition-colors">
                  Shop the collection <ArrowRight size={16} />
                </a>
                <a href="#signin" className="inline-flex items-center gap-2 border border-white/40 hover:bg-white/10 px-6 py-3 rounded-full text-sm transition-colors">
                  <UserIcon size={16} /> Sign in to order
                </a>
              </div>
            </div>
          </section>

          {/* Brand collaborations */}
          <section className="border-b border-stone-200 bg-white py-10">
            <div className="max-w-7xl mx-auto px-4 sm:px-6">
              <p className="text-center text-xs tracking-[0.3em] uppercase text-stone-500 mb-6">
                Proudly collaborating with the world's biggest brands
              </p>
              <div className="flex flex-wrap items-center justify-center gap-x-10 gap-y-4">
                {brands.map(b => (
                  <div key={b.id} className="text-center group cursor-default" title={b.tagline ?? undefined}>
                    <span className="text-lg sm:text-xl font-semibold tracking-[0.15em] text-stone-400 group-hover:text-stone-900 transition-colors">
                      {b.name.toUpperCase()}
                    </span>
                  </div>
                ))}
                {brands.length === 0 && !loading && (
                  <span className="text-stone-400 text-sm">Brand partners loading…</span>
                )}
              </div>
            </div>
          </section>

          {/* Value props */}
          <section className="max-w-7xl mx-auto px-4 sm:px-6 py-12 grid grid-cols-1 sm:grid-cols-3 gap-6">
            {[
              { icon: <Truck size={20} />, title: 'Fast delivery', text: 'Pan-India shipping in 2–5 days, tracked end to end.' },
              { icon: <Lock size={20} />, title: 'Secure checkout', text: 'Your payment details are encrypted and never stored.' },
              { icon: <Star size={20} />, title: 'Authentic brands', text: 'Every product is sourced directly from brand partners.' },
            ].map(f => (
              <div key={f.title} className="flex gap-4 items-start bg-white rounded-2xl border border-stone-200 p-6">
                <span className="w-10 h-10 rounded-full bg-amber-50 text-amber-700 flex items-center justify-center shrink-0">{f.icon}</span>
                <div>
                  <h3 className="font-medium">{f.title}</h3>
                  <p className="text-sm text-stone-600 mt-1">{f.text}</p>
                </div>
              </div>
            ))}
          </section>

          {/* Products */}
          <section id="products" className="max-w-7xl mx-auto px-4 sm:px-6 pb-20">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
              <div>
                <h2 className="text-2xl sm:text-3xl font-semibold">The Edit</h2>
                <p className="text-stone-600 mt-1 text-sm">Fresh drops from our brand collaborations.</p>
              </div>
              <div className="flex gap-2 flex-wrap">
                {CATEGORIES.map(cat => (
                  <button
                    key={cat}
                    onClick={() => setCategory(cat)}
                    className={`px-4 py-2 rounded-full text-sm border transition-colors ${
                      category === cat
                        ? 'bg-stone-900 text-white border-stone-900'
                        : 'bg-white border-stone-300 hover:border-stone-900'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            {loadError ? (
              <div className="bg-white border border-stone-200 rounded-2xl p-8 text-center max-w-md mx-auto">
                <p className="text-stone-700">{loadError}</p>
                <p className="text-sm text-stone-500 mt-2">
                  Need help now? Call {CONTACT.phoneDisplay} or email {CONTACT.email}.
                </p>
              </div>
            ) : loading ? (
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
                {Array.from({ length: 8 }).map((_, i) => (
                  <div key={i} className="bg-white rounded-2xl overflow-hidden border border-stone-200 animate-pulse">
                    <div className="aspect-[3/4] bg-stone-200" />
                    <div className="p-4 space-y-2">
                      <div className="h-3 bg-stone-200 rounded w-2/3" />
                      <div className="h-3 bg-stone-200 rounded w-1/3" />
                    </div>
                  </div>
                ))}
              </div>
            ) : filtered.length === 0 ? (
              <p className="text-stone-600">No products in this category yet. Please check back soon.</p>
            ) : (
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
                {filtered.map(p => (
                  <article key={p.id} className="group bg-white rounded-2xl overflow-hidden border border-stone-200 hover:shadow-lg transition-shadow">
                    <div className="relative aspect-[3/4] overflow-hidden bg-stone-100">
                      {p.image_url && (
                        <img
                          src={p.image_url}
                          alt={p.name}
                          loading="lazy"
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                      )}
                      {p.brand && (
                        <span className="absolute top-3 left-3 bg-white/90 backdrop-blur text-[10px] tracking-[0.15em] uppercase px-2 py-1 rounded-full">
                          {p.brand}
                        </span>
                      )}
                    </div>
                    <div className="p-4">
                      <h3 className="font-medium text-sm leading-snug">{p.name}</h3>
                      <p className="text-stone-500 text-xs mt-1 line-clamp-2">{p.description}</p>
                      <p className="mt-2 font-semibold">{formatPrice(p.price)}</p>

                      {sizePicker === p.id ? (
                        <div className="mt-3">
                          <p className="text-[11px] text-stone-500 mb-1.5">Choose a size:</p>
                          <div className="flex flex-wrap gap-1.5">
                            {(p.sizes ?? []).map(size => (
                              <button
                                key={size}
                                onClick={() => { addToCart(p, size); setSizePicker(null); setCartOpen(true); }}
                                className="min-w-8 px-2 py-1 text-xs border border-stone-300 rounded-md hover:bg-stone-900 hover:text-white hover:border-stone-900 transition-colors"
                              >
                                {size}
                              </button>
                            ))}
                          </div>
                        </div>
                      ) : (
                        <button
                          onClick={() => {
                            if ((p.sizes ?? []).length > 1) setSizePicker(p.id);
                            else addToCart(p, p.sizes?.[0] ?? 'One size');
                          }}
                          className="mt-3 w-full flex items-center justify-center gap-2 bg-stone-900 text-white text-xs py-2.5 rounded-full hover:bg-amber-700 transition-colors"
                        >
                          <Plus size={14} /> Add to bag
                        </button>
                      )}
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>

          {/* Contact */}
          <section id="contact" className="bg-stone-900 text-stone-100 py-14">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 grid grid-cols-1 md:grid-cols-3 gap-8">
              <div>
                <h3 className="font-semibold tracking-[0.2em] text-sm mb-3">{STORE_NAME}</h3>
                <p className="text-sm text-stone-400">Curated global fashion, delivered with care across India.</p>
              </div>
              <div className="space-y-3 text-sm">
                <h4 className="font-medium mb-2">Contact us</h4>
                <a href={`mailto:${CONTACT.email}`} className="flex items-center gap-2 hover:text-amber-300 transition-colors">
                  <Mail size={16} /> {CONTACT.email}
                </a>
                <a href={`tel:+91${CONTACT.phone}`} className="flex items-center gap-2 hover:text-amber-300 transition-colors">
                  <Phone size={16} /> {CONTACT.phoneDisplay}
                </a>
                <p className="flex items-center gap-2 text-stone-400">
                  <MapPin size={16} /> {CONTACT.address}
                </p>
              </div>
              <div className="space-y-2 text-sm text-stone-400">
                <h4 className="font-medium text-stone-100 mb-2">Shop</h4>
                {CATEGORIES.filter(c => c !== 'All').map(cat => (
                  <button key={cat} onClick={() => setCategory(cat)} className="block hover:text-amber-300 transition-colors">{cat}</button>
                ))}
              </div>
            </div>
            <p className="text-center text-xs text-stone-500 mt-10">© {new Date().getFullYear()} {STORE_NAME}. All rights reserved.</p>
          </section>
        </main>
      )}

      {/* Cart drawer */}
      {cartOpen && (
        <div className="fixed inset-0 z-50">
          <div className="absolute inset-0 bg-black/40" onClick={() => setCartOpen(false)} />
          <aside className="absolute right-0 top-0 h-full w-full max-w-md bg-white shadow-xl flex flex-col">
            <div className="flex items-center justify-between p-5 border-b border-stone-200">
              <h2 className="font-semibold">Your Bag ({count})</h2>
              <button onClick={() => setCartOpen(false)} className="p-1.5 rounded-full hover:bg-stone-100" aria-label="Close cart">
                <X size={20} />
              </button>
            </div>

            {items.length === 0 ? (
              <div className="flex-1 flex flex-col items-center justify-center gap-3 text-stone-500 p-8 text-center">
                <ShoppingBag size={40} strokeWidth={1.25} />
                <p>Your bag is empty.</p>
                <button onClick={() => setCartOpen(false)} className="text-sm text-amber-700 hover:underline">
                  Continue shopping
                </button>
              </div>
            ) : (
              <>
                <div className="flex-1 overflow-y-auto divide-y divide-stone-100">
                  {items.map(item => (
                    <div key={`${item.product.id}-${item.size}`} className="flex gap-3 p-4">
                      <div className="w-20 h-24 rounded-lg overflow-hidden bg-stone-100 shrink-0">
                        {item.product.image_url && (
                          <img src={item.product.image_url} alt={item.product.name} className="w-full h-full object-cover" />
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium truncate">{item.product.name}</p>
                        <p className="text-xs text-stone-500 mt-0.5">Size {item.size}</p>
                        <p className="text-sm font-semibold mt-1">{formatPrice(item.product.price)}</p>
                        <div className="mt-2 flex items-center gap-2">
                          <button onClick={() => updateQuantity(item.product.id, item.size, item.quantity - 1)} className="p-1 rounded border border-stone-300 hover:border-stone-900" aria-label="Decrease quantity">
                            <Minus size={12} />
                          </button>
                          <span className="text-sm w-6 text-center">{item.quantity}</span>
                          <button onClick={() => updateQuantity(item.product.id, item.size, item.quantity + 1)} className="p-1 rounded border border-stone-300 hover:border-stone-900" aria-label="Increase quantity">
                            <Plus size={12} />
                          </button>
                          <button onClick={() => removeFromCart(item.product.id, item.size)} className="ml-auto p-1.5 text-stone-400 hover:text-red-600" aria-label="Remove item">
                            <Trash2 size={15} />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="border-t border-stone-200 p-5 space-y-3">
                  <div className="flex justify-between text-sm">
                    <span className="text-stone-600">Subtotal</span>
                    <span className="font-semibold">{formatPrice(total)}</span>
                  </div>
                  <p className="text-xs text-stone-500">Free shipping on orders over {formatPrice(5000)}. Taxes included.</p>
                  <button
                    onClick={onCheckout}
                    className="w-full flex items-center justify-center gap-2 bg-stone-900 text-white py-3 rounded-full hover:bg-amber-700 transition-colors"
                  >
                    <CreditCard size={16} /> Proceed to secure checkout
                  </button>
                </div>
              </>
            )}
          </aside>
        </div>
      )}
    </div>
  );
}

function OrdersSection({ onBack }: { onBack: () => void }) {
  const { user } = useAuth();
  const [orders, setOrders] = useState<Array<Order & { items: OrderItem[] }>>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function load() {
      if (!user) return;
      if (!supabase) {
        setError('Orders are temporarily unavailable. Please try again later.');
        setLoading(false);
        return;
      }
      setLoading(true);
      const { data, error: err } = await supabase
        .from('orders')
        .select('*, order_items(*)')
        .order('created_at', { ascending: false });
      if (err) {
        setError('We could not load your orders. Please try again later.');
        console.error(err);
      } else if (data) {
        setOrders(data as Array<Order & { items: OrderItem[] }>);
      }
      setLoading(false);
    }
    load();
  }, [user]);

  return (
    <main className="max-w-4xl mx-auto px-4 sm:px-6 py-12 w-full">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-2xl font-semibold flex items-center gap-2">
          <Package size={24} /> My Orders
        </h1>
        <button onClick={onBack} className="text-sm border border-stone-300 rounded-full px-4 py-2 hover:border-stone-900 transition-colors">
          Continue shopping
        </button>
      </div>

      {loading ? (
        <p className="text-stone-600">Loading your orders…</p>
      ) : error ? (
        <p className="text-red-600">{error}</p>
      ) : orders.length === 0 ? (
        <div className="bg-white border border-stone-200 rounded-2xl p-10 text-center text-stone-600">
          <Package size={36} strokeWidth={1.25} className="mx-auto mb-3" />
          <p>You have not placed any orders yet.</p>
          <button onClick={onBack} className="mt-4 text-amber-700 hover:underline text-sm">Browse the collection</button>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map(order => (
            <div key={order.id} className="bg-white border border-stone-200 rounded-2xl p-5">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-stone-100">
                <div>
                  <p className="text-sm font-medium">Order #{order.id.slice(0, 8).toUpperCase()}</p>
                  <p className="text-xs text-stone-500 mt-0.5">{new Date(order.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs px-2.5 py-1 rounded-full bg-green-50 text-green-700 border border-green-200 flex items-center gap-1">
                    <Check size={12} /> {order.payment_status === 'paid' ? 'Paid' : 'Payment pending'}
                  </span>
                  <span className="text-xs px-2.5 py-1 rounded-full bg-amber-50 text-amber-700 border border-amber-200 capitalize">{order.status}</span>
                </div>
              </div>
              <ul className="py-3 space-y-1.5 text-sm">
                {order.items?.map(it => (
                  <li key={it.id} className="flex justify-between gap-4">
                    <span className="text-stone-700">{it.product_name} × {it.quantity}{it.size ? ` · Size ${it.size}` : ''}</span>
                    <span className="font-medium">{formatPrice(it.unit_price * it.quantity)}</span>
                  </li>
                ))}
              </ul>
              <div className="flex justify-between pt-3 border-t border-stone-100 text-sm font-semibold">
                <span>Total</span>
                <span>{formatPrice(Number(order.total_amount))}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </main>
  );
}
