import { useEffect, useRef } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { loadGoogleIdentity } from './googleIdentity.js';
import { dollarsToCents, formatCents } from './register.js';
import cvcLogo from './CVC Logo.png';
import soldierSilh from './soldier-silh.png';

function TagIcon() {
  return (
    <svg viewBox="0 0 48 48" aria-hidden="true">
      <path d="M24 18c.2-3.4.3-5.4 2.2-6.8 2.3-1.7 5.4-.1 4.7 2.6" />
      <path d="M8 32 24 18l16 14H8" />
    </svg>
  );
}

function BagIcon() {
  return (
    <svg viewBox="0 0 48 48" aria-hidden="true">
      <path d="M15 21h18v13.5a3 3 0 0 1-3 3H18a3 3 0 0 1-3-3V21z" />
      <path d="M19.5 21v-3a4.5 4.5 0 0 1 9 0v3" />
      <path d="M15 27.5h18" />
      <circle cx="24" cy="31.5" r="1.5" />
    </svg>
  );
}

function CupIcon() {
  return (
    <svg viewBox="0 0 48 48" aria-hidden="true">
      <path d="M14 16h16v8a8 8 0 0 1-16 0V16z" />
      <path d="M30 18h4a5 5 0 0 1 0 10h-4" />
      <path d="M20 10c0 2-2 2-2 4M26 8c0 2-2 2-2 4" />
    </svg>
  );
}

function GiftIcon() {
  return (
    <svg className="gift-box" viewBox="0 0 64 64" aria-hidden="true">
      <rect x="8" y="28" width="48" height="28" rx="2" />
      <rect x="6" y="20" width="52" height="12" rx="2" />
      <path d="M32 20v36M32 20c-6-12-20-8-14 0M32 20c6-12 20-8 14 0" />
    </svg>
  );
}

export function SignIn({ clientId, onCredential, onPreview, onCheckBalance, restoring }) {
  const host = useRef(null);

  useEffect(() => {
    if (restoring || !clientId || !host.current) return undefined;
    let cancelled = false;
    loadGoogleIdentity().then((gis) => {
      if (cancelled || !host.current) return;
      gis.initialize({
        client_id: clientId,
        auto_select: true,
        button_auto_select: true,
        callback: (response) => {
          if (response && response.credential) onCredential(response.credential);
        }
      });
      host.current.replaceChildren();
      gis.renderButton(host.current, {
        type: 'standard',
        theme: 'filled_black',
        size: 'large',
        text: 'signin_with',
        shape: 'pill',
        width: 320
      });
      gis.prompt();
    }).catch(() => {});
    return () => { cancelled = true; };
  }, [clientId, onCredential, restoring]);

  return (
    <section className="signin">
      <header className="signin-top">
        <div className="brand">
          <img className="brand-logo" src={cvcLogo} alt="" />
          <div className="brand-lockup">
            <p className="brand-name">Combat Veterans<br />to Careers</p>
            <p className="brand-rule"><i /><span>★</span><i /></p>
            <p className="brand-hope">Restoring Hope</p>
          </div>
        </div>
        <p className="scene-label">Gift card management</p>
      </header>
      <div className="signin-layout">
        <div className="signin-copy">
          <h1>Gift Card Management</h1>
          <span className="accent-rule" />
          <p className="lede">Manage gift cards for the thrift store, boutique, and café — all in one place.</p>
          <ul className="shops">
            <li><BagIcon /> Thrift store</li>
            <li><TagIcon /> Boutique</li>
            <li><CupIcon /> Café</li>
          </ul>
        </div>
        <div className="signin-card">
          <div className="signin-body stack">
            <h2>{restoring ? 'Welcome back' : 'Sign In'}</h2>
            <p className="quiet">{restoring ? 'Signing you back in.' : 'Use the Google account on the employee list.'}</p>
            {restoring ? null : clientId ? <div className="signin-google" ref={host} id="google-signin" /> : (
              <p className="setup-hint">
                Google sign-in is not connected on this computer yet.
                <code>VITE_GOOGLE_CLIENT_ID</code>
                <code>VITE_APPS_SCRIPT_URL</code>
              </p>
            )}
            {!restoring && import.meta.env.DEV ? (
              <button className="signin-preview" type="button" onClick={onPreview}>Preview the layout</button>
            ) : null}
            <button className="link customer-balance" type="button" onClick={onCheckBalance}>Check a gift card balance</button>
          </div>
        </div>
      </div>
      <div className="gift-slip" aria-hidden="true">
        <GiftIcon />
        <div className="gift-slip-copy">
          <span className="gift-slip-kicker">Gift card</span>
          <span className="gift-slip-bars" />
          <span className="gift-slip-rule" />
          <span className="gift-slip-name">Restoring Hope</span>
        </div>
      </div>
    </section>
  );
}

function publicStatus(status) {
  if (status === 'ACTIVE') return 'Ready to use';
  if (status === 'DEPLETED') return 'Nothing left on this card.';
  if (status === 'SUSPENDED') return 'This card cannot be used right now. Ask the store for help.';
  if (status === 'PENDING') return 'This card has not been activated.';
  if (status === 'CANCELLED') return 'This card is no longer valid.';
  return 'Balance';
}

export function BalanceCheck({ number, onNumber, onCheck, onBack, result, busy }) {
  return (
    <section className="signin">
      <header className="signin-top">
        <div className="brand">
          <img className="brand-logo" src={cvcLogo} alt="" />
          <div className="brand-lockup">
            <p className="brand-name">Combat Veterans<br />to Careers</p>
            <p className="brand-rule"><i /><span>★</span><i /></p>
            <p className="brand-hope">Restoring Hope</p>
          </div>
        </div>
        <p className="scene-label">Gift card balance</p>
      </header>
      <div className="signin-layout">
        <div className="signin-card">
          <div className="signin-body stack">
            <h2>Check a balance</h2>
            <p className="quiet">Enter the number printed on the card. You do not need to sign in, and this page cannot change a gift card.</p>
            <label>
              Card number
              <input value={number} onChange={(event) => onNumber(event.target.value)} autoComplete="off" inputMode="text" placeholder="RH-ABCD-EFGH-JKLM" />
            </label>
            <button type="button" onClick={onCheck} disabled={busy}>Check balance</button>
            {result ? (
              <div>
                <p className="public-balance">{formatCents(result.current_balance)}</p>
                <p>{publicStatus(result.status)}</p>
                <p className="card-number">{result.card_number}</p>
              </div>
            ) : null}
            <button className="link" type="button" onClick={onBack}>Back to sign in</button>
          </div>
        </div>
      </div>
    </section>
  );
}

function NavIcon({ name }) {
  const pen = { fill: 'none', stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round', strokeLinejoin: 'round' };
  if (name === 'home') {
    return <svg viewBox="0 0 24 24" aria-hidden="true"><path {...pen} d="M4 11.2 12 4l8 7.2V20a1 1 0 0 1-1 1h-5.2v-6.2H10.2V21H5a1 1 0 0 1-1-1v-8.8z" /></svg>;
  }
  if (name === 'cards') {
    return <svg viewBox="0 0 24 24" aria-hidden="true"><rect {...pen} x="3" y="6" width="18" height="12" rx="2" /><path {...pen} d="M3 10h18" /></svg>;
  }
  if (name === 'reports') {
    return <svg viewBox="0 0 24 24" aria-hidden="true"><path {...pen} d="M5 19V10M10 19V5M15 19v-7M20 19H4" /></svg>;
  }
  if (name === 'staff') {
    return <svg viewBox="0 0 24 24" aria-hidden="true"><circle {...pen} cx="12" cy="8" r="3" /><path {...pen} d="M5.5 19.5c1.2-3 3.4-4.5 6.5-4.5s5.3 1.5 6.5 4.5" /></svg>;
  }
  return <svg viewBox="0 0 24 24" aria-hidden="true"><path {...pen} d="M10 7V5H5v14h5v-2M10 12h9M15 8l4 4-4 4" /></svg>;
}

function starPoints(cx, cy, radius) {
  const points = [];
  for (let point = 0; point < 10; point += 1) {
    const reach = point % 2 === 0 ? radius : radius * 0.42;
    const angle = -Math.PI / 2 + point * Math.PI / 5;
    points.push((cx + Math.cos(angle) * reach).toFixed(1) + ',' + (cy + Math.sin(angle) * reach).toFixed(1));
  }
  return points.join(' ');
}

export function FlagBanner() {
  const stripes = [];
  for (let band = 0; band < 13; band += 1) {
    stripes.push(<rect key={band} y={band * (220 / 13)} width="960" height={(220 / 13) + 0.6} fill={band % 2 === 0 ? '#b22234' : '#fff'} />);
  }
  const stars = [];
  for (let row = 0; row < 4; row += 1) {
    for (let col = 0; col < 6; col += 1) {
      stars.push(<polygon key={row + '-' + col} points={starPoints(28 + col * 32, 16 + row * 22, 6)} fill="#fff" />);
    }
  }
  return (
    <header className="flag-banner">
      <svg className="flag-art" viewBox="0 0 960 220" preserveAspectRatio="xMaxYMid meet" aria-hidden="true">
        {stripes}
        <rect width="210" height="96" fill="#0c2340" />
        {stars}
      </svg>
      <img className="flag-soldier" src={soldierSilh} alt="" aria-hidden="true" />
      <div className="flag-copy">
        <p className="flag-name">Combat Veterans<br />to Careers</p>
        <p className="flag-rule"><i /><span>★</span><i /></p>
        <p className="flag-hope">Restoring Hope</p>
      </div>
    </header>
  );
}

export function Identity({ session, locations, locationId, onLocation, onSignOut, onHome, onDesk, onStaff, onCards, here }) {
  const place = session.location ? session.location.location_name : 'All stores';
  return (
    <aside className="side">
      <img className="side-logo" src={cvcLogo} alt="" />
      <div className="side-who">
        <p className="side-person">{session.employee.full_name}</p>
        <p className="side-place">{place}</p>
      </div>
      {session.employee.role === 'ADMIN' && !session.preview ? (
        <label className="side-store">
          Store for this transaction
          <select value={locationId} onChange={(event) => onLocation(event.target.value)}>
            <option value="">Choose a store</option>
            {locations.map((location) => (
              <option key={location.location_id} value={location.location_id}>{location.location_name}</option>
            ))}
          </select>
        </label>
      ) : null}
      <nav className="side-nav">
        <button className={here === 'counter' ? 'nav-item here' : 'nav-item'} type="button" onClick={onHome}><NavIcon name="home" /> Home</button>
        {session.employee.role !== 'EMPLOYEE' ? (
          <button className={here === 'cards' ? 'nav-item here' : 'nav-item'} type="button" onClick={onCards}><NavIcon name="cards" /> Gift Cards</button>
        ) : null}
        {session.employee.role !== 'EMPLOYEE' ? (
          <button className={here === 'today' ? 'nav-item here' : 'nav-item'} type="button" onClick={onDesk}><NavIcon name="reports" /> Reports</button>
        ) : null}
        {session.employee.role === 'ADMIN' ? (
          <button className={here === 'staff' ? 'nav-item here' : 'nav-item'} type="button" onClick={onStaff}><NavIcon name="staff" /> Staff</button>
        ) : null}
      </nav>
      <button className="nav-item sign-out" type="button" onClick={onSignOut}><NavIcon name="out" /> Sign Out</button>
    </aside>
  );
}

function FindMark() {
  return (
    <svg className="find-mark" viewBox="0 0 78 56" aria-hidden="true">
      <rect x="4" y="16" width="70" height="34" rx="5" fill="none" stroke="currentColor" strokeWidth="3" />
      <path d="M39 16v34" fill="none" stroke="currentColor" strokeWidth="3" />
      <path d="M39 16c-2-10-16-12-18-4-2 8 8 10 18 4 10 6 20 4 18-4-2-8-16-6-18 4z" fill="none" stroke="currentColor" strokeWidth="3" />
    </svg>
  );
}

export function Home({ onLookup }) {
  return (
    <section className="desk">
      <h1>Gift Card Management</h1>
      <p className="desk-rule"><i /><span>★</span><i /></p>
      <p className="desk-lede">Manage gift cards for all Restoring Hope locations.</p>
      <div className="desk-row">
        <button className="find-card" type="button" onClick={onLookup}>
          <FindMark />
          <span className="find-rule" aria-hidden="true" />
          <span className="find-label">Find a Gift Card</span>
          <span className="find-chevron" aria-hidden="true">›</span>
        </button>
        <aside className="find-guide">
          <p className="find-guide-kicker">From Find a Gift Card</p>
          <ul>
            <li>Find a card</li>
            <li>Assign a card</li>
            <li>Add a balance</li>
            <li>Redeem</li>
            <li>Check the balance</li>
          </ul>
        </aside>
      </div>
      <p className="desk-stars" aria-hidden="true"><i /><span>★</span><span>★</span><span>★</span><i /></p>
    </section>
  );
}

export function Lookup({ cardNumber, onCardNumber, onFind, onScan, onBack, scanning, scannerNote, busy }) {
  return (
    <section className="panel stage stack">
      <div className="stage-head">
        <h2>Use a gift card</h2>
        <button className="link" type="button" onClick={onBack}>Home</button>
      </div>
      <p className="quiet">Type the number printed on the card, or scan the code. Press Enter to look it up.</p>
      <form className="stack" onSubmit={(event) => { event.preventDefault(); if (!busy) onFind(); }}>
        <label>
          Card number
          <input
            value={cardNumber}
            onChange={(event) => onCardNumber(event.target.value)}
            autoFocus
            autoComplete="off"
            autoCapitalize="characters"
            spellCheck="false"
            placeholder="RH-ABCD-EFGH-JKLM"
          />
        </label>
        <div className="actions">
          <button type="submit" disabled={busy}>Look up</button>
          <button className="secondary" type="button" onClick={onScan} disabled={busy || scanning}>Scan the code</button>
        </div>
      </form>
      {scanning ? <ScannerNote note={scannerNote} /> : null}
    </section>
  );
}

function ScannerNote({ note }) {
  return (
    <div className="scanner stack">
      <video id="qr-video" muted playsInline />
      <p className="quiet">{note || 'Point the camera at the gift card code.'}</p>
    </div>
  );
}

export function CardView({ card, history, amount, onAmount, buyerName, onBuyerName, sellerName, onSellerName, paymentChecked, onPayment, onRedeem, onReload, onAssign, onSuspend, onReinstate, onClearName, onBack, canManage, busy, sample }) {
  const unsold = card.status === 'PENDING';
  const openValue = unsold && !card.initial_amount;
  const readyAmount = typedAmount(amount);
  return (
    <section className="panel stage">
      <div className="stage-head">
        <div>
          {sample ? <span className="sample-mark">Sample</span> : null}
          <p className="status-label">{statusLabel(card.status)}</p>
          <p className="balance">{formatCents(card.current_balance)}</p>
        </div>
        <button className="link" type="button" onClick={onBack}>Home</button>
      </div>
      <p className="card-number">{card.card_number}</p>
      {card.customer_name ? <p className="quiet">{card.customer_name}</p> : null}
      {card.customer_name ? (
        <button className="link" type="button" onClick={onClearName} disabled={busy}>Remove the name</button>
      ) : null}
      {card.sold_by ? <p className="quiet">Sold by {card.sold_by}</p> : null}
      {card.qr_payload ? (
        <article className="print-card card-code">
          <CardQr card={card} />
        </article>
      ) : null}
      {unsold ? (
        <div className="stack">
          <p className="quiet">
            {openValue
              ? 'This card has no balance yet. Enter what the customer paid.'
              : 'This card is for ' + formatCents(card.initial_amount) + ' and is waiting for payment.'}
          </p>
          {openValue ? (
            <label>
              Amount
              <span className="money-input">
                <span aria-hidden="true">$</span>
                <input inputMode="decimal" value={amount} onChange={(event) => onAmount(event.target.value)} placeholder="0.00" />
              </span>
            </label>
          ) : null}
          <label>
            Name on the card
            <input value={buyerName} onChange={(event) => onBuyerName(event.target.value)} autoComplete="name" />
          </label>
          <label>
            Sold by
            <input value={sellerName} onChange={(event) => onSellerName(event.target.value)} autoComplete="off" />
          </label>
          <label className="check">
            <input type="checkbox" checked={paymentChecked} onChange={(event) => onPayment(event.target.checked)} />
            The customer has paid
          </label>
          <button type="button" onClick={onAssign} disabled={busy || sample || !paymentChecked}>
            {openValue ? 'Put this balance on the card' : 'Activate ' + formatCents(card.initial_amount)}
          </button>
        </div>
      ) : card.status === 'SUSPENDED' ? (
        <div className="stack">
          <p className="quiet">This card is suspended, so it cannot be redeemed or reloaded.</p>
          {canManage ? (
            <button type="button" onClick={onReinstate} disabled={busy}>Unsuspend this card</button>
          ) : (
            <p className="quiet">A manager can unsuspend it.</p>
          )}
        </div>
      ) : (
        <div className="stack">
          <label>
            Amount
            <span className="money-input">
              <span aria-hidden="true">$</span>
              <input autoFocus inputMode="decimal" value={amount} onChange={(event) => onAmount(event.target.value)} placeholder="0.00" />
            </span>
          </label>
          {card.status === 'DEPLETED' ? <p className="quiet">Nothing left to take off. You can still add money.</p> : null}
          <button className="take-off" type="button" onClick={onRedeem} disabled={busy || sample || card.status !== 'ACTIVE'}>
            {readyAmount ? 'Take ' + readyAmount + ' off the card' : 'Take money off the card'}
          </button>
          <div className="add-money stack">
            <p className="quiet">Adding money the customer just paid</p>
            <label className="check">
              <input type="checkbox" checked={paymentChecked} onChange={(event) => onPayment(event.target.checked)} />
              The customer paid this amount
            </label>
            <button className="secondary" type="button" onClick={onReload} disabled={busy || sample || !paymentChecked || (card.status !== 'ACTIVE' && card.status !== 'DEPLETED')}>
              {readyAmount ? 'Add ' + readyAmount + ' to the card' : 'Add money to the card'}
            </button>
          </div>
          {canManage && (card.status === 'ACTIVE' || card.status === 'DEPLETED') ? (
            <button className="link" type="button" onClick={onSuspend} disabled={busy || sample}>Suspend this card</button>
          ) : null}
        </div>
      )}
      <History rows={history} />
    </section>
  );
}

function CardQr({ card, size }) {
  if (!card || !card.qr_payload) return null;
  return (
    <QRCodeSVG value={card.qr_payload} size={size || 148} level="M" marginSize={4} title={card.card_number} />
  );
}

export function BlankSeries({ count, onCount, onCreate, cards, onSampleSale, onBack, busy, sample }) {
  if (cards && cards.length) {
    return (
      <section className="panel stage stack">
        <div className="stage-head no-print">
          <h2>{cards.length} cards to print</h2>
          <div className="actions">
            <button className="link" type="button" onClick={onBack}>Home</button>
            <button type="button" onClick={() => window.print()}>Print</button>
          </div>
        </div>
        <p className="quiet no-print">Each card is $0 until someone buys it, and it can be used at any store. Print the code and the number onto the card.</p>
        <div className="print-sheet">
          {cards.map((card) => (
            <article className="print-card" key={card.card_number}>
              <CardQr card={card} size={112} />
              <p className="card-number">{card.card_number}</p>
              {sample && cards.length <= 12 ? (
                <button className="link no-print" type="button" onClick={() => onSampleSale(card)}>Preview the sale</button>
              ) : null}
            </article>
          ))}
        </div>
        <button className="no-print" type="button" onClick={() => window.print()}>Print</button>
      </section>
    );
  }
  return (
    <section className="panel stage stack">
      <div className="stage-head">
        <h2>Print blank cards</h2>
        <button className="link" type="button" onClick={onBack}>Home</button>
      </div>
      <p className="quiet">Each card gets its own number and can be used at any store. You can make up to 200 at a time, then print them.</p>
      <label>
        How many
        <input inputMode="numeric" value={count} onChange={(event) => onCount(event.target.value)} placeholder="150" />
      </label>
      <button type="button" onClick={onCreate} disabled={busy}>Make the cards</button>
    </section>
  );
}

export function Sell({ draft, issued, onDraft, onCreate, onActivate, paymentChecked, onPayment, onBack, busy, sample }) {
  if (issued) {
    return (
      <section className="panel stage stack">
        <div className="stage-head no-print">
          <h2>Card to print</h2>
          <button className="link" type="button" onClick={onBack}>Home</button>
        </div>
        <p className="quiet no-print">Print this code onto the card. The balance stays at {formatCents(0)} until the customer has paid.</p>
        <article className="print-card">
          {sample ? <span className="sample-mark no-print">Sample</span> : null}
          <CardQr card={issued.card} />
          <p className="card-number">{issued.card.card_number}</p>
        </article>
        <label className="check no-print">
          <input type="checkbox" checked={paymentChecked} onChange={(event) => onPayment(event.target.checked)} />
          The customer has paid
        </label>
        <button className="no-print" type="button" onClick={() => window.print()}>Print</button>
        <button className="no-print" type="button" onClick={onActivate} disabled={busy || sample || !paymentChecked}>Activate {formatCents(issued.card.initial_amount)}</button>
      </section>
    );
  }
  return (
    <section className="panel stage stack">
      <div className="stage-head">
        <h2>Sell a gift card</h2>
        <button className="link" type="button" onClick={onBack}>Home</button>
      </div>
      <p className="quiet">Enter what the customer is paying. The card works at every Restoring Hope store.</p>
      <form className="stack" onSubmit={(event) => { event.preventDefault(); if (!busy) onCreate(); }}>
      <label>
        Amount
        <span className="money-input">
          <span aria-hidden="true">$</span>
          <input autoFocus inputMode="decimal" value={draft.amount} onChange={(event) => onDraft({ amount: event.target.value })} placeholder="25.00" />
        </span>
      </label>
      <fieldset className="choice">
        <legend className="meta">Card</legend>
        <label>
          <input type="radio" name="cardType" checked={draft.cardType === 'PHYSICAL'} onChange={() => onDraft({ cardType: 'PHYSICAL' })} />
          Physical
        </label>
        <label>
          <input type="radio" name="cardType" checked={draft.cardType === 'DIGITAL'} onChange={() => onDraft({ cardType: 'DIGITAL' })} />
          Digital
        </label>
      </fieldset>
      <label>
        Customer name, if you have it
        <input value={draft.customerName} onChange={(event) => onDraft({ customerName: event.target.value })} autoComplete="name" />
      </label>
      <label>
        Sold by
        <input value={draft.soldBy || ''} onChange={(event) => onDraft({ soldBy: event.target.value })} autoComplete="off" />
      </label>
      <button type="submit" disabled={busy}>{sample ? 'Preview the card' : 'Make this card'}</button>
      </form>
    </section>
  );
}

function roleLabel(role) {
  if (role === 'MANAGER') return 'Manager';
  if (role === 'ADMIN') return 'Admin';
  return 'Cashier';
}

export function Staff({ people, locations, draft, onDraft, onCreate, onToggle, busy, sample }) {
  const storeName = (locationId) => {
    const match = locations.find((location) => location.location_id === locationId);
    return match ? match.location_name : 'All stores';
  };
  return (
    <section className="panel stage stack">
      <div className="stage-head">
        <h2>Staff</h2>
      </div>
      <p className="quiet">Use the Google account they will sign in with. They can open the register as soon as this is saved.</p>
      <label>
        Name
        <input value={draft.fullName} onChange={(event) => onDraft({ fullName: event.target.value })} autoComplete="name" />
      </label>
      <label>
        Google email
        <input value={draft.email} onChange={(event) => onDraft({ email: event.target.value })} autoComplete="off" inputMode="email" />
      </label>
      <label>
        Role
        <select value={draft.role} onChange={(event) => onDraft({ role: event.target.value })}>
          <option value="EMPLOYEE">Cashier</option>
          <option value="MANAGER">Manager</option>
          <option value="ADMIN">Admin</option>
        </select>
      </label>
      {draft.role === 'ADMIN' ? null : (
        <label>
          Store
          <select value={draft.locationId} onChange={(event) => onDraft({ locationId: event.target.value })}>
            <option value="">Choose a store</option>
            {locations.map((location) => (
              <option key={location.location_id} value={location.location_id}>{location.location_name}</option>
            ))}
          </select>
        </label>
      )}
      <button type="button" onClick={onCreate} disabled={busy || sample}>{sample ? 'Preview stops here' : 'Add this person'}</button>
      <ul className="people">
        {people.map((person) => (
          <li key={person.employee_id}>
            <div>
              <p className="person">{person.full_name}</p>
              <p className="quiet">{person.email}</p>
              <p className="meta">{roleLabel(person.role)} · {storeName(person.location_id)}{person.is_active ? '' : ' · No access'}</p>
            </div>
            <button className="secondary" type="button" onClick={() => onToggle(person)} disabled={busy || sample}>
              {person.is_active ? 'Remove access' : 'Restore access'}
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function CardList({ cards, onOpen, pending }) {
  return (
    <section className="panel stage stack">
      <div className="stage-head">
        <h2>Cards</h2>
      </div>
      <p className="quiet">Every card can be used at any store. This list shows who bought it, who sold it, and the balance left on it.</p>
      {pending ? <p className="quiet">Loading cards...</p> : null}
      {!pending && cards.length ? cards.map((card) => (
        <button className="card-row" type="button" key={card.card_id} onClick={() => onOpen(card)}>
          <span>
            <span className="card-number">{card.card_number}</span>
            <span className="quiet">{card.customer_name || 'No customer yet'}</span>
            {card.status !== 'PENDING' && card.status !== 'CANCELLED' ? (
              <span className="meta">Sold by {card.sold_by || 'not recorded'}</span>
            ) : null}
            <span className="meta">{statusLabel(card.status)} · {card.issued_location_name || 'Any store'}</span>
          </span>
          <span className="card-balance">{formatCents(card.current_balance)}</span>
        </button>
      )) : null}
      {!pending && !cards.length ? (
        <p className="quiet">No cards yet.</p>
      ) : null}
    </section>
  );
}

export function Today({ sales, redemptions, outstanding, storeName, pending }) {
  const where = storeName ? ' at ' + storeName : '';
  return (
    <section className="panel stage">
      <div className="stage-head">
        <div>
          <p className="kicker">Completed transactions</p>
          <h2>Today</h2>
        </div>
      </div>
      {pending ? <p className="quiet">Loading this store... Please wait.</p> : null}
      <div className="figures">
        <div>
          <span>Sold today{where}</span>
          <strong>{sales ? formatCents(sales.value_sold_cents) : '—'}</strong>
        </div>
        <div>
          <span>Redeemed today{where}</span>
          <strong>{redemptions ? formatCents(redemptions.value_redeemed_cents) : '—'}</strong>
        </div>
        <div>
          <span>Still on cards</span>
          <strong>{outstanding ? formatCents(outstanding.outstanding_liability_cents) : '—'}</strong>
        </div>
      </div>
      <p className="quiet">
        Still on cards is the money left on every card. Sold and redeemed are the transactions at the store you select.
      </p>
      {outstanding && outstanding.in_sync === false ? (
        <p className="note error">The card balances and the ledger do not match. Ask an admin to review the mismatch report.</p>
      ) : null}
    </section>
  );
}

export function Notice({ message, tone }) {
  if (!message) return null;
  return <p className={tone === 'error' ? 'note error' : 'note'} role="status">{message}</p>;
}

function History({ rows }) {
  if (!rows || !rows.length) return <p className="quiet">No transactions on this card yet.</p>;
  return (
    <div className="stack">
    <p className="meta">Recent activity</p>
    <ul className="history">
      {rows.slice().reverse().map((row) => (
        <li key={row.transaction_id}>
          <span>{labelFor(row)}</span>
          <span>{formatCents(signedAmount(row))}</span>
        </li>
      ))}
    </ul>
    </div>
  );
}

function typedAmount(amount) {
  try {
    return formatCents(dollarsToCents(amount));
  } catch (error) {
    return '';
  }
}

function statusLabel(status) {
  if (status === 'PENDING') return 'Waiting for payment';
  if (status === 'ACTIVE') return 'Ready';
  if (status === 'SUSPENDED') return 'Suspended';
  if (status === 'DEPLETED') return 'Empty';
  if (status === 'CANCELLED') return 'Cancelled';
  return status || 'Card';
}

function labelFor(row) {
  const names = {
    ISSUE: 'Issued',
    ACTIVATE: 'Activated',
    REDEEM: 'Redeemed',
    RELOAD: 'Added value',
    REFUND: 'Refund',
    VOID: 'Void',
    ADJUSTMENT: 'Adjustment'
  };
  const name = names[row.transaction_type] || row.transaction_type;
  return row.transaction_status === 'COMPLETED' ? name : name + ' · ' + row.transaction_status;
}

function signedAmount(row) {
  if (row.transaction_type === 'REDEEM') return -row.amount_cents;
  if (row.transaction_type === 'REFUND') return row.balance_after_cents - row.balance_before_cents;
  if (row.transaction_type === 'ISSUE') return 0;
  return row.amount_cents;
}
