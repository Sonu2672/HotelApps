import { useNavigate } from 'react-router-dom';
import { ArrowRight, ShoppingBag, Trash2 } from 'lucide-react';
import CustomerLayout from '../layouts/CustomerLayout.jsx';
import TopHeader from '../components/TopHeader.jsx';
import CartItem from '../components/CartItem.jsx';
import EmptyState from '../components/EmptyState.jsx';
import { useCustomer } from '../context/CustomerContext.jsx';
import './CartPage.css';

function CartPage() {
  const navigate = useNavigate();
  const {
    cart,
    cartSummary,
    incrementCartItem,
    decrementCartItem,
    removeCartItem,
    clearCart,
  } = useCustomer();

  return (
    <CustomerLayout>
      <TopHeader
        title="My Cart"
        backTo="/menu"
        right={
          cart.length > 0 && (
            <button
              type="button"
              className="top-header__action"
              onClick={clearCart}
              aria-label="Clear cart"
            >
              <Trash2 size={19} />
            </button>
          )
        }
      />

      {cart.length === 0 ? (
        <EmptyState
          icon={<ShoppingBag size={28} />}
          title="Your cart is empty"
          description="Browse our fresh hotel menu and add your favorite dishes."
          action={
            <button
              type="button"
              className="btn btn--gold"
              onClick={() => navigate('/menu')}
            >
              Browse Menu
            </button>
          }
        />
      ) : (
        <div className="cart-page">
          <div className="cart-list">
            {cart.map((item) => (
              <CartItem
                key={item.id}
                item={item}
                onIncrement={incrementCartItem}
                onDecrement={decrementCartItem}
                onRemove={removeCartItem}
              />
            ))}
          </div>

          <div className="price-summary">
            <div className="price-summary__row">
              <span>Subtotal</span>
              <span>₹{cartSummary.subtotal}</span>
            </div>
            <div className="price-summary__row">
              <span>GST (5%)</span>
              <span>₹{cartSummary.gst}</span>
            </div>
            <div className="price-summary__divider" />
            <div className="price-summary__row price-summary__row--total">
              <strong>Total Amount</strong>
              <strong>₹{cartSummary.total}</strong>
            </div>
          </div>

          <button
            type="button"
            className="btn btn--gold btn--full"
            onClick={() => navigate('/checkout')}
          >
            <span>Proceed to Checkout</span>
            <ArrowRight size={18} />
          </button>
        </div>
      )}
    </CustomerLayout>
  );
}

export default CartPage;
