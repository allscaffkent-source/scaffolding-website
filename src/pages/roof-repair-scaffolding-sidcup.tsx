import { Helmet } from '@dr.pogodin/react-helmet';
import ServiceLocationPage from '@/components/allscaff/ServiceLocationPage';
import { roof_repair_scaffolding_sidcup as pageData } from 'virtual:content';

export default function RoofRepairScaffoldingSidcupPage() {
  return (
    <>
      <Helmet>
        <title>Roof Repair Scaffolding Sidcup | All Scaffolding Services</title>
        <meta name="description" content="Roof repair scaffolding in Sidcup (DA14, DA15). Constructionline Gold accredited. Free site surveys, written quotes. Call 07956 491594." />
      </Helmet>
      <h1 className="sr-only">Roof Repair Scaffolding in Sidcup, DA14, DA15</h1>
      <ServiceLocationPage page={pageData} slug="roof-repair-scaffolding-sidcup" />
    </>
  );
}
