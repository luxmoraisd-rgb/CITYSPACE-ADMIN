import ReviewRow from "./Reviewrow";
import "./Reviewstable.css";

const ReviewsTable = ({ reviews }) => {
  return (
    <div className="table-wrapper">
      <table className="reviews-table">
        <thead>
          <tr>
            <th>User</th>
            <th>Event</th>
            <th>Rating</th>
            <th>Text Review</th>
            <th>Date</th>
            <th>Status</th>
          </tr>
        </thead>
        <tbody>
          {reviews.length === 0 ? (
            <tr>
              <td colSpan={6} className="no-data">
                No reviews found matching your filters
              </td>
            </tr>
          ) : (
            reviews.map((review) => (
              <ReviewRow
                key={review.id}
                review={review}
              />
            ))
          )}
        </tbody>
      </table>
    </div>
  );
};

export default ReviewsTable;
