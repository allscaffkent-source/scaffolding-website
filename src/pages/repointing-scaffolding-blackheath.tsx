import { Helmet } from '@dr.pogodin/react-helmet';
import ServiceLocationPage from '@/components/allscaff/ServiceLocationPage';
import { repointing_scaffolding_blackheath as pageData } from 'virtual:content';

export default function RepointingScaffoldingBlackheathPage() {
  return (
    <>
      <Helmet>
        <title>Repointing Scaffolding Blackheath | All Scaffolding Services</title>
        <meta name="description" content="Repointing scaffolding in Blackheath (SE3). Constructionline Gold accredited. Free site surveys, written quotes. Call 07956 491594." />
      </Helmet>
      <h1 className="sr-only">Repointing Scaffolding in Blackheath, SE3</h1>
      <ServiceLocationPage page={pageData} slug="repointing-scaffolding-blackheath" />
    </>
  );
}
