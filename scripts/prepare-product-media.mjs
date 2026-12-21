// Downloads the studio's own Etsy listing photographs and converts them for the site.
// Etsy blocks scripted requests to listing pages, but not to its image CDN, so the URLs
// below were collected from the rendered pages and are recorded here for provenance.
// Re-run after adding a URL. Keep manually revised photos, including blurred names.
import sharp from 'sharp';
import { mkdir, readFile, writeFile } from 'node:fs/promises';

const sources = {
  'saint-charbel-statue': ['Saint Charbel statue in white, standing with hands clasped', [
    '840503/6832152845/il_794xN.6832152845_5rdm', 'c44d6a/6783047012/il_794xN.6783047012_n1ew']],
  'jesus-christ-sacred-heart': ['Jesus Christ “Sacred Heart” statue with arms outstretched', [
    'bc612d/6784158058/il_794xN.6784158058_jfkt', '2f2672/6783050276/il_794xN.6783050276_eh8k']],
  'saint-charbel': ['Saint Charbel seated under a tree, reading an open book', [
    '63d373/7552071588/il_794xN.7552071588_9neg', '57add5/7551991958/il_794xN.7551991958_sfj5']],
  'saint-michael-statue': ['Saint Michael the Archangel statue defeating the devil', [
    '3f2932/6430010065/il_794xN.6430010065_3mr3']],
  'saint-michael-the-archangel-defender-of-faith-icon': ['Arched icon of Saint Michael the Archangel', [
    '7b2d33/6793632665/il_794xN.6793632665_62pn']],
  'saint-george-the-victorious': ['Arched icon of Saint George on horseback defeating the dragon', [
    '57f117/6745672068/il_794xN.6745672068_oezm']],
  'divine-jesus-christ-icon': ['Arched icon of Jesus Christ holding a book', [
    '3302a5/6745659818/il_794xN.6745659818_poyr']],
  'virgin-mary-and-jesus-icon': ['Arched icon of the Virgin Mary holding the infant Jesus', [
    '64d5df/6793678775/il_794xN.6793678775_6okz']],
  'saint-nicholas-the-wonderworker': ['Arched icon of Saint Nicholas the Wonderworker in gold', [
    '1207f1/6793670009/il_794xN.6793670009_suxs']],
  'st-gabriel-icon-bonbonniere': [[
    'Boxed Saint Gabriel icon bonbonnieres finished with pale blue ribbon',
    'Close-up of personalised lettering on a Saint Gabriel icon base',
  ], [
    '840503/8298859290/il_794xN.8298859290_eyok', 'fee7ec/8298857128/il_794xN.8298857128_ezb0']],
  'christening-coaster-bonbonniere': ['Personalised white christening coaster with a cross and dove', [
    '1eb3df/6943184013/il_794xN.6943184013_iqcx', '55be3f/6895199414/il_794xN.6895199414_oq2r']],
  // Added when the dormant listings were brought back. These parts came from
  // /v3/application/listings/{id}/images rather than being read off the rendered page:
  // the API returns the CDN path directly, so the transcription step above is no longer needed.
  'saint-dominic-de-guzman-statue': ['Saint Dominic de Guzmán statue in white, holding a book and lily', [
    '4e77cf/6803091834/il_794xN.6803091834_bhbo']],
  'immaculate-mary-statue': ['Immaculate Mary statue standing over the serpent, hands open in blessing', [
    '3f2bb7/6784130242/il_794xN.6784130242_kn65', '0c7223/6832110311/il_794xN.6832110311_eovi',
    '1b2096/6784102326/il_794xN.6784102326_jb95']],
  'saint-peter-keeper-of-keys': ['Saint Peter statue holding the keys of heaven', [
    'd0a269/6852726175/il_794xN.6852726175_d24t', 'd4d586/6852726185/il_794xN.6852726185_5sgf']],
  // The only surviving artwork for this piece is 500x500, so it stays smaller than every
  // other product image here. Replace the part below once a full-size photograph exists.
  'saint-paisios': ['Arched Orthodox icon of Saint Paisios of Mount Athos in white', [
    '071e3e/8553780746/il_794xN.8553780746_ke4h']],
  'saint-joseph-icon': ['Arched icon of Saint Joseph holding the child Jesus, with a lily', [
    '75b2d2/8601670013/il_794xN.8601670013_kjdl']],
  'orthodox-cross-car-hanger': ['Black and gold budded Orthodox cross hanging from a cord', [
    '036aa1/8553830590/il_794xN.8553830590_pewj']],
  'personalised-christmas-tree': ['Personalised tiered Christmas trees in green and white with red bases and name stars', [
    '84c7eb/8553831864/il_794xN.8553831864_cijg', '97e9dc/8553831932/il_794xN.8553831932_i61m',
    '430a6d/8553832018/il_794xN.8553832018_foo8']],
  'saint-anthony-of-padua-statue': ['Saint Anthony of Padua statues in four finishes, each on an inscribed base', [
    '9e03d0/8601710183/il_794xN.8601710183_jtzl', '8031df/8601710239/il_794xN.8601710239_1pna',
    'f6608a/8553844934/il_794xN.8553844934_9g64']],
  'saint-arnold-janssen-statue': ['Saint Arnold Janssen statue in speckled marble on an inscribed base', [
    'c07880/8601711509/il_794xN.8601711509_ducb']],
  'first-tooth-favour-tag': ['Tooth-shaped personalised tags in white and purple, tied to favour jars with lace ribbon', [
    'bd3da2/8553919004/il_794xN.8553919004_3c3v']],
  'pantocrator-icon-bonbonniere': ['A boxed Christ Pantocrator icon favour with a personalised name on the base and a white ribbon', [
    '17461c/8601807765/il_794xN.8601807765_97hg']],
  'saint-elias-icon-bonbonniere': ['White arched Saint Elias icon favour with an inscription on the base', [
    '13c0f4/8603573829/il_794xN.8603573829_knnf']],
  'personalised-rose-sculpture': ['Yellow rose sculptures on black bases cut with a personalised inscription', [
    '1d995b/8553946988/il_794xN.8553946988_6wi7']],
};

// il_794xN is what the page renders; il_fullxfull is the original upload.
const url = part => `https://i.etsystatic.com/53457944/r/il/${part.replace('il_794xN', 'il_fullxfull')}.jpg`;

await mkdir('public/products', { recursive: true });
const current = JSON.parse(await readFile('content/product-media.json', 'utf8'));
const media = {};
for (const [slug, [alt, parts]] of Object.entries(sources)) {
  const images = [];
  for (const [index, part] of parts.entries()) {
    const name = index ? `${slug}-${index + 1}` : slug;
    const revised = current[slug]?.find(photo => photo.src.startsWith(`/products/${name}.webp?v=`));
    if (revised) {
      images.push(revised);
      continue;
    }
    const response = await fetch(url(part));
    if (!response.ok) throw new Error(`${slug} image ${index + 1}: Etsy returned ${response.status}`);
    const buffer = Buffer.from(await response.arrayBuffer());
    const pipeline = () => sharp(buffer).rotate();
    const full = await pipeline().resize({ width: 1200, height: 1500, fit: 'inside', withoutEnlargement: true }).webp({ quality: 82 }).toFile(`public/products/${name}.webp`);
    const small = await pipeline().resize({ width: 640, height: 800, fit: 'inside', withoutEnlargement: true }).webp({ quality: 80 }).toFile(`public/products/${name}-small.webp`);
    images.push({ src: `/products/${name}.webp`, alt: Array.isArray(alt) ? alt[index] : alt, width: full.width, height: full.height, smallWidth: small.width });
  }
  media[slug] = images;
  console.log(slug.padEnd(52), images.map(i => `${i.width}x${i.height}`).join(' '));
}
await writeFile('content/product-media.json', JSON.stringify(media, null, 2) + '\n');
console.log('\nWrote content/product-media.json');
