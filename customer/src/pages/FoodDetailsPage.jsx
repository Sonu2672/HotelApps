import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  CheckCircle2,
  Heart,
  Minus,
  Plus,
  ShoppingCart,
  Star,
} from 'lucide-react';
import CustomerLayout from '../layouts/CustomerLayout.jsx';
import EmptyState from '../components/EmptyState.jsx';
import { useCustomer } from '../context/CustomerContext.jsx';
import { customerApi, resolveMediaUrl } from '../services/api.js';
import './FoodDetailsPage.css';

function FoodDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { menuItems, favorites, toggleFavorite, addToCart } = useCustomer();
  const [quantity, setQuantity] = useState(1);
  const [fetchedItem, setFetchedItem] = useState(null);
  const [loading, setLoading] = useState(false);

  const localMatch = menuItems.find(
    (entry) => entry.id === id || entry.slug === id
  );

  useEffect(() => {
    if (localMatch) return;
    setLoading(true);
    customerApi
      .getFoodById(id)
      .then((res) => {
        const doc = res.food;
        setFetchedItem({
          id: doc._id,
          slug: doc.slug,
          name: doc.name,
          category: doc.categoryName || 'Menu',
          price: doc.price,
          rating: doc.rating ?? 4.5,
          reviews: doc.reviewsLabel || '100+ reviews',
          isVeg: Boolean(doc.isVeg),
          available: Boolean(doc.availability),
          timing: doc.timing || '7 AM – 11 PM',
          description: doc.description || '',
          image: resolveMediaUrl(doc.image),
        });
      })
      .catch(() => setFetchedItem(null))
      .finally(() => setLoading(false));
  }, [id, localMatch]);

  const item = localMatch || fetchedItem;

  if (loading) {
    return (
      <CustomerLayout variant="light">
        <EmptyState title="Loading dish..." />
      </CustomerLayout>
    );
  }

  if (!item) {
    return (
      <CustomerLayout variant="light">
        <EmptyState
          title="Dish not found"
          description="This item may no longer be available on the menu."
          action={
            <button
              type="button"
              className="btn btn--navy"
              onClick={() => navigate('/menu')}
            >
              Back to Menu
            </button>
          }
        />
      </CustomerLayout>
    );
  }

  const isFavorite = favorites.includes(item.id);

  const handleAdd = () => {
    addToCart(item, quantity);
    navigate('/cart');
  };

  return (
    <CustomerLayout variant="light">
      <div className="food-details">
        <div className="food-details__hero">
          <img
            src={item.image}
            alt={item.name}
            className="food-details__image"
          />
          <button
            type="button"
            className="food-details__float-btn food-details__float-btn--left"
            onClick={() => navigate(-1)}
            aria-label="Go back"
          >
            <ArrowLeft size={20} />
          </button>
          <button
            type="button"
            className="food-details__float-btn food-details__float-btn--right"
            onClick={() => toggleFavorite(item.id)}
            aria-label={isFavorite ? 'Remove from favorites' : 'Add to favorites'}
          >
            <Heart
              size={20}
              fill={isFavorite ? '#ef4444' : 'none'}
              color={isFavorite ? '#ef4444' : '#0f1b33'}
            />
          </button>
        </div>

        <div className="food-details__body">
          <div className="food-details__head">
            <h1 className="food-details__title">{item.name}</h1>
            <span className="food-details__category">{item.category}</span>
          </div>

          <div className="food-details__price-row">
            <span className="food-details__price">₹{item.price}</span>
            <span className="food-details__rating">
              <Star size={15} fill="#f4be37" color="#f4be37" />
              <strong>{item.rating}</strong>
              <span className="food-details__reviews">
                ({item.reviews || '120+ reviews'})
              </span>
            </span>
          </div>

          <p className="food-details__desc">{item.description}</p>

          <div className="food-details__qty-block">
            <span className="food-details__label">Quantity</span>
            <div className="food-details__stepper">
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                aria-label="Decrease quantity"
              >
                <Minus size={18} />
              </button>
              <span className="food-details__qty">{quantity}</span>
              <button
                type="button"
                onClick={() => setQuantity((q) => q + 1)}
                aria-label="Increase quantity"
              >
                <Plus size={18} />
              </button>
            </div>
          </div>

          <div
            className={`availability-box ${
              item.available
                ? 'availability-box--ok'
                : 'availability-box--closed'
            }`}
          >
            <CheckCircle2 size={20} />
            <div>
              <strong>{item.available ? 'Available' : 'Currently Unavailable'}</strong>
              <div>{item.timing || '7 AM – 11 PM'}</div>
            </div>
          </div>

          <div className="food-details__cta">
            <button
              type="button"
              className="btn btn--navy btn--full"
              disabled={!item.available}
              onClick={handleAdd}
            >
              <span>Add to Cart — ₹{item.price * quantity}</span>
              <ShoppingCart size={18} />
            </button>
          </div>
        </div>
      </div>
    </CustomerLayout>
  );
}

export default FoodDetailsPage;
