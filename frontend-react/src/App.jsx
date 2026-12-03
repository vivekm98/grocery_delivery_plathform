import Header from "./components/Header";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Register from "./components/Register";
import Login from "./components/Login";
import AuthProvider from "./components/AuthProvider";
import { ToastProvider } from "./components/ToastContext";
import { CartProvider } from "./components/CartContext";
import Dashboard from "./components/Dashboard";
import PrivateRoute from "./components/PrivateRoute";
import PublicRoute from "./components/PublicRoute";
import CategoryProducts from "./components/CategoryProducts";
import Cart from "./components/Cart";
import ProductDetail from "./components/ProductDetail";
import OrderForm from "./components/OrderForm";
import OrderHistory from "./components/OrderHistory";
import Profile from "./components/Profile";
import Support from "./components/Support";
import ContactUs from "./components/ContactUs";
import Subscriptions from "./components/Subscriptions";
import Recipes from "./components/Recipes";
import LegalInfo from "./components/LegalInfo";
import NotFound from "./components/NotFound";
import ChatbotWidget from "./components/ChatbotWidget";

function App() {
	return (
		<ToastProvider>
			<AuthProvider>
				<CartProvider>
					<BrowserRouter>
						<Header />
						<Routes>
							<Route path="/" element={<Dashboard />} />
							<Route path="/register" element={<PublicRoute><Register /></PublicRoute>} />
							<Route path="/login" element={<PublicRoute><Login /></PublicRoute>} />

							{/* Public browsing routes */}
							<Route path="/dashboard" element={<Dashboard />} />
							<Route path="/category/:id" element={<CategoryProducts />} />
							<Route path="/product/:id" element={<ProductDetail />} />
							<Route path="/support" element={<Support />} />
							<Route path="/contact" element={<ContactUs />} />
							<Route path="/privacy-policy" element={<LegalInfo />} />

							{/* Auth-protected cart, profile & order routes */}
							<Route path="/cart" element={<PrivateRoute><Cart /></PrivateRoute>} />
							<Route path="/order" element={<PrivateRoute><OrderForm /></PrivateRoute>} />
							<Route path="/orders" element={<PrivateRoute><OrderHistory /></PrivateRoute>} />
							<Route path="/profile" element={<PrivateRoute><Profile /></PrivateRoute>} />
							<Route path="/subscriptions" element={<PrivateRoute><Subscriptions /></PrivateRoute>} />
							<Route path="/recipes" element={<PrivateRoute><Recipes /></PrivateRoute>} />

							<Route path="*" element={<NotFound />} />
						</Routes>
						<ChatbotWidget />
					</BrowserRouter>
				</CartProvider>
			</AuthProvider>
		</ToastProvider>
	);
}

export default App;
