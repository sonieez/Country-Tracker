import { Link } from 'react-router-dom';
import RatingDots from './RatingDots'; 

type ReviewItem = {
  rating: number;
  text: string;
  createdAt?: string;
  country: { code: string; name: string; flag: string };
};

export default function ReviewCard({ review }: { review: ReviewItem }) {
  const { country } = review;
  const date = review.createdAt
    ? new Date(review.createdAt).toLocaleDateString('en-GB', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      })
    : '';

  return (
    <Link to={`/countries/${country.code}`} className="rv-card">
      <img className="rv-flag" src={country.flag} alt="" />
      <div className="rv-body">
        <div className="rv-head">
          <strong className="rv-name">{country.name}</strong>
          <span className="rv-date">{date}</span>
        </div>
        <div className="rv-rate">
          <RatingDots value={review.rating} />
          <span className="rv-score">{review.rating}/5</span>
        </div>
        {review.text && <p className="rv-text">“{review.text}”</p>}
      </div>
    </Link>
  );
}