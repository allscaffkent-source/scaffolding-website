import ServiceLocationPage from '@/components/allscaff/ServiceLocationPage';
import { ewi_scaffolding_bromley as pageData } from 'virtual:content';

export default function Page() {
  return <ServiceLocationPage page={pageData} slug="ewi-scaffolding-bromley" />;
}
