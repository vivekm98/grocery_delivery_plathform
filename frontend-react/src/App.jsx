import React, { Suspense, lazy } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Header from "./components/Header";
import AuthProvider from "./components/AuthProvider";
import { ToastProvider } from "./components/ToastContext";
import { CartProvider } from "./components/CartContext";
import PrivateRoute from "./components/PrivateRoute";
import PublicRoute from "./components/PublicRoute";
import Dashboard from "./components/Dashboard";
import ChatbotWidget from "./components/ChatbotWidget";

const Register = lazy(() => import("./components/Register"));
const Login = lazy(() => import("./components/Login"));
const CategoryProducts = lazy(() => import("./components/CategoryProducts"));
const Cart = lazy(() => import("./components/Cart"));
const ProductDetail = lazy(() => import("./components/ProductDetail"));
const OrderForm = lazy(() => import("./components/OrderForm"));
const OrderHistory = lazy(() => import("./components/OrderHistory"));
const Profile = lazy(() => import("./components/Profile"));
const Support = lazy(() => import("./components/Support"));
const ContactUs = lazy(() => import("./components/ContactUs"));
const Subscriptions = lazy(() => import("./components/Subscriptions"));
const Recipes = lazy(() => import("./components/Recipes"));
const AboutUs = lazy(() => import("./components/AboutUs"));
const LegalInfo = lazy(() => import("./components/LegalInfo"));
const NotFound = lazy(() => import("./components/NotFound"));

const PageLoader = () => (
	<div className="container py-5 text-center">
		<div className="spinner-border text-success" role="status"></div>
	</div>
);

function App() {
	return (
		<ToastProvider>
			<AuthProvider>
				<CartProvider>
					<BrowserRouter>
						<Header />
						<Suspense fallback={<PageLoader />}>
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
								<Route path="/about" element={<AboutUs />} />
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
						</Suspense>
						<ChatbotWidget />
					</BrowserRouter>
				</CartProvider>
			</AuthProvider>
		</ToastProvider>
	);
}

export default App;
