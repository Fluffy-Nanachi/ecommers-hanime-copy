import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import supabase from "../supabase-client";
import NavbarAdmin from "../components/NavbarAdmin";
import Swal from "sweetalert2";
import withReactContent from "sweetalert2-react-content";

const MySwal = withReactContent(Swal);

export default function AdminDashboard() {
  const navigate = useNavigate();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({
    name: "",
    price: "",
    stock: "",
    description: "",
    image_file: null,
  });

  const [editProductId, setEditProductId] = useState(null);
  const [editForm, setEditForm] = useState({});

  // Fetch products
  const fetchProducts = async () => {
    const { data, error } = await supabase.from("products").select("*");
    if (error) console.error(error);
    else setProducts(data);
    setLoading(false);
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  // Upload image
  const uploadImage = async (file) => {
    if (!file) return null;
    const formData = new FormData();
    formData.append("file", file);
    formData.append("upload_preset", "unsigned_preset");

    try {
      const res = await fetch(
        "https://api.cloudinary.com/v1_1/dgtqkxsnp/image/upload",
        { method: "POST", body: formData }
      );
      const data = await res.json();
      return data.secure_url;
    } catch (err) {
      console.error(err);
      Swal.fire("Error", "Image upload failed!", "error");
      return null;
    }
  };

  // Add Product
  const addProduct = async () => {
    const imageUrl = await uploadImage(form.image_file);
    if (!imageUrl) return;

    const { error } = await supabase.from("products").insert([
      {
        name: form.name,
        price: form.price,
        stock: form.stock,
        description: form.description,
        image: imageUrl,
      },
    ]);

    if (error) {
      Swal.fire("Error", error.message, "error");
      return;
    }

    setForm({
      name: "",
      price: "",
      stock: "",
      description: "",
      image_file: null,
    });
    fetchProducts();
    Swal.fire("Success", "Product added successfully!", "success");
  };

  // Delete Product
  const deleteProduct = async (id) => {
    const result = await MySwal.fire({
      title: "Are you sure?",
      text: "This will permanently delete the product!",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Yes, delete it!",
    });

    if (result.isConfirmed) {
      const { error } = await supabase.from("products").delete().eq("id", id);
      if (error) Swal.fire("Error", error.message, "error");
      else {
        fetchProducts();
        Swal.fire("Deleted!", "Product has been deleted.", "success");
      }
    }
  };

  // Start editing product
  const startEdit = (product) => {
    setEditProductId(product.id);
    setEditForm({
      name: product.name,
      price: product.price,
      stock: product.stock,
      description: product.description,
      image_file: null,
      currentImage: product.image,
    });
  };

  // Save edited product
  const saveEdit = async () => {
    let imageUrl = editForm.currentImage;
    if (editForm.image_file) {
      const uploaded = await uploadImage(editForm.image_file);
      if (!uploaded) return;
      imageUrl = uploaded;
    }

    const { error } = await supabase
      .from("products")
      .update({
        name: editForm.name,
        price: editForm.price,
        stock: editForm.stock,
        description: editForm.description,
        image: imageUrl,
      })
      .eq("id", editProductId);

    if (error) {
      Swal.fire("Error", error.message, "error");
      return;
    }

    setEditProductId(null);
    fetchProducts();
    Swal.fire("Success", "Product updated successfully!", "success");
  };

  return (
    <div className="min-h-screen bg-base-200">
      <NavbarAdmin />
      <div className="p-6 max-w-5xl mx-auto">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-3xl font-bold">Admin Dashboard</h1>
          <button
            className="btn btn-primary"
            onClick={() => navigate("/admin/orders")}
          >
            View Orders
          </button>
        </div>

        {/* Add Product */}
        <div className="card bg-base-100 shadow-xl p-6 mb-8">
          <h2 className="text-xl font-semibold mb-4">Add Product</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <input
              type="text"
              placeholder="Name"
              className="input input-bordered w-full"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
            />
            <input
              type="number"
              placeholder="Price"
              className="input input-bordered w-full"
              value={form.price}
              onChange={(e) => setForm({ ...form, price: e.target.value })}
            />
            <input
              type="number"
              placeholder="Stock"
              className="input input-bordered w-full"
              value={form.stock}
              onChange={(e) => setForm({ ...form, stock: e.target.value })}
            />
            <input
              type="file"
              accept="image/*"
              className="file-input file-input-bordered w-full"
              onChange={(e) =>
                setForm({ ...form, image_file: e.target.files[0] })
              }
            />
            {form.image_file && (
              <img
                src={URL.createObjectURL(form.image_file)}
                alt="Preview"
                className="h-40 w-full object-cover col-span-1 md:col-span-2 rounded-lg"
              />
            )}
            <textarea
              placeholder="Description"
              className="textarea textarea-bordered col-span-1 md:col-span-2"
              value={form.description}
              onChange={(e) =>
                setForm({ ...form, description: e.target.value })
              }
            />
          </div>
          <button className="btn btn-primary mt-4" onClick={addProduct}>
            Add Product
          </button>
        </div>

        {/* Product List */}
        <h2 className="text-2xl font-bold mb-4">Product List</h2>
        {loading ? (
          <p>Loading...</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {products.map((p) => (
              <div key={p.id} className="card bg-base-100 shadow-md">
                <figure>
                  <img
                    src={p.image}
                    alt={p.name}
                    className="h-40 w-full object-cover"
                  />
                </figure>
                <div className="card-body">
                  {editProductId === p.id ? (
                    <>
                      <input
                        type="text"
                        value={editForm.name}
                        onChange={(e) =>
                          setEditForm({ ...editForm, name: e.target.value })
                        }
                        className="input input-bordered w-full"
                      />
                      <input
                        type="number"
                        value={editForm.price}
                        onChange={(e) =>
                          setEditForm({ ...editForm, price: e.target.value })
                        }
                        className="input input-bordered w-full"
                      />
                      <input
                        type="number"
                        value={editForm.stock}
                        onChange={(e) =>
                          setEditForm({ ...editForm, stock: e.target.value })
                        }
                        className="input input-bordered w-full"
                      />
                      <textarea
                        value={editForm.description}
                        onChange={(e) =>
                          setEditForm({
                            ...editForm,
                            description: e.target.value,
                          })
                        }
                        className="textarea textarea-bordered w-full"
                      />
                      <input
                        type="file"
                        accept="image/*"
                        className="file-input file-input-bordered w-full"
                        onChange={(e) =>
                          setEditForm({
                            ...editForm,
                            image_file: e.target.files[0],
                          })
                        }
                      />
                      {editForm.image_file && (
                        <img
                          src={URL.createObjectURL(editForm.image_file)}
                          alt="Preview"
                          className="h-40 w-full object-cover rounded-lg mt-2"
                        />
                      )}
                      <div className="flex justify-end gap-2 mt-2">
                        <button
                          className="btn btn-success btn-sm"
                          onClick={saveEdit}
                        >
                          Save
                        </button>
                        <button
                          className="btn btn-error btn-sm"
                          onClick={() => setEditProductId(null)}
                        >
                          Cancel
                        </button>
                      </div>
                    </>
                  ) : (
                    <>
                      <h3 className="card-title">{p.name}</h3>
                      <p>₱{p.price}</p>
                      <p>Stock: {p.stock}</p>
                      <p className="text-sm">{p.description}</p>
                      <div className="card-actions justify-end mt-2">
                        <button
                          className="btn btn-sm btn-warning"
                          onClick={() => startEdit(p)}
                        >
                          Edit
                        </button>
                        <button
                          className="btn btn-sm btn-error"
                          onClick={() => deleteProduct(p.id)}
                        >
                          Delete
                        </button>
                      </div>
                    </>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
