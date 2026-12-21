'use client';

import { useState } from 'react';
import styles from './landing.module.css';

// Round down to a whole cent so multiplying the target back out stays within budget.
function unitBudget(total: string, quantity: string) {
  const pieces = Number(quantity);
  const cents = Math.round(Number(total) * 100);
  if (!/^\d+(?:\.\d{1,2})?$/.test(total) || !Number.isSafeInteger(cents) || cents <= 0 ||
      !Number.isInteger(pieces) || pieces < 10 || pieces > 10000000) return null;
  const unit = Math.floor(cents / pieces);
  return unit ? 'AU$' + (unit / 100).toFixed(2) : 'Under AU$0.01';
}

export default function BatchBudget() {
  const [budget, setBudget] = useState('2000');
  const [first, setFirst] = useState('50');
  const [second, setSecond] = useState('100');
  const a = unitBudget(budget, first);
  const b = unitBudget(budget, second);
  const [conflict, setConflict] = useState(false);

  function useQuantities(overwrite: boolean) {
    const form = document.getElementById('project-enquiry-form');
    if (!(form instanceof HTMLFormElement)) return;
    const fields = [form.elements.namedItem('quantity'), form.elements.namedItem('compareQuantity')];
    if (!fields.every((field): field is HTMLInputElement => field instanceof HTMLInputElement && !field.matches(':disabled'))) return;
    const values = [first, second];
    if (!overwrite && fields.some((field, i) => field.value && field.value !== values[i])) {
      setConflict(true);
      return;
    }
    fields.forEach((field, i) => {
      field.value = values[i];
      field.dispatchEvent(new Event('input', { bubbles: true }));
    });
    setConflict(false);
    fields[0].scrollIntoView({ block: 'center' });
    fields[0].focus({ preventScroll: true });
  }

  return <section className={styles.pack} id="budget" aria-labelledby="budget-title">
    <div>
      <p className={styles.eyebrow}>Custom orders</p>
      <h2 id="budget-title">What’s your <em>budget per piece?</em></h2>
      <p>Set aside design, packaging and delivery costs first. Enter the amount left for printing to compare two runs of the same design.</p>
      <p>These are spending limits. We’ll confirm actual prices after reviewing your design. Only the quantities go into your enquiry.</p>
    </div>
    <div className={styles.planner} data-clarity-mask="true" onChange={() => setConflict(false)}>
      <label>Print budget (AUD)<input type="number" min="0.01" step="0.01" inputMode="decimal" value={budget} onChange={e => setBudget(e.target.value)}/></label>
      <label>First quantity<input type="number" inputMode="numeric" min="10" max="10000000" value={first} onChange={e => setFirst(e.target.value)}/></label>
      <label>Second quantity<input type="number" inputMode="numeric" min="10" max="10000000" value={second} onChange={e => setSecond(e.target.value)}/></label>
      <output aria-live="polite">{a && b && Number(first) !== Number(second)
        ? <><span>{a} <small>each for {Number(first)}</small></span><span>{b} <small>each for {Number(second)}</small></span></>
        : <small>Enter a positive budget with up to two decimal places and two different whole quantities from 10 to 10,000,000.</small>}</output>
      {conflict ? <div role="group" aria-label="Update the quote form">
        <p>Your quote already has quantities. Replace them?</p>
        <button type="button" onClick={() => useQuantities(true)}>Replace quantities</button>
        <button type="button" onClick={() => setConflict(false)}>Cancel</button>
      </div> : <button type="button" disabled={!a || !b || Number(first) === Number(second)} onClick={() => useQuantities(false)}>Use quantities in quote ↑</button>}
    </div>
  </section>;
}
