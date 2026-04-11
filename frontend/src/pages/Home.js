import React from "react";

import Hero from "../components/Hero";
import MarketTicker from "../components/MarketTicker";
import Features from "../components/Features";
import HowItWorks from "../components/HowItWorks";

import FinalCTA from "../components/FinalCTA";

function Home() {
  return (
    <div>
      <Hero />
      <MarketTicker />
      <Features />
      <HowItWorks />
      
      <FinalCTA />
    </div>
  );
}

export default Home;