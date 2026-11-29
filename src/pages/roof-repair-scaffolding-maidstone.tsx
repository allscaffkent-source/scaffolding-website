import { Helmet } from '@dr.pogodin/react-helmet';
import ServiceLocationPage from '@/components/allscaff/ServiceLocationPage';
import { roof_repair_scaffolding_maidstone as pageData } from 'virtual:content';

export default function RoofRepairScaffoldingMaidstonePage() {
  return (
    <>
      <Helmet>
        <title>Roof Repair Scaffolding Maidstone | All Scaffolding Services</title>
        <meta name="description" content="Roof repair scaffolding in Maidstone (ME14, ME15, ME16). Constructionline Gold accredited. Free site surveys, written quotes. Call 07956 491594." />
      </Helmet>
      <h1 className="sr-only">Roof Repair Scaffolding in Maidstone, ME14, ME15, ME16</h1>
      <ServiceLocationPage page={pageData} slug="roof-repair-scaffolding-maidstone" />
    </>
  );
}
