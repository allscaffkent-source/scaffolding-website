import { Helmet } from '@dr.pogodin/react-helmet';
import ServiceLocationPage from '@/components/allscaff/ServiceLocationPage';
import { roof_repair_scaffolding_beckenham as pageData } from 'virtual:content';

export default function RoofRepairScaffoldingBeckenhamPage() {
  return (
    <>
      <Helmet>
        <title>Roof Repair Scaffolding Beckenham | All Scaffolding Services</title>
        <meta name="description" content="Roof repair scaffolding in Beckenham (BR3). Constructionline Gold accredited. Free site surveys, written quotes. Call 07956 491594." />
      </Helmet>
      <h1 className="sr-only">Roof Repair Scaffolding in Beckenham, BR3</h1>
      <ServiceLocationPage page={pageData} slug="roof-repair-scaffolding-beckenham" />
    </>
  );
}
