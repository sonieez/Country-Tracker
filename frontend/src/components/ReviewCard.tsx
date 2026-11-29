import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import RatingDots from './RatingDots';
import { useCountryName } from '../lib/countryName';

type ReviewItem = {
  rating: number;
  text: string;
  createdAt?: string;
  country: { code: string; name: string; flag: string };
};

export default function ReviewCard({ review }: { review: ReviewItem }) {
  const { i18n } = useTranslation();
  const cn = useCountryName();
  const { country } = review;
  const date = review.createdAt
    ? new Date(review.createdAt).toLocaleDateString(i18n.language, {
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
          <strong className="rv-name">{cn(country.code, country.name)}</strong>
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