import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useProductStore } from '../store/useProductStore';
import { useCartStore } from '../store/useCartStore';
import { trackAddToCart } from '../services/analytics';
import { purifierImg } from '../assets/productAssets';
import toast from 'react-hot-toast';

const features = [
  { title: 'Plant-based', text: 'Made from biodegradable PLA.' },
  { title: 'Health first', text: 'Removes PM2.5, pollen, dust, and smoke.' },
  { title: 'Fair price', text: 'Premium filtration without a premium markup.' },
  { title: 'Modular', text: 'Replace a part. Keep the purifier.' },
];

const steps = [
  { n: '1', title: 'Twist and lift', text: 'Open the top cover with a gentle twist.' },
  { n: '2', title: 'Pull out', text: 'Remove the module you want to replace.' },
  { n: '3', title: 'Swap and close', text: 'Insert the new module and close it.' },
  { n: '4', title: 'Recycle', text: 'Return the old module for circular credit.' },
];

function calm(value: string) {
  const lower = value.trim().toLowerCase().replace(/\.$/, '');
  return lower.charAt(0).toUpperCase() + lower.slice(1);
}

export const PremiumHome: React.FC = () => {
  const { cms, products, reviews, faqs } = useProductStore();
  const { addToCart } = useCartStore();
  const [videoOpen, setVideoOpen] = useState(false);
  const [openFaq, setOpenFaq] = useState<string | null>(faqs[0]?.id || null);
  const main = products.find((p) => p.id === 'prod-001') || products[0];
  const modules = products.filter((p) => p.isPublished && p.id !== main.id).slice(0, 4);

  const add = (product: typeof main) => {
    addToCart(product, 1);
    trackAddToCart(product, 1);
    toast.success(`${product.name} added to bag`);
  };

  return (
    <main className="bg-white text-[#1d1d1f]">
      <section className="px-6 pt-16 pb-10 text-center">
        <h1 className="text-5xl sm:text-6xl font-semibold tracking-tight">
          {calm(cms.heroTitleLine1)}. {calm(cms.heroTitleLine2)}
        </h1>
        <p className="mt-4 text-xl text-[#86868b]">
          {calm(cms.heroTitleHighlight)}. Affordable, upgradeable, planet-friendly.
        </p>
        <p className="mt-3 text-sm text-[#86868b]">From ₹{main.price.toLocaleString('en-IN')}</p>
        <div className="mt-6 flex items-center justify-center gap-6">
          <Link to="/products" className="ab-buy">Buy</Link>
          <button onClick={() => setVideoOpen(true)} className="ab-link">Watch the film</button>
        </div>
        <Link to={`/product/${main.id}`} aria-label={`View ${main.name}`}>
          <img
            src={purifierImg}
            alt={main.name}
            className="mx-auto mt-10 w-full max-w-md object-contain"
          />
        </Link>
      </section>

      <section className="bg-[#f5f5f7] px-6 py-24">
        <div className="max-w-5xl mx-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">
          {features.map((item) => (
            <div key={item.title}>
              <h2 className="text-2xl font-semibold">{item.title}</h2>
              <p className="mt-2 text-sm text-[#86868b]">{item.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="px-6 py-24">
        <div className="max-w-3xl mx-auto text-center">
          <h2 className="text-4xl sm:text-5xl font-semibold tracking-tight">Four steps. No tools.</h2>
          <p className="mt-3 text-[#86868b]">Designed so anyone can swap a module.</p>
        </div>
        <ol className="max-w-5xl mx-auto mt-14 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {steps.map((step) => (
            <li key={step.n}>
              <p className="text-[#86868b] text-sm">{step.n}</p>
              <h3 className="mt-2 text-xl font-semibold">{step.title}</h3>
              <p className="mt-2 text-sm text-[#86868b]">{step.text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="bg-[#f5f5f7] px-6 py-24 text-center">
        <h2 className="text-4xl sm:text-5xl font-semibold tracking-tight">Circular. Zero waste.</h2>
        <p className="mt-4 text-[#86868b] max-w-xl mx-auto">
          Traditional purifiers add 4.5 million kg of non-recyclable plastic to landfills every year. This one is built to be repaired.
        </p>
        <p className="mt-8 text-3xl font-semibold">{cms.carbonSavedKg.toLocaleString()} kg</p>
        <p className="text-sm text-[#86868b]">CO₂ emissions prevented</p>
      </section>

      <section className="px-6 py-24">
        <div className="max-w-5xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <Link to={`/product/${main.id}`} aria-label={`View ${main.name}`}>
            <img src={purifierImg} alt={main.name} className="w-full max-w-sm mx-auto object-contain" />
          </Link>
          <div>
            <Link to={`/product/${main.id}`}>
              <h2 className="text-4xl font-semibold tracking-tight">{main.name}</h2>
            </Link>
            <p className="mt-3 text-[#86868b]">{main.tagline}</p>
            <p className="mt-6 text-2xl">₹{main.price.toLocaleString('en-IN')}</p>
            <div className="mt-6 flex gap-4">
              <button onClick={() => add(main)} className="ab-buy">Add to Bag</button>
              <Link to={`/product/${main.id}`} className="ab-link self-center">Learn more</Link>
            </div>
          </div>
        </div>
      </section>

      {modules.length > 0 && (
        <section className="bg-[#f5f5f7] px-6 py-24">
          <div className="max-w-5xl mx-auto">
            <h2 className="text-4xl font-semibold tracking-tight text-center">Replace one piece.</h2>
            <div className="mt-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
              {modules.map((product) => (
                <div key={product.id} className="text-center">
                  <Link to={`/product/${product.id}`} className="block">
                    <img src={product.coverImage || '/pavitra_purifier.png'} alt={product.name} className="h-36 mx-auto object-contain" />
                    <h3 className="mt-4 text-base font-semibold">{product.name}</h3>
                    <p className="text-sm text-[#86868b]">₹{product.price.toLocaleString('en-IN')}</p>
                  </Link>
                  <button onClick={() => add(product)} className="ab-link mt-2">Add to Bag</button>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      <section className="px-6 py-24">
        <h2 className="text-4xl font-semibold tracking-tight text-center">What owners say</h2>
        <div className="max-w-5xl mx-auto mt-12 grid grid-cols-1 md:grid-cols-3 gap-6">
          {reviews.slice(0, 3).map((review) => (
            <figure key={review.id} className="bg-[#f5f5f7] rounded-2xl p-6">
              <p className="text-sm">{review.comment}</p>
              <figcaption className="mt-4 text-xs text-[#86868b]">{review.authorName}</figcaption>
            </figure>
          ))}
        </div>
      </section>

      <section className="bg-[#f5f5f7] px-6 py-24">
        <div className="max-w-2xl mx-auto">
          <h2 className="text-4xl font-semibold tracking-tight text-center">Questions</h2>
          <div className="mt-10 divide-y divide-[#d2d2d7]">
            {faqs.slice(0, 5).map((faq) => (
              <div key={faq.id}>
                <button
                  onClick={() => setOpenFaq(openFaq === faq.id ? null : faq.id)}
                  className="w-full text-left py-4 text-base font-medium"
                >
                  {faq.question}
                </button>
                {openFaq === faq.id && <p className="pb-4 text-sm text-[#86868b]">{faq.answer}</p>}
              </div>
            ))}
          </div>
        </div>
      </section>

      {videoOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-3xl rounded-2xl p-4">
            <div className="flex justify-end">
              <button onClick={() => setVideoOpen(false)} className="text-sm text-[#0071e3]">Close</button>
            </div>
            <div className="aspect-video mt-2">
              <iframe
                className="w-full h-full"
                src="https://www.youtube.com/embed/U9x9-w-o8iM?autoplay=1"
                title="Pavitra film"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            </div>
          </div>
        </div>
      )}
    </main>
  );
};
