import React from "react";
import Header from "../components/Header";
import Hero from "../components/Hero";
import Story from "../components/Story";
import MenuSection from "../components/MenuSection";
import ReservationForm from "../components/ReservationForm";
import Gallery from "../components/Gallery";
import GroupEvents from "../components/GroupEvents";
import Footer from "../components/Footer";

export default function Home() {
  return (
    <div data-testid="home-page" className="bg-charcoal text-white">
      <Header />
      <main>
        <Hero />
        <Story />
        <MenuSection />
        <Gallery />
        <ReservationForm />
        <GroupEvents />
      </main>
      <Footer />
    </div>
  );
}
