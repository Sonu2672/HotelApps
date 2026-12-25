function RoyalStayBrand({
  size = 'md',
  layout = 'stack',
  showSubtitle = true,
}) {
  const crownSizes = { sm: 22, md: 30, lg: 42 };
  const titleSizes = { sm: '1.1rem', md: '1.45rem', lg: '2rem' };

  return (
    <div className={`brand ${layout === 'row' ? 'brand--row' : ''}`}>
      <svg
        className="brand__crown"
        width={crownSizes[size]}
        height={crownSizes[size]}
        viewBox="0 0 24 24"
        fill="currentColor"
        aria-hidden="true"
      >
        <path d="M2 18L3.5 7.5L8.5 12L12 5L15.5 12L20.5 7.5L22 18H2ZM4 20H20V21.5H4V20Z" />
      </svg>
      <div>
        <div className="brand__title" style={{ fontSize: titleSizes[size] }}>
          Royal Stay
        </div>
        {showSubtitle && (
          <div className="brand__subtitle">Hotel &amp; Resorts</div>
        )}
      </div>
    </div>
  );
}

export default RoyalStayBrand;
