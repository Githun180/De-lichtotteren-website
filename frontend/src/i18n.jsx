import React, { createContext, useContext, useState, useEffect } from "react";

const translations = {
  nl: {
    nav: { menu: "Menu", story: "Verhaal", gallery: "Galerij", events: "Groepen", reserve: "Reserveer", admin: "Admin" },
    hero: {
      eyebrow: "Sinds de Lichttoren",
      title: "Proef en beleef\nons eerbetoon\naan deze\nbijzondere plek.",
      sub: "Een grand café in het hart van Eindhoven, gevestigd in de iconische voormalige Philips-gloeilampenfabriek.",
      cta: "Reserveer een tafel",
      secondary: "Bekijk het menu",
    },
    story: {
      eyebrow: "Ons verhaal",
      title: "Een eerbetoon aan de Lichttoren.",
      body1: "In 1909 werd de Lichttoren gebouwd als de allereerste fabriek voor gloeilampen van Philips. Vandaag de dag is dit historische industriële monument het thuis van Grand Café de Lichttoren — een plek waar erfgoed, gastronomie en het bruisende leven van Eindhoven samenkomen.",
      body2: "Onze keuken combineert klassiek café-favorieten met seizoensgebonden creaties — van zorgvuldig gegrilde Uruguayan grain-fed steak tot een verse vegan oesterzwamburger. Elk gerecht is een viering van vakmanschap.",
    },
    menu: {
      eyebrow: "À la carte",
      title: "Het Menu.",
      lunchHours: "Lunch geserveerd 12.00 — 15.00",
      categories: {
        lunch_classics: "Lunch Classics",
        flatbreads: "Flatbreads",
        burgers: "Burgers",
        salads: "Salades",
        grill: "Van de Grill",
        sides: "Bijgerechten",
        kids: "Kindermenu",
        three_course: "3-Gangen Keuzemenu",
      },
      twoCourse: "Uitgebreid lunchen? Kies voor het 2-gangen lunchmenu — €21.50 p.p.",
      threeCoursePrice: "3 gangen — €39.50 p.p.",
      allergyNote: "Allergie of dieetwens? Laat het ons weten.",
      vLegend: "(V) Vegetarisch · (VG) Vegan",
    },
    reserve: {
      eyebrow: "Reservering",
      title: "Boek uw tafel.",
      sub: "Bevestiging volgt per e-mail. Voor groepen vanaf 10 personen, gebruik ons groepsformulier.",
      name: "Naam", email: "E-mail", phone: "Telefoon", date: "Datum", time: "Tijd", party: "Aantal gasten",
      occasion: "Gelegenheid (optioneel)", requests: "Bijzondere verzoeken (optioneel)",
      submit: "Bevestig reservering",
      success: "Bedankt! Uw reservering is ontvangen. U krijgt zo een bevestiging per e-mail.",
      error: "Er ging iets mis. Probeer het opnieuw of bel ons.",
    },
    events: {
      eyebrow: "Groepen & Events",
      title: "Privédiners, bedrijfsevents & feesten.",
      sub: "Vier uw bijzondere moment in onze historische ruimtes. Vertel ons over uw event.",
      name: "Naam", email: "E-mail", phone: "Telefoon",
      eventType: "Soort event", partySize: "Aantal gasten", preferredDate: "Gewenste datum (optioneel)",
      message: "Vertel ons over uw event",
      submit: "Verstuur aanvraag",
      success: "Bedankt voor uw aanvraag — we nemen binnen 24 uur contact op.",
    },
    footer: {
      tagline: "Proef en beleef ons eerbetoon aan deze bijzondere plek.",
      hours: "Openingstijden",
      location: "Locatie",
      contact: "Contact",
      addressLine: "Lichttoren 6, 5611 BJ Eindhoven",
      rights: "© 2026 Grand Café de Lichttoren. Alle rechten voorbehouden.",
    },
    days: { sun: "Zo", mon: "Ma", tue: "Di", wed: "Wo", thu: "Do", fri: "Vr", sat: "Za" },
    common: { loading: "Laden…", language: "Taal" },
    banner: {
      eyebrow: "Feestmenu",
      message: "3-gangen Kerstmenu nu te boeken — €39.50 p.p.",
      cta: "Reserveer",
    },
    mobileBar: {
      eyebrow: "Direct boeken",
      sub: "Reserveer uw tafel",
      cta: "Reserveer",
    },
  },
  en: {
    nav: { menu: "Menu", story: "Story", gallery: "Gallery", events: "Events", reserve: "Reserve", admin: "Admin" },
    hero: {
      eyebrow: "Inside the Lichttoren",
      title: "Taste and experience\nour tribute\nto this\nremarkable place.",
      sub: "A grand café in the heart of Eindhoven, set inside the iconic former Philips lightbulb factory.",
      cta: "Book a table",
      secondary: "Explore the menu",
    },
    story: {
      eyebrow: "Our story",
      title: "A tribute to the Light Tower.",
      body1: "Built in 1909 as Philips' very first lightbulb factory, the Lichttoren is one of Eindhoven's most beloved industrial monuments. Today, it's home to Grand Café de Lichttoren — where heritage, gastronomy, and the city's vibrant pulse come together.",
      body2: "Our kitchen blends classic café favourites with seasonal creations — from carefully grilled Uruguayan grain-fed steak to a fresh vegan oyster mushroom burger. Every dish is a celebration of craft.",
    },
    menu: {
      eyebrow: "À la carte",
      title: "The Menu.",
      lunchHours: "Lunch served 12:00 — 15:00",
      categories: {
        lunch_classics: "Lunch Classics",
        flatbreads: "Flatbreads",
        burgers: "Burgers",
        salads: "Salads",
        grill: "From the Grill",
        sides: "Sides",
        kids: "Kids Menu",
        three_course: "3-Course Menu",
      },
      twoCourse: "Extended lunch? Try our 2-course lunch — €21.50 p.p.",
      threeCoursePrice: "3 courses — €39.50 p.p.",
      allergyNote: "Allergy or dietary preference? Let us know.",
      vLegend: "(V) Vegetarian · (VG) Vegan",
    },
    reserve: {
      eyebrow: "Reservation",
      title: "Book your table.",
      sub: "Confirmation will be sent by email. For groups of 10+, please use our group form.",
      name: "Name", email: "Email", phone: "Phone", date: "Date", time: "Time", party: "Party size",
      occasion: "Occasion (optional)", requests: "Special requests (optional)",
      submit: "Confirm reservation",
      success: "Thank you! Your reservation has been received. You'll get an email confirmation shortly.",
      error: "Something went wrong. Please try again or call us.",
    },
    events: {
      eyebrow: "Groups & Events",
      title: "Private dinners, corporate events & celebrations.",
      sub: "Celebrate your moment in our historic spaces. Tell us about your event.",
      name: "Name", email: "Email", phone: "Phone",
      eventType: "Event type", partySize: "Party size", preferredDate: "Preferred date (optional)",
      message: "Tell us about your event",
      submit: "Send inquiry",
      success: "Thanks for your inquiry — we'll be in touch within 24 hours.",
    },
    footer: {
      tagline: "Taste and experience our tribute to this remarkable place.",
      hours: "Opening Hours",
      location: "Location",
      contact: "Contact",
      addressLine: "Lichttoren 6, 5611 BJ Eindhoven",
      rights: "© 2026 Grand Café de Lichttoren. All rights reserved.",
    },
    days: { sun: "Sun", mon: "Mon", tue: "Tue", wed: "Wed", thu: "Thu", fri: "Fri", sat: "Sat" },
    common: { loading: "Loading…", language: "Language" },
    banner: {
      eyebrow: "Festive Menu",
      message: "Book our 3-course Christmas menu — €39.50 p.p.",
      cta: "Reserve",
    },
    mobileBar: {
      eyebrow: "Book instantly",
      sub: "Reserve your table",
      cta: "Book",
    },
  },
};

const I18nCtx = createContext(null);

export function I18nProvider({ children }) {
  const [lang, setLang] = useState(() => localStorage.getItem("lt_lang") || "nl");
  useEffect(() => { localStorage.setItem("lt_lang", lang); document.documentElement.lang = lang; }, [lang]);
  const t = translations[lang];
  return (
    <I18nCtx.Provider value={{ lang, setLang, t, toggle: () => setLang((l) => (l === "nl" ? "en" : "nl")) }}>
      {children}
    </I18nCtx.Provider>
  );
}

export const useI18n = () => useContext(I18nCtx);
