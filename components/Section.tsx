import React from 'react';

interface SectionProps {
  id: string;
  title: string;
  children: React.ReactNode;
  tinted?: boolean;
}

export const Section: React.FC<SectionProps> = ({ id, title, children, tinted = false }) => {
  return (
    <section id={id} className={`band ${tinted ? 'band-tinted' : ''}`}>
      <div className="content">
        <h2>{title}</h2>
        {children}
      </div>
    </section>
  );
};
