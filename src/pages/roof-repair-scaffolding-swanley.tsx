import { Helmet } from '@dr.pogodin/react-helmet';
import ServiceLocationPage from '@/components/allscaff/ServiceLocationPage';
import { roof_repair_scaffolding_swanley as pageData } from 'virtual:content';

export default function RoofRepairScaffoldingSwanleyPage() {
  return (
    <>
      <Helmet>
        <title>Roof Repair Scaffolding Swanley | All Scaffolding Services</title>
        <meta name="description" content="Roof repair scaffolding in Swanley (BR8). Constructionline Gold accredited. Free site surveys, written quotes. Call 07956 491594." />
      </Helmet>
      <h1 className="sr-only">Roof Repair Scaffolding in Swanley, BR8</h1>
      <ServiceLocationPage page={pageData} slug="roof-repair-scaffolding-swanley" />
    </>
  );
}
