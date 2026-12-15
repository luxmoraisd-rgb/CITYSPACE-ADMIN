import "./Reviewrow.css";

const ReviewRow = ({ review }) => {
  const renderStars = (rating) => {
    const fullStars = Math.floor(rating);

    return (
      <div className="rating-cell">
        <div className="stars small">
          {[1, 2, 3, 4, 5].map((star) => (
            <span
              key={star}
              className={star <= fullStars ? "star filled" : "star"}
            >
              ★
            </span>
          ))}
        </div>
        <span className="rating-number">{rating.toFixed(1)}</span>
      </div>
    );
  };

  return (
    <tr>
      <td>
        <div className="user-cell">
          {review.user.avatar ? (
            <img
              src={review.user.avatar}
              alt={review.user.name}
              className="avatar"
            />
          ) : (
            <div className="avatar avatar-initials" aria-hidden="true">
              {String(review.user.name || "C")
                .trim()
                .split(/\s+/)
                .map((part) => part[0])
                .join("")
                .slice(0, 2)
                .toUpperCase()}
            </div>
          )}
          <div>
            <div className="user-name">{review.user.name}</div>
            {review.user.username && (
              <div className="user-username">{review.user.username}</div>
            )}
          </div>
        </div>
      </td>

      <td className="event-cell">{review.event}</td>

      <td>{renderStars(review.rating)}</td>

      <td className="text-review">{review.textReview}</td>

      <td>
        <div className="date-cell">
          <div>{review.date}</div>
          <div className="time">{review.time}</div>
        </div>
      </td>

      <td>
        <span className={`status-badge ${review.status.toLowerCase()}`}>
          {review.status}
        </span>
      </td>

    </tr>
  );
};

export default ReviewRow;
