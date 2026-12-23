import { useState } from "react";
import { salon } from "../data/salon";
import { goToSlide } from "./Hero";

export function Contact() {
  const [showMap, setShowMap] = useState(false);
  const address = Object.values(salon.address).filter(Boolean).join(", ");
  const query = salon.mapQuery || address;
  const directions = query && `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
  const whatsapp = salon.whatsapp.replace(/\D/g, "");
  return (
    <section id="contact" className="section salon-section salon-split" aria-labelledby="contact-heading">
      <div>
        <p className="eyebrow">Visit us</p>
        <h2 id="contact-heading" className="title">Contact and location</h2>
        <address className="salon-prose">
          <strong>{salon.name}</strong>
          <p>{address || "Street address, city, postal code and country to be confirmed."}</p>
          <p>{salon.phone ? <a href={`tel:${salon.phone.replace(/[^+\d]/g, "")}`}>{salon.phone}</a> : "Phone number to be confirmed."}</p>
          <p>{salon.email ? <a href={`mailto:${salon.email}`}>{salon.email}</a> : "Email address to be confirmed."}</p>
        </address>
        <p className="salon-hours">{salon.hours || "Opening hours to be confirmed."}</p>
        {whatsapp ? <a className="btn ghost" href={`https://wa.me/${whatsapp}`} target="_blank" rel="noreferrer">WhatsApp enquiry</a> : <p>WhatsApp enquiries will be available once the salon number is confirmed.</p>}
      </div>
      <div className="salon-map">
        {directions ? (
          <>
            {showMap ? <iframe title="AURA salon on Google Maps" src={`https://maps.google.com/maps?q=${encodeURIComponent(query)}&output=embed`} referrerPolicy="strict-origin-when-cross-origin" />
              : <button type="button" className="btn ghost" onClick={() => setShowMap(true)}>Load Google Maps</button>}
            <a href={directions} target="_blank" rel="noreferrer">Open in Google Maps</a>
          </>
        ) : <p>The map will appear once the salon location is confirmed.</p>}
      </div>
    </section>
  );
}

export function Footer() {
  return (
    <>
      <footer className="footer">
        <a href="#experience" onClick={(event) => {
          event.preventDefault();
          event.stopPropagation();
          goToSlide(0);
        }} className="footer-brand">AURA</a>
        <nav aria-label="Footer navigation">
          <a href="#services">Services</a><a href="#contact">Contact</a>
        </nav>
        <a href="#book">Make an appointment</a>
        <small>© {new Date().getFullYear()} {salon.name}</small>
      </footer>
      <a className="mobile-booking" href="#book">Book your appointment <span aria-hidden="true">↗</span></a>
    </>
  );
}
