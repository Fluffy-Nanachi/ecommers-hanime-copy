import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import supabase from "../supabase-client";
import Navbar from "../components/Navbar";

export default function Products() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchProducts = async () => {
      const { data, error } = await supabase.from("products").select("*");
      if (error) console.error(error);
      else setProducts(data);
      setLoading(false);
    };
    fetchProducts();
  }, []);

  if (loading) return <p className="text-center mt-10">Loading products...</p>;

  // Helper function — checks if a product is NEW
  const isNewProduct = (created_at) => {
    if (!created_at) return false;
    const daysSinceAdded =
      (new Date() - new Date(created_at)) / (1000 * 60 * 60 * 24);
    return daysSinceAdded <= 7; // 7 days = new
  };

  return (
    <div className="relative min-w-screen min-h-screen">
      <Navbar />
      <div className="px-8 py-8 min-h-screen relative">
        <div className="max-w-7xl mx-auto mb-8">
          <h1 className="text-4xl font-bold text-center bg-linear-to-r from-pink-500 via-purple-500 to-blue-500 bg-clip-text text-transparent mb-2 animate-pulse drop-shadow-lg">
            ✨ Anime Merchandise ✨
          </h1>
          <p className="text-center text-gray-600 text-lg drop-shadow-sm">
            Discover Genuine and Authentic Anime Merchandise!
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6 max-w-7xl mx-auto items-start">
          {products.map((product) => (
            <div
              key={product.id}
              className="flex flex-col w-full cursor-pointer transition-all duration-300 hover:shadow-2xl hover:-translate-y-2 border-2 border-black hover:border-pink-400 bg-white/90 backdrop-blur-sm rounded-xl overflow-hidden group h-[460px]"
              onClick={() => navigate(`/products/${product.id}`)}
            >
              {/* PRODUCT IMAGE */}
              <div className="relative h-70 overflow-hidden">
                <img
                  className="h-full w-full object-cover transform group-hover:scale-110 transition-transform duration-500"
                  src={product.image}
                  alt={product.name}
                />

                {/* NEW BADGE */}
                {isNewProduct(product.created_at) && (
                  <span className="absolute top-2 left-2 bg-pink-500 text-white text-xs font-bold px-2 py-1 rounded-md shadow-lg animate-pulse">
                    NEW ✨
                  </span>
                )}
              </div>

              {/* CONTENT */}
              <div className="flex flex-col justify-between flex-grow p-3">
                <div>
                  <h3 className="font-semibold text-sm mb-1 hover:text-pink-600 transition-colors line-clamp-2">
                    {product.name}
                  </h3>

                  <p className="text-pink-600 font-bold text-lg">
                    ₱{product.price}
                  </p>

                  <p className="text-gray-500">Stock: {product.stock}</p>
                </div>

                {/* BUTTON */}
                <button className="mt-3 bg-gradient-to-r from-pink-500 to-purple-500 text-white font-semibold py-2 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                  View Details ✨
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
