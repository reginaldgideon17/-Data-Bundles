export const BRAND_NAME = "Rae's Data Gh";
export const SUPPORT_EMAIL = "your-real-address@example.com";
export const paths = {
  home: "/",
  mtn: "/mtn",
  telecel: "/telecel",
  airtel: "/airtel_tigo",
  status: "/order-status",
  terms: "/terms-of-service",
  privacy: "/privacy-policy",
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
      ["When information may be shared", "We may share information with service providers that help us operate, when required by law, or when needed to protect our rights and customers. We do not sell or rent personal information for third-party marketing."],
      ["Data retention and your rights", "We retain information only for as long as needed for the purposes described here or to meet legal, accounting and business obligations. You may ask to access, update or delete your personal information, or object to certain processing."],
      ["Security", "We use appropriate technical and operational measures to protect the information entrusted to us. No internet service can promise absolute security, but we continually work to keep our systems and processes safe."],
    ],
  },
};
