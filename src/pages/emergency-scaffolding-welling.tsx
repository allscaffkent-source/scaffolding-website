import ServiceLocationPage from '@/components/allscaff/ServiceLocationPage';
import { emergency_scaffolding_welling as pageData } from 'virtual:content';

export default function Page() {
  return <ServiceLocationPage page={pageData} slug="emergency-scaffolding-welling" />;
}
