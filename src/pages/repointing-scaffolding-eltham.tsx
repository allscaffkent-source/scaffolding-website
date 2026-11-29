import { Helmet } from '@dr.pogodin/react-helmet';
import ServiceLocationPage from '@/components/allscaff/ServiceLocationPage';
import { repointing_scaffolding_eltham as pageData } from 'virtual:content';

export default function RepointingScaffoldingElthamPage() {
  return (
    <>
      <Helmet>
        <title>Repointing Scaffolding Eltham | All Scaffolding Services</title>
        <meta name="description" content="Repointing scaffolding in Eltham (SE9). Constructionline Gold accredited. Free site surveys, written quotes. Call 07956 491594." />
      </Helmet>
      <h1 className="sr-only">Repointing Scaffolding in Eltham, SE9</h1>
      <ServiceLocationPage page={pageData} slug="repointing-scaffolding-eltham" />
    </>
  );
}
