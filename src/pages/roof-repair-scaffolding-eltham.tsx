import { Helmet } from '@dr.pogodin/react-helmet';
import ServiceLocationPage from '@/components/allscaff/ServiceLocationPage';
import { roof_repair_scaffolding_eltham as pageData } from 'virtual:content';

export default function RoofRepairScaffoldingElthamPage() {
  return (
    <>
      <Helmet>
        <title>Roof Repair Scaffolding Eltham | All Scaffolding Services</title>
        <meta name="description" content="Roof repair scaffolding in Eltham (SE9). Constructionline Gold accredited. Free site surveys, written quotes. Call 07956 491594." />
      </Helmet>
      <h1 className="sr-only">Roof Repair Scaffolding in Eltham, SE9</h1>
      <ServiceLocationPage page={pageData} slug="roof-repair-scaffolding-eltham" />
    </>
  );
}
