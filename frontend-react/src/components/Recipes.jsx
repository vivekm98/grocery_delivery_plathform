import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  BookOpen,
  ChefHat,
  Minus,
  Plus,
  Repeat,
  Search,
  ShoppingCart,
  Sparkles,
  Trash2,
  X,
} from "lucide-react";
import axiosInstance from "./axiosInstance";
import Footer from "./Footer";
import { useCart } from "./CartContext";
import { useToast } from "./ToastContext";

const Recipes = () => {
  const navigate = useNavigate();
  const { refreshCartCount } = useCart();
  const { showToast } = useToast();

  const [recipes, setRecipes] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [title, setTitle] = useState("");
  const [stepsText, setStepsText] = useState("");
  const [pickerSearch, setPickerSearch] = useState("");
  const [selectedIngredients, setSelectedIngredients] = useState([]);

  useEffect(() => {
    Promise.all([
      axiosInstance.get("/recipes/"),
      axiosInstance.get("/products/?page=1&page_size=50"),
      axiosInstance.get("/products/?page=2&page_size=50").catch(() => ({ data: { results: [] } })),
      axiosInstance.get("/products/?page=3&page_size=50").catch(() => ({ data: { results: [] } })),
    ])
      .then(([recRes, p1, p2, p3]) => {
        setRecipes(Array.isArray(recRes.data) ? recRes.data : []);
        const l1 = p1.data?.results || p1.data || [];
        const l2 = p2.data?.results || p2.data || [];
        const l3 = p3.data?.results || p3.data || [];
        setProducts([...l1, ...l2, ...l3]);
      })
      .catch(() => {
        showToast("Failed to load recipes.", "error");
      })
      .finally(() => setLoading(false));
  }, [showToast]);

  const filteredProducts = products.filter((p) => {
    const q = pickerSearch.trim().toLowerCase();
    return !q || p.name.toLowerCase().includes(q) || (p.category_name || "").toLowerCase().includes(q);
  });

  const handleAddIngredient = (product) => {
    setSelectedIngredients((prev) => {
      const existing = prev.find((i) => i.product.id === product.id);
      if (existing) {
        return prev.map((i) =>
          i.product.id === product.id ? { ...i, quantity: i.quantity + 1 } : i
        );
      }
      return [...prev, { product, quantity: 1 }];
    });
  };

  const handleUpdateQty = (prodId, delta) => {
    setSelectedIngredients((prev) =>
      prev
        .map((i) => (i.product.id === prodId ? { ...i, quantity: i.quantity + delta } : i))
        .filter((i) => i.quantity > 0)
    );
  };

  const handleSaveRecipe = async (e) => {
    e.preventDefault();
    if (title.trim().length < 2) {
      showToast("Please enter a recipe title.", "error");
      return;
    }
    const steps = stepsText
      .split("\n")
      .map((s) => s.trim())
      .filter(Boolean);
    const ingredients = selectedIngredients.map((i) => ({
      product_id: i.product.id,
      name: i.product.name,
      unit_name: i.product.unit_name,
      price: Number(i.product.price || 0),
      image: i.product.image,
      quantity: i.quantity,
    }));

    setSaving(true);
    try {
      const res = await axiosInstance.post("/recipes/", {
        title: title.trim(),
        steps,
        ingredients,
      });
      setRecipes((prev) => [res.data, ...prev]);
      setTitle("");
      setStepsText("");
      setSelectedIngredients([]);
      setPickerSearch("");
      showToast(`Recipe "${res.data.title}" saved!`);
    } catch (err) {
      showToast(err.response?.data?.title?.[0] || "Could not save recipe.", "error");
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteRecipe = async (id) => {
    try {
      await axiosInstance.delete(`/recipes/${id}/`);
      setRecipes((prev) => prev.filter((r) => r.id !== id));
      showToast("Recipe deleted.");
    } catch {
      showToast("Could not delete recipe.", "error");
    }
  };

  const handleAddRecipeToCart = async (recipe) => {
    const valid = (recipe.ingredients || []).filter((i) => i.product_id);
    if (!valid.length) {
      showToast("No store products linked to this recipe.", "error");
      return;
    }
    try {
      for (const item of valid) {
        await axiosInstance.post("/cart/add/", {
          product_id: item.product_id,
          quantity: Math.max(1, item.quantity || 1),
        });
      }
      await refreshCartCount();
      showToast(`Added ${valid.length} ingredient(s) from "${recipe.title}" to cart!`);
    } catch (err) {
      showToast(err.response?.data?.error || "Could not add all ingredients.", "error");
    }
  };

  const handleSubscribeRecipe = (recipe) => {
    const prefill = (recipe.ingredients || [])
      .filter((i) => i.product_id)
      .map((i) => {
        const found = products.find((p) => p.id === i.product_id);
        return {
          product: found || {
            id: i.product_id,
            name: i.name,
            price: i.price || 0,
            unit_name: i.unit_name || "pack",
            image: i.image || "",
          },
          quantity: Math.max(1, i.quantity || 1),
        };
      });
    navigate("/subscriptions", { state: { prefillItems: prefill } });
  };

  if (loading) {
    return (
      <section className="fm-hero py-5" style={{ minHeight: "calc(100vh - 180px)" }}>
        <div className="container py-5 text-center">
          <div className="spinner-border text-success"></div>
          <p className="mt-2 text-muted small">Loading your recipes...</p>
        </div>
      </section>
    );
  }

  return (
    <>
      <section className="fm-hero py-5" style={{ minHeight: "calc(100vh - 180px)" }}>
        <div className="container" style={{ maxWidth: "1140px" }}>
          <div className="d-flex flex-wrap justify-content-between align-items-end gap-3 mb-4">
            <div>
              <div className="fm-pill-badge mb-2">
                <ChefHat size={14} />
                <span>Personal Recipe Book</span>
              </div>
              <h2 className="fw-bold mb-1">My Saved Recipes</h2>
              <p className="text-muted small mb-0">
                Create your own recipes, save AI recipes from chat, and order or subscribe to ingredients in one click.
              </p>
            </div>
            <button
              type="button"
              className="btn btn-fm-outline d-inline-flex align-items-center gap-2"
              onClick={() => navigate("/subscriptions")}
            >
              <Repeat size={16} />
              <span>Go to Subscriptions</span>
            </button>
          </div>

          <div className="row g-4 align-items-start">
            {/* LEFT: CREATE RECIPE FORM */}
            <div className="col-lg-5">
              <div className="fm-card bg-white p-4">
                <div className="d-flex align-items-center gap-2 mb-3 pb-2 border-bottom">
                  <Sparkles size={18} className="text-success" />
                  <h5 className="fw-bold mb-0">Create New Recipe</h5>
                </div>

                <form onSubmit={handleSaveRecipe}>
                  <div className="mb-3">
                    <label className="form-label fw-semibold small">Recipe Title</label>
                    <input
                      type="text"
                      className="form-control"
                      placeholder="e.g. Sunday Masala Chai"
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      required
                    />
                  </div>

                  <div className="mb-3">
                    <label className="form-label fw-semibold small">
                      Cooking Steps <span className="text-muted fw-normal">(one per line)</span>
                    </label>
                    <textarea
                      className="form-control"
                      rows={3}
                      placeholder={"Boil water with crushed ginger & cardamom\nAdd tea leaves and sugar\nPour milk and simmer for 3 minutes"}
                      value={stepsText}
                      onChange={(e) => setStepsText(e.target.value)}
                    />
                  </div>

                  <div className="mb-2">
                    <label className="form-label fw-semibold small">Add Store Ingredients</label>
                    <div className="input-group input-group-sm mb-2">
                      <span className="input-group-text bg-light border-end-0 text-muted">
                        <Search size={14} />
                      </span>
                      <input
                        type="text"
                        className="form-control border-start-0"
                        placeholder="Search ingredients (e.g. Tea, Milk, Paneer)..."
                        value={pickerSearch}
                        onChange={(e) => setPickerSearch(e.target.value)}
                      />
                      {pickerSearch && (
                        <button
                          type="button"
                          className="btn btn-light border"
                          onClick={() => setPickerSearch("")}
                        >
                          <X size={13} />
                        </button>
                      )}
                    </div>

                    <div
                      className="border rounded-3 p-2 bg-light d-flex flex-column gap-2"
                      style={{ maxHeight: "190px", overflowY: "auto" }}
                    >
                      {filteredProducts.slice(0, 20).map((p) => (
                        <div
                          key={p.id}
                          className="bg-white border rounded-3 p-2 d-flex align-items-center gap-2"
                        >
                          <img
                            src={p.image}
                            alt={p.name}
                            className="rounded-2 bg-light p-1 flex-shrink-0"
                            style={{ width: 34, height: 34, objectFit: "contain" }}
                          />
                          <div className="flex-grow-1 min-w-0">
                            <div className="fw-semibold small text-truncate">{p.name}</div>
                            <div className="text-muted" style={{ fontSize: "0.72rem" }}>
                              ₹{p.price} / {p.unit_name}
                            </div>
                          </div>
                          <button
                            type="button"
                            className="btn btn-sm btn-outline-success rounded-pill px-2 py-1"
                            style={{ fontSize: "0.72rem" }}
                            onClick={() => handleAddIngredient(p)}
                          >
                            + Add
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>

                  {selectedIngredients.length > 0 && (
                    <div className="mb-3 mt-3">
                      <div className="fw-semibold small mb-2">
                        Selected Ingredients ({selectedIngredients.length})
                      </div>
                      <div className="d-flex flex-column gap-2">
                        {selectedIngredients.map(({ product, quantity }) => (
                          <div
                            key={product.id}
                            className="border rounded-3 px-2 py-1 bg-light d-flex align-items-center justify-content-between gap-2"
                          >
                            <span className="small fw-semibold text-truncate">{product.name}</span>
                            <div className="d-inline-flex align-items-center gap-1 flex-shrink-0">
                              <button
                                type="button"
                                className="btn btn-sm btn-white border p-1"
                                onClick={() => handleUpdateQty(product.id, -1)}
                              >
                                <Minus size={11} />
                              </button>
                              <span className="small fw-bold px-1">
                                {quantity} {product.unit_name}
                              </span>
                              <button
                                type="button"
                                className="btn btn-sm btn-white border p-1"
                                onClick={() => handleUpdateQty(product.id, 1)}
                              >
                                <Plus size={11} />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  <button
                    type="submit"
                    className="btn btn-fm-primary w-100 py-2 mt-2"
                    disabled={saving}
                  >
                    {saving ? "Saving Recipe..." : "Save Recipe"}
                  </button>
                </form>
              </div>
            </div>

            {/* RIGHT: SAVED RECIPES */}
            <div className="col-lg-7">
              <div className="d-flex justify-content-between align-items-center mb-3">
                <h5 className="fw-bold mb-0">Saved Recipes ({recipes.length})</h5>
              </div>

              {recipes.length === 0 ? (
                <div className="fm-card bg-white p-5 text-center">
                  <BookOpen size={40} className="text-muted mb-2" />
                  <h6 className="fw-bold">No saved recipes yet</h6>
                  <p className="text-muted small mb-0">
                    Create a recipe on the left or ask the Grocify AI Assistant for a recipe and click &ldquo;Save Recipe&rdquo;!
                  </p>
                </div>
              ) : (
                <div className="d-flex flex-column gap-3">
                  {recipes.map((rec) => (
                    <div key={rec.id} className="fm-card bg-white p-4">
                      <div className="d-flex justify-content-between align-items-start gap-2 mb-2">
                        <div>
                          <h5 className="fw-bold mb-0">{rec.title}</h5>
                          <span className="text-muted" style={{ fontSize: "0.75rem" }}>
                            Saved on{" "}
                            {new Date(rec.created_at).toLocaleDateString("en-IN", {
                              day: "numeric",
                              month: "short",
                              year: "numeric",
                            })}
                          </span>
                        </div>
                        <button
                          type="button"
                          className="btn btn-sm btn-light border text-danger rounded-circle p-2"
                          title="Delete recipe"
                          onClick={() => handleDeleteRecipe(rec.id)}
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>

                      {rec.steps && rec.steps.length > 0 && (
                        <ol className="small text-muted ps-3 mb-3">
                          {rec.steps.map((s, idx) => (
                            <li key={idx}>{s}</li>
                          ))}
                        </ol>
                      )}

                      {rec.ingredients && rec.ingredients.length > 0 && (
                        <div className="d-flex flex-wrap gap-2 mb-3">
                          {rec.ingredients.map((ing, idx) => (
                            <span
                              key={idx}
                              className="badge bg-light text-dark border rounded-pill px-3 py-2 fw-normal"
                            >
                              {ing.name} ({ing.quantity || 1} {ing.unit_name || ""})
                            </span>
                          ))}
                        </div>
                      )}

                      <div className="d-flex flex-wrap gap-2 pt-2 border-top">
                        <button
                          type="button"
                          className="btn btn-fm-primary btn-sm px-3 py-2 d-inline-flex align-items-center gap-1"
                          onClick={() => handleAddRecipeToCart(rec)}
                        >
                          <ShoppingCart size={14} />
                          <span>Add Ingredients to Cart</span>
                        </button>
                        <button
                          type="button"
                          className="btn btn-fm-outline btn-sm px-3 py-2 d-inline-flex align-items-center gap-1"
                          onClick={() => handleSubscribeRecipe(rec)}
                        >
                          <Repeat size={14} />
                          <span>Create Subscription</span>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </>
  );
};

export default Recipes;
