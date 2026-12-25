import { Minus, Plus, X } from 'lucide-react';
import './CartItem.css';

function CartItem({ item, onIncrement, onDecrement, onRemove }) {
  return (
    <div className="cart-item">
      <img src={item.image} alt={item.name} className="cart-item__image" />
      <div className="cart-item__info">
        <div className="cart-item__name">{item.name}</div>
        <div className="cart-item__price">₹{item.price * item.quantity}</div>
      </div>
      <div className="cart-item__controls">
        <div className="qty-stepper">
          <button
            type="button"
            className="qty-stepper__btn"
            onClick={() => onDecrement(item.id)}
            aria-label={`Decrease quantity of ${item.name}`}
          >
            <Minus size={13} />
          </button>
          <span className="qty-stepper__value">{item.quantity}</span>
          <button
            type="button"
            className="qty-stepper__btn"
            onClick={() => onIncrement(item.id)}
            aria-label={`Increase quantity of ${item.name}`}
          >
            <Plus size={13} />
          </button>
        </div>
        <button
          type="button"
          className="cart-item__remove"
          onClick={() => onRemove(item.id)}
          aria-label={`Remove ${item.name} from cart`}
        >
          <X size={16} />
        </button>
      </div>
    </div>
  );
}

export default CartItem;
