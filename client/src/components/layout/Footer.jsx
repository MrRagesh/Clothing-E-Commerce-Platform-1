import { Link } from 'react-router-dom';
import { FiShoppingBag, FiMail, FiPhone, FiMapPin, FiInstagram, FiTwitter, FiFacebook } from 'react-icons/fi';

export default function Footer() {
  return (
    <footer className="bg-primary text-gray-300 mt-auto">
      <div className="container-custom py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">

          {/* Brand */}
          <div>
            <div className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 bg-accent rounded-lg flex items-center justify-center">
                <FiShoppingBag className="text-white" />
              </div>
              <span className="font-display text-xl text-white font-bold">ThreadCraft</span>
            </div>
            <p className="text-sm leading-relaxed text-gray-400">
              Crafting premium fashion for every occasion. Quality fabrics, timeless designs, delivered to your doorstep.
            </p>
            <div className="flex gap-3 mt-5">
              {[FiInstagram, FiTwitter, FiFacebook].map((Icon, i) => (
                <a key={i} href="#" className="w-9 h-9 bg-white/10 hover:bg-accent rounded-lg flex items-center justify-center transition-colors">
                  <Icon className="text-sm" />
                </a>
              ))}
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-white font-semibold mb-4">Quick Links</h4>
            <ul className="space-y-2.5 text-sm">
              {[
                { to: '/shop',    label: 'Shop All' },
                { to: '/shop?category=men',    label: "Men's" },
                { to: '/shop?category=women',  label: "Women's" },
                { to: '/shop?category=kids',   label: "Kids'" },
                { to: '/shop?trending=true',   label: 'Trending' },
              ].map(link => (
                <li key={link.to}>
                  <Link to={link.to} className="hover:text-accent transition-colors">{link.label}</Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Help */}
          <div>
            <h4 className="text-white font-semibold mb-4">Help</h4>
            <ul className="space-y-2.5 text-sm">
              {[
                { to: '/dashboard', label: 'Track Order' },
                { to: '/contact',   label: 'Returns & Exchange' },
                { to: '/contact',   label: 'Contact Support' },
                { to: '/about',     label: 'About Us' },
                { to: '/contact',   label: 'FAQ' },
              ].map(link => (
                <li key={link.label}>
                  <Link to={link.to} className="hover:text-accent transition-colors">{link.label}</Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="text-white font-semibold mb-4">Contact Us</h4>
            <ul className="space-y-3 text-sm">
              <li className="flex items-start gap-3">
                <FiMapPin className="text-accent mt-0.5 shrink-0" />
                <span>42 Fashion Street, Coimbatore, Tamil Nadu 641001</span>
              </li>
              <li className="flex items-center gap-3">
                <FiPhone className="text-accent shrink-0" />
                <span>+91 98765 43210</span>
              </li>
              <li className="flex items-center gap-3">
                <FiMail className="text-accent shrink-0" />
                <span>support@threadcraft.in</span>
              </li>
            </ul>
            {/* Newsletter */}
            <div className="mt-5">
              <p className="text-xs text-gray-400 mb-2">Subscribe for exclusive deals</p>
              <div className="flex gap-2">
                <input
                  type="email"
                  placeholder="Your email"
                  className="flex-1 bg-white/10 rounded-lg px-3 py-2 text-sm text-white placeholder-gray-500 border border-white/10 focus:outline-none focus:border-accent"
                />
                <button className="bg-accent text-white px-3 py-2 rounded-lg hover:bg-accent-dark transition-colors text-sm">
                  Join
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="border-t border-white/10">
        <div className="container-custom py-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-gray-500">
          <p>© {new Date().getFullYear()} ThreadCraft. All rights reserved.</p>
          <div className="flex gap-4">
            <a href="#" className="hover:text-gray-300 transition-colors">Privacy Policy</a>
            <a href="#" className="hover:text-gray-300 transition-colors">Terms of Service</a>
            <a href="#" className="hover:text-gray-300 transition-colors">Sitemap</a>
          </div>
        </div>
      </div>
    </footer>
  );
}
