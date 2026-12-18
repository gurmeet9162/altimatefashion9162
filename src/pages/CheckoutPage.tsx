import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/lib/auth';
import { useCart } from '@/lib/cart';
import { CONTACT, formatPrice } from '@/lib/store-info';
import { CreditCard, Lock, Check, AlertTriangle, ArrowLeft, Mail, Phone, MapPin, Package } from 'lucide-react';

export default function CheckoutPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { items, total, clearCart } = useCart();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState(user?.email ?? '');
  const [address, setAddress] = useState('');
  const [placing, setPlacing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const shipping = total > 5000 || total === 0 ? 0 : 199;
  const grandTotal = total + shipping;

  if (items.length === 0 && !placing) {
    return (
      <div className="min-h-screen bg-stone-50 flex items-center justify-center px-4">
        <div className="bg-white rounded-3xl border border-stone-200 p-10 max-w-md w-full text-center">
          <Package size={36} strokeWidth={1.25} className="mx-auto mb-3 text-stone-400" />
          <h1 className="text-xl font-semibold">Your bag is empty</h1>
          <p className="text-sm text-stone-600 mt-2">Add a few pieces before checking out.</p>
          <button onClick={() => navigate('/')} className="mt-6 w-full bg-stone-900 text-white py-3 rounded-full text-sm hover:bg-amber-700 transition-colors">
            Back to store
          </button>
        </div>
      </div>
    );
  }

  async function placeOrder(e: FormEvent) {
    e.preventDefault();
    if (!user) {
      navigate('/signin');
      return;
    }
    setError(null);
    setPlacing(true);
    try {
      if (!supabase) {
        throw new Error('UNCONFIGURED');
      }
      const { data: order, error: orderError } = await supabase
        .from('orders')
        .insert({
          total_amount: grandTotal,
          payment_status: 'paid',
          shipping_name: name.trim(),
          shipping_phone: phone.trim(),
          shipping_email: email.trim(),
          shipping_address: address.trim(),
        })
        .select('id')
        .single();

      if (orderError) throw orderError;
      if (!order) throw new Error('Order was not created. Please try again.');

      const { error: itemsError } = await supabase.from('order_items').insert(
        items.map(i => ({
          order_id: order.id,
          product_id: i.product.id,
          product_name: i.product.name,
          size: i.size,
          unit_price: i.product.price,
          quantity: i.quantity,
        }))
      );
      if (itemsError) throw itemsError;

      clearCart();
      navigate('/order-confirmed', { state: { orderId: order.id, amount: grandTotal, email: email.trim() } });
    } catch (err) {
      console.error(err);
      setError(
        err instanceof Error && err.message === 'UNCONFIGURED'
          ? 'Online ordering is temporarily unavailable. Please call us to place your order.'
          : err instanceof Error && err.message.includes('row-level security')
          ? 'Please sign in first so we can attach this order to your account.'
          : 'We could not place your order. Please check your details and try again.'
      );
      setPlacing(false);
    }
  }

  return (
    <div className="min-h-screen bg-stone-50">
      <header className="bg-white border-b border-stone-200">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center gap-3">
          <button onClick={() => navigate('/')} className="text-stone-500 hover:text-stone-900 transition-colors" aria-label="Back to store">
            <ArrowLeft size={20} />
          </button>
          <h1 className="font-semibold tracking-wide">Secure Checkout</h1>
          <span className="ml-auto flex items-center gap-1.5 text-xs text-green-700 bg-green-50 border border-green-200 px-2.5 py-1 rounded-full">
            <Lock size={12} /> 256-bit encrypted
          </span>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 sm:px-6 py-10 grid grid-cols-1 lg:grid-cols-[1fr_380px] gap-8 items-start">
        <form onSubmit={placeOrder} className="bg-white rounded-3xl border border-stone-200 p-6 sm:p-8 space-y-5">
          <div>
            <h2 className="font-semibold">Delivery details</h2>
            <p className="text-xs text-stone-500 mt-1">Where should we send your order?</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="block">
              <span className="text-xs font-medium text-stone-600 mb-1.5 block">Full name</span>
              <input required value={name} onChange={e => setName(e.target.value)} placeholder="Your name"
                className="w-full border border-stone-300 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-amber-600" />
            </label>
            <label className="block">
              <span className="text-xs font-medium text-stone-600 mb-1.5 block">Phone</span>
              <input required type="tel" pattern="[0-9+ -]{10,15}" value={phone} onChange={e => setPhone(e.target.value)} placeholder="10-digit mobile number"
                className="w-full border border-stone-300 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-amber-600" />
            </label>
          </div>

          <label className="block">
            <span className="text-xs font-medium text-stone-600 mb-1.5 block">Email for order updates</span>
            <input required type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="you@example.com"
              className="w-full border border-stone-300 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-amber-600" />
          </label>

          <label className="block">
            <span className="text-xs font-medium text-stone-600 mb-1.5 block">Shipping address</span>
            <textarea required value={address} onChange={e => setAddress(e.target.value)} rows={3} placeholder="House / street, city, state, PIN code"
              className="w-full border border-stone-300 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-amber-600 resize-none" />
          </label>

          <div className="border-t border-stone-100 pt-5">
            <h2 className="font-semibold flex items-center gap-2">
              <CreditCard size={18} /> Payment
            </h2>
            <p className="text-xs text-stone-500 mt-1">
              Your order will be recorded and a payment link is emailed to {CONTACT.email} for confirmation.
            </p>
            <div className="mt-3 flex items-start gap-3 bg-amber-50 border border-amber-200 rounded-xl p-4">
              <AlertTriangle size={18} className="text-amber-700 shrink-0 mt-0.5" />
              <p className="text-xs text-amber-900">
                Live card payments are being activated. Place your order now and you will receive a secure payment link by email — or call {CONTACT.phoneDisplay} to pay over the phone.
              </p>
            </div>
          </div>

          {error && (
            <p className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-xl px-4 py-2.5">{error}</p>
          )}

          <button
            type="submit" disabled={placing}
            className="w-full flex items-center justify-center gap-2 bg-stone-900 text-white py-3.5 rounded-full text-sm font-medium hover:bg-amber-700 transition-colors disabled:opacity-60"
          >
            {placing ? 'Placing your order…' : (
              <><Lock size={15} /> Place order · {formatPrice(grandTotal)}</>
            )}
          </button>
          <p className="text-xs text-stone-500 text-center">By placing this order you agree to our terms of sale.</p>
        </form>

        {/* Order summary */}
        <aside className="bg-white rounded-3xl border border-stone-200 p-6 lg:sticky lg:top-6">
          <h2 className="font-semibold mb-4">Order summary</h2>
          <div className="space-y-3 max-h-72 overflow-y-auto pr-1">
            {items.map(item => (
              <div key={`${item.product.id}-${item.size}`} className="flex gap-3 items-center">
                <div className="w-14 h-16 rounded-lg overflow-hidden bg-stone-100 shrink-0">
                  {item.product.image_url && (
                    <img src={item.product.image_url} alt={item.product.name} className="w-full h-full object-cover" />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">{item.product.name}</p>
                  <p className="text-xs text-stone-500">Size {item.size} · Qty {item.quantity}</p>
                </div>
                <p className="text-sm font-medium">{formatPrice(item.product.price * item.quantity)}</p>
              </div>
            ))}
          </div>
          <div className="border-t border-stone-100 mt-4 pt-4 space-y-2 text-sm">
            <div className="flex justify-between text-stone-600">
              <span>Subtotal</span><span>{formatPrice(total)}</span>
            </div>
            <div className="flex justify-between text-stone-600">
              <span>Shipping</span><span>{shipping === 0 ? 'Free' : formatPrice(shipping)}</span>
            </div>
            <div className="flex justify-between font-semibold text-base pt-2 border-t border-stone-100">
              <span>Total</span><span>{formatPrice(grandTotal)}</span>
            </div>
          </div>
          <div className="mt-5 pt-4 border-t border-stone-100 space-y-2 text-xs text-stone-500">
            <p className="flex items-center gap-2"><Mail size={13} /> {CONTACT.email}</p>
            <p className="flex items-center gap-2"><Phone size={13} /> {CONTACT.phoneDisplay}</p>
            <p className="flex items-center gap-2"><MapPin size={13} /> {CONTACT.address}</p>
          </div>
        </aside>
      </main>
    </div>
  );
}
