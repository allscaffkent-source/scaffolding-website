import { Helmet } from '@dr.pogodin/react-helmet';
import ServiceLocationPage from '@/components/allscaff/ServiceLocationPage';
import { repointing_scaffolding_bexley as pageData } from 'virtual:content';

export default function RepointingScaffoldingBexleyPage() {
  return (
    <>
      <Helmet>
        <title>Repointing Scaffolding Bexley | All Scaffolding Services</title>
        <meta name="description" content="Repointing scaffolding in Bexley (DA5). Constructionline Gold accredited. Free site surveys, written quotes. Call 07956 491594." />
      </Helmet>
      <h1 className="sr-only">Repointing Scaffolding in Bexley, DA5</h1>
      <ServiceLocationPage page={pageData} slug="repointing-scaffolding-bexley" />
    </>
  );
}
