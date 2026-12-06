const sites = ['https://pavitra-premium.vercel.app', 'https://pavitra-control.vercel.app'];

for (const site of sites) {
  const html = await fetch(site).then((response) => response.text());
  const src = html.match(/assets\/index-[^"]+\.js/)?.[0];
  const js = await fetch(`${site}/${src}`).then((response) => response.text());
  console.log(site);
  console.log('js', src, 'bytes', js.length);
  console.log('posthog token baked', js.includes('phc_'));
  console.log('premium copy', js.includes('Pavitra film'));
  console.log('control checkout copy', js.includes('SECURE CHECKOUT'));
  console.log('dashboard', js.includes('dashboard/2463614'));
  console.log('genuine', js.includes('simulated_demonstration') && js.includes('genuine'));
}
