import TeamLeads from './TeamLeads';
export const metadata = { title: 'My leads', robots: { index: false, follow: false }, referrer: 'no-referrer' };
export default function Page({ params }) {
  return <TeamLeads token={params.token} />;
}
