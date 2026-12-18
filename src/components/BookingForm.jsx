import { useEffect, useState } from "react";
import { serviceScenes as scenes } from "../data/scenes";
import { bridalPackages, salon } from "../data/salon";

const emptyForm = { name: "", contact: "", service: "hair", preferred_date: "", preferred_time: "", packageId: "", atHome: false, notes: "" };

function localDate() {
  const now = new Date();
  return new Date(now.getTime() - now.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
}

export default function BookingForm({ selection }) {
  const [form, setForm] = useState(emptyForm);
  const [previewed, setPreviewed] = useState(false);

  useEffect(() => {
    if (!selection) return;
    setForm((previous) => ({
      ...previous,
      service: selection.serviceId || previous.service,
      packageId: selection.packageId || "",
      atHome: Boolean(selection.atHome),
    }));
    setPreviewed(false);
  }, [selection]);

  function change(event) {
    const { name, value, checked, type } = event.target;
    event.target.setCustomValidity("");
    setPreviewed(false);
    setForm((previous) => ({
      ...previous,
      ...(name === "service" ? { packageId: "" } : {}),
      [name]: type === "checkbox" ? checked : value,
    }));
  }

  function submit(event) {
    event.preventDefault();
    const { name, contact, preferred_date, preferred_time } = event.currentTarget.elements;
    const digits = contact.value.replace(/\D/g, "");
    name.setCustomValidity(name.value.trim() ? "" : "Enter your full name.");
    contact.setCustomValidity(/^[+\d\s().-]+$/.test(contact.value) && digits.length >= 7 && digits.length <= 15
      ? "" : "Enter a valid phone number, including the country code if needed.");
    preferred_time.setCustomValidity(new Date(`${preferred_date.value}T${preferred_time.value}`) > new Date()
      ? "" : "Choose a date and time in the future.");
    if (event.currentTarget.reportValidity()) setPreviewed(true);
    // Clear custom errors after reporting so a change to either date or time can be submitted.
    preferred_time.setCustomValidity("");
  }

  const packageName = bridalPackages.find(({ id }) => id === form.packageId)?.name;
  const serviceName = scenes.find(({ id }) => id === form.service)?.title;
  const number = salon.whatsapp.replace(/\D/g, "");
  const message = [
    `Hello AURA, I’d like to enquire about ${serviceName}${packageName ? ` — ${packageName}` : ""}.`,
    `Name: ${form.name.trim()}`,
    `Phone: ${form.contact.trim()}`,
    `Preferred appointment: ${form.preferred_date} at ${form.preferred_time}`,
    `Location: ${form.atHome ? "At home" : "Salon"}`,
    form.notes.trim(),
  ].filter(Boolean).join("\n");

  return (
    <section id="book" className="section booking-section" tabIndex={-1} aria-labelledby="booking-heading">
      <figure className="booking-portrait" aria-hidden="true"><img src="/assets/models/bridal.png" alt="" loading="lazy" decoding="async" onError={(event) => { event.currentTarget.hidden = true; }} /></figure>
      <div className="booking-copy">
        <p className="eyebrow">A moment for you</p>
        <h2 id="booking-heading" className="title">Book an appointment</h2>
        <p className="booking-intro">Tell us which service you’d like and when you’re available.</p>
        <p className="booking-demo-note">{number ? "Preview your details before sending your enquiry on WhatsApp. The salon will confirm availability." : "This form previews your enquiry. Online submissions are unavailable until the salon contact details are confirmed."}</p>
      </div>
      <form onSubmit={submit} className="form booking-form">
        <label>Full name<input name="name" autoComplete="name" value={form.name} onChange={change} maxLength={100} required /></label>
        <label>Phone number<input name="contact" type="tel" autoComplete="tel" value={form.contact} onChange={change} maxLength={32} required /></label>
        <label className="booking-wide">Service<select name="service" value={form.service} onChange={change} required>
          {scenes.map((scene) => <option key={scene.id} value={scene.id}>{scene.title}</option>)}
        </select></label>
        {form.service === "bridal" && <label className="booking-wide">Bridal package<select name="packageId" value={form.packageId} onChange={change}>
          <option value="">No preference</option>
          {bridalPackages.map(({ id, name }) => <option key={id} value={id}>{name}</option>)}
        </select></label>}
        <label>Preferred date<input name="preferred_date" type="date" min={localDate()} value={form.preferred_date} onChange={change} required /></label>
        <label>Preferred time<input name="preferred_time" type="time" value={form.preferred_time} onChange={change} required /></label>
        <label className="booking-wide booking-checkbox"><input name="atHome" type="checkbox" checked={form.atHome} onChange={change} /> Request Salon at Home</label>
        <label className="booking-wide">Notes (optional)<textarea name="notes" value={form.notes} onChange={change} maxLength={600} placeholder={form.atHome ? "Tell us your area and any requirements" : "Tell us about any special requirements"} /></label>
        <button className="btn booking-wide" type="submit">Preview appointment request</button>
        {previewed && <div className="booking-feedback booking-wide">
          <p role="status">{serviceName}{packageName ? ` · ${packageName}` : ""} · {form.preferred_date} at {form.preferred_time}. Your request has not been sent.</p>
          {number && <a className="btn ghost" href={`https://wa.me/${number}?text=${encodeURIComponent(message)}`} target="_blank" rel="noreferrer">Continue to WhatsApp</a>}
        </div>}
      </form>
    </section>
  );
}
