import type { PaymentRecord } from '@/types/models';

export type PaymentMethodOption = 'upi_demo' | 'card_demo' | 'wallet_demo' | 'cod_demo';

export const PAYMENT_METHOD_OPTIONS: readonly {
  value: PaymentMethodOption;
  label: string;
  subtitle: string;
  icon: 'phone-portrait-outline' | 'card-outline' | 'wallet-outline' | 'cash-outline';
}[] = [
  { value: 'upi_demo', label: 'UPI (Demo)', subtitle: 'Simulated UPI instant confirmation', icon: 'phone-portrait-outline' },
  { value: 'card_demo', label: 'Card (Demo)', subtitle: 'Simulated — no card number collected', icon: 'card-outline' },
  { value: 'wallet_demo', label: 'Parcelkaro Wallet (Demo)', subtitle: 'Simulated wallet balance', icon: 'wallet-outline' },
  { value: 'cod_demo', label: 'Pay on Pickup (Demo)', subtitle: 'Simulated cash-on-pickup status', icon: 'cash-outline' },
] as const;

export interface PaymentAttemptResult {
  ok: boolean;
  record?: PaymentRecord;
  error?: string;
}

export async function processSimulatedPayment(params: {
  parcelId: string;
  parcelReference: string;
  amount: number;
  method: PaymentMethodOption;
  simulateFailure?: boolean;
}): Promise<PaymentAttemptResult> {
  await new Promise((resolve) => setTimeout(resolve, 650));

  const now = new Date().toISOString();
  const receiptNo = `DEMO-RCP-${Date.now().toString().slice(-6)}`;

  const record: PaymentRecord = {
    id: `pay-${Date.now()}`,
    parcelId: params.parcelId,
    parcelReference: params.parcelReference,
    amount: Math.round(params.amount),
    method: params.method,
    status: params.simulateFailure ? 'failed_demo' : 'paid_demo',
    timestamp: now,
    receiptNo,
    isSimulated: true,
  };

  if (params.simulateFailure) {
    return {
      ok: false,
      record,
      error: 'Simulated payment failure. No money was charged.',
    };
  }

  return { ok: true, record };
}

export async function processLivePayment(): Promise<PaymentAttemptResult> {
  return {
    ok: false,
    error:
      'Live payment gateway is not configured yet. Payments can only be confirmed after server-side provider verification.',
  };
}
