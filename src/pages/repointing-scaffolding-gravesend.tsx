import { Helmet } from '@dr.pogodin/react-helmet';
import ServiceLocationPage from '@/components/allscaff/ServiceLocationPage';
import { repointing_scaffolding_gravesend as pageData } from 'virtual:content';

export default function RepointingScaffoldingGravesendPage() {
  return (
    <>
      <Helmet>
        <title>Repointing Scaffolding Gravesend | All Scaffolding Services</title>
        <meta name="description" content="Repointing scaffolding in Gravesend (DA11, DA12). Constructionline Gold accredited. Free site surveys, written quotes. Call 07956 491594." />
      </Helmet>
      <h1 className="sr-only">Repointing Scaffolding in Gravesend, DA11, DA12</h1>
      <ServiceLocationPage page={pageData} slug="repointing-scaffolding-gravesend" />
    </>
  );
}
