import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, ShoppingCart, SlidersHorizontal } from 'lucide-react';
import CustomerLayout from '../layouts/CustomerLayout.jsx';
import TopHeader from '../components/TopHeader.jsx';
import FoodCard from '../components/FoodCard.jsx';
import EmptyState from '../components/EmptyState.jsx';
import { useCustomer } from '../context/CustomerContext.jsx';
import './MenuPage.css';

function MenuPage() {
  const navigate = useNavigate();
  const {
    menuItems,
    categories,
    menuLoading,
    menuError,
    loadMenu,
    cartSummary,
    addToCart,
  } = useCustomer();
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [vegOnly, setVegOnly] = useState(false);

  const filteredItems = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return menuItems.filter((item) => {
      const matchesCategory =
        selectedCategory === 'All' || item.category === selectedCategory;
      const matchesSearch =
        !query ||
        item.name.toLowerCase().includes(query) ||
        item.category.toLowerCase().includes(query);
      const matchesVeg = !vegOnly || item.isVeg;
      return matchesCategory && matchesSearch && matchesVeg;
    });
  }, [menuItems, selectedCategory, searchQuery, vegOnly]);

  return (
    <CustomerLayout>
      <TopHeader
        title="Food Menu"
        backTo="/home"
        right={
          <button
            type="button"
            className="top-header__action"
            onClick={() => setVegOnly((v) => !v)}
            aria-label="Toggle vegetarian filter"
            title={vegOnly ? 'Showing Veg Only' : 'Filter Veg Only'}
          >
            <SlidersHorizontal
              size={19}
              color={vegOnly ? '#f4be37' : '#ffffff'}
            />
          </button>
        }
      />

      <div className="menu-page">
        <div className="menu-search">
          <Search size={18} className="menu-search__icon" />
          <input
            type="search"
            className="menu-search__input"
            placeholder="Search for food..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            aria-label="Search food menu"
          />
        </div>

        <div className="category-tabs" role="tablist" aria-label="Food categories">
          {categories.map((category) => (
            <button
              key={category}
              type="button"
              role="tab"
              aria-selected={selectedCategory === category}
              className={`category-tab ${
                selectedCategory === category ? 'category-tab--active' : ''
              }`}
              onClick={() => setSelectedCategory(category)}
            >
              {category}
            </button>
          ))}
        </div>

        {vegOnly && (
          <div className="menu-filter-note">
            Showing vegetarian dishes only.{' '}
            <button type="button" onClick={() => setVegOnly(false)}>
              Clear
            </button>
          </div>
        )}

        {menuLoading ? (
          <EmptyState title="Loading menu..." description="Fetching fresh dishes from Royal Stay kitchen." />
        ) : menuError ? (
          <EmptyState
            title="Unable to load menu"
            description={menuError}
            action={
              <button type="button" className="btn btn--navy" onClick={loadMenu}>
                Retry
              </button>
            }
          />
        ) : filteredItems.length === 0 ? (
          <EmptyState
            icon={<Search size={26} />}
            title="No dishes found"
            description="Try a different search keyword or switch category."
            action={
              <button
                type="button"
                className="btn btn--outline"
                onClick={() => {
                  setSearchQuery('');
                  setSelectedCategory('All');
                  setVegOnly(false);
                }}
              >
                Reset Filters
              </button>
            }
          />
        ) : (
          <div className="menu-grid">
            {filteredItems.map((item) => (
              <FoodCard key={item.id} item={item} onAdd={addToCart} />
            ))}
          </div>
        )}
      </div>

      {cartSummary.itemCount > 0 && (
        <div className="floating-cart-bar">
          <button
            type="button"
            className="floating-cart-bar__btn"
            onClick={() => navigate('/cart')}
          >
            <span className="floating-cart-bar__info">
              <ShoppingCart size={18} />
              <span>
                {cartSummary.itemCount}{' '}
                {cartSummary.itemCount === 1 ? 'item' : 'items'} • ₹
                {cartSummary.subtotal}
              </span>
            </span>
            <span className="floating-cart-bar__cta">View Cart →</span>
          </button>
        </div>
      )}
    </CustomerLayout>
  );
}

export default MenuPage;
