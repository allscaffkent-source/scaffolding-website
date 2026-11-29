import { Helmet } from '@dr.pogodin/react-helmet';
import ServiceLocationPage from '@/components/allscaff/ServiceLocationPage';
import { repointing_scaffolding_sevenoaks as pageData } from 'virtual:content';

export default function RepointingScaffoldingSevenoaksPage() {
  return (
    <>
      <Helmet>
        <title>Repointing Scaffolding Sevenoaks | All Scaffolding Services</title>
        <meta name="description" content="Repointing scaffolding in Sevenoaks (TN13, TN14). Constructionline Gold accredited. Free site surveys, written quotes. Call 07956 491594." />
      </Helmet>
      <h1 className="sr-only">Repointing Scaffolding in Sevenoaks, TN13, TN14</h1>
      <ServiceLocationPage page={pageData} slug="repointing-scaffolding-sevenoaks" />
    </>
  );
}
