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
import Index from "./components/Index";
import CategoryProducts from "./components/CategoryProducts";
import Cart from "./components/Cart";
import ProductDetail from "./components/ProductDetail";
import OrderForm from "./components/OrderForm";
import OrderHistory from "./components/OrderHistory";

function App() {
	return (
		<ToastProvider>
			<AuthProvider>
				<CartProvider>
					<BrowserRouter>
						<Header />
						<Routes>
							<Route path="/" element={<Index />} />
							<Route path="/register" element={<PublicRoute><Register /></PublicRoute>} />
							<Route path="/login" element={<PublicRoute><Login /></PublicRoute>} />

							{/* Public browsing routes */}
							<Route path="/dashboard" element={<Dashboard />} />
							<Route path="/category/:id" element={<CategoryProducts />} />
							<Route path="/product/:id" element={<ProductDetail />} />

							{/* Auth-protected cart & order routes */}
							<Route path="/cart" element={<PrivateRoute><Cart /></PrivateRoute>} />
							<Route path="/order" element={<PrivateRoute><OrderForm /></PrivateRoute>} />
							<Route path="/orders" element={<PrivateRoute><OrderHistory /></PrivateRoute>} />
						</Routes>
					</BrowserRouter>
				</CartProvider>
			</AuthProvider>
		</ToastProvider>
	);
}

export default App;
