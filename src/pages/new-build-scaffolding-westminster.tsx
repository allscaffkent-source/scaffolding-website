import ServiceLocationPage from '@/components/allscaff/ServiceLocationPage';
import { new_build_scaffolding_westminster as pageData } from 'virtual:content';

export default function Page() {
  return <ServiceLocationPage page={pageData} slug="new-build-scaffolding-westminster" />;
}
