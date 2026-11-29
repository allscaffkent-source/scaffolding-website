import { Helmet } from '@dr.pogodin/react-helmet';
import ServiceLocationPage from '@/components/allscaff/ServiceLocationPage';
import { repointing_scaffolding_lewisham as pageData } from 'virtual:content';

export default function RepointingScaffoldingLewishamPage() {
  return (
    <>
      <Helmet>
        <title>Repointing Scaffolding Lewisham | All Scaffolding Services</title>
        <meta name="description" content="Repointing scaffolding in Lewisham (SE13). Constructionline Gold accredited. Free site surveys, written quotes. Call 07956 491594." />
      </Helmet>
      <h1 className="sr-only">Repointing Scaffolding in Lewisham, SE13</h1>
      <ServiceLocationPage page={pageData} slug="repointing-scaffolding-lewisham" />
    </>
  );
}
