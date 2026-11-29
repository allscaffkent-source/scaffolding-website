import { Helmet } from '@dr.pogodin/react-helmet';
import ServiceLocationPage from '@/components/allscaff/ServiceLocationPage';
import { roof_repair_scaffolding_gravesend as pageData } from 'virtual:content';

export default function RoofRepairScaffoldingGravesendPage() {
  return (
    <>
      <Helmet>
        <title>Roof Repair Scaffolding Gravesend | All Scaffolding Services</title>
        <meta name="description" content="Roof repair scaffolding in Gravesend (DA11, DA12). Constructionline Gold accredited. Free site surveys, written quotes. Call 07956 491594." />
      </Helmet>
      <h1 className="sr-only">Roof Repair Scaffolding in Gravesend, DA11, DA12</h1>
      <ServiceLocationPage page={pageData} slug="roof-repair-scaffolding-gravesend" />
    </>
  );
}
