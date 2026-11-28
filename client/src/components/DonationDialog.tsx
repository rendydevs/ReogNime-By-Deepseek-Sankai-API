import { ArrowUpRight, Check, Copy, ExternalLink, Heart, MessageCircle, QrCode, ShieldCheck, X } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useToast } from '../context/ToastContext';
import { donationConfig } from '../lib/donation';

interface DonationDialogProps {
  open: boolean;
  onClose: () => void;
}

export function DonationDialog({ open, onClose }: DonationDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const { notify } = useToast();
  const [selected, setSelected] = useState(donationConfig.wallets[0]?.id ?? '');
  const [copied, setCopied] = useState<string | null>(null);
  const wallet = donationConfig.wallets.find((item) => item.id === selected) ?? donationConfig.wallets[0];

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      setSelected(donationConfig.wallets[0]?.id ?? '');
      setCopied(null);
      dialog.showModal();
    }
    if (!open && dialog.open) dialog.close();
    return () => {
      if (dialog.open) dialog.close();
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [open]);

  const copyAddress = useCallback(async () => {
    if (!wallet) return;
    try {
      await navigator.clipboard.writeText(wallet.address);
      setCopied(wallet.id);
      notify(`Alamat ${wallet.ticker} disalin.`);
      window.setTimeout(() => setCopied((current) => (current === wallet.id ? null : current)), 2_200);
    } catch {
      notify('Akses papan klip diblokir oleh peramban.', { tone: 'error' });
    }
  }, [notify, wallet]);

  const askInChat = () => {
    onClose();
    window.dispatchEvent(new CustomEvent('reognime:open-chat'));
  };

  return (
    <dialog
      ref={dialogRef}
      className="donation-dialog"
      aria-labelledby="donation-title"
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className="donation-card" onClick={(event) => event.stopPropagation()}>
        <header className="donation-head">
          <div className="donation-heading">
            <span className="donation-mark" aria-hidden="true"><Heart size={18} /></span>
            <div>
              <p className="section-index">Dukung ReogNime</p>
              <h2 id="donation-title">Bantu biaya server &amp; API.</h2>
            </div>
          </div>
          <button type="button" className="donation-close" onClick={onClose} aria-label="Tutup popup donasi">
            <X size={18} />
          </button>
        </header>

        <div className="donation-body">
          <p className="donation-lede">
            ReogNime gratis dan tanpa akun. Kalau kamu mau membantu biaya hosting, API, dan perawatan,
            kamu bisa donasi lewat QRIS/e-wallet untuk Rupiah, atau crypto untuk donasi lintas negara.
          </p>

          {donationConfig.idrProviderUrl ? (
            <div className="donation-idr-group">
              <p className="donation-group-label">Rupiah / QRIS</p>
              <a
                className="donation-provider donation-provider-idr"
                href={donationConfig.idrProviderUrl}
                target="_blank"
                rel="noreferrer"
              >
                <span className="donation-provider-icon"><QrCode size={17} /></span>
                <span className="donation-provider-copy">
                  <small>Donasi Indonesia</small>
                  <strong>{donationConfig.idrProviderName}</strong>
                  <em>{donationConfig.idrNote}</em>
                </span>
                <ArrowUpRight size={17} />
              </a>
              <p className="donation-idr-note">
                Pembayaran diproses oleh penyedia. Nomor rekening pribadi tidak ditampilkan di ReogNime.
              </p>
            </div>
          ) : null}

          {donationConfig.providerUrl ? (
            <a
              className="donation-provider"
              href={donationConfig.providerUrl}
              target="_blank"
              rel="noreferrer"
            >
              <span className="donation-provider-icon"><ExternalLink size={17} /></span>
              <span className="donation-provider-copy">
                <small>Donasi lewat penyedia</small>
                <strong>{donationConfig.providerName}</strong>
                <em>Halaman donasi resmi penyedia</em>
              </span>
              <ArrowUpRight size={17} />
            </a>
          ) : null}

          {wallet ? (
            <>
              <p className="donation-group-label donation-crypto-label">Crypto</p>
              <div className="donation-wallet-tabs" role="tablist" aria-label="Pilih mata uang crypto">
                {donationConfig.wallets.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    role="tab"
                    aria-selected={wallet.id === item.id}
                    className={wallet.id === item.id ? 'is-active' : ''}
                    onClick={() => {
                      setSelected(item.id);
                      setCopied(null);
                    }}
                  >
                    <strong>{item.ticker}</strong>
                    <span>{item.label}</span>
                  </button>
                ))}
              </div>

              <div className="donation-wallet-panel" role="tabpanel" aria-label={`${wallet.label} ${wallet.network}`}>
                <div className="donation-qr">
                  <QRCodeSVG
                    value={wallet.address}
                    size={176}
                    bgColor="#ffffff"
                    fgColor="#111113"
                    level="M"
                    marginSize={2}
                    title={`QR ${wallet.label} ReogNime`}
                  />
                </div>
                <div className="donation-wallet-copy">
                  <span className="donation-network">{wallet.network}</span>
                  <code className="donation-address">{wallet.address}</code>
                  <button type="button" className="donation-copy" onClick={() => void copyAddress()}>
                    {copied === wallet.id ? <Check size={15} /> : <Copy size={15} />}
                    {copied === wallet.id ? 'Tersalin' : 'Salin alamat'}
                  </button>
                  <p className="donation-warning">{wallet.hint}</p>
                </div>
              </div>
            </>
          ) : !donationConfig.providerUrl && !donationConfig.idrProviderUrl ? (
            <div className="donation-empty">
              <span><Heart size={22} /></span>
              <h3>Donasi belum diaktifkan.</h3>
              <p>Pemilik situs belum menambahkan alamat crypto atau tautan penyedia donasi.</p>
              <button type="button" className="donation-chat" onClick={askInChat}>
                <MessageCircle size={15} /> Tanya lewat chat
              </button>
            </div>
          ) : null}

          <div className="donation-footnote">
            <ShieldCheck size={14} />
            <span>
              Donasi Rupiah diproses lewat penyedia pembayaran. Untuk crypto, periksa jaringan
              sebelum mengirim karena transaksi tidak dapat dibatalkan. ReogNime tidak meminta
              private key atau seed phrase.
            </span>
          </div>
        </div>
      </div>
    </dialog>
  );
}
