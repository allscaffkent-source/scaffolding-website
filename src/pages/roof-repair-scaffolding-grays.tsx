import { Helmet } from '@dr.pogodin/react-helmet';
import ServiceLocationPage from '@/components/allscaff/ServiceLocationPage';
import { roof_repair_scaffolding_grays as pageData } from 'virtual:content';

export default function RoofRepairScaffoldingGraysPage() {
  return (
    <>
      <Helmet>
        <title>Roof Repair Scaffolding Grays | All Scaffolding Services</title>
        <meta name="description" content="Roof repair scaffolding in Grays (RM17). Constructionline Gold accredited. Free site surveys, written quotes. Call 07956 491594." />
      </Helmet>
      <h1 className="sr-only">Roof Repair Scaffolding in Grays, RM17</h1>
      <ServiceLocationPage page={pageData} slug="roof-repair-scaffolding-grays" />
    </>
  );
}
