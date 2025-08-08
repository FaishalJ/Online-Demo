import { Elements } from '@stripe/react-stripe-js';
import { loadStripe, Stripe } from '@stripe/stripe-js';
import { useState, useEffect } from 'react';

// Initialize Stripe with proper error handling
const initializeStripe = async (): Promise<Stripe | null> => {
  try {
    const publicKey = import.meta.env.VITE_STRIPE_PUBLIC_KEY;
    if (!publicKey) {
      console.error('VITE_STRIPE_PUBLIC_KEY is not configured');
      return null;
    }
    
    const stripe = await loadStripe(publicKey);
    if (!stripe) {
      console.error('Failed to initialize Stripe');
      return null;
    }
    
    return stripe;
  } catch (error) {
    console.error('Error loading Stripe:', error);
    return null;
  }
};

interface StripeProviderProps {
  clientSecret: string;
  children: React.ReactNode;
}

export default function StripeProvider({ clientSecret, children }: StripeProviderProps) {
  const [stripe, setStripe] = useState<Stripe | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    
    initializeStripe().then((stripeInstance) => {
      if (mounted) {
        if (stripeInstance) {
          setStripe(stripeInstance);
          setError(null);
        } else {
          setError('Failed to load payment system');
        }
        setLoading(false);
      }
    });

    return () => {
      mounted = false;
    };
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="text-center">
          <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full mx-auto mb-4" />
          <p className="text-gray-600">Loading payment system...</p>
        </div>
      </div>
    );
  }

  if (error || !stripe) {
    return (
      <div className="p-8 text-center">
        <div className="bg-red-50 border border-red-200 rounded-lg p-6">
          <h3 className="text-lg font-semibold text-red-900 mb-2">Payment System Error</h3>
          <p className="text-red-700">
            {error || 'Unable to initialize payment system. Please refresh and try again.'}
          </p>
        </div>
      </div>
    );
  }

  const options = {
    clientSecret,
    appearance: {
      theme: 'stripe' as const,
      variables: {
        colorPrimary: '#0070f3',
        colorBackground: '#ffffff',
        colorText: '#000000',
        colorDanger: '#df1b41',
        fontFamily: 'Inter, system-ui, sans-serif',
        spacingUnit: '4px',
        borderRadius: '6px'
      }
    }
  };

  return (
    <Elements stripe={stripe} options={options}>
      {children}
    </Elements>
  );
}