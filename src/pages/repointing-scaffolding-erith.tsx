import { Helmet } from '@dr.pogodin/react-helmet';
import ServiceLocationPage from '@/components/allscaff/ServiceLocationPage';
import { repointing_scaffolding_erith as pageData } from 'virtual:content';

export default function RepointingScaffoldingErithPage() {
  return (
    <>
      <Helmet>
        <title>Repointing Scaffolding Erith | All Scaffolding Services</title>
        <meta name="description" content="Repointing scaffolding in Erith (DA8). Constructionline Gold accredited. Free site surveys, written quotes. Call 07956 491594." />
      </Helmet>
      <h1 className="sr-only">Repointing Scaffolding in Erith, DA8</h1>
      <ServiceLocationPage page={pageData} slug="repointing-scaffolding-erith" />
    </>
  );
}
