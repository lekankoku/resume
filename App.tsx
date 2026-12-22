import React, { useEffect, useState } from 'react';
import { Section } from './components/Section';
import { ExperienceItem } from './components/ExperienceItem';
import { ConsentBanner } from './components/ConsentBanner';
import { ConsentChoice, readConsent, saveConsent, startClarity, stopClarity } from './analytics';
import { RESUME_DATA } from './constants';

const App: React.FC = () => {
  const [consent, setConsent] = useState(readConsent);
  const [showConsentBanner, setShowConsentBanner] = useState(consent === null);
  const { contact, education } = RESUME_DATA;

  useEffect(() => {
    if (consent === 'granted') return startClarity();
  }, [consent]);

  const handleConsentChoice = (consentChoice: ConsentChoice) => {
    saveConsent(consentChoice);
    setConsent(consentChoice);
    setShowConsentBanner(false);
    if (consent === 'granted' && consentChoice === 'denied') stopClarity();
  };

  return (
    <>
      <a className="skip-link" href="#main-content">Skip to main content</a>

      <header className="band hero">
        <div className="content">
          <nav aria-label="Main">
            <span>{RESUME_DATA.name}</span>
            <div>
              <a href="#ai">AI</a>
              <a href="#work">Work</a>
              <a href="#experience">Experience</a>
              <a href="#skills">Skills</a>
              <a href={contact.github} target="_blank" rel="noopener">GitHub</a>
              <a href="#contact">Contact</a>
            </div>
          </nav>
          <div className="intro">
            <div>
              <h1>{RESUME_DATA.headline}</h1>
              <p className="intro-summary">{RESUME_DATA.summary}</p>
              <div className="intro-links">
                <a className="button button-primary" href={`mailto:${contact.email}`}>Email me</a>
                <a className="button" href={contact.linkedin} target="_blank" rel="noopener">LinkedIn</a>
              </div>
            </div>
            <img src={RESUME_DATA.avatarUrl} alt={RESUME_DATA.name} width="320" height="400" />
          </div>
        </div>
      </header>

      <main id="main-content" tabIndex={-1}>
        <Section id="ai" title="How I work with AI">
          {RESUME_DATA.aiPractices.map((practice) => (
            <div key={practice.title} className="entry">
              <h3>{practice.title}</h3>
              <p className="practice-description">{practice.description}</p>
            </div>
          ))}
        </Section>

        <Section id="work" title="Selected work">
          {RESUME_DATA.workSamples.map((workSample) => (
            <div key={workSample.title} className="entry">
              <div>
                <h3>{workSample.title}</h3>
                <p className="muted">{workSample.context}</p>
              </div>
              <p className="work-description">{workSample.description}</p>
            </div>
          ))}
        </Section>

        <Section id="experience" title="Experience">
          {RESUME_DATA.experience.map((job) => (
            <ExperienceItem key={job.company} data={job} />
          ))}
        </Section>

        <Section id="skills" title="What I work with" tinted>
          {RESUME_DATA.skills.map((category) => (
            <div key={category.title} className="entry">
              <h3>{category.title}</h3>
              <p>{category.skills.join(', ')}</p>
            </div>
          ))}
        </Section>

        <Section id="background" title="Background">
          <div className="entry">
            <h3>Education</h3>
            <div>
              <p className="fact-name">{education.degree}</p>
              <p className="muted">{education.institution}</p>
            </div>
          </div>
          <div className="entry">
            <h3>Languages</h3>
            <ul className="facts">
              {RESUME_DATA.languages.map((language) => (
                <li key={language.name}>
                  <p className="fact-name">{language.name}</p>
                  <p className="muted">{language.level}</p>
                </li>
              ))}
            </ul>
          </div>
          <div className="entry">
            <h3>People you can ask about me</h3>
            <ul className="facts">
              {RESUME_DATA.references.map((reference) => (
                <li key={reference.name}>
                  <a className="fact-name" href={reference.url} target="_blank" rel="noopener">{reference.name}</a>
                  <p className="muted">{reference.title}, {reference.company}</p>
                </li>
              ))}
            </ul>
          </div>
        </Section>
      </main>

      <footer className="band" id="contact">
        <div className="content">
          <h2>Have a problem worth solving?</h2>
          <a className="footer-email" href={`mailto:${contact.email}`}>{contact.email}</a>
          <div className="footer-links">
            <a href={contact.linkedin} target="_blank" rel="noopener">LinkedIn</a>
            <a href={contact.github} target="_blank" rel="noopener">GitHub</a>
            <a href="/privacy">Privacy notice</a>
            <button type="button" onClick={() => setShowConsentBanner(true)}>Privacy settings</button>
            <span>{contact.location}</span>
          </div>
        </div>
      </footer>

      {showConsentBanner && <ConsentBanner onChoose={handleConsentChoice} />}
    </>
  );
};

export default App;
