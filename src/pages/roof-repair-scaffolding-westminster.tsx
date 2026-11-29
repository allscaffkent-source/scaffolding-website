import { Helmet } from '@dr.pogodin/react-helmet';
import ServiceLocationPage from '@/components/allscaff/ServiceLocationPage';
import { roof_repair_scaffolding_westminster as pageData } from 'virtual:content';

export default function RoofRepairScaffoldingWestminsterPage() {
  return (
    <>
      <Helmet>
        <title>Roof Repair Scaffolding Westminster | All Scaffolding Services</title>
        <meta name="description" content="Roof repair scaffolding in Westminster (SW1, W1). Constructionline Gold accredited. Free site surveys, written quotes. Call 07956 491594." />
      </Helmet>
      <h1 className="sr-only">Roof Repair Scaffolding in Westminster, SW1, W1</h1>
      <ServiceLocationPage page={pageData} slug="roof-repair-scaffolding-westminster" />
    </>
  );
}
