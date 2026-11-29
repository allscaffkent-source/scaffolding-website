import { Helmet } from '@dr.pogodin/react-helmet';
import ServiceLocationPage from '@/components/allscaff/ServiceLocationPage';
import { repointing_scaffolding_medway as pageData } from 'virtual:content';

export default function RepointingScaffoldingMedwayPage() {
  return (
    <>
      <Helmet>
        <title>Repointing Scaffolding Medway | All Scaffolding Services</title>
        <meta name="description" content="Repointing scaffolding in Medway (ME1–ME8). Constructionline Gold accredited. Free site surveys, written quotes. Call 07956 491594." />
      </Helmet>
      <h1 className="sr-only">Repointing Scaffolding in Medway, ME1–ME8</h1>
      <ServiceLocationPage page={pageData} slug="repointing-scaffolding-medway" />
    </>
  );
}
