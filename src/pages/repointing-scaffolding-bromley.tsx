import { Helmet } from '@dr.pogodin/react-helmet';
import ServiceLocationPage from '@/components/allscaff/ServiceLocationPage';
import { repointing_scaffolding_bromley as pageData } from 'virtual:content';

export default function RepointingScaffoldingBromleyPage() {
  return (
    <>
      <Helmet>
        <title>Repointing Scaffolding Bromley | All Scaffolding Services</title>
        <meta name="description" content="Repointing scaffolding in Bromley (BR1, BR2). Constructionline Gold accredited. Free site surveys, written quotes. Call 07956 491594." />
      </Helmet>
      <h1 className="sr-only">Repointing Scaffolding in Bromley, BR1, BR2</h1>
      <ServiceLocationPage page={pageData} slug="repointing-scaffolding-bromley" />
    </>
  );
}
