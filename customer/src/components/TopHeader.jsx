import { useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';

function TopHeader({ title, backTo, onBack, right }) {
  const navigate = useNavigate();

  const handleBack = () => {
    if (onBack) {
      onBack();
    } else if (backTo) {
      navigate(backTo);
    } else {
      navigate(-1);
    }
  };

  return (
    <header className="top-header">
      <div className="top-header__left">
        <button
          type="button"
          className="top-header__back"
          onClick={handleBack}
          aria-label="Go back"
        >
          <ArrowLeft size={20} />
        </button>
        <h1 className="top-header__title">{title}</h1>
      </div>
      <div>{right}</div>
    </header>
  );
}

export default TopHeader;
