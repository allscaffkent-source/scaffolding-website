import { Helmet } from '@dr.pogodin/react-helmet';
import ServiceLocationPage from '@/components/allscaff/ServiceLocationPage';
import { roof_repair_scaffolding_chislehurst as pageData } from 'virtual:content';

export default function RoofRepairScaffoldingChislehurstPage() {
  return (
    <>
      <Helmet>
        <title>Roof Repair Scaffolding Chislehurst | All Scaffolding Services</title>
        <meta name="description" content="Roof repair scaffolding in Chislehurst (BR7). Constructionline Gold accredited. Free site surveys, written quotes. Call 07956 491594." />
      </Helmet>
      <h1 className="sr-only">Roof Repair Scaffolding in Chislehurst, BR7</h1>
      <ServiceLocationPage page={pageData} slug="roof-repair-scaffolding-chislehurst" />
    </>
  );
}
