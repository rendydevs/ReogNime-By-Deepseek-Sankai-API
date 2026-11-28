export interface DonationWallet {
  id: string;
  label: string;
  ticker: string;
  network: string;
  address: string;
  hint: string;
}

const env = import.meta.env;

function envValue(value: unknown): string {
  return typeof value === 'string' ? value.trim() : '';
}

const wallets: DonationWallet[] = [
  {
    id: 'btc',
    label: 'Bitcoin',
    ticker: 'BTC',
    network: 'Bitcoin',
    address: envValue(env.VITE_DONATION_BTC),
    hint: 'Kirim hanya BTC melalui jaringan Bitcoin.',
  },
  {
    id: 'eth',
    label: 'Ethereum',
    ticker: 'ETH',
    network: 'Ethereum (ERC-20)',
    address: envValue(env.VITE_DONATION_ETH),
    hint: 'Kirim hanya ETH melalui jaringan Ethereum.',
  },
  {
    id: 'usdt-trc20',
    label: 'Tether',
    ticker: 'USDT',
    network: 'Tron (TRC-20)',
    address: envValue(env.VITE_DONATION_USDT_TRC20),
    hint: 'Kirim hanya USDT melalui jaringan Tron (TRC-20).',
  },
  {
    id: 'sol',
    label: 'Solana',
    ticker: 'SOL',
    network: 'Solana',
    address: envValue(env.VITE_DONATION_SOL),
    hint: 'Kirim hanya SOL melalui jaringan Solana.',
  },
].filter((wallet) => wallet.address.length > 0);

const providerUrl = envValue(env.VITE_DONATION_PROVIDER_URL);
const providerName = envValue(env.VITE_DONATION_PROVIDER_NAME) || 'NOWPayments';
const idrProviderUrl = envValue(env.VITE_DONATION_IDR_URL);
const idrProviderName = envValue(env.VITE_DONATION_IDR_PROVIDER_NAME) || 'Saweria';
const idrNote = envValue(env.VITE_DONATION_IDR_NOTE) || 'QRIS, e-wallet, transfer bank';

const safeProviderUrl = /^https?:\/\//i.test(providerUrl) ? providerUrl : '';
const safeIdrProviderUrl = /^https?:\/\//i.test(idrProviderUrl) ? idrProviderUrl : '';

export const donationConfig = {
  providerName,
  providerUrl: safeProviderUrl,
  wallets,
  idrProviderName,
  idrProviderUrl: safeIdrProviderUrl,
  idrNote,
  available: wallets.length > 0 || Boolean(safeProviderUrl) || Boolean(safeIdrProviderUrl),
};
