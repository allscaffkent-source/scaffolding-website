import { Helmet } from '@dr.pogodin/react-helmet';
import ServiceLocationPage from '@/components/allscaff/ServiceLocationPage';
import { roof_repair_scaffolding_orpington as pageData } from 'virtual:content';

export default function RoofRepairScaffoldingOrpingtonPage() {
  return (
    <>
      <Helmet>
        <title>Roof Repair Scaffolding Orpington | All Scaffolding Services</title>
        <meta name="description" content="Roof repair scaffolding in Orpington (BR5, BR6). Constructionline Gold accredited. Free site surveys, written quotes. Call 07956 491594." />
      </Helmet>
      <h1 className="sr-only">Roof Repair Scaffolding in Orpington, BR5, BR6</h1>
      <ServiceLocationPage page={pageData} slug="roof-repair-scaffolding-orpington" />
    </>
  );
}
