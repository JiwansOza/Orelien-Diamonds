import "server-only";

const internationalNumber = /^\+[1-9]\d{6,14}$/;

export function getBusinessContact() {
  const email = process.env.ORELIEN_CONTACT_EMAIL?.trim();
  const phone = process.env.ORELIEN_CONTACT_PHONE?.trim();
  const whatsapp = process.env.ORELIEN_CONTACT_WHATSAPP?.trim();
  return {
    email: email && /^[\w.+-]+@[\w.-]+\.[a-z]{2,}$/i.test(email) ? email : undefined,
    phone: phone && internationalNumber.test(phone) ? phone : undefined,
    whatsapp: whatsapp && internationalNumber.test(whatsapp) ? whatsapp : undefined,
    address: process.env.ORELIEN_CONTACT_ADDRESS?.trim(),
  };
}

export function getSocialLinks() {
  const profiles = [
    { label: "Instagram", value: process.env.ORELIEN_INSTAGRAM_URL, domains: ["www.instagram.com", "instagram.com"] },
    { label: "LinkedIn", value: process.env.ORELIEN_LINKEDIN_URL, domains: ["www.linkedin.com", "linkedin.com"] },
  ];
  return profiles.flatMap(({ label, value, domains }) => {
    const url = value ? URL.parse(value) : null;
    return url && url.protocol === "https:" && domains.includes(url.hostname) && !url.username && !url.password && url.pathname !== "/"
      ? [{ label, href: url.href }] : [];
  });
}
