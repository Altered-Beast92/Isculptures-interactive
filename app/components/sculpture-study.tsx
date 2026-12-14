import SculptureViewer from './sculpture-viewer';
import styles from './sculpture-study.module.css';

export default function SculptureStudy() {
  return <section id="statues" className={styles.study} aria-labelledby="sculpture-title">
    <div className={styles.intro} data-reveal>
      <div className={styles.eyebrow}>The 3D model</div>
      <h2 id="sculpture-title">Saint Michael <em>in detail.</em></h2>
      <p>Turn the sculpture to follow the folds of the robe and the feathers on each wing. Switch to the design view to see how the mesh takes on a gold or ivory finish.</p>
    </div>
    <div className={styles.display}><SculptureViewer/></div>
    <div className={styles.links}>
      <a href="/enquiry?route=bulk">Enquire about a set ↗</a>
      <a href="/products">Browse the collection ↗</a>
    </div>
  </section>;
}
