import { Helmet } from '@dr.pogodin/react-helmet';
import ServiceLocationPage from '@/components/allscaff/ServiceLocationPage';
import { roof_repair_scaffolding_sevenoaks as pageData } from 'virtual:content';

export default function RoofRepairScaffoldingSevenoaksPage() {
  return (
    <>
      <Helmet>
        <title>Roof Repair Scaffolding Sevenoaks | All Scaffolding Services</title>
        <meta name="description" content="Roof repair scaffolding in Sevenoaks (TN13, TN14). Constructionline Gold accredited. Free site surveys, written quotes. Call 07956 491594." />
      </Helmet>
      <h1 className="sr-only">Roof Repair Scaffolding in Sevenoaks, TN13, TN14</h1>
      <ServiceLocationPage page={pageData} slug="roof-repair-scaffolding-sevenoaks" />
    </>
  );
}
