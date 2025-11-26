import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router";
import supabase from "../supabase-client";
import Navbar from "../components/Navbar";
import { useCart } from "../context/CartContext";

export default function ProductDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [product, setProduct] = useState(null);
  const [similarProducts, setSimilarProducts] = useState([]);
  const [quantity, setQuantity] = useState(1);
  const [showImageModal, setShowImageModal] = useState(false);
  const { addToCart } = useCart();

  useEffect(() => {
    const fetchProduct = async () => {
      const { data, error } = await supabase
        .from("products")
        .select("*")
        .eq("id", id)
        .single();
      if (!error) setProduct(data);
    };

    const fetchSimilarProducts = async () => {
      const { data } = await supabase
        .from("products")
        .select("*")
        .neq("id", id)
        .limit(6);

      if (data) setSimilarProducts(data);
    };

    fetchProduct();
    fetchSimilarProducts();
  }, [id]);

  if (!product) return <p className="text-center mt-10">Loading product...</p>;

  const handleAddToCart = () => {
    // ⭐ NO alerts here — all handled in CartContext
    addToCart(product, quantity);
  };

  return (
    <div className="min-h-screen bg-pink-50 relative pb-20">
      <Navbar />

      <div className="max-w-7xl mx-auto px-6 md:px-10 py-10">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-10 items-start">
          {/* IMAGE */}
          <div className="relative group cursor-pointer">
            <img
              src={product.image}
              alt={product.name}
              onClick={() => setShowImageModal(true)}
              className="w-full h-[550px] object-cover rounded-2xl shadow-xl transform transition duration-300 group-hover:scale-[1.02]"
            />
            <span className="absolute bottom-3 right-3 bg-black/60 text-white text-xs px-2 py-1 rounded-lg">
              Click to zoom
            </span>
          </div>

          {/* INFO */}
          <div>
            <h1 className="text-4xl font-bold text-pink-600 drop-shadow-sm">
              {product.name}
            </h1>

            <p className="text-2xl mt-2 font-semibold text-gray-800">
              ₱{product.price.toLocaleString()}
            </p>

            <p className="text-gray-500 mt-1 text-sm">Stock: {product.stock}</p>

            <p className="text-gray-700 mt-5 leading-relaxed">
              {product.description}
            </p>

            {/* Qty + Button */}
            <div className="mt-8 flex items-center gap-4">
              <input
                type="number"
                min="1"
                max={product.stock}
                value={quantity}
                onChange={(e) => setQuantity(Number(e.target.value))}
                className="w-20 border border-pink-300 rounded-lg p-2 text-center focus:ring-2 focus:ring-pink-400"
              />

              <button
                onClick={handleAddToCart}
                className={`px-6 py-3 rounded-full text-white font-semibold bg-gradient-to-r from-pink-500 to-purple-500 shadow-md hover:scale-105 transition ${
                  product.stock === 0 ? "opacity-50 cursor-not-allowed" : ""
                }`}
                disabled={product.stock === 0}
              >
                {product.stock === 0 ? "Out of Stock" : "Add to Cart"}
              </button>
            </div>
          </div>
        </div>

        {/* Similar Products */}
        <div className="mt-20">
          <h2 className="text-2xl font-bold text-pink-500 mb-6">
            You may also like ✨
          </h2>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-5">
            {similarProducts.map((s) => (
              <div
                key={s.id}
                onClick={() => navigate(`/products/${s.id}`)}
                className="cursor-pointer bg-white rounded-xl shadow hover:shadow-xl transition p-3 group"
              >
                <img
                  src={s.image}
                  className="h-32 w-full object-cover rounded-lg group-hover:scale-105 transition"
                />
                <p className="mt-2 text-sm font-semibold line-clamp-2">
                  {s.name}
                </p>
                <p className="text-pink-600 font-bold mt-1 text-sm">
                  ₱{s.price}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* IMAGE ZOOM MODAL */}
      {showImageModal && (
        <div
          className="fixed inset-0 bg-black/80 flex items-center justify-center z-50"
          onClick={() => setShowImageModal(false)}
        >
          <img
            src={product.image}
            className="max-h-[90vh] max-w-[90vw] rounded-xl shadow-2xl"
          />
        </div>
      )}
    </div>
  );
}
