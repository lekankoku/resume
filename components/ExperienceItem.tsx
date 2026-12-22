import React from 'react';
import { Experience } from '../types';
import { formatDuration, formatPeriod } from '../period';

export const ExperienceItem: React.FC<{ data: Experience }> = ({ data }) => {
  return (
    <article className="entry">
      <p className="muted">
        {formatPeriod(data)}
        <br />
        {formatDuration(data)}
        <br />
        {data.location}
      </p>
      <div>
        <h3>
          <a href={data.url} target="_blank" rel="noopener">{data.company}</a>
        </h3>
        <p>{data.role} · {data.employmentType}</p>
        <p className="job-description">{data.description}</p>
      </div>
    </article>
  );
};
