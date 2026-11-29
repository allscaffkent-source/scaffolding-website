import { Helmet } from '@dr.pogodin/react-helmet';
import ServiceLocationPage from '@/components/allscaff/ServiceLocationPage';
import { repointing_scaffolding_swanley as pageData } from 'virtual:content';

export default function RepointingScaffoldingSwanleyPage() {
  return (
    <>
      <Helmet>
        <title>Repointing Scaffolding Swanley | All Scaffolding Services</title>
        <meta name="description" content="Repointing scaffolding in Swanley (BR8). Constructionline Gold accredited. Free site surveys, written quotes. Call 07956 491594." />
      </Helmet>
      <h1 className="sr-only">Repointing Scaffolding in Swanley, BR8</h1>
      <ServiceLocationPage page={pageData} slug="repointing-scaffolding-swanley" />
    </>
  );
}
