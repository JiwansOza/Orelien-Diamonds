import { getBusinessContact } from "@/lib/business-contact";

export function BusinessContact() {
  const { email, phone, whatsapp, address } = getBusinessContact();
  const hasChannel = email || phone || whatsapp;
  return (
    <>
      {hasChannel ? <ul className="business-contact-links">
        {email && <li><a className="text-link" href={`mailto:${email}`}>Email <span>{email}</span></a></li>}
        {phone && <li><a className="text-link" href={`tel:${phone}`}>Call <span className="numeric">{phone}</span></a></li>}
        {whatsapp && <li><a className="text-link" href={`https://wa.me/${whatsapp.slice(1)}`}>Message us on WhatsApp</a></li>}
      </ul> : <p>Direct contact details will be published once approved.</p>}
      {address && <address className="business-address">{address}</address>}
    </>
  );
}
