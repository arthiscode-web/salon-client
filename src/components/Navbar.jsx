import { useEffect, useRef, useState } from "react";
import { goToSlide } from "./Hero";

const mobileQuery = "(max-width: 1024px)";
const defaultTargets = {
  home: "experience",
  howItWorks: "experience",
  stages: "services",
  contact: "contact",
  booking: "book",
};

const navigation = [
  { key: "howItWorks", label: "The Journey" },
  { key: "stages", label: "Services" },
  { key: "contact", label: "Contact" },
];

export default function Navbar({ brandName = "AURA", navigationTargets }) {
  const targets = { ...defaultTargets, ...navigationTargets };
  const [mobile, setMobile] = useState(() => window.matchMedia(mobileQuery).matches);
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(() => window.scrollY > 24);
  const menuButton = useRef(null);

  useEffect(() => {
    const media = window.matchMedia(mobileQuery);
    const updateLayout = () => {
      setMobile(media.matches);
      setOpen(false);
    };
    const updateScroll = () => setScrolled(window.scrollY > 24);
    media.addEventListener("change", updateLayout);
    window.addEventListener("scroll", updateScroll, { passive: true });
    return () => {
      media.removeEventListener("change", updateLayout);
      window.removeEventListener("scroll", updateScroll);
    };
  }, []);

  function handleNavigation(event, targetId, sceneIndex = 0) {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const target = document.getElementById(targetId);
    if (!target) {
      event.preventDefault();
      return;
    }

    setOpen(false);
    if (!target.hasAttribute("tabindex")) {
      target.setAttribute("tabindex", "-1");
      target.addEventListener("blur", () => target.removeAttribute("tabindex"), { once: true });
    }
    target.focus({ preventScroll: true });

    // A fragment link alone cannot reset the timeline while this section is pinned.
    if (targetId === "experience") {
      event.preventDefault();
      goToSlide(sceneIndex);
    }
  }

  function handleEscape(event) {
    if (event.key !== "Escape" || !open) return;
    event.preventDefault();
    setOpen(false);
    menuButton.current?.focus();
  }

  const bookingLink = (
    <a key="booking" className="nav-book" href={`#${targets.booking}`}
      onClick={(event) => handleNavigation(event, targets.booking)}>
      Book Now <span aria-hidden="true">↗</span>
    </a>
  );

  return (
    <header className={`nav${scrolled ? " scrolled" : ""}`} onKeyDown={handleEscape}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
      }}>
      <a className="nav-logo" href={`#${targets.home}`} aria-label={`${brandName} home`}
        onClick={(event) => handleNavigation(event, targets.home)}>
        {brandName}
      </a>
      {mobile && bookingLink}
      {mobile && (
        <button className="nav-toggle" ref={menuButton} type="button" aria-label={open ? "Close navigation" : "Open navigation"}
          aria-expanded={open} aria-controls="primary-navigation" onClick={() => setOpen((previous) => !previous)}>
          <span /><span /><span />
        </button>
      )}
      <nav id="primary-navigation" className={`nav-menu${open ? " open" : ""}`} aria-label="Main navigation"
        ref={(menu) => { if (menu) menu.inert = mobile && !open; }}>
        {navigation.map(({ key, label }) => targets[key] ? (
          <a key={key} className="nav-link" href={`#${targets[key]}`}
            onClick={(event) => handleNavigation(event, targets[key], key === "stages" ? 1 : 0)}>{label}</a>
        ) : (
          <span key={key} className="nav-link" role="link" aria-disabled="true" title="Coming soon"
            aria-label={`${label}, coming soon`}>
            {label}<span className="nav-status" aria-hidden="true">Soon</span>
          </span>
        ))}
      </nav>
      {!mobile && bookingLink}
    </header>
  );
}
