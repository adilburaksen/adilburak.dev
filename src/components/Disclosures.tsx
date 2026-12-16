import { useState } from 'react';
import { Search } from 'lucide-react';
import { PUBLISHED_CVES, ACKNOWLEDGMENTS, ACKNOWLEDGMENTS_INTRO } from '../constants';
import PageIntro from './PageIntro';
import LabeledSection from './LabeledSection';
import DisclosureRecord from './DisclosureRecord';

const platforms = Array.from(new Set(ACKNOWLEDGMENTS.map(({ platform }) => platform)));
const directory = platforms.map((platform) => ({
  platform,
  companies: ACKNOWLEDGMENTS
    .filter((entry) => entry.platform === platform)
    .map(({ company }) => company)
    .sort((a, b) => a.localeCompare(b, 'en')),
}));

function Acknowledgments() {
  const [query, setQuery] = useState('');
  const term = query.trim().toLowerCase();
  const groups = directory.map(({ platform, companies }) => ({
    platform,
    companies: platform.toLowerCase().includes(term)
      ? companies
      : companies.filter((name) => name.toLowerCase().includes(term)),
  }));
  const count = groups.reduce((total, group) => total + group.companies.length, 0);

  return (
    <LabeledSection title="Acknowledgments">
      <p className="folio-prose">{ACKNOWLEDGMENTS_INTRO}</p>
      <div className="directory-filter">
        <label>
          <Search size={18} aria-hidden="true" />
          <input
            type="search"
            aria-label="Filter by organization or platform"
            aria-controls="directory"
            placeholder="Organization or platform"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
        </label>
        <span role="status">{count} of {ACKNOWLEDGMENTS.length}</span>
      </div>
      <div id="directory">
        {count === 0 && (
          <p className="py-6">
            No matching organizations.{' '}
            <button className="text-link" onClick={() => setQuery('')}>Clear search</button>
          </p>
        )}
        {groups.map(({ platform, companies }) => companies.length > 0 && (
          <section key={platform} className="directory-group">
            <h3>
              {platform}
              <span>{companies.length}</span>
            </h3>
            <ul>
              {companies.map((company) => <li key={company}>{company}</li>)}
            </ul>
          </section>
        ))}
      </div>
    </LabeledSection>
  );
}

export default function Disclosures() {
  const count = PUBLISHED_CVES.length;
  const meta = `${count} published CVE${count === 1 ? '' : 's'} · ${ACKNOWLEDGMENTS.length} public acknowledgments`;
  return (
    <>
      <PageIntro title="Disclosures" meta={meta} />
      <LabeledSection title="Published CVEs">
        {PUBLISHED_CVES.map((cve) => (
          <DisclosureRecord key={cve.id} cve={cve} />
        ))}
      </LabeledSection>
      <Acknowledgments />
    </>
  );
}
