export const mainNav = [
  { label: "Home", href: "/" },
  { label: "How It Works", href: "/how-it-works" },
  { label: "For Customers", href: "/for-customers" },
  { label: "For Businesses", href: "/for-businesses" },
  { label: "Pricing", href: "/pricing" },
  { label: "About Us", href: "/about" },
] as const;

export const cta = {
  join: { label: "Get Your Card", href: "/join" },
  register: { label: "Register Your Business", href: "/register" },
  login: { label: "Business Login", href: "/login" },
} as const;

export const footerNav = [
  {
    title: "Customers",
    links: [
      { label: "For Customers", href: "/for-customers" },
      { label: "Your cards on your phone", href: "/for-customers#wallet" },
      { label: "Discover businesses", href: "/for-customers#discover" },
      { label: "Get Your Card", href: "/join" },
    ],
  },
  {
    title: "Businesses",
    links: [
      { label: "For Businesses", href: "/for-businesses" },
      { label: "Build a programme", href: "/for-businesses#builder" },
      { label: "Pricing", href: "/pricing" },
      { label: "Register Your Business", href: "/register" },
    ],
  },
  {
    title: "PhirSay",
    links: [
      { label: "How It Works", href: "/how-it-works" },
      { label: "About Us", href: "/about" },
      { label: "Contact Us", href: "/contact" },
      { label: "Questions", href: "/#faq" },
    ],
  },
] as const;

export const legalNav = [
  { label: "Privacy Policy", href: "/privacy" },
  { label: "Terms and Conditions", href: "/terms" },
] as const;
