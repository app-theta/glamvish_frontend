'use client';

import { useEffect, useState } from 'react';
import { useToast } from '@/context/ToastContext';
import { money } from '@/utils/product';

/**
 * "Mobile banking (Send Money)": the store's bKash / Nagad / Rocket numbers (business/info send_money)
 * and what the customer sent - which number, how much (at least min_amount, at most the order; the
 * rest is paid on delivery), from which number, the TrxID and a screenshot. The checkout and the
 * account's order page (a payment the store rejected) use the same fields.
 *
 * value: { accountId, amount, sender, trxId, file } - onChange gets the whole value back.
 */
export const emptySendMoney = (total) => ({ accountId: '', amount: total ? String(total) : '', sender: '', trxId: '', file: null });

/** The fields as the API takes them (manual_*). */
export const sendMoneyPayload = (v) => ({
  manual_account_id: v.accountId,
  manual_amount: v.amount,
  manual_sender_number: v.sender.trim(),
  manual_transaction_id: v.trxId.trim(),
  manual_screenshot: v.file,
});

export default function SendMoneyFields({ accounts = [], minAmount = 100, total, symbol, value, onChange, idPrefix = 'sm' }) {
  const toast = useToast();
  const [preview, setPreview] = useState('');
  const set = (k) => (e) => onChange({ ...value, [k]: e.target.value });
  const min = Math.min(Number(minAmount) || 0, Number(total) || 0);
  const amount = Number(value.amount) || 0;
  const rest = Math.max(0, Math.round(((Number(total) || 0) - amount) * 100) / 100);

  // the screenshot's thumbnail
  useEffect(() => {
    if (!value.file) { setPreview(''); return undefined; }
    const url = URL.createObjectURL(value.file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [value.file]);

  // one number only: picked for the customer
  useEffect(() => {
    if (!value.accountId && accounts.length === 1) onChange({ ...value, accountId: String(accounts[0].id) });
  }, [accounts, value, onChange]);

  const copy = async (number) => {
    try { await navigator.clipboard.writeText(number); toast('Number copied'); } catch { /* the number is on screen anyway */ }
  };

  return (
    <div className="gv-sendmoney">
      <p className="gv-sendmoney-help">
        <i className="bi bi-info-circle"></i>
        <span>Send money to one of the numbers below from your bKash / Nagad / Rocket app, then fill in the details. We will check it and confirm your order.</span>
      </p>

      <div className="gv-sendmoney-numbers" role="radiogroup" aria-label="Number you sent the money to">
        {accounts.map((a) => (
          <label className={`gv-sendmoney-number${String(value.accountId) === String(a.id) ? ' active' : ''}`} key={a.id}>
            <input type="radio" name={`${idPrefix}-account`} value={a.id} required
              checked={String(value.accountId) === String(a.id)} onChange={set('accountId')} />
            <span className="gv-sendmoney-name">{a.name}</span>
            <span className="gv-sendmoney-phone" data-no-i18n="">{a.number}</span>
            <button type="button" className="gv-sendmoney-copy" onClick={(e) => { e.preventDefault(); copy(a.number); }} aria-label="Copy number">
              <i className="bi bi-copy"></i> <span>Copy</span>
            </button>
            {a.note ? <small>{a.note}</small> : null}
          </label>
        ))}
      </div>

      <div className="row g-3 mt-1">
        <div className="col-sm-6">
          <label htmlFor={`${idPrefix}-amount`}>Amount you sent *</label>
          <input id={`${idPrefix}-amount`} type="number" className="form-control" required min={min} max={total} step="0.01"
            value={value.amount} onChange={set('amount')} />
          <small className="gv-sendmoney-hint">
            <span>At least</span> {money(min, symbol)}.{' '}
            {rest > 0 && amount >= min ? <><span>Pay the rest on delivery:</span> <b>{money(rest, symbol)}</b></> : null}
          </small>
        </div>
        <div className="col-sm-6">
          <label htmlFor={`${idPrefix}-sender`}>Your number (sent from) *</label>
          <input id={`${idPrefix}-sender`} type="tel" className="form-control" required placeholder="01XXXXXXXXX"
            pattern="(\+?88)?01[3-9][0-9]{8}" autoComplete="tel" value={value.sender} onChange={set('sender')} />
        </div>
        <div className="col-sm-6">
          <label htmlFor={`${idPrefix}-trx`}>Transaction ID (TrxID) *</label>
          <input id={`${idPrefix}-trx`} className="form-control" required minLength={6} maxLength={50} pattern="[A-Za-z0-9]+"
            placeholder="e.g. 8N7A6D5C4B" value={value.trxId} onChange={(e) => onChange({ ...value, trxId: e.target.value.toUpperCase() })} />
        </div>
        <div className="col-sm-6">
          <label htmlFor={`${idPrefix}-shot`}>Payment screenshot *</label>
          <input id={`${idPrefix}-shot`} type="file" className="form-control" required accept="image/png,image/jpeg,image/webp"
            onChange={(e) => {
              const file = e.target.files?.[0] || null;
              if (file && file.size > 5 * 1024 * 1024) { toast('The screenshot must not be larger than 5 MB.'); e.target.value = ''; onChange({ ...value, file: null }); return; }
              onChange({ ...value, file });
            }} />
          {preview ? <img src={preview} alt="Payment screenshot" className="gv-sendmoney-preview" /> : null}
        </div>
      </div>
    </div>
  );
}
