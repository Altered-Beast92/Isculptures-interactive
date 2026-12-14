'use client';

import { useState } from 'react';
import { materialChoices } from '../../lib/materials';
import Turntable from './turntable';
import styles from './materials-explorer.module.css';

const families = [
  { id: 'pla', name: 'PLA', purpose: 'Indoor detail' },
  { id: 'petg', name: 'PETG', purpose: 'Everyday handling' },
  { id: 'asa', name: 'ASA', purpose: 'Outdoor display' },
] as const;

const finishes = [
  { id: 'silk', text: 'A silky sheen catches the light on curves and raised lettering. Try it for presentation awards or a centrepiece.' },
  { id: 'matte', text: 'A soft, low-glare surface keeps the focus on small details. A good fit for mascot figures and personalised wedding favours.' },
  { id: 'marble', text: 'Fine flecks give the print a stone-like appearance. Try it for a miniature landmark, a statue or a souvenir.' },
  { id: 'glow', text: 'After exposure to light, the print glows in the dark and gradually fades. A playful choice for evening event giveaways and collectibles.' },
] as const;

type Family = typeof families[number]['id'];
type Finish = typeof finishes[number]['id'];

export default function MaterialsExplorer() {
  const [family, setFamily] = useState<Family>('pla');
  const [finish, setFinish] = useState<Finish>('silk');
  const [dark, setDark] = useState(true);
  const selected = family === 'pla' ? 'pla-' + finish : family;
  const choice = materialChoices.get(selected)!;
  const glowing = family === 'pla' && finish === 'glow';
  const sample = family !== 'pla' ? family : glowing && !dark ? 'day' : finish;
  const surface = choice.finish ? choice.material + ' · ' + choice.finish : choice.material;
  const title = surface + (glowing ? dark ? ' · Night' : ' · Day' : '');

  return <section id="materials" aria-labelledby="materials-title" className={styles.library}>
    <div className={styles.head} data-reveal>
      <div className={styles.kicker}>What we print with</div>
      <h2 id="materials-title">Materials <em>&amp; finishes.</em></h2>
    </div>

    <div className={styles.families} role="group" aria-label="Choose a printing material">
      {families.map(item => <button key={item.id} type="button" aria-pressed={family === item.id}
        aria-controls="material-details" onClick={() => setFamily(item.id)}>
        <strong>{item.name}</strong>
        <span>{item.purpose}</span>
      </button>)}
    </div>

    <div className={styles.preview}>
      <Turntable label="material sample" angles={36} path={'/models/materials/' + sample} finish={title} tone={sample}>
        {glowing && <button type="button" className={styles.lights} onClick={() => setDark(!dark)}>
          <svg viewBox="0 0 24 24" width="18" height="18" stroke="currentColor" strokeWidth="1.5" fill="none" aria-hidden="true">
            {dark ? <><circle cx="12" cy="12" r="4"/><path d="M12 1v4m0 14v4M1 12h4m14 0h4M4 4l3 3m10 10 3 3M4 20l3-3M17 7l3-3"/></> :
              <path d="M20 15A9 9 0 0 1 9 4a9 9 0 1 0 11 11Z"/>}
          </svg>
          {dark ? 'View in daylight' : 'View in the dark'}
        </button>}
      </Turntable>
    </div>

    <div id="material-details" className={styles.details} aria-live="polite">
      <div aria-hidden={family !== 'pla'}>
        <div className={styles.swatches} role="group" aria-label="Choose a PLA finish">
          {finishes.map(option => <button type="button" key={option.id} aria-pressed={finish === option.id}
            onClick={() => setFinish(option.id)}>
            <i aria-hidden="true" className={styles[option.id]}/>
            {materialChoices.get('pla-' + option.id)!.finish}
          </button>)}
        </div>
        <div className={styles.copy}>
          {finishes.map(item => <div key={item.id} aria-hidden={finish !== item.id}>
            <h3>{materialChoices.get('pla-' + item.id)!.finish} PLA</h3>
            <p>{item.text}</p>
          </div>)}
        </div>
      </div>
      <div className={styles.copy} aria-hidden={family !== 'petg'}>
        <div>
          <h3>PETG for repeat use</h3>
          <p>Choose PETG for pieces that get picked up, packed away and brought out again. It’s tough with a little give, which helps it stand up to knocks.</p>
          <p><strong>Try it for</strong> branded keyrings, reusable event signs and retail display stands.</p>
        </div>
      </div>
      <div className={styles.copy} aria-hidden={family !== 'asa'}>
        <div>
          <h3>ASA for sun and weather</h3>
          <p>Choose ASA when your piece will spend time outside. It resists UV and heat better than PLA, making it a practical choice for exposed displays.</p>
          <p><strong>Try it for</strong> outdoor brand lettering, garden markers and event signs in direct sun.</p>
        </div>
      </div>
    </div>

    <div className={styles.action}>
      <a href={'/enquiry?route=supply&material=' + selected} className="studio-action">Get {family === 'asa' ? 'an' : 'a'} {choice.material} quote <span aria-hidden="true">↗</span></a>
      <small>Sample colours are a guide. We’ll confirm availability with your quote.</small>
    </div>
  </section>;
}
