import { Helmet } from '@dr.pogodin/react-helmet';
import ServiceLocationPage from '@/components/allscaff/ServiceLocationPage';
import { repointing_scaffolding_orpington as pageData } from 'virtual:content';

export default function RepointingScaffoldingOrpingtonPage() {
  return (
    <>
      <Helmet>
        <title>Repointing Scaffolding Orpington | All Scaffolding Services</title>
        <meta name="description" content="Repointing scaffolding in Orpington (BR5, BR6). Constructionline Gold accredited. Free site surveys, written quotes. Call 07956 491594." />
      </Helmet>
      <h1 className="sr-only">Repointing Scaffolding in Orpington, BR5, BR6</h1>
      <ServiceLocationPage page={pageData} slug="repointing-scaffolding-orpington" />
    </>
  );
}
