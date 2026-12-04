import React, { useContext, useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  BookmarkPlus,
  Bot,
  ChefHat,
  HelpCircle,
  MessageCircle,
  Package,
  Plus,
  Repeat,
  Send,
  ShoppingBag,
  ShoppingCart,
  Sparkles,
  Star,
  Trash2,
  X,
} from "lucide-react";
import axiosInstance from "./axiosInstance";
import { AuthContext } from "./AuthProvider";
import { useCart } from "./CartContext";
import { useToast } from "./ToastContext";

const CAPABILITY_EXAMPLES = [
  {
    title: "Find Recipes & Ingredients",
    prompt: "I want to make masala chai",
    icon: ChefHat,
  },
  {
    title: "Add Groceries to Cart",
    prompt: "Add 2 tomato",
    icon: ShoppingCart,
  },
  {
    title: "Check Cart & Track Orders",
    prompt: "Track my order",
    icon: Package,
  },
  {
    title: "Cook & Subscribe Ingredients",
    prompt: "How to make paneer butter masala",
    icon: Repeat,
  },
];

const INITIAL_MESSAGE = {
  id: "welcome",
  sender: "bot",
  text: "Hi! I'm your Grocify AI Assistant. Tap an example below or type what you need:",
  capabilities: true,
};

const ChatbotWidget = () => {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState([INITIAL_MESSAGE]);
  const [busy, setBusy] = useState(false);
  const [addingAllId, setAddingAllId] = useState(null);
  const [savingRecipeId, setSavingRecipeId] = useState(null);

  const navigate = useNavigate();
  const { isLoggedIn } = useContext(AuthContext);
  const { refreshCartCount } = useCart();
  const { showToast } = useToast();
  const bottomRef = useRef(null);

  useEffect(() => {
    const handleOpenEvent = () => setOpen(true);
    window.addEventListener("grocify:open-chat", handleOpenEvent);
    return () => window.removeEventListener("grocify:open-chat", handleOpenEvent);
  }, []);

  useEffect(() => {
    if (open && bottomRef.current) {
      bottomRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, open]);

  const pushBotMessage = (payload) => {
    setMessages((prev) => [
      ...prev,
      { id: `${Date.now()}-${Math.random()}`, sender: "bot", ...payload },
    ]);
  };

  const addProductToCartDirect = async (product, quantity = 1) => {
    if (!isLoggedIn) {
      pushBotMessage({
        text: "Please sign in first so I can add items to your cart.",
        action: { label: "Sign In", to: "/login" },
      });
      return;
    }

    try {
      await axiosInstance.post("/cart/add/", {
        product_id: product.id,
        quantity,
      });
      await refreshCartCount();
      showToast(`${quantity} ${product.unit_name} ${product.name} added to cart!`);
      pushBotMessage({
        text: `Added ${quantity} ${product.unit_name} of ${product.name} (₹${(
          Number(product.price) * quantity
        ).toFixed(2)}) to your cart.`,
        action: { label: "View Cart", to: "/cart" },
      });
    } catch (err) {
      pushBotMessage({
        text: err.response?.data?.error || "Could not add this item to your cart.",
      });
    }
  };

  const handleAddAllIngredients = async (msgId, products) => {
    if (!isLoggedIn) {
      pushBotMessage({
        text: "Please sign in first to add recipe ingredients to your cart.",
        action: { label: "Sign In", to: "/login" },
      });
      return;
    }

    const inStock = products.filter((p) => p.stock > 0);
    if (!inStock.length) {
      showToast("None of the matched items are currently in stock.", "error");
      return;
    }

    setAddingAllId(msgId);
    let addedCount = 0;
    try {
      for (const prod of inStock) {
        const qty = Math.min(prod.stock, Math.max(1, prod.suggested_quantity || 1));
        await axiosInstance.post("/cart/add/", {
          product_id: prod.id,
          quantity: qty,
        });
        addedCount += 1;
      }
      await refreshCartCount();
      showToast(`Added ${addedCount} ingredient(s) to your cart!`);
      pushBotMessage({
        text: `Added ${addedCount} available ingredient(s) to your cart!`,
        action: { label: "Go to Cart", to: "/cart" },
      });
    } catch (err) {
      if (addedCount > 0) await refreshCartCount();
      showToast(
        err.response?.data?.error || "Some items could not be added.",
        "error"
      );
    } finally {
      setAddingAllId(null);
    }
  };

  const handleSaveRecipeFromChat = async (msg) => {
    if (!isLoggedIn) {
      pushBotMessage({
        text: "Please sign in first to save recipes to your Recipe Book.",
        action: { label: "Sign In", to: "/login" },
      });
      return;
    }

    setSavingRecipeId(msg.id);
    try {
      const ingredients = (msg.products || []).map((p) => ({
        product_id: p.id,
        name: p.name,
        unit_name: p.unit_name,
        price: Number(p.price || 0),
        image: p.image,
        quantity: Math.max(1, p.suggested_quantity || 1),
      }));
      const res = await axiosInstance.post("/recipes/", {
        title: msg.recipeTitle || "Saved AI Recipe",
        steps: msg.steps || [],
        ingredients,
      });
      showToast(`Saved "${res.data.title}" to your recipes!`);
      pushBotMessage({
        text: `Saved "${res.data.title}" to your personal Recipe Book!`,
        action: { label: "View My Recipes", to: "/recipes" },
      });
    } catch {
      showToast("Could not save recipe.", "error");
    } finally {
      setSavingRecipeId(null);
    }
  };

  const handleSubscribeFromChat = (products) => {
    if (!isLoggedIn) {
      pushBotMessage({
        text: "Please sign in first to create a grocery subscription.",
        action: { label: "Sign In", to: "/login" },
      });
      return;
    }
    const prefillItems = (products || []).map((p) => ({
      product: p,
      quantity: Math.max(1, p.suggested_quantity || 1),
    }));
    setOpen(false);
    navigate("/subscriptions", { state: { prefillItems } });
  };

  const handleUserQuery = async (rawText) => {
    const text = rawText.trim();
    if (!text || busy) return;

    setMessages((prev) => [
      ...prev,
      { id: `${Date.now()}-u`, sender: "user", text },
    ]);
    setInput("");
    setBusy(true);

    const lower = text.toLowerCase();

    try {
      // Fast local shortcut: "add all to cart" / "add all to my cart"
      if (/\b(add all|add everything|add these|add ingredients)\b/.test(lower)) {
        const lastWithProducts = [...messages]
          .reverse()
          .find((m) => Array.isArray(m.products) && m.products.length > 0);
        if (lastWithProducts) {
          await handleAddAllIngredients(lastWithProducts.id, lastWithProducts.products);
          return;
        }
        pushBotMessage({
          text: "Ask for a recipe first (like \"Make Masala Chai\"), then I can add all the ingredients to your cart!",
        });
        return;
      }

      // Fast local shortcut: Cart status
      if (/\b(my cart|show cart|view cart|in my cart|cart items?)\b/.test(lower)) {
        if (!isLoggedIn) {
          pushBotMessage({
            text: "Sign in to view your shopping cart.",
            action: { label: "Sign In", to: "/login" },
          });
          return;
        }
        const res = await axiosInstance.get("/cart/");
        const items = res.data?.items || res.data || [];
        if (!items.length) {
          pushBotMessage({
            text: "Your cart is currently empty. Ask me for a recipe or any grocery to add!",
          });
          return;
        }
        const total = items.reduce(
          (sum, i) => sum + Number(i.product.price || 0) * i.quantity,
          0
        );
        const summary = items
          .slice(0, 5)
          .map(
            (i) =>
              `• ${i.product.name} (${i.quantity} ${
                i.unit_name || i.product.unit_name
              })`
          )
          .join("\n");
        pushBotMessage({
          text: `You have ${items.length} item(s) in your cart (Total: ₹${total.toFixed(
            2
          )}):\n${summary}`,
          action: { label: "Go to Cart", to: "/cart" },
        });
        return;
      }

      // Fast local shortcut: Order tracking
      if (/\b(my orders?|track order|order status|latest order)\b/.test(lower)) {
        if (!isLoggedIn) {
          pushBotMessage({
            text: "Sign in to track your orders.",
            action: { label: "Sign In", to: "/login" },
          });
          return;
        }
        const res = await axiosInstance.get("/orders/");
        const orders = res.data || [];
        if (!orders.length) {
          pushBotMessage({
            text: "You haven't placed any orders yet.",
            action: { label: "Browse Groceries", to: "/dashboard" },
          });
          return;
        }
        const latest = orders[0];
        pushBotMessage({
          text: `Your latest order is #${latest.id} — Status: ${
            latest.status_name || "Pending"
          } (₹${Number(latest.total_amount || 0).toFixed(2)}).`,
          action: { label: "View All Orders", to: "/orders" },
        });
        return;
      }

      // Gemini AI + PostgreSQL DB matching endpoint
      const res = await axiosInstance.post("/assistant/chat/", { message: text });
      const data = res.data || {};

      pushBotMessage({
        text: data.reply || "Here is what I found for you:",
        recipeTitle: data.recipe_title || "",
        steps: Array.isArray(data.steps) ? data.steps : [],
        products: Array.isArray(data.matched_products) ? data.matched_products : [],
        missingIngredients: Array.isArray(data.missing_ingredients)
          ? data.missing_ingredients
          : [],
      });
    } catch (err) {
      const msg =
        err.response?.status === 429
          ? "You're sending messages too fast! Please wait a few seconds."
          : "Sorry, I had trouble reaching the assistant right now. Please try again.";
      pushBotMessage({ text: msg });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="fm-chatbot-wrap">
      {/* CHAT POP-UP WINDOW */}
      {open && (
        <div className="fm-card fm-chatbot-window bg-white shadow-lg overflow-hidden d-flex flex-column mb-3">
          {/* CHAT HEADER */}
          <div
            className="px-3 py-3 text-white d-flex align-items-center justify-content-between"
            style={{
              background: "linear-gradient(135deg, #10b981, #047857)",
            }}
          >
            <div className="d-flex align-items-center gap-2">
              <div
                className="rounded-circle bg-white bg-opacity-25 d-flex align-items-center justify-content-center"
                style={{ width: 34, height: 34 }}
              >
                <Bot size={18} />
              </div>
              <div>
                <div className="fw-bold small d-flex align-items-center gap-1">
                  <span>Grocify AI Assistant</span>
                  <Sparkles size={12} />
                </div>
                <div style={{ fontSize: "0.7rem", opacity: 0.9 }}>
                  Recipes, ingredients &amp; instant cart
                </div>
              </div>
            </div>

            <div className="d-flex align-items-center gap-1">
              <button
                type="button"
                className="btn btn-sm text-white p-1 opacity-75"
                title="What can I do?"
                aria-label="Assistant guide"
                onClick={() =>
                  pushBotMessage({
                    text: "Here's what I can help you with — tap any option to try:",
                    capabilities: true,
                  })
                }
              >
                <HelpCircle size={16} />
              </button>
              {messages.length > 1 && (
                <button
                  type="button"
                  className="btn btn-sm text-white p-1 opacity-75"
                  title="Clear chat"
                  aria-label="Clear chat"
                  onClick={() => setMessages([INITIAL_MESSAGE])}
                >
                  <Trash2 size={16} />
                </button>
              )}
              <button
                type="button"
                className="btn btn-sm text-white p-1"
                aria-label="Close chat"
                onClick={() => setOpen(false)}
              >
                <X size={18} />
              </button>
            </div>
          </div>

          {/* QUICK NAVIGATION BAR: RECIPE & SUBSCRIPTION */}
          <div className="px-3 py-2 bg-white border-bottom d-flex gap-2">
            <button
              type="button"
              className="btn btn-sm btn-light border rounded-pill flex-grow-1 d-inline-flex align-items-center justify-content-center gap-1 fw-semibold"
              style={{ fontSize: "0.74rem" }}
              onClick={() => {
                setOpen(false);
                navigate(isLoggedIn ? "/recipes" : "/login");
              }}
            >
              <ChefHat size={13} className="text-success" />
              <span>Create Recipe</span>
            </button>
            <button
              type="button"
              className="btn btn-sm btn-light border rounded-pill flex-grow-1 d-inline-flex align-items-center justify-content-center gap-1 fw-semibold"
              style={{ fontSize: "0.74rem" }}
              onClick={() => {
                setOpen(false);
                navigate(isLoggedIn ? "/subscriptions" : "/login");
              }}
            >
              <Repeat size={13} className="text-success" />
              <span>Create Subscription</span>
            </button>
          </div>

          {/* MESSAGES AREA */}
          <div
            className="flex-grow-1 p-3 d-flex flex-column gap-2"
            style={{
              overflowY: "auto",
              overscrollBehavior: "contain",
              background: "#f8fafc",
            }}
          >
            {messages.map((msg) => {
              const isUser = msg.sender === "user";
              const hasInStock =
                Array.isArray(msg.products) &&
                msg.products.some((p) => p.stock > 0);

              return (
                <div
                  key={msg.id}
                  className={`d-flex flex-column ${
                    isUser ? "align-items-end" : "align-items-start"
                  }`}
                >
                  <div
                    className={`px-3 py-2 rounded-4 small ${
                      isUser
                        ? "text-white"
                        : "bg-white text-dark border shadow-sm"
                    }`}
                    style={{
                      maxWidth: "90%",
                      whiteSpace: "pre-line",
                      background: isUser ? "#059669" : undefined,
                    }}
                  >
                    {msg.text}
                  </div>

                  {/* CAPABILITIES GUIDE CARD */}
                  {msg.capabilities && (
                    <div className="w-100 bg-white border rounded-3 p-2 mt-2 shadow-sm d-flex flex-column gap-1">
                      {CAPABILITY_EXAMPLES.map((item) => {
                        const Icon = item.icon;
                        return (
                          <button
                            key={item.title}
                            type="button"
                            className="btn btn-sm btn-light border-0 text-start p-2 rounded-3 d-flex align-items-center gap-2"
                            onClick={() => handleUserQuery(item.prompt)}
                          >
                            <div
                              className="rounded-circle bg-success bg-opacity-10 text-success d-flex align-items-center justify-content-center flex-shrink-0"
                              style={{ width: 28, height: 28 }}
                            >
                              <Icon size={13} />
                            </div>
                            <div className="flex-grow-1 min-w-0">
                              <div className="fw-semibold text-dark" style={{ fontSize: "0.75rem" }}>
                                {item.title}
                              </div>
                              <div className="text-muted text-truncate" style={{ fontSize: "0.7rem" }}>
                                &ldquo;{item.prompt}&rdquo;
                              </div>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  )}

                  {/* RECIPE STEPS CARD */}
                  {msg.steps && msg.steps.length > 0 && (
                    <div className="w-100 bg-white border rounded-3 p-2 p-sm-3 mt-2 shadow-sm">
                      <div className="fw-bold small text-success d-flex align-items-center gap-1 mb-2">
                        <ChefHat size={14} />
                        <span>{msg.recipeTitle || "Recipe Steps"}</span>
                      </div>
                      <ol className="ps-3 mb-0 small text-dark d-flex flex-column gap-1">
                        {msg.steps.map((step, idx) => (
                          <li key={idx} style={{ fontSize: "0.78rem" }}>
                            {step}
                          </li>
                        ))}
                      </ol>
                    </div>
                  )}

                  {/* MATCHED DB PRODUCTS */}
                  {msg.products && msg.products.length > 0 && (
                    <div className="w-100 d-flex flex-column gap-2 mt-2">
                      {msg.products.map((prod) => {
                        const qty =
                          prod.stock > 0
                            ? Math.min(prod.stock, Math.max(1, prod.suggested_quantity || 1))
                            : 1;
                        return (
                          <div
                            key={prod.id}
                            className="bg-white border rounded-3 p-2 d-flex align-items-center gap-2 shadow-sm"
                          >
                            <img
                              src={prod.image}
                              alt={prod.name}
                              className="rounded-2 bg-light p-1 flex-shrink-0"
                              style={{
                                width: 44,
                                height: 44,
                                objectFit: "contain",
                                cursor: "pointer",
                              }}
                              onClick={() => {
                                setOpen(false);
                                navigate(`/product/${prod.id}`);
                              }}
                            />
                            <div className="flex-grow-1 min-w-0">
                              <div
                                className="fw-bold small text-truncate"
                                style={{ cursor: "pointer" }}
                                onClick={() => {
                                  setOpen(false);
                                  navigate(`/product/${prod.id}`);
                                }}
                              >
                                {prod.name}
                              </div>
                              <div
                                className="d-flex align-items-center gap-2"
                                style={{ fontSize: "0.72rem" }}
                              >
                                <span className="fw-bold text-success">
                                  ₹{prod.price}/{prod.unit_name}
                                </span>
                                {Number(prod.avg_rating) > 0 && (
                                  <span className="text-muted d-inline-flex align-items-center gap-1">
                                    <Star
                                      size={10}
                                      className="text-warning"
                                      fill="#f59e0b"
                                    />
                                    {Number(prod.avg_rating).toFixed(1)}
                                  </span>
                                )}
                              </div>
                            </div>
                            <button
                              type="button"
                              className="btn btn-fm-primary btn-sm px-2 py-1 d-inline-flex align-items-center gap-1 flex-shrink-0"
                              style={{ fontSize: "0.72rem" }}
                              disabled={prod.stock === 0}
                              onClick={() => addProductToCartDirect(prod, qty)}
                            >
                              <Plus size={12} />
                              <span>{prod.stock === 0 ? "Out" : `Add ${qty}`}</span>
                            </button>
                          </div>
                        );
                      })}

                      {msg.products.length > 1 && hasInStock && (
                        <button
                          type="button"
                          className="btn btn-fm-primary btn-sm w-100 py-2 d-inline-flex align-items-center justify-content-center gap-1"
                          disabled={addingAllId === msg.id}
                          onClick={() =>
                            handleAddAllIngredients(msg.id, msg.products)
                          }
                        >
                          <ShoppingCart size={14} />
                          <span>
                            {addingAllId === msg.id
                              ? "Adding Ingredients..."
                              : `Add All Available (${
                                  msg.products.filter((p) => p.stock > 0).length
                                })`}
                          </span>
                        </button>
                      )}

                      <div className="d-flex gap-2">
                        {msg.steps && msg.steps.length > 0 && (
                          <button
                            type="button"
                            className="btn btn-sm btn-light border flex-grow-1 d-inline-flex align-items-center justify-content-center gap-1 fw-semibold"
                            style={{ fontSize: "0.72rem" }}
                            disabled={savingRecipeId === msg.id}
                            onClick={() => handleSaveRecipeFromChat(msg)}
                          >
                            <BookmarkPlus size={13} className="text-success" />
                            <span>
                              {savingRecipeId === msg.id ? "Saving..." : "Save Recipe"}
                            </span>
                          </button>
                        )}
                        <button
                          type="button"
                          className="btn btn-sm btn-light border flex-grow-1 d-inline-flex align-items-center justify-content-center gap-1 fw-semibold"
                          style={{ fontSize: "0.72rem" }}
                          onClick={() => handleSubscribeFromChat(msg.products)}
                        >
                          <Repeat size={13} className="text-success" />
                          <span>Create Subscription</span>
                        </button>
                      </div>
                    </div>
                  )}

                  {/* MISSING INGREDIENTS NOTE */}
                  {msg.missingIngredients && msg.missingIngredients.length > 0 && (
                    <div
                      className="text-muted mt-1 px-1"
                      style={{ fontSize: "0.72rem" }}
                    >
                      Not currently in store: {msg.missingIngredients.join(", ")}
                    </div>
                  )}

                  {/* ACTION SHORTCUT BUTTON */}
                  {msg.action && (
                    <button
                      type="button"
                      className="btn btn-sm btn-outline-success rounded-pill px-3 py-1 mt-2 fw-semibold d-inline-flex align-items-center gap-1"
                      style={{ fontSize: "0.75rem" }}
                      onClick={() => {
                        setOpen(false);
                        navigate(msg.action.to);
                      }}
                    >
                      {msg.action.to === "/cart" ? (
                        <ShoppingCart size={12} />
                      ) : msg.action.to === "/orders" ? (
                        <Package size={12} />
                      ) : (
                        <ShoppingBag size={12} />
                      )}
                      <span>{msg.action.label}</span>
                    </button>
                  )}
                </div>
              );
            })}

            {busy && (
              <div className="align-self-start bg-white border rounded-4 px-3 py-2 small text-muted">
                Thinking &amp; checking store...
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          {/* INPUT FORM */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleUserQuery(input);
            }}
            className="p-2 bg-white border-top d-flex align-items-center gap-2"
          >
            <input
              type="text"
              className="form-control form-control-sm border-0 bg-light rounded-pill px-3 py-2 shadow-none"
              placeholder='Try "make masala chai" or "add 2 tomato"...'
              value={input}
              onChange={(e) => setInput(e.target.value)}
            />
            <button
              type="submit"
              className="btn btn-fm-primary rounded-circle p-2 d-inline-flex align-items-center justify-content-center flex-shrink-0"
              disabled={!input.trim() || busy}
              aria-label="Send message"
            >
              <Send size={15} />
            </button>
          </form>
        </div>
      )}

      {/* FLOATING LAUNCHER BUTTON */}
      <div className={`align-items-center justify-content-end gap-2 ${open ? "d-none d-sm-flex" : "d-flex"}`}>
        {!open && (
          <button
            type="button"
            className="btn bg-white border rounded-pill px-3 py-2 shadow-sm small fw-semibold text-dark d-none d-sm-inline-flex align-items-center gap-2"
            style={{ fontSize: "0.8rem" }}
            onClick={() => setOpen(true)}
          >
            <Sparkles size={14} className="text-success" />
            <span>Need a recipe? Ask me!</span>
          </button>
        )}
        <button
          type="button"
          className="btn btn-fm-primary rounded-circle shadow-lg d-inline-flex align-items-center justify-content-center"
          style={{ width: 56, height: 56 }}
          aria-label={open ? "Close assistant" : "Open Grocify AI assistant"}
          onClick={() => setOpen((prev) => !prev)}
        >
          {open ? <X size={24} /> : <MessageCircle size={24} />}
        </button>
      </div>
    </div>
  );
};

export default ChatbotWidget;
