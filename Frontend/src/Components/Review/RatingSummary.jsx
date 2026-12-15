import "./RatingSummary.css";

const CATEGORIES = ["Dining", "Events", "Stores", "Activities", "Play"];

const RatingSummary = ({ reviews }) => {
  return (
    <div className="summary-card">
      <h3>Ratings by Category</h3>
      <div className="category-list">
        {CATEGORIES.map((category) => {
          const items = reviews.filter((r) => r.category === category);
          const avg = items.length
            ? (
                items.reduce((sum, r) => sum + r.rating, 0) / items.length
              ).toFixed(1)
            : "0.0";

          return (
            <div key={category} className="category-row">
              <span className="cat-name">{category}</span>
              <span className="cat-meta">
                <span className="star filled">★</span> {avg} ({items.length})
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default RatingSummary;
