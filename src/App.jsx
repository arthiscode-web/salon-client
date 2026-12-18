import { useState } from "react";
import Navbar from "./components/Navbar";
import Hero from "./components/Hero";
import Services from "./components/Services";
import BookingForm from "./components/BookingForm";
import { Contact, Footer } from "./components/Contact";
import SmoothScrollManager from "./components/SmoothScrollManager";
import { getLenisInstance } from "./utils/smoothScroll";

export default function App() {
  const [bookingSelection, setBookingSelection] = useState(null);

  function openBooking(serviceId, options = {}) {
    setBookingSelection({ serviceId, ...options });
    const booking = document.getElementById("book");
    booking?.focus({ preventScroll: true });
    const lenis = getLenisInstance();
    if (booking && lenis) lenis.scrollTo(booking, { offset: -88, duration: 0.9 });
    else booking?.scrollIntoView({ block: "start" });
  }

  return (
    <>
      <SmoothScrollManager />
      <a className="skip-link" href="#services">Skip to services</a>
      <Navbar />
      <main>
        <Hero onBook={openBooking} />
        <Services onBook={openBooking} />
        <BookingForm selection={bookingSelection} />
        <Contact />
      </main>
      <Footer />
    </>
  );
}
