import { usePageMeta } from '../hooks/usePageMeta.js';
import { AUTHOR, REPO_URL } from '../lib/site.js';
import ContactForm from '../components/forms/ContactForm.jsx';
import PageHero from '../components/ui/PageHero.jsx';

export default function Contact() {
  usePageMeta({
    title: 'Contact',
    description:
      'Contact the Fleet Tracker demo project. The form validates against the live API and does not store or email your message.',
    path: '/contact',
  });

  return (
    <>
      <PageHero
        crumb="Contact"
        title="Tell us what you're moving."
        lead="A question about the console, the API or accessibility? Send it through the form. It talks to the same demo server the fleet runs on."
      />

      <section className="section">
        <div className="container contact-layout">
          <ContactForm />

          <aside className="contact-aside" aria-labelledby="contact-aside-title">
            <h2 id="contact-aside-title">A real form, an honest demo.</h2>
            <p>
              The form posts to <code className="mono">/api/contact</code>, which validates
              the fields and returns a receipt. There is no inbox behind it and nothing is
              written to a database.
            </p>
            <dl className="contact-meta">
              <div>
                <dt>Endpoint</dt>
                <dd className="mono">POST /api/contact</dd>
              </div>
              <div>
                <dt>Storage</dt>
                <dd>None. Messages are discarded.</dd>
              </div>
              <div>
                <dt>Email</dt>
                <dd>Not sent in this demo.</dd>
              </div>
              <div>
                <dt>Developer</dt>
                <dd>
                  <a href={AUTHOR.site} target="_blank" rel="noreferrer noopener">
                    {AUTHOR.name} · jawadiftikhar.com
                  </a>
                </dd>
              </div>
              <div>
                <dt>Email</dt>
                <dd>
                  <a href={`mailto:${AUTHOR.email}`}>{AUTHOR.email}</a>
                </dd>
              </div>
              <div>
                <dt>WhatsApp</dt>
                <dd>
                  <a href={AUTHOR.whatsappHref} target="_blank" rel="noreferrer noopener">
                    {AUTHOR.whatsapp}
                  </a>
                </dd>
              </div>
              <div>
                <dt>Projects</dt>
                <dd>
                  <a href={AUTHOR.projects} target="_blank" rel="noreferrer noopener">
                    jawadiftikhar.com/projects
                  </a>
                </dd>
              </div>
              <div>
                <dt>Source</dt>
                <dd>
                  <a href={REPO_URL} target="_blank" rel="noreferrer noopener">
                    github.com/jawadiftikhar-dev/vehicle-tracker
                  </a>
                </dd>
              </div>
            </dl>
          </aside>
        </div>
      </section>
    </>
  );
}
