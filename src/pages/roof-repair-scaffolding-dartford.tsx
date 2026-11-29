import { Helmet } from '@dr.pogodin/react-helmet';
import ServiceLocationPage from '@/components/allscaff/ServiceLocationPage';
import { roof_repair_scaffolding_dartford as pageData } from 'virtual:content';

export default function RoofRepairScaffoldingDartfordPage() {
  return (
    <>
      <Helmet>
        <title>Roof Repair Scaffolding Dartford | All Scaffolding Services</title>
        <meta name="description" content="Roof repair scaffolding in Dartford (DA1, DA2). Constructionline Gold accredited. Free site surveys, written quotes. Call 07956 491594." />
      </Helmet>
      <h1 className="sr-only">Roof Repair Scaffolding in Dartford, DA1, DA2</h1>
      <ServiceLocationPage page={pageData} slug="roof-repair-scaffolding-dartford" />
    </>
  );
}
