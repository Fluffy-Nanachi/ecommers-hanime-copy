import React, { useEffect, useState } from "react";
import supabase from "../supabase-client";

const CLOUDINARY_BASE = "https://res.cloudinary.com/dgtqkxsnp/image/upload/";

function FeaturedGallery() {
  const [slides, setSlides] = useState([]);
  const [scrollPosition, setScrollPosition] = useState(0);
  const [paused, setPaused] = useState(false);
  const [loading, setLoading] = useState(true);

  // Fetch product images
  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const { data, error } = await supabase
          .from("products")
          .select("id, image"); // Use correct column name

        if (error) throw error;

        if (!data || data.length === 0) {
          setSlides([]);
          return;
        }

        const urls = data
          .map((item) =>
            item.image
              ? item.image.startsWith("http")
                ? item.image
                : CLOUDINARY_BASE + item.image
              : null
          )
          .filter(Boolean); // remove null or empty

        setSlides(urls);
      } catch (err) {
        console.error("Error fetching products:", err);
        setSlides([]);
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, []);

  // Infinite scroll
  useEffect(() => {
    if (paused || slides.length === 0) return;

    const scrollSpeed = 0.5;
    let animationFrame;

    const animate = () => {
      setScrollPosition((prev) => prev + scrollSpeed);
      animationFrame = requestAnimationFrame(animate);
    };

    animationFrame = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(animationFrame);
  }, [paused, slides]);

  if (loading)
    return <p className="text-center text-white mt-10">Loading gallery...</p>;
  if (slides.length === 0)
    return <p className="text-center text-white mt-10">No products found</p>;

  return (
    <div className="w-full overflow-hidden my-14 bg-gradient-to-b  py-16">
      <h2 className="text-4xl font-bold text-center text-white mb-12">
        Featured Gallery
      </h2>

      <div
        className="relative overflow-hidden"
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
      >
        <div
          className="flex gap-6"
          style={{
            transform: `translateX(-${
              scrollPosition % (slides.length * 380)
            }px)`,
            willChange: "transform",
          }}
        >
          {[...slides, ...slides, ...slides].map((src, i) => (
            <div
              key={i}
              className="relative flex-shrink-0 w-[350px] h-[400px] bg-gray-800 rounded-2xl overflow-hidden"
            >
              <img
                src={src || "https://via.placeholder.com/350x400?text=No+Image"}
                alt={`Gallery ${i + 1}`}
                className="w-full h-full object-cover object-top hover:scale-105 transition-transform duration-300"
              />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default FeaturedGallery;
