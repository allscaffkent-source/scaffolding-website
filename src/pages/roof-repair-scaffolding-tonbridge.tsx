import { Helmet } from '@dr.pogodin/react-helmet';
import ServiceLocationPage from '@/components/allscaff/ServiceLocationPage';
import { roof_repair_scaffolding_tonbridge as pageData } from 'virtual:content';

export default function RoofRepairScaffoldingTonbridgePage() {
  return (
    <>
      <Helmet>
        <title>Roof Repair Scaffolding Tonbridge | All Scaffolding Services</title>
        <meta name="description" content="Roof repair scaffolding in Tonbridge (TN9, TN10). Constructionline Gold accredited. Free site surveys, written quotes. Call 07956 491594." />
      </Helmet>
      <h1 className="sr-only">Roof Repair Scaffolding in Tonbridge, TN9, TN10</h1>
      <ServiceLocationPage page={pageData} slug="roof-repair-scaffolding-tonbridge" />
    </>
  );
}
