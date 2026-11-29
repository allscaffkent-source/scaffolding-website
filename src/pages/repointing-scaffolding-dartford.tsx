import { Helmet } from '@dr.pogodin/react-helmet';
import ServiceLocationPage from '@/components/allscaff/ServiceLocationPage';
import { repointing_scaffolding_dartford as pageData } from 'virtual:content';

export default function RepointingScaffoldingDartfordPage() {
  return (
    <>
      <Helmet>
        <title>Repointing Scaffolding Dartford | All Scaffolding Services</title>
        <meta name="description" content="Repointing scaffolding in Dartford (DA1, DA2). Constructionline Gold accredited. Free site surveys, written quotes. Call 07956 491594." />
      </Helmet>
      <h1 className="sr-only">Repointing Scaffolding in Dartford, DA1, DA2</h1>
      <ServiceLocationPage page={pageData} slug="repointing-scaffolding-dartford" />
    </>
  );
}
