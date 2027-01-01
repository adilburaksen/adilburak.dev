import { MapPin } from 'lucide-react';
import { AUTHOR_FULL_NAME, AUTHOR_PROFILE } from '../constants';
import PageIntro from './PageIntro';
import LabeledSection from './LabeledSection';
import SocialButtons from './SocialButtons';
import Timeline from './Timeline';

const { availability, role, bio, experience, certifications, stack, interests } = AUTHOR_PROFILE;

export default function About() {
  return (
    <>
      <PageIntro title="About" meta={`${AUTHOR_FULL_NAME} · ${role}`} />

      <LabeledSection title="Profile">
        <p className="folio-prose">{bio}</p>
        <div className="profile-location">
          <MapPin size={17} aria-hidden="true" />
          <span>{availability.location}</span>
          <span>{availability.statement}</span>
        </div>
        <SocialButtons className="profile-socials" />
      </LabeledSection>

      <LabeledSection title="Experience">
        <Timeline entries={experience} />
      </LabeledSection>

      <LabeledSection title="Certifications">
        <ul className="credential-list">
          {certifications.map((cert) => (
            <li key={cert.name}>
              <span>{cert.name}</span>
              {cert.detail && <span>{cert.detail.replace(/^— /, '')}</span>}
            </li>
          ))}
        </ul>
      </LabeledSection>

      <LabeledSection title="Tools & languages">
        <ul className="space-y-3 text-muted">
          {stack.map((item) => <li key={item}>{item}</li>)}
        </ul>
      </LabeledSection>

      <LabeledSection title="Off the clock">
        <p className="folio-prose">{interests}</p>
      </LabeledSection>
    </>
  );
}
