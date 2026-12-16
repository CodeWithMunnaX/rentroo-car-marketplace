import React from "react";
import { Link } from "react-router-dom";
import { assets } from "../assets/data";

const columns = [
  {
    title: "RENTROO",
    links: [["Rent a car", "/listing"], ["Buy a car", "/listing?mode=buy"], ["For agencies", "/partners"], ["About", "/about"], ["Blog", "/blog"]],
  },
  {
    title: "SUPPORT",
    links: [["Help Center", "/help"], ["Driving safely", "/safety"], ["Cancellations", "/cancellation"], ["Contact", "/contact"], ["Accessibility", "/accessibility"]],
  },
];

const Footer = () => {
  return (
    <footer className="pt-16 w-full text-gray-500 bg-gradient-to-b from-white to-primaryOne border-t-1 border-slate-900/5">
      <div className="max-padd-container">
        <div className="flex flex-wrap justify-between gap-12 md:gap-6">
          <div className="max-w-80">
            {/* Logo */}
            <Link to={"/"} className="inline-block">
              <img src={assets.logoImg} alt="logoImg" width={88} className="h-7" />
              <span className="text-textColor uppercase text-xs font-extrabold tracking-[6px] relative bottom-1">
                Rentroo
              </span>
            </Link>
            <p className="text-sm pt-3">
              A marketplace where local agencies list self-drive cars for rent and used cars for sale.
            </p>
          </div>

          {columns.map((col) => (
            <div key={col.title}>
              <h4 className="text-black text-sm tracking-[2px]">{col.title}</h4>
              <ul className="mt-3 flex flex-col gap-2 text-sm">
                {col.links.map(([label, to]) => (
                  <li key={to}>
                    <Link to={to} className="hover:text-solid transition">{label}</Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}

          <div className="max-w-72">
            <h4 className="text-black text-sm tracking-[2px]">PAYMENTS</h4>
            <p className="mt-3 text-sm">
              Online payments are handled by Razorpay. On this demo, Razorpay runs in test mode, so no real money is charged.
            </p>
          </div>
        </div>
        <hr className="border-gray-300 mt-8" />
        <div className="flex flex-col md:flex-row gap-2 items-center justify-between py-5">
          <p>
            © {new Date().getFullYear()} <Link to="/" className="hover:text-solid">Rentroo</Link>. All rights reserved.
          </p>
          <ul className="flex items-center gap-4 text-sm">
            <li><Link to="/privacy" className="hover:text-solid">Privacy</Link></li>
            <li><Link to="/terms" className="hover:text-solid">Terms</Link></li>
            <li><Link to="/sitemap" className="hover:text-solid">Sitemap</Link></li>
            <li><Link to="/credits" className="hover:text-solid">Photo credits</Link></li>
          </ul>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
