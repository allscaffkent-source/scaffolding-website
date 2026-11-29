import { Helmet } from '@dr.pogodin/react-helmet';
import ServiceLocationPage from '@/components/allscaff/ServiceLocationPage';
import { repointing_scaffolding_tunbridge_wells as pageData } from 'virtual:content';

export default function RepointingScaffoldingTunbridgeWellsPage() {
  return (
    <>
      <Helmet>
        <title>Repointing Scaffolding Tunbridge Wells | All Scaffolding Services</title>
        <meta name="description" content="Repointing scaffolding in Tunbridge Wells (TN1, TN2, TN4). Constructionline Gold accredited. Free site surveys, written quotes. Call 07956 491594." />
      </Helmet>
      <h1 className="sr-only">Repointing Scaffolding in Tunbridge Wells, TN1, TN2, TN4</h1>
      <ServiceLocationPage page={pageData} slug="repointing-scaffolding-tunbridge-wells" />
    </>
  );
}
