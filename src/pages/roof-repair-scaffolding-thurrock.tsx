import { Helmet } from '@dr.pogodin/react-helmet';
import ServiceLocationPage from '@/components/allscaff/ServiceLocationPage';
import { roof_repair_scaffolding_thurrock as pageData } from 'virtual:content';

export default function RoofRepairScaffoldingThurrockPage() {
  return (
    <>
      <Helmet>
        <title>Roof Repair Scaffolding Thurrock | All Scaffolding Services</title>
        <meta name="description" content="Roof repair scaffolding in Thurrock (RM16–RM20). Constructionline Gold accredited. Free site surveys, written quotes. Call 07956 491594." />
      </Helmet>
      <h1 className="sr-only">Roof Repair Scaffolding in Thurrock, RM16–RM20</h1>
      <ServiceLocationPage page={pageData} slug="roof-repair-scaffolding-thurrock" />
    </>
  );
}
