import React, { useContext, useEffect, useState } from "react";
import axiosInstance from "./axiosInstance";
import { useParams, useNavigate } from "react-router-dom";
import { Search, ArrowLeft } from "lucide-react";
import Footer from "./Footer";
import ProductCard from "./ProductCard";
import ProductQuickViewModal from "./ProductQuickViewModal";
import { useToast } from "./ToastContext";
import { AuthContext } from "./AuthProvider";
import { useCart } from "./CartContext";

const CategoryProducts = () => {
  const { id } = useParams();
  const [products, setProducts] = useState([]);
  const [filteredProducts, setFilteredProducts] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [quickViewProduct, setQuickViewProduct] = useState(null);
  const navigate = useNavigate();
  const { showToast } = useToast();
  const { isLoggedIn } = useContext(AuthContext);
  const { refreshCartCount } = useCart();

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const res = await axiosInstance.get(`/products/?category=${id}`);
        const list = res.data.results || res.data || [];
        setProducts(list);
        setFilteredProducts(list);
      } catch (err) {
        console.error("Error fetching products:", err);
        showToast("Failed to load category products.", "error");
      } finally {
        setLoading(false);
      }
    };
    fetchProducts();
  }, [id, showToast]);

  useEffect(() => {
    if (search.trim() === "") {
      setFilteredProducts(products);
    } else {
      setFilteredProducts(
        products.filter((p) =>
          p.name.toLowerCase().includes(search.toLowerCase())
        )
      );
    }
  }, [search, products]);

  const handleAddToCart = async (e, productId, productName) => {
    e.stopPropagation();
    if (!isLoggedIn) {
      navigate("/login");
      return;
    }
    try {
      await axiosInstance.post("/cart/add/", {
        product_id: productId,
        quantity: 1,
      });
      await refreshCartCount();
      showToast(`${productName} added to cart!`);
    } catch (err) {
      if (err.response?.status === 401) {
        navigate("/login");
      } else {
        showToast(err.response?.data?.error || "Could not add item to cart.", "error");
      }
    }
  };

  return (
    <>
      <section className="fm-hero py-4" style={{ minHeight: "calc(100vh - 180px)" }}>
        <div className="container">
        <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
          <div className="d-flex align-items-center gap-3">
            <button
              className="btn btn-light border rounded-circle p-2"
              onClick={() => navigate("/dashboard")}
              title="Back to Shop"
            >
              <ArrowLeft size={18} />
            </button>
            <div>
              <h3 className="fw-bold mb-0">
                {products[0]?.category_name || "Category Products"}
              </h3>
              <span className="text-muted small">{filteredProducts.length} items available</span>
            </div>
          </div>

          <div className="fm-search-wrap d-flex align-items-center gap-2" style={{ width: "100%", maxWidth: "340px" }}>
            <Search size={18} className="text-muted" />
            <input
              type="text"
              placeholder="Search in this category..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        {loading ? (
          <div className="text-center my-5 py-5">
            <div className="spinner-border text-success"></div>
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="fm-card p-5 text-center text-muted">
            No products found in this category.
          </div>
        ) : (
          <div className="row g-4">
            {filteredProducts.map((product) => (
              <div key={product.id} className="col-6 col-md-4 col-lg-3">
                <ProductCard
                  product={product}
                  onAddToCart={handleAddToCart}
                  onQuickView={setQuickViewProduct}
                />
              </div>
            ))}
          </div>
        )}
        </div>
      </section>

      <Footer />

      {quickViewProduct && (
        <ProductQuickViewModal
          product={quickViewProduct}
          onClose={() => setQuickViewProduct(null)}
        />
      )}
    </>
  );
};

export default CategoryProducts;
