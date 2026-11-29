import { Helmet } from '@dr.pogodin/react-helmet';
import ServiceLocationPage from '@/components/allscaff/ServiceLocationPage';
import { repointing_scaffolding_tonbridge as pageData } from 'virtual:content';

export default function RepointingScaffoldingTonbridgePage() {
  return (
    <>
      <Helmet>
        <title>Repointing Scaffolding Tonbridge | All Scaffolding Services</title>
        <meta name="description" content="Repointing scaffolding in Tonbridge (TN9, TN10). Constructionline Gold accredited. Free site surveys, written quotes. Call 07956 491594." />
      </Helmet>
      <h1 className="sr-only">Repointing Scaffolding in Tonbridge, TN9, TN10</h1>
      <ServiceLocationPage page={pageData} slug="repointing-scaffolding-tonbridge" />
    </>
  );
}
