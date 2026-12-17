export const BRAND_NAME = "Rae's Data Gh";
export const SUPPORT_EMAIL = "reginaldgideon17@gmail.com";
export const paths = {
  home: "/",
  mtn: "/mtn",
  telecel: "/telecel",
  airtel: "/airtel_tigo",
  status: "/order-status",
  terms: "/terms-of-service",
  privacy: "/privacy-policy",
  about: "/about",
  faq: "/faq",
  feedback: "/feedback",
};

export const networks = [
  {
    key: "mtn",
    name: "MTN",
    title: "MTN Data",
    path: paths.mtn,
    description: "Non-expiry data, ready when you are.",
    label: "No expiry",
    color: "yellow",
    benefits: ["No expiry", "Fast delivery"],
    plans: [[1, 6], [2, 12], [3, 17], [4, 22], [5, 26], [6, 31], [8, 40], [10, 50], [15, 70], [20, 95], [25, 115], [30, 135], [50, 230]],
  },
  {
    key: "telecel",
    name: "Telecel",
    title: "Telecel Data",
    path: paths.telecel,
    description: "Flexible bundles for browsing, work and play.",
    label: "Up to 2 months",
    color: "red",
    benefits: ["Flexible validity", "Fast delivery"],
    plans: [[5, 25], [10, 45], [15, 68], [20, 90], [25, 110], [30, 130], [50, 210]],
  },
  {
    key: "airtel",
    name: "AirtelTigo",
    title: "AirtelTigo Data",
    path: paths.airtel,
    description: "Non-expiry data for every kind of connection.",
    label: "No expiry",
    color: "blue",
    benefits: ["No expiry", "Fast delivery"],
    plans: [[1, 5], [2, 10], [3, 14], [4, 18], [5, 22], [6, 25], [7, 30], [8, 38], [9, 40], [10, 43], [11, 48], [12, 55], [13, 60], [15, 69], [20, 85], [100, 279], ["1 TB", 1499, "Turbonet only"]],
  },
];

export const mainLinks = [
  ["MTN", paths.mtn],
  ["Telecel", paths.telecel],
  ["AirtelTigo", paths.airtel],
  ["Order status", paths.status],
];

export const infoContent = {
  about: {
    title: "About us",
    intro: `${BRAND_NAME} is an online data bundle reseller based in Accra, Ghana, operated by Rea's Tech.`,
    sections: [
      ["Who we are", `${BRAND_NAME} (operated by Rea's Tech) helps customers in Ghana top up MTN, Telecel and AirtelTigo data quickly, without needing to visit an agent or vendor in person.`],
      ["How it works", "Pick a bundle for your network on the site, pay securely by card or mobile money through Paystack, and the data is sent straight to the number you enter — usually within 5 to 30 minutes."],
      ["Why customers choose us", "Straightforward pricing with no hidden charges, fast delivery, and a real person behind support who responds when an order needs attention."],
      ["Get in touch", `For questions, order help or feedback, reach us by WhatsApp, Telegram or email at ${SUPPORT_EMAIL} — see our Feedback & Support page for details.`],
    ],
  },
  faq: {
    title: "Frequently asked questions",
    intro: `Answers to the questions we're asked most about buying data on ${BRAND_NAME}.`,
    sections: [
      ["Which networks can I buy for?", "MTN, Telecel and AirtelTigo data bundles are all available on the site, each with its own page and pricing."],
      ["How long does delivery take?", "Most orders are delivered within 5 to 30 minutes of a successful payment. Occasional delays can happen because of network conditions outside our control."],
      ["How do I pay?", "Payments are processed securely by Paystack. Card and mobile money payment options are shown at checkout — we never see or store your card details."],
      ["What if I enter the wrong number?", "Please double-check the recipient number before paying — bundles are delivered to exactly the number entered. If you notice a mistake right after paying, contact us immediately and we'll try to help before the order is dispatched."],
      ["My order hasn't arrived — what do I do?", "Check your order status using the reference number from your payment confirmation. If it's been longer than 30 minutes, contact support with your reference and we'll look into it."],
      ["Do bundles expire?", "MTN and AirtelTigo bundles listed here do not expire. Telecel bundles are valid for up to two months. Validity is noted on each network's page."],
      ["Is it safe to pay on this site?", "Yes — all payments are handled by Paystack, a licensed payment processor used by businesses across Africa. We do not handle or store your card or mobile money PIN."],
      ["How do I contact support or leave feedback?", "Visit our Feedback & Support page for WhatsApp, Telegram and email contact details."],
    ],
  },
  feedback: {
    title: "Feedback & support",
    intro: "Had an issue with an order, or have a suggestion for us? We'd genuinely like to hear it.",
    sections: [
      ["Report an order issue", "Message us on WhatsApp or Telegram, or email us, with your order reference (shown on your payment confirmation and order status page) and the phone number the bundle was sent to."],
      ["General feedback or suggestions", `We read every message that comes in. If something about the site, pricing or delivery could be better, tell us — email ${SUPPORT_EMAIL} or message us on WhatsApp.`],
      ["How to reach us", "WhatsApp: wa.me/233263870837 · Telegram: t.me/jaydatagh · Email: " + SUPPORT_EMAIL],
      ["Response time", "We aim to reply as quickly as we can, usually within a few hours."],
    ],
  },
};

export const legalContent = {
  terms: {
    title: "Terms of service",
    intro: `Please review these terms before using ${BRAND_NAME}.`,
    sections: [
      ["Services offered", `${BRAND_NAME} provides a platform for customers to purchase mobile data bundles for supported networks in Ghana.`],
      ["Pricing and payment", "Current bundle prices are shown on the website and may change over time. Available payment methods are displayed during checkout. Payment must be confirmed before an order is processed."],
      ["Delivery and availability", "Bundles are typically delivered within 5–30 minutes after successful payment. Occasional delays may happen because of network conditions or circumstances outside our control."],
      ["Your responsibility", "You are responsible for checking the recipient number before completing payment. We cannot be responsible for bundles delivered to an incorrectly entered number."],
      ["Service disclaimer", "We work to keep information accurate and the service available, but uninterrupted access cannot be guaranteed. Network operators and payment providers may occasionally experience delays or outages."],
      ["Changes to these terms", `We may update these terms as the service evolves. Continued use of ${BRAND_NAME} after an update means you accept the revised terms.`],
    ],
  },
  privacy: {
    title: "Privacy policy",
    intro: "Your information is used to provide a safe and reliable service.",
    sections: [
      ["Information we collect", "We collect information needed to provide and improve our service. This may include personal information such as your name, phone number and email address when you buy a bundle or contact support, plus usage information about how you access the website."],
      ["How we use your information", `To provide and maintain ${BRAND_NAME} services, process payments and deliver purchased data bundles, send service updates and support messages, and improve the website and customer experience.`],
      ["When information may be shared", "We may share information with service providers that help us operate, when required by law, or when needed to protect our rights and customers. We do not sell or rent personal information for third-party marketing. If a number cannot receive data yet, we may share it with our data supplier so it can be activated."],
      ["Data retention and your rights", "We retain information only for as long as needed for the purposes described here or to meet legal, accounting and business obligations. You may ask to access, update or delete your personal information, or object to certain processing."],
      ["Security", "We use appropriate technical and operational measures to protect the information entrusted to us. No internet service can promise absolute security, but we continually work to keep our systems and processes safe."],
    ],
  },
};