export type Faq = { question: string; answer: string };

export const faqs: Faq[] = [
  {
    question: "Do I need to download an app?",
    answer:
      "No. You scan the QR code with your phone camera and sign up on a simple web page. Your card opens right there, and you can add it to your home screen so it’s one tap away.",
  },
  {
    question: "Is PhirSay free for customers?",
    answer:
      "Yes. Customers register for free and collect stamps for free. Businesses pay for their own loyalty programme.",
  },
  {
    question: "What do I need to register?",
    answer:
      "Your name, your mobile number and a 4-digit PIN you choose. You can add your birthday if you’d like birthday treats. You do this once. After that, just show your card and the staff scan it.",
  },
  {
    question: "Do I need a separate account for every business?",
    answer:
      "No. You register once. Each business runs its own programme with its own stamps and rewards, so you get a separate loyalty card for each one. Your number and PIN open all of them.",
  },
  {
    question: "How do I check my stamps and rewards?",
    answer:
      "Open your card on your phone. It shows the stamps you’ve collected, any reward that’s ready and how many visits are left until the next one.",
  },
  {
    question: "Can I collect stamps from different businesses on the same day?",
    answer:
      "Yes. If you have coffee at one participating café in the morning and visit another in the evening, you can earn a stamp at each, as long as both visits are eligible.",
  },
  {
    question: "Can I collect multiple stamps from the same business on the same day?",
    answer:
      "No. You can earn a maximum of one stamp per business per calendar day. You can earn your next stamp there from the following day.",
  },
  {
    question: "How do I redeem my reward?",
    answer:
      "When your card is full, show it at the business that issued it. A staff member scans it, confirms the reward, and it’s yours to enjoy.",
  },
  {
    question: "Can any business join PhirSay?",
    answer:
      "PhirSay is made for local businesses that see customers again and again: cafés, restaurants, bakeries, dessert shops, juice bars, salons, retail stores and more. We review every registration before a business goes live.",
  },
  {
    question: "Can businesses create their own rewards?",
    answer:
      "Yes. Each business decides how many stamps its programme needs and what the customer receives at the end, such as a free coffee after five eligible visits.",
  },
  {
    question: "Do stamps collected at one business count towards another business?",
    answer:
      "No. Stamps and rewards belong to the business where you earned them. They can’t be moved, combined or redeemed anywhere else.",
  },
];

/** The questions customers ask about using PhirSay. */
export const customerFaqs = faqs.slice(0, 8);

export const pricingFaqs: Faq[] = [
  {
    question: "How does the 14-day free trial work?",
    answer:
      "Register your business and choose a password. We review it, and your 14 days start when we approve it, not before. No credit card is required.",
  },
  {
    question: "What does annual billing save me?",
    answer:
      "Two months. You pay for ten months and get twelve. The full amount is billed once a year, and each plan shows that total next to the monthly equivalent.",
  },
  {
    question: "What is the one-time setup fee?",
    answer:
      "Setup is charged once, separately from your plan. It has a base fee plus an amount per branch, both shown on each plan.",
  },
  {
    question: "Can I cancel?",
    answer: "Yes. Nothing renews by itself. You pay for each month or year when you’re ready, so to stop, just don’t pay the next invoice.",
  },
];
