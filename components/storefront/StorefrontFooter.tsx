import Link from "next/link";

const groups = [
  { title: "EXPLORE", links: [["New arrivals", "/products?filter=new"], ["Best sellers", "/products?filter=best"], ["Men", "/category/men"], ["Women", "/category/women"], ["Kids", "/category/kids"]] },
  { title: "CUSTOMER CARE", links: [["My account", "/account"], ["My orders", "/account/orders"], ["Wishlist", "/account/favorites"], ["Shipping & returns", "/account/support"]] },
  { title: "RKFASHION", links: [["Our story", "/about"], ["Sell with us", "/for-vendors"], ["Contact", "/contact"], ["Privacy policy", "/privacy"]] }
];

export default function StorefrontFooter() {
  return (
    <footer className="mt-20 bg-[#24231f] text-[#e9e5dc]">
      <div className="mx-auto grid max-w-[1440px] gap-12 px-6 py-16 sm:px-10 md:grid-cols-[1.4fr_1fr_1fr_1fr] lg:px-14">
        <div>
          <Link href="/" className="font-serif text-3xl tracking-tight text-white">RK<span className="text-[#c4a77d]">.</span></Link>
          <p className="mt-4 max-w-xs text-sm leading-7 text-[#b8b2a8]">Thoughtfully selected fashion for every expression, every occasion and every day.</p>
          <p className="mt-7 text-[10px] tracking-[.24em] text-[#c4a77d]">STYLE, WITH INTENTION.</p>
        </div>
        {groups.map(group => <div key={group.title}>
          <h2 className="mb-5 text-[10px] font-semibold tracking-[.2em] text-[#c4a77d]">{group.title}</h2>
          <ul className="space-y-3">{group.links.map(([label, href]) => <li key={href}><Link href={href} className="text-sm text-[#d0cbc2] transition hover:text-white">{label}</Link></li>)}</ul>
        </div>)}
      </div>
      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-[1440px] flex-col gap-3 px-6 py-5 text-[11px] text-[#a9a399] sm:flex-row sm:items-center sm:justify-between sm:px-10 lg:px-14">
          <span>© {new Date().getFullYear()} RKFashion House. All rights reserved.</span>
          <span>Made for the way you move.</span>
          <span>Secure payments · Customer support</span>
        </div>
      </div>
    </footer>
  );
}
