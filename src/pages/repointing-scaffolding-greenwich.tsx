import { Helmet } from '@dr.pogodin/react-helmet';
import ServiceLocationPage from '@/components/allscaff/ServiceLocationPage';
import { repointing_scaffolding_greenwich as pageData } from 'virtual:content';

export default function RepointingScaffoldingGreenwichPage() {
  return (
    <>
      <Helmet>
        <title>Repointing Scaffolding Greenwich | All Scaffolding Services</title>
        <meta name="description" content="Repointing scaffolding in Greenwich (SE10). Constructionline Gold accredited. Free site surveys, written quotes. Call 07956 491594." />
      </Helmet>
      <h1 className="sr-only">Repointing Scaffolding in Greenwich, SE10</h1>
      <ServiceLocationPage page={pageData} slug="repointing-scaffolding-greenwich" />
    </>
  );
}
