import { Link } from 'react-router-dom';
import { Star, Plus } from 'lucide-react';
import './FoodCard.css';

function FoodCard({ item, onAdd }) {
  return (
    <article className="food-card">
      <Link to={`/food/${item.id}`} className="food-card__image-wrap">
        <img
          src={item.image}
          alt={item.name}
          className="food-card__image"
          loading="lazy"
        />
        <span
          className={`veg-badge ${item.isVeg ? 'veg-badge--veg' : 'veg-badge--nonveg'}`}
          title={item.isVeg ? 'Vegetarian' : 'Non-Vegetarian'}
          aria-label={item.isVeg ? 'Vegetarian' : 'Non-Vegetarian'}
        />
        {!item.available && (
          <span className="food-card__unavailable">Unavailable</span>
        )}
      </Link>
      <div className="food-card__body">
        <Link to={`/food/${item.id}`} className="food-card__name">
          {item.name}
        </Link>
        <div className="food-card__price-row">
          <span className="food-card__price">₹{item.price}</span>
          <button
            type="button"
            className="food-card__add-btn"
            disabled={!item.available}
            onClick={() => onAdd(item)}
            aria-label={`Add ${item.name} to cart`}
          >
            <Plus size={14} />
          </button>
        </div>
        <div className="food-card__rating">
          <Star size={11} fill="#f4be37" color="#f4be37" />
          <span>{item.rating}</span>
        </div>
      </div>
    </article>
  );
}

export default FoodCard;
