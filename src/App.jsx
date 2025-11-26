import { useEffect } from "react";

import "./App.css";
import FeaturedGallery from "./components/FeaturedGallery";
import Footer from "./components/Footer";
import Home from "./components/Home";
import Navbar from "./components/Navbar";

function App() {
  return (
    <div className="h-lvh">
      <Navbar />
      <Home />
      <FeaturedGallery />
      <Footer />
    </div>
  );
}

export default App;
