import React from 'react';
import { ConsentChoice } from '../analytics';

interface ConsentBannerProps {
  onChoose: (consentChoice: ConsentChoice) => void;
}

export const ConsentBanner: React.FC<ConsentBannerProps> = ({ onChoose }) => {
  return (
    <section aria-label="Cookie consent" className="consent">
      <div className="content">
        <p>
          This site uses analytics cookies to understand how visitors use it. You can accept or decline them.{' '}
          <a href="/privacy">Privacy notice</a>
        </p>
        <div className="consent-actions">
          <button type="button" onClick={() => onChoose('denied')}>Decline</button>
          <button type="button" onClick={() => onChoose('granted')}>Accept</button>
        </div>
      </div>
    </section>
  );
};
