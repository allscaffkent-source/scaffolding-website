import { Helmet } from '@dr.pogodin/react-helmet';
import ServiceLocationPage from '@/components/allscaff/ServiceLocationPage';
import { repointing_scaffolding_beckenham as pageData } from 'virtual:content';

export default function RepointingScaffoldingBeckenhamPage() {
  return (
    <>
      <Helmet>
        <title>Repointing Scaffolding Beckenham | All Scaffolding Services</title>
        <meta name="description" content="Repointing scaffolding in Beckenham (BR3). Constructionline Gold accredited. Free site surveys, written quotes. Call 07956 491594." />
      </Helmet>
      <h1 className="sr-only">Repointing Scaffolding in Beckenham, BR3</h1>
      <ServiceLocationPage page={pageData} slug="repointing-scaffolding-beckenham" />
    </>
  );
}
