import { Helmet } from '@dr.pogodin/react-helmet';
import ServiceLocationPage from '@/components/allscaff/ServiceLocationPage';
import { repointing_scaffolding_sidcup as pageData } from 'virtual:content';

export default function RepointingScaffoldingSidcupPage() {
  return (
    <>
      <Helmet>
        <title>Repointing Scaffolding Sidcup | All Scaffolding Services</title>
        <meta name="description" content="Repointing scaffolding in Sidcup (DA14, DA15). Constructionline Gold accredited. Free site surveys, written quotes. Call 07956 491594." />
      </Helmet>
      <h1 className="sr-only">Repointing Scaffolding in Sidcup, DA14, DA15</h1>
      <ServiceLocationPage page={pageData} slug="repointing-scaffolding-sidcup" />
    </>
  );
}
