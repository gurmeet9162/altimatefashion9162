import { useLocation, useNavigate } from 'react-router-dom';
import { Check, Mail, Package, ArrowRight } from 'lucide-react';
import { CONTACT } from '@/lib/store-info';
import { formatPrice } from '@/lib/store-info';

interface ConfirmedState {
  orderId: string;
  amount: number;
  email: string;
}

export default function OrderConfirmedPage() {
  const navigate = useNavigate();
  const state = useLocation().state as ConfirmedState | null;

  if (!state) {
    return (
      <div className="min-h-screen bg-stone-50 flex items-center justify-center px-4">
        <div className="text-center">
          <p className="text-stone-600">No recent order found.</p>
          <button onClick={() => navigate('/')} className="mt-4 text-amber-700 hover:underline text-sm">Back to store</button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-stone-50 flex items-center justify-center px-4 py-12">
      <div className="bg-white rounded-3xl border border-stone-200 p-8 sm:p-10 max-w-md w-full text-center">
        <span className="w-14 h-14 rounded-full bg-green-100 text-green-700 items-center justify-center mx-auto flex">
          <Check size={26} />
        </span>
        <h1 className="mt-5 text-2xl font-semibold">Order confirmed</h1>
        <p className="text-sm text-stone-600 mt-2">
          Thank you! Your order <span className="font-medium">#{state.orderId.slice(0, 8).toUpperCase()}</span> has been placed
          for {formatPrice(state.amount)}.
        </p>

        <div className="mt-6 bg-stone-50 border border-stone-200 rounded-2xl p-4 text-left space-y-2.5 text-sm">
          <p className="flex items-start gap-2 text-stone-700">
            <Mail size={16} className="shrink-0 mt-0.5 text-stone-400" />
            A confirmation and secure payment link will be sent to {state.email} and {CONTACT.email}.
          </p>
          <p className="flex items-start gap-2 text-stone-700">
            <Package size={16} className="shrink-0 mt-0.5 text-stone-400" />
            Track this order anytime under "My Orders".
          </p>
        </div>

        <button
          onClick={() => navigate('/orders')}
          className="mt-6 w-full flex items-center justify-center gap-2 bg-stone-900 text-white py-3 rounded-full text-sm hover:bg-amber-700 transition-colors"
        >
          View my orders <ArrowRight size={15} />
        </button>
        <button onClick={() => navigate('/')} className="mt-3 text-sm text-stone-500 hover:text-stone-900 transition-colors">
          Continue shopping
        </button>
      </div>
    </div>
  );
}
