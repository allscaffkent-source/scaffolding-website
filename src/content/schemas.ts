import { z } from 'zod';

// Shared schema for full-standard area pages
const areaLinkItem = z.object({
  "id": z.string(),
  "label": z.string(),
  "href": z.string(),
  "subtitle": z.string().optional()
});
const areaServiceItem = z.object({
  "id": z.string(),
  "heading": z.string(),
  "body": z.string()
});
const areaWhoItem = z.object({
  "id": z.string(),
  "heading": z.string(),
  "body": z.string()
});
const areaBuildingType = z.object({
  "id": z.string(),
  "text": z.string()
});
const areaWhyItem = z.object({
  "id": z.string(),
  "text": z.string()
});
const areaFaqItem = z.object({
  "id": z.string(),
  "q": z.string(),
  "a": z.string()
});
const fullAreaPageSchema = z.object({
  "metaTitle": z.string(),
  "metaDesc": z.string(),
  "h1": z.string(),
  "eyebrow": z.string(),
  "breadcrumb": z.string(),
  "tagline": z.string(),
  "intro": z.string(),
  "body1": z.string(),
  "body2": z.string(),
  "accessHeading": z.string(),
  "accessBody": z.string(),
  "servicesHeading": z.string(),
  "services": z.array(areaServiceItem),
  "projectPlanningHeading": z.string(),
  "projectPlanningBody": z.string(),
  "buildingTypesHeading": z.string(),
  "buildingTypes": z.array(areaBuildingType),
  "whoWeWorkWithHeading": z.string(),
  "whoWeWorkWithBody": z.string(),
  "whoWeWorkWith": z.array(areaWhoItem),
  "whyHeading": z.string(),
  "whyItems": z.array(areaWhyItem),
  "localAreasHeading": z.string(),
  "localAreasIntro": z.string(),
  "localAreas": z.array(z.string()),
  "localAreasBody": z.string(),
  "nearbyHeading": z.string(),
  "nearbyLinks": z.array(areaLinkItem),
  "serviceLinksHeading": z.string(),
  "serviceLinks": z.array(areaLinkItem),
  "ctaHeading": z.string(),
  "ctaBody": z.string(),
  "faqHeading": z.string(),
  "faqs": z.array(areaFaqItem),
  "highwayLinkText": z.string(),
  "highwayLinkUrl": z.string()
});
const areaLocalAreaItem = z.object({
  "id": z.string(),
  "name": z.string(),
  "body": z.string(),
  "href": z.string().optional()
});
const areaCredentialItem = z.object({
  "id": z.string(),
  "heading": z.string(),
  "body": z.string()
});
const tier1AreaPageSchema = z.object({
  "metaTitle": z.string(),
  "metaDesc": z.string(),
  "h1": z.string(),
  "eyebrow": z.string(),
  "breadcrumb": z.string(),
  "tagline": z.string(),
  "coreAreaHeading": z.string(),
  "coreAreaBody1": z.string(),
  "coreAreaBody2": z.string(),
  "coreAreaBody3": z.string(),
  "domesticHeading": z.string(),
  "domesticBody1": z.string(),
  "domesticBody2": z.string(),
  "domesticServices": z.array(areaServiceItem),
  "roofingHeading": z.string(),
  "roofingBody1": z.string(),
  "roofingBody2": z.string(),
  "roofingBody3": z.string(),
  "loftExtensionHeading": z.string(),
  "loftExtensionBody1": z.string(),
  "loftExtensionBody2": z.string(),
  "loftExtensionBody3": z.string(),
  "commercialHeading": z.string(),
  "commercialBody1": z.string(),
  "commercialBody2": z.string(),
  "commercialBody3": z.string(),
  "tradeHeading": z.string(),
  "tradeBody1": z.string(),
  "tradeItems": z.array(areaServiceItem),
  "tradeBody2": z.string(),
  "tempRoofHeading": z.string(),
  "tempRoofBody1": z.string(),
  "tempRoofBody2": z.string(),
  "tempRoofBody3": z.string(),
  "chimneyHeading": z.string(),
  "chimneyBody1": z.string(),
  "chimneyBody2": z.string(),
  "chimneyBody3": z.string(),
  "hireHeading": z.string(),
  "hireBody1": z.string(),
  "hireBody2": z.string(),
  "hireBody3": z.string(),
  "emergencyHeading": z.string(),
  "emergencyBody1": z.string(),
  "emergencyBody2": z.string(),
  "propertyTypesHeading": z.string(),
  "propertyTypesBody1": z.string(),
  "propertyTypes": z.array(areaServiceItem),
  "highwaysHeading": z.string(),
  "highwaysBody1": z.string(),
  "highwaysBody2": z.string(),
  "highwaysBody3": z.string(),
  "highwayLinkText": z.string(),
  "highwayLinkUrl": z.string(),
  "howItWorksHeading": z.string(),
  "howItWorksIntro": z.string(),
  "howItWorksSteps": z.array(z.object({
    "id": z.string(),
    "step": z.string(),
    "body": z.string()
  })),
  "credentialsHeading": z.string().default("Why choose All Scaff UK"),
  "credentialsBody": z.string().default("Professional, compliant scaffolding delivered by an experienced local team."),
  "credentials": z.array(areaCredentialItem).default([]),
  "whyHeading": z.string(),
  "whyItems": z.array(areaWhyItem),
  "localAreasHeading": z.string(),
  "localAreasIntro": z.string(),
  "localAreaItems": z.array(areaLocalAreaItem),
  "localAreasBody": z.string(),
  "nearbyHeading": z.string(),
  "nearbyLinks": z.array(areaLinkItem),
  "serviceLinksHeading": z.string(),
  "serviceLinks": z.array(areaLinkItem),
  "ctaHeading": z.string(),
  "ctaBody": z.string(),
  "faqHeading": z.string(),
  "faqs": z.array(areaFaqItem),
  "geoSearchHeading": z.string(),
  "geoSearchBody": z.array(z.string()),
  "renewablesHeading": z.string(),
  "renewablesBody1": z.string()
});

// schema version: 2
export const schemas = {
  pages: {
    home: z.object({
      "hero": z.object({
        "eyebrow": z.string(),
        "headline": z.string(),
        "cta_primary": z.string(),
        "cta_secondary": z.string(),
        "cta_secondary_href": z.string(),
        "subheadline": z.string()
      }),
      "trust_bar": z.array(z.object({
        "id": z.string(),
        "stat": z.string()
      })),
      "about": z.object({
        "pull_quote": z.string(),
        "body": z.string()
      }),
      "bento_cards": z.array(z.object({
        "id": z.string(),
        "title": z.string(),
        "body": z.string()
      })),
      "credentials": z.object({
        "eyebrow": z.string(),
        "headline": z.string(),
        "body": z.string()
      }),
      "coverage": z.object({
        "headline": z.string(),
        "body": z.string(),
        "kentLinkText": z.string()
      }),
      "contact": z.object({
        "headline": z.string(),
        "subtext": z.string()
      }),
      "homepageFaqs": z.array(z.object({
        "q": z.string(),
        "a": z.string(),
        "id": z.string()
      })),
      "tabs": z.array(z.object({
        "id": z.string(),
        "label": z.string()
      })),
      "coreServices": z.array(z.object({
        "label": z.string(),
        "desc": z.string(),
        "href": z.string(),
        "highlight": z.boolean(),
        "id": z.string()
      })),
      "secondaryServices": z.array(z.object({
        "label": z.string(),
        "href": z.string(),
        "desc": z.string(),
        "id": z.string()
      })),
      "coveragePoints": z.array(z.string())
    }),
    scaffolding_areas: z.object({
      "hero": z.object({
        "eyebrow": z.string(),
        "headline": z.string(),
        "subtext": z.string()
      }),
      "intro": z.object({
        "headline": z.string(),
        "body": z.string(),
        "bodyLinkText": z.string(),
        "bodyLinkHref": z.string(),
        "bodyPost": z.string()
      }),
      "cta": z.object({
        "headline": z.string(),
        "body": z.string(),
        "button": z.string()
      }),
      "areas": z.array(z.object({
        "id": z.string(),
        "name": z.string(),
        "description": z.string()
      }))
    }),
    chimney_scaffolding: z.object({
      "pricingHeading": z.string(),
      "pricingFactors": z.array(z.string()),
      "relatedServices": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "href": z.string()
      })),
      "faqs": z.array(z.object({
        "id": z.string(),
        "q": z.string(),
        "a": z.string()
      })),
      "areaLinks": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "href": z.string()
      }))
    }),
    commercial_scaffolding: z.object({
      "pricingHeading": z.string(),
      "pricingFactors": z.array(z.string()),
      "introHeading": z.string(),
      "introBody1": z.string(),
      "introBody2": z.string(),
      "introBody3": z.string(),
      "systemsHeading": z.string(),
      "systemsBody1": z.string(),
      "systemsBody2": z.string(),
      "systems": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "sectorsHeading": z.string(),
      "sectorsBody1": z.string(),
      "sectorsBody2": z.string(),
      "sectors": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "complianceHeading": z.string(),
      "complianceBody1": z.string(),
      "complianceBody2": z.string(),
      "complianceBody3": z.string(),
      "complianceItems": z.array(z.object({
        "id": z.string(),
        "text": z.string()
      })),
      "industrialHeading": z.string(),
      "industrialBody1": z.string(),
      "industrialBody2": z.string(),
      "tempRoofHeading": z.string(),
      "tempRoofBody1": z.string(),
      "tempRoofBody2": z.string(),
      "pavementProjectHeading": z.string(),
      "pavementProjectSubheading": z.string(),
      "pavementProjectIntro": z.string(),
      "pavementProjectVideoCaption": z.string(),
      "pavementProjectSections": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "pavementProjectCta": z.string(),
      "occupiedSitesHeading": z.string(),
      "occupiedSitesIntro1": z.string(),
      "occupiedSitesIntro2": z.string(),
      "occupiedSitesSubheading1": z.string(),
      "occupiedSitesBody1": z.string(),
      "occupiedSitesCards": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "occupiedSitesSubheading2": z.string(),
      "occupiedSitesClosing1": z.string(),
      "occupiedSitesClosing2": z.string(),
      "occupiedSitesClosing3": z.string(),
      "howItWorksHeading": z.string(),
      "howItWorksIntro": z.string(),
      "howItWorksSteps": z.array(z.object({
        "id": z.string(),
        "step": z.string(),
        "body": z.string()
      })),
      "credentialsHeading": z.string().optional(),
      "credentialsBody": z.string().optional(),
      "credentials": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })).optional(),
      "whyHeading": z.string(),
      "whyItems": z.array(z.object({
        "id": z.string(),
        "text": z.string()
      })),
      "faqHeading": z.string(),
      "faqs": z.array(z.object({
        "id": z.string(),
        "q": z.string(),
        "a": z.string()
      })),
      "areaLinksHeading": z.string(),
      "areaLinksIntro": z.string(),
      "areaLinks": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "href": z.string(),
        "subtitle": z.string().optional()
      }))
    }),
    domestic_scaffolding: z.object({
      "pricingHeading": z.string(),
      "pricingFactors": z.array(z.string()),
      "introHeading": z.string(),
      "introBody1": z.string(),
      "introBody2": z.string(),
      "introBody3": z.string(),
      "roofingHeading": z.string(),
      "roofingBody1": z.string(),
      "roofingBody2": z.string(),
      "roofingBody3": z.string(),
      "loftHeading": z.string(),
      "loftBody1": z.string(),
      "loftBody2": z.string(),
      "loftBody3": z.string(),
      "chimneyHeading": z.string(),
      "chimneyBody1": z.string(),
      "chimneyBody2": z.string(),
      "chimneyBody3": z.string(),
      "renderingHeading": z.string(),
      "renderingBody1": z.string(),
      "renderingBody2": z.string(),
      "hireHeading": z.string(),
      "hireBody1": z.string(),
      "hireBody2": z.string(),
      "hireBody3": z.string(),
      "propertyTypesHeading": z.string(),
      "propertyTypesBody1": z.string(),
      "propertyTypes": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "howItWorksHeading": z.string(),
      "howItWorksIntro": z.string(),
      "howItWorksSteps": z.array(z.object({
        "id": z.string(),
        "step": z.string(),
        "body": z.string()
      })),
      "credentialsHeading": z.string().optional(),
      "credentialsBody": z.string().optional(),
      "credentials": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })).optional(),
      "whyHeading": z.string(),
      "whyItems": z.array(z.object({
        "id": z.string(),
        "text": z.string()
      })),
      "faqHeading": z.string(),
      "faqs": z.array(z.object({
        "id": z.string(),
        "q": z.string(),
        "a": z.string()
      })),
      "areaLinksHeading": z.string(),
      "areaLinksIntro": z.string(),
      "areaLinks": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "href": z.string()
      })),
      "serviceLinksHeading": z.string(),
      "serviceLinks": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "href": z.string(),
        "subtitle": z.string().optional()
      })),
      "guidePricesHeading": z.string().optional(),
      "guidePricesIntro": z.string().optional(),
      "guidePricesItems": z.array(z.object({
        "id": z.string(),
        "job": z.string(),
        "range": z.string(),
        "detail": z.string()
      })).optional(),
      "guidePricesIncluded": z.string().optional(),
      "guidePricesCta": z.string().optional()
    }),
    builders_scaffold_kent: z.object({
      "introBody1": z.string(),
      "introBody2": z.string(),
      "extensionsHeading": z.string(),
      "extensionsBody1": z.string(),
      "extensionsBody2": z.string(),
      "newBuildsHeading": z.string(),
      "newBuildsBody1": z.string(),
      "newBuildsBody2": z.string(),
      "refurbishmentsHeading": z.string(),
      "refurbishmentsBody1": z.string(),
      "refurbishmentsBody2": z.string(),
      "tradeAccountHeading": z.string(),
      "tradeAccountBody1": z.string(),
      "tradeAccountBody2": z.string(),
      "sections": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "items": z.array(z.string())
      })),
      "whyItems": z.array(z.string()),
      "pricingHeading": z.string(),
      "pricingFactors": z.array(z.string()),
      "faqs": z.array(z.object({
        "id": z.string(),
        "q": z.string(),
        "a": z.string()
      })),
      "areaLinks": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "href": z.string()
      })),
      "relatedServices": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "href": z.string()
      }))
    }),
    scaffolding_in_bexley: z.object({
      "metaTitle": z.string(),
      "metaDesc": z.string(),
      "h1": z.string(),
      "eyebrow": z.string(),
      "breadcrumb": z.string(),
      "tagline": z.string(),
      "coreAreaHeading": z.string(),
      "coreAreaBody1": z.string(),
      "coreAreaBody2": z.string(),
      "coreAreaBody3": z.string(),
      "domesticHeading": z.string(),
      "domesticBody1": z.string(),
      "domesticBody2": z.string(),
      "domesticServices": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "roofingHeading": z.string(),
      "roofingBody1": z.string(),
      "roofingBody2": z.string(),
      "roofingBody3": z.string(),
      "loftExtensionHeading": z.string(),
      "loftExtensionBody1": z.string(),
      "loftExtensionBody2": z.string(),
      "loftExtensionBody3": z.string(),
      "commercialHeading": z.string(),
      "commercialBody1": z.string(),
      "commercialBody2": z.string(),
      "commercialBody3": z.string(),
      "tradeHeading": z.string(),
      "tradeBody1": z.string(),
      "tradeItems": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "tradeBody2": z.string(),
      "tempRoofHeading": z.string(),
      "tempRoofBody1": z.string(),
      "tempRoofBody2": z.string(),
      "tempRoofBody3": z.string(),
      "chimneyHeading": z.string(),
      "chimneyBody1": z.string(),
      "chimneyBody2": z.string(),
      "chimneyBody3": z.string(),
      "hireHeading": z.string(),
      "hireBody1": z.string(),
      "hireBody2": z.string(),
      "hireBody3": z.string(),
      "emergencyHeading": z.string(),
      "emergencyBody1": z.string(),
      "emergencyBody2": z.string(),
      "propertyTypesHeading": z.string(),
      "propertyTypesBody1": z.string(),
      "propertyTypes": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "highwaysHeading": z.string(),
      "highwaysBody1": z.string(),
      "highwaysBody2": z.string(),
      "highwaysBody3": z.string(),
      "highwayLinkText": z.string(),
      "highwayLinkUrl": z.string(),
      "howItWorksHeading": z.string(),
      "howItWorksIntro": z.string(),
      "howItWorksSteps": z.array(z.object({
        "id": z.string(),
        "step": z.string(),
        "body": z.string()
      })),
      "credentialsHeading": z.string(),
      "credentialsBody": z.string(),
      "credentials": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "whyHeading": z.string(),
      "whyItems": z.array(z.object({
        "id": z.string(),
        "text": z.string()
      })),
      "localAreasHeading": z.string(),
      "localAreasIntro": z.string(),
      "localAreaItems": z.array(z.object({
        "id": z.string(),
        "name": z.string(),
        "body": z.string()
      })),
      "localAreasBody": z.string(),
      "faqHeading": z.string(),
      "faqs": z.array(z.object({
        "id": z.string(),
        "q": z.string(),
        "a": z.string()
      })),
      "nearbyHeading": z.string(),
      "nearbyLinks": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "href": z.string()
      })),
      "serviceLinksHeading": z.string(),
      "serviceLinks": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "href": z.string(),
        "subtitle": z.string().optional()
      })),
      "ctaHeading": z.string(),
      "ctaBody": z.string(),
      "geoSearchHeading": z.string(),
      "geoSearchBody": z.array(z.string()),
      "renewablesHeading": z.string(),
      "renewablesBody1": z.string(),
      "renderingHeading": z.string(),
      "renderingBody1": z.string()
    }),
    scaffolding_in_sidcup: tier1AreaPageSchema,
    scaffolding_in_bromley: tier1AreaPageSchema,
    scaffolding_chislehurst: z.object({
      "metaTitle": z.string(),
      "metaDesc": z.string(),
      "h1": z.string(),
      "eyebrow": z.string(),
      "breadcrumb": z.string(),
      "tagline": z.string(),
      "intro": z.string(),
      "body1": z.string(),
      "body2": z.string(),
      "localCharacterHeading": z.string(),
      "localCharacterBody": z.string(),
      "servicesHeading": z.string(),
      "services": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "accessHeading": z.string(),
      "accessBody": z.string(),
      "buildingTypesHeading": z.string(),
      "buildingTypes": z.array(z.object({
        "id": z.string(),
        "text": z.string()
      })),
      "whoWeWorkWithHeading": z.string(),
      "whoWeWorkWithBody": z.string(),
      "whoWeWorkWith": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "whyHeading": z.string(),
      "whyItems": z.array(z.object({
        "id": z.string(),
        "text": z.string()
      })),
      "localAreasHeading": z.string(),
      "localAreasIntro": z.string(),
      "localAreas": z.array(z.string()),
      "localAreasBody": z.string(),
      "nearbyHeading": z.string(),
      "nearbyLinks": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "href": z.string()
      })),
      "serviceLinksHeading": z.string(),
      "serviceLinks": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "href": z.string(),
        "subtitle": z.string().optional()
      })),
      "ctaHeading": z.string(),
      "ctaBody": z.string(),
      "faqHeading": z.string(),
      "faqs": z.array(z.object({
        "id": z.string(),
        "q": z.string(),
        "a": z.string()
      })),
      "highwayLinkText": z.string().optional(),
      "highwayLinkUrl": z.string().optional()
    }),
    scaffolding_in_crayford: tier1AreaPageSchema,
    scaffolding_in_dartford: z.object({
      "metaTitle": z.string(),
      "metaDesc": z.string(),
      "h1": z.string(),
      "eyebrow": z.string(),
      "breadcrumb": z.string(),
      "tagline": z.string(),
      "coreAreaHeading": z.string(),
      "coreAreaBody1": z.string(),
      "coreAreaBody2": z.string(),
      "coreAreaBody3": z.string(),
      "domesticHeading": z.string(),
      "domesticBody1": z.string(),
      "domesticBody2": z.string(),
      "domesticServices": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "roofingHeading": z.string(),
      "roofingBody1": z.string(),
      "roofingBody2": z.string(),
      "roofingBody3": z.string(),
      "loftExtensionHeading": z.string(),
      "loftExtensionBody1": z.string(),
      "loftExtensionBody2": z.string(),
      "loftExtensionBody3": z.string(),
      "commercialHeading": z.string(),
      "commercialBody1": z.string(),
      "commercialBody2": z.string(),
      "commercialBody3": z.string(),
      "tradeHeading": z.string(),
      "tradeBody1": z.string(),
      "tradeItems": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "tradeBody2": z.string(),
      "tempRoofHeading": z.string(),
      "tempRoofBody1": z.string(),
      "tempRoofBody2": z.string(),
      "tempRoofBody3": z.string(),
      "chimneyHeading": z.string(),
      "chimneyBody1": z.string(),
      "chimneyBody2": z.string(),
      "chimneyBody3": z.string(),
      "hireHeading": z.string(),
      "hireBody1": z.string(),
      "hireBody2": z.string(),
      "hireBody3": z.string(),
      "emergencyHeading": z.string(),
      "emergencyBody1": z.string(),
      "emergencyBody2": z.string(),
      "propertyTypesHeading": z.string(),
      "propertyTypesBody1": z.string(),
      "propertyTypes": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "highwaysHeading": z.string(),
      "highwaysBody1": z.string(),
      "highwaysBody2": z.string(),
      "highwaysBody3": z.string(),
      "highwayLinkText": z.string(),
      "highwayLinkUrl": z.string(),
      "howItWorksHeading": z.string(),
      "howItWorksIntro": z.string(),
      "howItWorksSteps": z.array(z.object({
        "id": z.string(),
        "step": z.string(),
        "body": z.string()
      })),
      "whyHeading": z.string(),
      "whyItems": z.array(z.object({
        "id": z.string(),
        "text": z.string()
      })),
      "localAreasHeading": z.string(),
      "localAreasIntro": z.string(),
      "localAreaItems": z.array(z.object({
        "id": z.string(),
        "name": z.string(),
        "body": z.string()
      })),
      "localAreasBody": z.string(),
      "geoSearchHeading": z.string(),
      "geoSearchParas": z.array(z.string()),
      "nearbyHeading": z.string(),
      "nearbyLinks": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "href": z.string()
      })),
      "serviceLinksHeading": z.string(),
      "serviceLinks": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "href": z.string(),
        "subtitle": z.string().optional()
      })),
      "ctaHeading": z.string(),
      "ctaBody": z.string(),
      "faqHeading": z.string(),
      "faqs": z.array(z.object({
        "id": z.string(),
        "q": z.string(),
        "a": z.string()
      }))
    }),
    scaffolding_in_maidstone: z.object({
      "metaTitle": z.string(),
      "metaDesc": z.string(),
      "h1": z.string(),
      "eyebrow": z.string(),
      "breadcrumb": z.string(),
      "tagline": z.string(),
      "coreAreaHeading": z.string(),
      "coreAreaBody1": z.string(),
      "coreAreaBody2": z.string(),
      "coreAreaBody3": z.string(),
      "geoSearchHeading": z.string(),
      "geoSearchBody": z.array(z.string()),
      "domesticHeading": z.string(),
      "domesticBody1": z.string(),
      "domesticBody2": z.string(),
      "domesticServices": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "roofingHeading": z.string(),
      "roofingBody1": z.string(),
      "roofingBody2": z.string(),
      "roofingBody3": z.string(),
      "loftExtensionHeading": z.string(),
      "loftExtensionBody1": z.string(),
      "loftExtensionBody2": z.string(),
      "loftExtensionBody3": z.string(),
      "commercialHeading": z.string(),
      "commercialBody1": z.string(),
      "commercialBody2": z.string(),
      "commercialBody3": z.string(),
      "tradeHeading": z.string(),
      "tradeBody1": z.string(),
      "tradeItems": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "tradeBody2": z.string(),
      "tempRoofHeading": z.string(),
      "tempRoofBody1": z.string(),
      "tempRoofBody2": z.string(),
      "tempRoofBody3": z.string(),
      "chimneyHeading": z.string(),
      "chimneyBody1": z.string(),
      "chimneyBody2": z.string(),
      "chimneyBody3": z.string(),
      "hireHeading": z.string(),
      "hireBody1": z.string(),
      "hireBody2": z.string(),
      "hireBody3": z.string(),
      "emergencyHeading": z.string(),
      "emergencyBody1": z.string(),
      "emergencyBody2": z.string(),
      "propertyTypesHeading": z.string(),
      "propertyTypesBody1": z.string(),
      "propertyTypes": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "highwaysHeading": z.string(),
      "highwaysBody1": z.string(),
      "highwaysBody2": z.string(),
      "highwaysBody3": z.string(),
      "highwayLinkText": z.string(),
      "highwayLinkUrl": z.string(),
      "howItWorksHeading": z.string(),
      "howItWorksIntro": z.string(),
      "howItWorksSteps": z.array(z.object({
        "id": z.string(),
        "step": z.string(),
        "body": z.string()
      })),
      "credentialsHeading": z.string().optional(),
      "credentialsBody": z.string().optional(),
      "credentials": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })).optional(),
      "whyHeading": z.string(),
      "whyItems": z.array(z.object({
        "id": z.string(),
        "text": z.string()
      })),
      "localAreasHeading": z.string(),
      "localAreasIntro": z.string(),
      "localAreaItems": z.array(z.object({
        "id": z.string(),
        "name": z.string(),
        "body": z.string()
      })),
      "localAreasBody": z.string(),
      "faqHeading": z.string(),
      "faqs": z.array(z.object({
        "id": z.string(),
        "q": z.string(),
        "a": z.string()
      })),
      "nearbyHeading": z.string(),
      "nearbyLinks": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "href": z.string()
      })),
      "serviceLinksHeading": z.string(),
      "serviceLinks": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "href": z.string(),
        "subtitle": z.string().optional()
      })),
      "ctaHeading": z.string(),
      "ctaBody": z.string(),
      "renewablesHeading": z.string(),
      "renewablesBody1": z.string()
    }),
    privacy_policy: z.object({
      "title": z.string(),
      "lastUpdated": z.string(),
      "companyName": z.string(),
      "address": z.string(),
      "email": z.string(),
      "phone": z.string()
    }),
    scaffolding_services_1: z.object({
      "metaTitle": z.string(),
      "metaDesc": z.string(),
      "h1": z.string(),
      "eyebrow": z.string(),
      "breadcrumb": z.string(),
      "intro": z.string(),
      "services": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "whyItems": z.array(z.string()),
      "closingStatement": z.string(),
      "ctaHeading": z.string(),
      "supportingServicesHeading": z.string(),
      "supportingServices": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "href": z.string(),
        "body": z.string()
      })),
      "serviceLinks": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "href": z.string(),
        "subtitle": z.string().optional()
      })).optional()
    }),
    scaffolding_in_erith: z.object({
      "metaTitle": z.string(),
      "metaDesc": z.string(),
      "h1": z.string(),
      "eyebrow": z.string(),
      "breadcrumb": z.string(),
      "tagline": z.string(),
      "coreAreaHeading": z.string(),
      "coreAreaBody1": z.string(),
      "coreAreaBody2": z.string(),
      "coreAreaBody3": z.string(),
      "domesticHeading": z.string(),
      "domesticBody1": z.string(),
      "domesticBody2": z.string(),
      "domesticServices": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "roofingHeading": z.string(),
      "roofingBody1": z.string(),
      "roofingBody2": z.string(),
      "roofingBody3": z.string(),
      "loftExtensionHeading": z.string(),
      "loftExtensionBody1": z.string(),
      "loftExtensionBody2": z.string(),
      "loftExtensionBody3": z.string(),
      "commercialHeading": z.string(),
      "commercialBody1": z.string(),
      "commercialBody2": z.string(),
      "commercialBody3": z.string(),
      "tradeHeading": z.string(),
      "tradeBody1": z.string(),
      "tradeItems": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "tradeBody2": z.string(),
      "tempRoofHeading": z.string(),
      "tempRoofBody1": z.string(),
      "tempRoofBody2": z.string(),
      "tempRoofBody3": z.string(),
      "chimneyHeading": z.string(),
      "chimneyBody1": z.string(),
      "chimneyBody2": z.string(),
      "chimneyBody3": z.string(),
      "hireHeading": z.string(),
      "hireBody1": z.string(),
      "hireBody2": z.string(),
      "hireBody3": z.string(),
      "emergencyHeading": z.string(),
      "emergencyBody1": z.string(),
      "emergencyBody2": z.string(),
      "propertyTypesHeading": z.string(),
      "propertyTypesBody1": z.string(),
      "propertyTypes": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "highwaysHeading": z.string(),
      "highwaysBody1": z.string(),
      "highwaysBody2": z.string(),
      "highwaysBody3": z.string(),
      "highwayLinkText": z.string(),
      "highwayLinkUrl": z.string(),
      "howItWorksHeading": z.string(),
      "howItWorksIntro": z.string(),
      "howItWorksSteps": z.array(z.object({
        "id": z.string(),
        "step": z.string(),
        "body": z.string()
      })),
      "credentialsHeading": z.string().optional(),
      "credentialsBody": z.string().optional(),
      "credentials": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })).optional(),
      "whyHeading": z.string(),
      "whyItems": z.array(z.object({
        "id": z.string(),
        "text": z.string()
      })),
      "localAreasHeading": z.string(),
      "localAreasIntro": z.string(),
      "localAreaItems": z.array(z.object({
        "id": z.string(),
        "name": z.string(),
        "body": z.string()
      })),
      "localAreasBody": z.string(),
      "nearbyHeading": z.string(),
      "nearbyLinks": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "href": z.string()
      })),
      "serviceLinksHeading": z.string(),
      "serviceLinks": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "href": z.string(),
        "subtitle": z.string().optional()
      })),
      "ctaHeading": z.string(),
      "ctaBody": z.string(),
      "faqHeading": z.string(),
      "faqs": z.array(z.object({
        "id": z.string(),
        "q": z.string(),
        "a": z.string()
      })),
      "geoSearchHeading": z.string(),
      "geoSearchBody": z.array(z.string()),
      "renewablesHeading": z.string(),
      "renewablesBody1": z.string(),
      "industrialHeading": z.string(),
      "industrialBody1": z.string(),
      "industrialBody2": z.string()
    }),
    scaffolding_in_gravesend: z.object({
      "metaTitle": z.string(),
      "metaDesc": z.string(),
      "h1": z.string(),
      "eyebrow": z.string(),
      "breadcrumb": z.string(),
      "tagline": z.string(),
      "geoSearchHeading": z.string(),
      "geoSearchParas": z.array(z.string()),
      "renewablesHeading": z.string(),
      "renewablesBody1": z.string(),
      "coreAreaHeading": z.string(),
      "coreAreaBody1": z.string(),
      "coreAreaBody2": z.string(),
      "coreAreaBody3": z.string(),
      "domesticHeading": z.string(),
      "domesticBody1": z.string(),
      "domesticBody2": z.string(),
      "domesticServices": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "roofingHeading": z.string(),
      "roofingBody1": z.string(),
      "roofingBody2": z.string(),
      "roofingBody3": z.string(),
      "loftExtensionHeading": z.string(),
      "loftExtensionBody1": z.string(),
      "loftExtensionBody2": z.string(),
      "loftExtensionBody3": z.string(),
      "commercialHeading": z.string(),
      "commercialBody1": z.string(),
      "commercialBody2": z.string(),
      "commercialBody3": z.string(),
      "tradeHeading": z.string(),
      "tradeBody1": z.string(),
      "tradeItems": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "tradeBody2": z.string(),
      "tempRoofHeading": z.string(),
      "tempRoofBody1": z.string(),
      "tempRoofBody2": z.string(),
      "tempRoofBody3": z.string(),
      "chimneyHeading": z.string(),
      "chimneyBody1": z.string(),
      "chimneyBody2": z.string(),
      "chimneyBody3": z.string(),
      "hireHeading": z.string(),
      "hireBody1": z.string(),
      "hireBody2": z.string(),
      "hireBody3": z.string(),
      "emergencyHeading": z.string(),
      "emergencyBody1": z.string(),
      "emergencyBody2": z.string(),
      "propertyTypesHeading": z.string(),
      "propertyTypesBody1": z.string(),
      "propertyTypes": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "highwaysHeading": z.string(),
      "highwaysBody1": z.string(),
      "highwaysBody2": z.string(),
      "highwaysBody3": z.string(),
      "highwayLinkText": z.string(),
      "highwayLinkUrl": z.string(),
      "howItWorksHeading": z.string(),
      "howItWorksIntro": z.string(),
      "howItWorksSteps": z.array(z.object({
        "id": z.string(),
        "step": z.string(),
        "body": z.string()
      })),
      "credentialsHeading": z.string(),
      "credentialsBody": z.string(),
      "credentials": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "whyHeading": z.string(),
      "whyItems": z.array(z.object({
        "id": z.string(),
        "text": z.string()
      })),
      "localAreasHeading": z.string(),
      "localAreasIntro": z.string(),
      "localAreaItems": z.array(z.object({
        "id": z.string(),
        "name": z.string(),
        "body": z.string()
      })),
      "localAreasBody": z.string(),
      "nearbyHeading": z.string(),
      "nearbyLinks": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "href": z.string()
      })),
      "serviceLinksHeading": z.string(),
      "serviceLinks": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "href": z.string(),
        "subtitle": z.string().optional()
      })),
      "ctaHeading": z.string(),
      "ctaBody": z.string(),
      "faqHeading": z.string(),
      "faqs": z.array(z.object({
        "id": z.string(),
        "q": z.string(),
        "a": z.string()
      }))
    }),
    scaffolding_in_chislehurst: tier1AreaPageSchema,
    scaffolding_in_rochester: tier1AreaPageSchema,
    scaffolding_in_beckenham: tier1AreaPageSchema,
    scaffolding_in_sevenoaks: z.object({
      "metaTitle": z.string(),
      "metaDesc": z.string(),
      "h1": z.string(),
      "eyebrow": z.string(),
      "breadcrumb": z.string(),
      "tagline": z.string(),
      "coreAreaHeading": z.string(),
      "coreAreaBody1": z.string(),
      "coreAreaBody2": z.string(),
      "coreAreaBody3": z.string(),
      "domesticHeading": z.string(),
      "domesticBody1": z.string(),
      "domesticBody2": z.string(),
      "domesticServices": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "roofingHeading": z.string(),
      "roofingBody1": z.string(),
      "roofingBody2": z.string(),
      "roofingBody3": z.string(),
      "loftExtensionHeading": z.string(),
      "loftExtensionBody1": z.string(),
      "loftExtensionBody2": z.string(),
      "loftExtensionBody3": z.string(),
      "commercialHeading": z.string(),
      "commercialBody1": z.string(),
      "commercialBody2": z.string(),
      "commercialBody3": z.string(),
      "tradeHeading": z.string(),
      "tradeBody1": z.string(),
      "tradeItems": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "tradeBody2": z.string(),
      "tempRoofHeading": z.string(),
      "tempRoofBody1": z.string(),
      "tempRoofBody2": z.string(),
      "tempRoofBody3": z.string(),
      "chimneyHeading": z.string(),
      "chimneyBody1": z.string(),
      "chimneyBody2": z.string(),
      "chimneyBody3": z.string(),
      "hireHeading": z.string(),
      "hireBody1": z.string(),
      "hireBody2": z.string(),
      "hireBody3": z.string(),
      "emergencyHeading": z.string(),
      "emergencyBody1": z.string(),
      "emergencyBody2": z.string(),
      "propertyTypesHeading": z.string(),
      "propertyTypesBody1": z.string(),
      "propertyTypes": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "highwaysHeading": z.string(),
      "highwaysBody1": z.string(),
      "highwaysBody2": z.string(),
      "highwaysBody3": z.string(),
      "highwayLinkText": z.string(),
      "highwayLinkUrl": z.string(),
      "howItWorksHeading": z.string(),
      "howItWorksIntro": z.string(),
      "howItWorksSteps": z.array(z.object({
        "id": z.string(),
        "step": z.string(),
        "body": z.string()
      })),
      "credentialsHeading": z.string(),
      "credentialsBody": z.string(),
      "credentials": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "whyHeading": z.string(),
      "whyItems": z.array(z.object({
        "id": z.string(),
        "text": z.string()
      })),
      "localAreasHeading": z.string(),
      "localAreasIntro": z.string(),
      "localAreaItems": z.array(z.object({
        "id": z.string(),
        "name": z.string(),
        "body": z.string()
      })),
      "localAreasBody": z.string(),
      "nearbyHeading": z.string(),
      "nearbyLinks": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "href": z.string()
      })),
      "serviceLinksHeading": z.string(),
      "serviceLinks": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "href": z.string(),
        "subtitle": z.string().optional()
      })),
      "ctaHeading": z.string(),
      "ctaBody": z.string(),
      "faqHeading": z.string(),
      "faqs": z.array(z.object({
        "id": z.string(),
        "q": z.string(),
        "a": z.string()
      })),
      "geoSearchHeading": z.string(),
      "geoSearchBody": z.array(z.string()),
      "renewablesHeading": z.string(),
      "renewablesBody1": z.string(),
      "heritageHeading": z.string(),
      "heritageBody1": z.string(),
      "heritageBody2": z.string()
    }),
    scaffolding_in_swanley: z.object({
      "metaTitle": z.string(),
      "metaDesc": z.string(),
      "h1": z.string(),
      "eyebrow": z.string(),
      "breadcrumb": z.string(),
      "tagline": z.string(),
      "coreAreaHeading": z.string(),
      "coreAreaBody1": z.string(),
      "coreAreaBody2": z.string(),
      "coreAreaBody3": z.string(),
      "domesticHeading": z.string(),
      "domesticBody1": z.string(),
      "domesticBody2": z.string(),
      "domesticServices": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "roofingHeading": z.string(),
      "roofingBody1": z.string(),
      "roofingBody2": z.string(),
      "roofingBody3": z.string(),
      "loftExtensionHeading": z.string(),
      "loftExtensionBody1": z.string(),
      "loftExtensionBody2": z.string(),
      "loftExtensionBody3": z.string(),
      "commercialHeading": z.string(),
      "commercialBody1": z.string(),
      "commercialBody2": z.string(),
      "commercialBody3": z.string(),
      "tradeHeading": z.string(),
      "tradeBody1": z.string(),
      "tradeItems": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "tradeBody2": z.string(),
      "tempRoofHeading": z.string(),
      "tempRoofBody1": z.string(),
      "tempRoofBody2": z.string(),
      "tempRoofBody3": z.string(),
      "chimneyHeading": z.string(),
      "chimneyBody1": z.string(),
      "chimneyBody2": z.string(),
      "chimneyBody3": z.string(),
      "hireHeading": z.string(),
      "hireBody1": z.string(),
      "hireBody2": z.string(),
      "hireBody3": z.string(),
      "emergencyHeading": z.string(),
      "emergencyBody1": z.string(),
      "emergencyBody2": z.string(),
      "propertyTypesHeading": z.string(),
      "propertyTypesBody1": z.string(),
      "propertyTypes": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "highwaysHeading": z.string(),
      "highwaysBody1": z.string(),
      "highwaysBody2": z.string(),
      "highwaysBody3": z.string(),
      "highwayLinkText": z.string(),
      "highwayLinkUrl": z.string(),
      "howItWorksHeading": z.string(),
      "howItWorksIntro": z.string(),
      "howItWorksSteps": z.array(z.object({
        "id": z.string(),
        "step": z.string(),
        "body": z.string()
      })),
      "credentialsHeading": z.string().optional(),
      "credentialsBody": z.string().optional(),
      "credentials": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })).optional(),
      "whyHeading": z.string(),
      "whyItems": z.array(z.object({
        "id": z.string(),
        "text": z.string()
      })),
      "localAreasHeading": z.string(),
      "localAreasIntro": z.string(),
      "localAreaItems": z.array(z.object({
        "id": z.string(),
        "name": z.string(),
        "body": z.string()
      })),
      "localAreasBody": z.string(),
      "nearbyHeading": z.string(),
      "nearbyLinks": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "href": z.string()
      })),
      "serviceLinksHeading": z.string(),
      "serviceLinks": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "href": z.string(),
        "subtitle": z.string().optional()
      })),
      "ctaHeading": z.string(),
      "ctaBody": z.string(),
      "faqHeading": z.string(),
      "faqs": z.array(z.object({
        "id": z.string(),
        "q": z.string(),
        "a": z.string()
      })),
      "geoSearchHeading": z.string(),
      "geoSearchBody": z.array(z.string()),
      "renewablesHeading": z.string(),
      "renewablesBody1": z.string(),
      "yardHeading": z.string(),
      "yardBody1": z.string(),
      "yardBody2": z.string()
    }),
    scaffolding_in_medway: z.object({
      "metaTitle": z.string(),
      "metaDesc": z.string(),
      "h1": z.string(),
      "eyebrow": z.string(),
      "breadcrumb": z.string(),
      "tagline": z.string(),
      "coreAreaHeading": z.string(),
      "coreAreaBody1": z.string(),
      "coreAreaBody2": z.string(),
      "coreAreaBody3": z.string(),
      "domesticHeading": z.string(),
      "domesticBody1": z.string(),
      "domesticBody2": z.string(),
      "domesticServices": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "roofingHeading": z.string(),
      "roofingBody1": z.string(),
      "roofingBody2": z.string(),
      "roofingBody3": z.string(),
      "loftExtensionHeading": z.string(),
      "loftExtensionBody1": z.string(),
      "loftExtensionBody2": z.string(),
      "loftExtensionBody3": z.string(),
      "commercialHeading": z.string(),
      "commercialBody1": z.string(),
      "commercialBody2": z.string(),
      "commercialBody3": z.string(),
      "tradeHeading": z.string(),
      "tradeBody1": z.string(),
      "tradeItems": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "tradeBody2": z.string(),
      "tempRoofHeading": z.string(),
      "tempRoofBody1": z.string(),
      "tempRoofBody2": z.string(),
      "tempRoofBody3": z.string(),
      "chimneyHeading": z.string(),
      "chimneyBody1": z.string(),
      "chimneyBody2": z.string(),
      "chimneyBody3": z.string(),
      "hireHeading": z.string(),
      "hireBody1": z.string(),
      "hireBody2": z.string(),
      "hireBody3": z.string(),
      "emergencyHeading": z.string(),
      "emergencyBody1": z.string(),
      "emergencyBody2": z.string(),
      "propertyTypesHeading": z.string(),
      "propertyTypesBody1": z.string(),
      "propertyTypes": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "highwaysHeading": z.string(),
      "highwaysBody1": z.string(),
      "highwaysBody2": z.string(),
      "highwaysBody3": z.string(),
      "highwayLinkText": z.string(),
      "highwayLinkUrl": z.string(),
      "howItWorksHeading": z.string(),
      "howItWorksIntro": z.string(),
      "howItWorksSteps": z.array(z.object({
        "id": z.string(),
        "step": z.string(),
        "body": z.string()
      })),
      "credentialsHeading": z.string().optional(),
      "credentialsBody": z.string().optional(),
      "credentials": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })).optional(),
      "whyHeading": z.string(),
      "whyItems": z.array(z.object({
        "id": z.string(),
        "text": z.string()
      })),
      "localAreasHeading": z.string(),
      "localAreasIntro": z.string(),
      "localAreasNavHeading": z.string(),
      "localAreasNavIntro": z.string(),
      "localAreaItems": z.array(z.object({
        "id": z.string(),
        "name": z.string(),
        "body": z.string()
      })),
      "localAreasBody": z.string(),
      "nearbyHeading": z.string(),
      "nearbyLinks": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "href": z.string()
      })),
      "serviceLinksHeading": z.string(),
      "serviceLinks": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "href": z.string(),
        "subtitle": z.string().optional()
      })),
      "ctaHeading": z.string(),
      "ctaBody": z.string(),
      "faqHeading": z.string(),
      "faqs": z.array(z.object({
        "id": z.string(),
        "q": z.string(),
        "a": z.string()
      }))
    }),
    scaffolding_in_welling: tier1AreaPageSchema,
    scaffolding_in_orpington: z.object({
      "metaTitle": z.string(),
      "metaDesc": z.string(),
      "h1": z.string(),
      "eyebrow": z.string(),
      "breadcrumb": z.string(),
      "tagline": z.string(),
      "coreAreaHeading": z.string(),
      "coreAreaBody1": z.string(),
      "coreAreaBody2": z.string(),
      "coreAreaBody3": z.string(),
      "domesticHeading": z.string(),
      "domesticBody1": z.string(),
      "domesticBody2": z.string(),
      "domesticServices": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "roofingHeading": z.string(),
      "roofingBody1": z.string(),
      "roofingBody2": z.string(),
      "roofingBody3": z.string(),
      "loftExtensionHeading": z.string(),
      "loftExtensionBody1": z.string(),
      "loftExtensionBody2": z.string(),
      "loftExtensionBody3": z.string(),
      "commercialHeading": z.string(),
      "commercialBody1": z.string(),
      "commercialBody2": z.string(),
      "commercialBody3": z.string(),
      "tradeHeading": z.string(),
      "tradeBody1": z.string(),
      "tradeItems": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "tradeBody2": z.string(),
      "tempRoofHeading": z.string(),
      "tempRoofBody1": z.string(),
      "tempRoofBody2": z.string(),
      "tempRoofBody3": z.string(),
      "chimneyHeading": z.string(),
      "chimneyBody1": z.string(),
      "chimneyBody2": z.string(),
      "chimneyBody3": z.string(),
      "hireHeading": z.string(),
      "hireBody1": z.string(),
      "hireBody2": z.string(),
      "hireBody3": z.string(),
      "emergencyHeading": z.string(),
      "emergencyBody1": z.string(),
      "emergencyBody2": z.string(),
      "propertyTypesHeading": z.string(),
      "propertyTypesBody1": z.string(),
      "propertyTypes": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "highwaysHeading": z.string(),
      "highwaysBody1": z.string(),
      "highwaysBody2": z.string(),
      "highwaysBody3": z.string(),
      "highwayLinkText": z.string(),
      "highwayLinkUrl": z.string(),
      "howItWorksHeading": z.string(),
      "howItWorksIntro": z.string(),
      "howItWorksSteps": z.array(z.object({
        "id": z.string(),
        "step": z.string(),
        "body": z.string()
      })),
      "credentialsHeading": z.string().optional(),
      "credentialsBody": z.string().optional(),
      "credentials": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })).optional(),
      "whyHeading": z.string(),
      "whyItems": z.array(z.object({
        "id": z.string(),
        "text": z.string()
      })),
      "localAreasHeading": z.string(),
      "localAreasIntro": z.string(),
      "localAreaItems": z.array(z.object({
        "id": z.string(),
        "name": z.string(),
        "body": z.string()
      })),
      "localAreasBody": z.string(),
      "nearbyHeading": z.string(),
      "nearbyLinks": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "href": z.string()
      })),
      "serviceLinksHeading": z.string(),
      "serviceLinks": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "href": z.string(),
        "subtitle": z.string().optional()
      })),
      "ctaHeading": z.string(),
      "ctaBody": z.string(),
      "faqHeading": z.string(),
      "faqs": z.array(z.object({
        "id": z.string(),
        "q": z.string(),
        "a": z.string()
      })),
      "geoSearchHeading": z.string(),
      "geoSearchBody": z.array(z.string()),
      "renewablesHeading": z.string(),
      "renewablesBody1": z.string()
    }),
    scaffolding_in_chatham: tier1AreaPageSchema,
    scaffolding_in_gillingham: tier1AreaPageSchema,
    scaffolding_in_rainham: tier1AreaPageSchema,
    scaffolding_in_brockley: tier1AreaPageSchema,
    scaffolding_in_sittingbourne: tier1AreaPageSchema,
    scaffolding_in_swanscombe: tier1AreaPageSchema,
    // SE London expansion
    scaffolding_in_streatham: tier1AreaPageSchema,
    scaffolding_in_tooting: tier1AreaPageSchema,
    scaffolding_in_balham: tier1AreaPageSchema,
    scaffolding_in_battersea: tier1AreaPageSchema,
    scaffolding_in_clapham: tier1AreaPageSchema,
    scaffolding_in_nunhead: tier1AreaPageSchema,
    scaffolding_in_honor_oak: tier1AreaPageSchema,
    scaffolding_in_ladywell: tier1AreaPageSchema,
    scaffolding_in_bellingham: tier1AreaPageSchema,
    scaffolding_in_downham: tier1AreaPageSchema,
    scaffolding_in_anerley: tier1AreaPageSchema,
    scaffolding_in_mottingham: tier1AreaPageSchema,
    scaffolding_in_new_eltham: tier1AreaPageSchema,
    scaffolding_in_kidbrooke: tier1AreaPageSchema,
    scaffolding_in_charlton: tier1AreaPageSchema,
    scaffolding_in_shooters_hill: tier1AreaPageSchema,
    scaffolding_in_belvedere: tier1AreaPageSchema,
    scaffolding_in_slade_green: tier1AreaPageSchema,
    scaffolding_in_barnehurst: tier1AreaPageSchema,
    scaffolding_in_northumberland_heath: tier1AreaPageSchema,
    scaffolding_in_foots_cray: tier1AreaPageSchema,
    scaffolding_in_west_wickham: tier1AreaPageSchema,
    scaffolding_in_hayes: tier1AreaPageSchema,
    scaffolding_in_hayes_kent: tier1AreaPageSchema,
    scaffolding_in_keston: tier1AreaPageSchema,
    scaffolding_in_biggin_hill: tier1AreaPageSchema,
    scaffolding_in_farnborough: tier1AreaPageSchema,
    scaffolding_in_green_street_green: tier1AreaPageSchema,
    scaffolding_in_pratts_bottom: tier1AreaPageSchema,
    scaffolding_in_leaves_green: tier1AreaPageSchema,
    scaffolding_in_st_mary_cray: tier1AreaPageSchema,
    scaffolding_in_st_pauls_cray: tier1AreaPageSchema,
    scaffolding_in_south_norwood: tier1AreaPageSchema,
    scaffolding_in_addiscombe: tier1AreaPageSchema,
    scaffolding_in_woodside: tier1AreaPageSchema,
    scaffolding_in_north_cray: tier1AreaPageSchema,
    scaffolding_in_falconwood: tier1AreaPageSchema,
    scaffolding_in_lessness_heath: tier1AreaPageSchema,
    scaffolding_in_bostall_heath: tier1AreaPageSchema,
    scaffolding_in_colyers: tier1AreaPageSchema,
    scaffolding_in_albany_park: tier1AreaPageSchema,
    scaffolding_in_longlands: tier1AreaPageSchema,
    scaffolding_in_blackfen: tier1AreaPageSchema,
    scaffolding_in_lamorbey: tier1AreaPageSchema,
    scaffolding_in_halfway_street: tier1AreaPageSchema,
    scaffolding_in_west_norwood: tier1AreaPageSchema,
    scaffolding_in_upper_norwood: tier1AreaPageSchema,
    // Batch 4 — Sub-area location pages
    scaffolding_in_bickley: tier1AreaPageSchema,
    scaffolding_in_shortlands: tier1AreaPageSchema,
    scaffolding_in_elmers_end: tier1AreaPageSchema,
    scaffolding_in_clock_house: tier1AreaPageSchema,
    scaffolding_in_locksbottom: tier1AreaPageSchema,
    scaffolding_in_chelsfield: tier1AreaPageSchema,
    scaffolding_in_elmstead: tier1AreaPageSchema,
    scaffolding_in_sundridge: tier1AreaPageSchema,
    scaffolding_in_hayes_village: tier1AreaPageSchema,
    scaffolding_in_danson: tier1AreaPageSchema,
    scaffolding_in_east_wickham: tier1AreaPageSchema,
    scaffolding_in_barnes_cray: tier1AreaPageSchema,
    scaffolding_in_joydens_wood: tier1AreaPageSchema,
    scaffolding_in_east_greenwich: tier1AreaPageSchema,
    scaffolding_in_lee_green: tier1AreaPageSchema,
    scaffolding_in_crockenhill: tier1AreaPageSchema,
    scaffolding_in_hextable_village: tier1AreaPageSchema,
    scaffolding_in_edenbridge: tier1AreaPageSchema,
    scaffolding_in_seal: tier1AreaPageSchema,
    scaffolding_in_hildenborough: tier1AreaPageSchema,
    scaffolding_in_east_peckham: tier1AreaPageSchema,
    scaffolding_in_rosherville: tier1AreaPageSchema,
    scaffolding_in_ebbsfleet_garden_city: tier1AreaPageSchema,
    scaffolding_in_cuxton: tier1AreaPageSchema,
    scaffolding_in_frindsbury: tier1AreaPageSchema,
    scaffolding_in_halling: tier1AreaPageSchema,
    scaffolding_in_borstal: tier1AreaPageSchema,
    scaffolding_in_brompton: tier1AreaPageSchema,
    scaffolding_in_larkfield_village: tier1AreaPageSchema,
    scaffolding_in_leybourne: tier1AreaPageSchema,
    scaffolding_in_holborough_lakes: tier1AreaPageSchema,
    scaffolding_in_beltinge: tier1AreaPageSchema,
    scaffolding_in_herne: tier1AreaPageSchema,
    scaffolding_in_greenhill: tier1AreaPageSchema,
    scaffolding_in_chestfield: tier1AreaPageSchema,
    scaffolding_in_hernhill: tier1AreaPageSchema,
    scaffolding_in_boughton_under_blean: tier1AreaPageSchema,
    scaffolding_in_birchington: tier1AreaPageSchema,
    scaffolding_in_cliftonville: tier1AreaPageSchema,
    scaffolding_in_garlinge: tier1AreaPageSchema,
    scaffolding_in_broadstairs: tier1AreaPageSchema,
    scaffolding_in_cliffsend: tier1AreaPageSchema,
    scaffolding_in_hawkinge: tier1AreaPageSchema,
    scaffolding_in_cheriton: tier1AreaPageSchema,
    scaffolding_in_capel_le_ferne: tier1AreaPageSchema,
    scaffolding_in_chafford_hundred: tier1AreaPageSchema,
    scaffolding_south_east_london: z.object({
      "metaTitle": z.string(),
      "metaDesc": z.string(),
      "slug": z.string(),
      "breadcrumb": z.string(),
      "eyebrow": z.string(),
      "h1": z.string(),
      "tagline": z.string(),
      "s1Heading": z.string(),
      "s1Body1": z.string(),
      "s1Body2": z.string(),
      "s2Heading": z.string(),
      "s2ResidentialHeading": z.string(),
      "s2ResidentialBody1": z.string(),
      "s2ResidentialBody2": z.string(),
      "s2CommercialHeading": z.string(),
      "s2CommercialBody1": z.string(),
      "s2CommercialBody2": z.string(),
      "s2TradeHeading": z.string(),
      "s2TradeBody1": z.string(),
      "s2TradeBody2": z.string(),
      "s2PhotoAlt": z.string(),
      "s2PhotoCaption": z.string(),
      "s3Heading": z.string(),
      "s3Body1": z.string(),
      "s3Body2": z.string(),
      "s3Body3": z.string(),
      "s4Heading": z.string(),
      "s4Body1": z.string(),
      "s4Body2": z.string(),
      "s4Body3": z.string(),
      "s5Heading": z.string(),
      "s5Items": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "s6Heading": z.string(),
      "s6Intro": z.string(),
      "s6BromleyHeading": z.string(),
      "s6BexleyHeading": z.string(),
      "s7Heading": z.string(),
      "s7Body": z.string(),
      "faqHeading": z.string(),
      "faqs": z.array(z.object({
        "id": z.string(),
        "q": z.string(),
        "a": z.string()
      }))
    }),
    scaffolding_hire: z.object({
      "metaTitle": z.string(),
      "metaDesc": z.string(),
      "h1": z.string(),
      "eyebrow": z.string(),
      "breadcrumb": z.string(),
      "tagline": z.string(),
      "intro": z.string(),
      "trustItems": z.array(z.object({
        "id": z.string(),
        "stat": z.string(),
        "detail": z.string()
      })),
      "whatWeProvideHeading": z.string(),
      "whatWeProvideBody": z.string(),
      "whatWeProvideItems": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "servicesHeading": z.string(),
      "services": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string(),
        "link": z.string().optional()
      })),
      "processHeading": z.string(),
      "processSteps": z.array(z.object({
        "id": z.string(),
        "step": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "areasHeading": z.string(),
      "areasBody": z.string(),
      "areaLinks": z.array(z.object({
        "id": z.string(),
        "name": z.string(),
        "url": z.string()
      })),
      "whyHeading": z.string(),
      "whyItems": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "faqHeading": z.string(),
      "faqs": z.array(z.object({
        "id": z.string(),
        "q": z.string(),
        "a": z.string()
      })),
      "ctaHeading": z.string(),
      "ctaBody": z.string(),
      "pricingHeading": z.string(),
      "pricingFactors": z.array(z.string()),
      "serviceLinks": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "href": z.string(),
        "subtitle": z.string().optional()
      }))
    }),
    terms_and_conditions: z.object({
      "metaTitle": z.string(),
      "metaDesc": z.string(),
      "h1": z.string(),
      "breadcrumb": z.string(),
      "intro": z.string(),
      "lastUpdated": z.string(),
      "sections": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.array(z.object({
          "id": z.string(),
          "text": z.string()
        }))
      }))
    }),
    scaffolding_kent: z.object({
      "metaTitle": z.string(),
      "metaDesc": z.string(),
      "breadcrumb": z.string(),
      "eyebrow": z.string(),
      "h1": z.string(),
      "tagline": z.string(),
      "introP1": z.string(),
      "introP2": z.string(),
      "introP3": z.string(),
      "companyHeading": z.string(),
      "companyP1": z.string(),
      "companyP2": z.string(),
      "servicesHeading": z.string(),
      "servicesIntro": z.string(),
      "services": z.array(z.object({
        "id": z.string(),
        "label": z.string()
      })),
      "servicesNote": z.string(),
      "domesticHeading": z.string(),
      "domesticP1": z.string(),
      "domesticP2": z.string(),
      "domesticP3": z.string(),
      "commercialHeading": z.string(),
      "commercialP1": z.string(),
      "commercialP2": z.string(),
      "commercialP3": z.string(),
      "tempRoofHeading": z.string(),
      "tempRoofP1": z.string(),
      "tempRoofP2": z.string(),
      "chimneyHeading": z.string(),
      "chimneyP1": z.string(),
      "chimneyP2": z.string(),
      "tailoredHeading": z.string(),
      "tailoredP1": z.string(),
      "tailoredP2": z.string(),
      "tradeHeading": z.string(),
      "tradeP1": z.string(),
      "tradeP2": z.string(),
      "highwaysHeading": z.string(),
      "highwaysP1": z.string(),
      "highwaysP2": z.string(),
      "safetyHeading": z.string(),
      "safetyP1": z.string(),
      "safetyP2": z.string(),
      "whyHeading": z.string(),
      "whyItems": z.array(z.object({
        "id": z.string(),
        "text": z.string()
      })),
      "coverageHeading": z.string(),
      "coverageP1": z.string(),
      "coverageP2": z.string(),
      "pricingHeading": z.string(),
      "pricingFactors": z.array(z.string()),
      "serviceLinksHeading": z.string(),
      "faqHeading": z.string(),
      "faqs": z.array(z.object({
        "id": z.string(),
        "q": z.string(),
        "a": z.string()
      })),
      "ctaHeading": z.string(),
      "ctaP1": z.string(),
      "ctaP2": z.string()
    }),
    scaffolding_for_bricklayers: z.object({
      "areaLinks": z.array(z.object({
        "label": z.string(),
        "href": z.string(),
        "id": z.string()
      })),
      "relatedServices": z.array(z.object({
        "label": z.string(),
        "href": z.string(),
        "desc": z.string().default(""),
        "id": z.string()
      }))
    }),
    about_us: z.object({
      "metaTitle": z.string(),
      "metaDesc": z.string(),
      "h1": z.string(),
      "introP1": z.string(),
      "introP2": z.string(),
      "experienceHeading": z.string(),
      "experienceP1": z.string(),
      "experienceP2": z.string(),
      "whatWeDoHeading": z.string(),
      "whatWeDoIntro": z.string(),
      "services": z.array(z.object({
        "id": z.string(),
        "name": z.string(),
        "href": z.string(),
        "desc": z.string()
      })),
      "whoWeWorkWithHeading": z.string(),
      "whoWeWorkWithP1": z.string(),
      "whoWeWorkWithP2": z.string(),
      "approachHeading": z.string(),
      "approachP1": z.string(),
      "approachP2": z.string(),
      "approachP3": z.string(),
      "areasHeading": z.string(),
      "areasP1": z.string(),
      "areasP2": z.string(),
      "ctaHeading": z.string(),
      "ctaP1": z.string(),
      "ctaP2": z.string(),
      "accreditationsHeading": z.string(),
      "accreditations": z.array(z.string()),
      "faqs": z.array(z.object({
        "id": z.string(),
        "q": z.string(),
        "a": z.string()
      }))
    }),
    solar_panel_scaffolding: z.object({
      "metaTitle": z.string(),
      "metaDesc": z.string(),
      "breadcrumb": z.string(),
      "eyebrow": z.string(),
      "h1": z.string(),
      "tagline": z.string(),
      "introP1": z.string(),
      "introP2": z.string(),
      "introP3": z.string(),
      "positioningHeading": z.string(),
      "positioningP1": z.string(),
      "positioningFactors": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "desc": z.string()
      })),
      "positioningP2": z.string(),
      "installersHeading": z.string(),
      "installersP1": z.string(),
      "installersP2": z.string(),
      "installersP3": z.string(),
      "installersItems": z.array(z.object({
        "id": z.string(),
        "text": z.string()
      })),
      "pitchedHeading": z.string(),
      "pitchedP1": z.string(),
      "pitchedP2": z.string(),
      "pitchedP3": z.string(),
      "flatHeading": z.string(),
      "flatP1": z.string(),
      "flatP2": z.string(),
      "commercialHeading": z.string(),
      "commercialP1": z.string(),
      "commercialP2": z.string(),
      "commercialP3": z.string(),
      "edgeProtectionHeading": z.string(),
      "edgeProtectionP1": z.string(),
      "edgeProtectionP2": z.string(),
      "edgeProtectionP3": z.string(),
      "accessHeading": z.string(),
      "accessP1": z.string(),
      "accessP2": z.string(),
      "difficultHeading": z.string(),
      "difficultP1": z.string(),
      "difficultP2": z.string(),
      "surveyHeading": z.string(),
      "surveyP1": z.string(),
      "surveyP2": z.string(),
      "surveyP3": z.string(),
      "whyHeading": z.string(),
      "whyItems": z.array(z.object({
        "id": z.string(),
        "text": z.string()
      })),
      "coverageHeading": z.string(),
      "coverageP1": z.string(),
      "coverageP2": z.string(),
      "faqHeading": z.string(),
      "faqs": z.array(z.object({
        "id": z.string(),
        "q": z.string(),
        "a": z.string()
      })),
      "ctaHeading": z.string(),
      "ctaP1": z.string(),
      "ctaP2": z.string(),
      "areaLinksHeading": z.string(),
      "areaLinks": z.array(z.object({
        "id": z.string(),
        "href": z.string(),
        "label": z.string()
      })),
      "propertyProtectionHeading": z.string(),
      "propertyProtectionP1": z.string(),
      "propertyProtectionP2": z.string(),
      "debrisHeading": z.string(),
      "debrisP1": z.string(),
      "debrisP2": z.string(),
      "coordinationHeading": z.string(),
      "coordinationP1": z.string(),
      "coordinationP2": z.string(),
      "coverageContextualP": z.string()
    }),
    scaffolding_design_compliance: z.object({
      "metaTitle": z.string(),
      "metaDesc": z.string(),
      "breadcrumb": z.string(),
      "h1": z.string(),
      "intro1": z.string(),
      "intro2": z.string(),
      "intro3": z.string(),
      "intro4": z.string(),
      "engineeringHeading": z.string(),
      "engineeringIntro": z.string(),
      "engineeringItems": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "complexHeading": z.string(),
      "complexBody1": z.string(),
      "complexBody2": z.string(),
      "complexItems": z.array(z.object({
        "id": z.string(),
        "label": z.string()
      })),
      "ramsHeading": z.string(),
      "ramsBody1": z.string(),
      "ramsBody2": z.string(),
      "ramsItems": z.array(z.object({
        "id": z.string(),
        "label": z.string()
      })),
      "standardsHeading": z.string(),
      "standardsBody1": z.string(),
      "standardsBody2": z.string(),
      "standardsBody3": z.string(),
      "calcHeading": z.string(),
      "calcBody1": z.string(),
      "calcBody2": z.string(),
      "calcBody3": z.string(),
      "processHeading": z.string(),
      "processSteps": z.array(z.object({
        "id": z.string(),
        "num": z.string(),
        "step": z.string(),
        "body": z.string()
      })),
      "whoWeWorkWithHeading": z.string(),
      "whoWeWorkWithBody": z.string(),
      "whoItems": z.array(z.object({
        "id": z.string(),
        "label": z.string()
      })),
      "earlyInvolvementHeading": z.string(),
      "earlyInvolvementBody": z.string(),
      "earlyItems": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "credentialsHeading": z.string().optional(),
      "credentialsBody1": z.string().optional(),
      "credentialsBody2": z.string(),
      "ctaHeading": z.string(),
      "ctaBody1": z.string(),
      "ctaBody2": z.string(),
      "ctaBody3": z.string(),
      "faqHeading": z.string(),
      "faqs": z.array(z.object({
        "id": z.string(),
        "q": z.string(),
        "a": z.string()
      })),
      "areasHeading": z.string(),
      "areasBody": z.string(),
      "areaLinks": z.array(z.object({
        "id": z.string(),
        "href": z.string(),
        "label": z.string()
      }))
    }),
    heritage_restoration_scaffolding: z.object({
      "metaTitle": z.string(),
      "metaDesc": z.string(),
      "breadcrumb": z.string(),
      "h1": z.string(),
      "heroSubheading": z.string(),
      "heroIntro1": z.string(),
      "heroIntro2": z.string(),
      "heroIntro3": z.string(),
      "heroIntro4": z.string(),
      "historicHeading": z.string(),
      "historicBody1": z.string(),
      "historicBody2": z.string(),
      "historicBody3": z.string(),
      "historicItems": z.array(z.object({
        "id": z.string(),
        "label": z.string()
      })),
      "restorationHeading": z.string(),
      "restorationBody1": z.string(),
      "restorationBody2": z.string(),
      "restorationTrades": z.array(z.object({
        "id": z.string(),
        "label": z.string()
      })),
      "protectionHeading": z.string(),
      "protectionBody1": z.string(),
      "protectionBody2": z.string(),
      "protectionItems": z.array(z.object({
        "id": z.string(),
        "label": z.string()
      })),
      "masonryHeading": z.string(),
      "masonryBody1": z.string(),
      "masonryBody2": z.string(),
      "masonryCta": z.string(),
      "masonryItems": z.array(z.object({
        "id": z.string(),
        "label": z.string()
      })),
      "tempRoofHeading": z.string(),
      "tempRoofBody1": z.string(),
      "tempRoofBody2": z.string(),
      "restrictedHeading": z.string(),
      "restrictedBody1": z.string(),
      "restrictedItems": z.array(z.object({
        "id": z.string(),
        "label": z.string()
      })),
      "b2bHeading": z.string(),
      "b2bBody1": z.string(),
      "b2bItems": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "b2bClients": z.array(z.object({
        "id": z.string(),
        "label": z.string()
      })),
      "technicalHeading": z.string(),
      "technicalBody1": z.string(),
      "technicalBody2": z.string(),
      "technicalBody3": z.string(),
      "approachHeading": z.string(),
      "approachBody": z.string(),
      "approachItems": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "processHeading": z.string(),
      "processSteps": z.array(z.object({
        "id": z.string(),
        "num": z.string(),
        "step": z.string(),
        "body": z.string()
      })),
      "whoWeWorkWithHeading": z.string(),
      "whoCards": z.array(z.object({
        "id": z.string(),
        "title": z.string(),
        "body": z.string()
      })),
      "regionHeading": z.string(),
      "regionBody1": z.string(),
      "regionBody2": z.string(),
      "whyUsHeading": z.string(),
      "whyUsItems": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "ctaHeading": z.string(),
      "ctaBody1": z.string(),
      "ctaBody2": z.string(),
      "ctaBody3": z.string(),
      "ctaBody4": z.string(),
      "faqHeading": z.string(),
      "faqs": z.array(z.object({
        "id": z.string(),
        "q": z.string(),
        "a": z.string()
      })),
      "areasHeading": z.string(),
      "areasBody": z.string(),
      "areaLinks": z.array(z.object({
        "id": z.string(),
        "href": z.string(),
        "label": z.string()
      }))
    }),
    bexley_video_section: z.object({
      "eyebrow": z.string(),
      "heading": z.string(),
      "intro": z.string(),
      "caption": z.string(),
      "cards": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "closingPrompt": z.string(),
      "closingLinkText": z.string()
    }),
    scaffolding_for_rendering_v2: z.object({
      "metaTitle": z.string(),
      "metaDesc": z.string(),
      "h1": z.string(),
      "eyebrow": z.string(),
      "breadcrumb": z.string(),
      "tagline": z.string(),
      "intro": z.string(),
      "renderSystemsHeading": z.string(),
      "renderSystemsBody": z.string(),
      "renderSystems": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "platformsHeading": z.string(),
      "platformsBody": z.string(),
      "platformItems": z.array(z.string()),
      "projectTypesHeading": z.string(),
      "projectTypes": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "whyHeading": z.string(),
      "whyParagraph": z.string(),
      "whyItems": z.array(z.string()),
      "safetyHeading": z.string(),
      "safetyItems": z.array(z.string()),
      "faqs": z.array(z.object({
        "id": z.string(),
        "q": z.string(),
        "a": z.string()
      })),
      "areaLinks": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "href": z.string()
      })),
      "relatedServices": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "href": z.string(),
        "desc": z.string()
      })),
      "pricingHeading": z.string(),
      "pricingFactors": z.array(z.string())
    }),
    conservatory_orangery_scaffolding: z.object({
      "metaTitle": z.string(),
      "metaDesc": z.string(),
      "h1": z.string(),
      "eyebrow": z.string(),
      "breadcrumb": z.string(),
      "tagline": z.string(),
      "intro": z.string(),
      "workTypesHeading": z.string(),
      "workTypesBody": z.string(),
      "workTypes": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "aroundConservatoryHeading": z.string(),
      "aroundConservatoryIntro": z.string(),
      "aroundConservatorySituations": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "protectionHeading": z.string(),
      "protectionBody1": z.string(),
      "protectionBody2": z.string(),
      "protectionBody3": z.string(),
      "roofingHeading": z.string(),
      "roofingBody1": z.string(),
      "roofingBody2": z.string(),
      "roofingBody3": z.string(),
      "chimneyHeading": z.string(),
      "chimneyBody1": z.string(),
      "chimneyBody2": z.string(),
      "chimneyLinkText": z.string(),
      "chimneyLinkUrl": z.string(),
      "renderingHeading": z.string(),
      "renderingBody1": z.string(),
      "renderingBody2": z.string(),
      "renderingLinkText": z.string(),
      "renderingLinkUrl": z.string(),
      "renderingBody3": z.string(),
      "bricklayersLinkText": z.string(),
      "bricklayersLinkUrl": z.string(),
      "difficultAccessHeading": z.string(),
      "difficultAccessBody1": z.string(),
      "difficultAccessItems": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "clientsHeading": z.string(),
      "clientsBody": z.string(),
      "clients": z.array(z.object({
        "id": z.string(),
        "label": z.string()
      })),
      "safetyHeading": z.string(),
      "safetyBody": z.string(),
      "safetyItems": z.array(z.string()),
      "processHeading": z.string(),
      "processSteps": z.array(z.object({
        "id": z.string(),
        "num": z.string(),
        "step": z.string(),
        "body": z.string()
      })),
      "pricingHeading": z.string(),
      "pricingBody": z.string(),
      "pricingFactors": z.array(z.string()),
      "faqs": z.array(z.object({
        "id": z.string(),
        "q": z.string(),
        "a": z.string()
      })),
      "relatedServices": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "href": z.string(),
        "desc": z.string()
      })),
      "areaLinks": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "href": z.string()
      }))
    }),
    structural_steel_rsj_scaffolding: z.object({
      "metaTitle": z.string(),
      "metaDesc": z.string(),
      "h1": z.string(),
      "eyebrow": z.string(),
      "tagline": z.string(),
      "intro": z.string(),
      "introExamples": z.array(z.string()),
      "rsjHeading": z.string(),
      "rsjBody": z.string(),
      "rsjPoints": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "extensionsHeading": z.string(),
      "extensionsBody": z.string(),
      "extensionTypes": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "loftHeading": z.string(),
      "loftBody1": z.string(),
      "loftBody2": z.string(),
      "loftPoints": z.array(z.string()),
      "loftLinkText": z.string(),
      "loftLinkUrl": z.string(),
      "openingsHeading": z.string(),
      "openingsBody": z.string(),
      "openingsItems": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "tradeHeading": z.string(),
      "tradeBody": z.string(),
      "tradeClients": z.array(z.string()),
      "temporaryAccessHeading": z.string(),
      "temporaryAccessBody1": z.string(),
      "temporaryAccessBody2": z.string(),
      "difficultAccessHeading": z.string(),
      "difficultAccessBody": z.string(),
      "difficultAccessItems": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "conservatoryLinkText": z.string(),
      "conservatoryLinkUrl": z.string(),
      "commercialHeading": z.string(),
      "commercialBody": z.string(),
      "commercialTypes": z.array(z.string()),
      "safetyHeading": z.string(),
      "safetyBody": z.string(),
      "safetyItems": z.array(z.string()),
      "processHeading": z.string(),
      "processSteps": z.array(z.object({
        "id": z.string(),
        "num": z.string(),
        "step": z.string(),
        "body": z.string()
      })),
      "pricingHeading": z.string(),
      "pricingBody": z.string(),
      "pricingFactors": z.array(z.string()),
      "faqs": z.array(z.object({
        "id": z.string(),
        "q": z.string(),
        "a": z.string()
      })),
      "relatedServices": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "href": z.string(),
        "desc": z.string()
      })),
      "areasHeading": z.string(),
      "areasBody": z.string(),
      "areaLinks": z.array(z.object({
        "id": z.string(),
        "href": z.string(),
        "label": z.string()
      }))
    }),
    timber_frame_scaffolding: z.object({
      "metaTitle": z.string(),
      "metaDesc": z.string(),
      "h1": z.string(),
      "eyebrow": z.string(),
      "tagline": z.string(),
      "intro": z.string(),
      "introPoints": z.array(z.string()),
      "beforeFrameHeading": z.string(),
      "beforeFrameBody1": z.string(),
      "beforeFrameBody2": z.string(),
      "newBuildsHeading": z.string(),
      "newBuildsBody": z.string(),
      "newBuildsItems": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "extensionsHeading": z.string(),
      "extensionsBody": z.string(),
      "extensionsItems": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "erectionHeading": z.string(),
      "erectionBody": z.string(),
      "erectionPoints": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "stabilityHeading": z.string(),
      "stabilityBody1": z.string(),
      "stabilityBody2": z.string(),
      "stabilityBody3": z.string(),
      "platformsHeading": z.string(),
      "platformsBody": z.string(),
      "platformsItems": z.array(z.string()),
      "followOnHeading": z.string(),
      "followOnBody": z.string(),
      "followOnItems": z.array(z.string()),
      "followOnLinkText": z.string(),
      "followOnLinkUrl": z.string(),
      "developerHeading": z.string(),
      "developerBody": z.string(),
      "developerClients": z.array(z.string()),
      "difficultAccessHeading": z.string(),
      "difficultAccessBody": z.string(),
      "difficultAccessItems": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "commercialHeading": z.string(),
      "commercialBody": z.string(),
      "commercialTypes": z.array(z.string()),
      "safetyHeading": z.string(),
      "safetyBody": z.string(),
      "safetyItems": z.array(z.string()),
      "processHeading": z.string(),
      "processSteps": z.array(z.object({
        "id": z.string(),
        "num": z.string(),
        "step": z.string(),
        "body": z.string()
      })),
      "pricingHeading": z.string(),
      "pricingBody": z.string(),
      "pricingFactors": z.array(z.string()),
      "faqs": z.array(z.object({
        "id": z.string(),
        "q": z.string(),
        "a": z.string()
      })),
      "relatedServices": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "href": z.string(),
        "desc": z.string()
      })),
      "areasHeading": z.string(),
      "areasBody": z.string(),
      "areaLinks": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "href": z.string()
      }))
    }),
    pedestrian_protection_gantry_scaffolding: z.object({
      "metaTitle": z.string(),
      "metaDesc": z.string(),
      "h1": z.string(),
      "eyebrow": z.string(),
      "tagline": z.string(),
      "intro": z.string(),
      "introCredentials": z.array(z.string()),
      "publicProtectionHeading": z.string(),
      "publicProtectionBody": z.string(),
      "publicProtectionItems": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "gantryHeading": z.string(),
      "gantryBody": z.string(),
      "gantryItems": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "highStreetHeading": z.string(),
      "highStreetBody": z.string(),
      "highStreetItems": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "commercialHeading": z.string(),
      "commercialBody": z.string(),
      "commercialClients": z.array(z.string()),
      "commercialCoordination": z.array(z.string()),
      "pavementHeading": z.string(),
      "pavementBody": z.string(),
      "pavementItems": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "accessHeading": z.string(),
      "accessBody": z.string(),
      "accessItems": z.array(z.string()),
      "workTypesHeading": z.string(),
      "workTypesBody": z.string(),
      "workTypes": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "restrictedHeading": z.string(),
      "restrictedBody": z.string(),
      "restrictedItems": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "emergencyHeading": z.string(),
      "emergencyBody": z.string(),
      "emergencyItems": z.array(z.string()),
      "emergencyNote": z.string(),
      "safetyHeading": z.string(),
      "safetyBody": z.string(),
      "safetyItems": z.array(z.string()),
      "safetyNote": z.string(),
      "whoWeWorkWithHeading": z.string(),
      "whoWeWorkWithBody": z.string(),
      "whoWeWorkWith": z.array(z.string()),
      "processHeading": z.string(),
      "processSteps": z.array(z.object({
        "id": z.string(),
        "num": z.string(),
        "step": z.string(),
        "body": z.string()
      })),
      "pricingHeading": z.string(),
      "pricingBody": z.string(),
      "pricingFactors": z.array(z.string()),
      "areasHeading": z.string(),
      "areasBody": z.string(),
      "faqs": z.array(z.object({
        "id": z.string(),
        "q": z.string(),
        "a": z.string()
      })),
      "relatedServices": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "href": z.string(),
        "desc": z.string()
      })),
      "areaLinks": z.array(z.object({
        "id": z.string(),
        "href": z.string(),
        "label": z.string()
      }))
    }),
    barn_oast_agricultural_scaffolding: z.object({
      "metaTitle": z.string(),
      "metaDesc": z.string(),
      "h1": z.string(),
      "eyebrow": z.string(),
      "tagline": z.string(),
      "intro": z.string(),
      "introCredentials": z.array(z.string()),
      "barnConversionHeading": z.string(),
      "barnConversionBody": z.string(),
      "barnConversionStages": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "oastHeading": z.string(),
      "oastBody": z.string(),
      "oastItems": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "agriculturalHeading": z.string(),
      "agriculturalBody": z.string(),
      "agriculturalItems": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "kentBarnHeading": z.string(),
      "kentBarnBody": z.string(),
      "kentBarnItems": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "kentBarnNote": z.string(),
      "roofingHeading": z.string(),
      "roofingBody": z.string(),
      "roofingItems": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "followOnHeading": z.string(),
      "followOnBody": z.string(),
      "followOnItems": z.array(z.string()),
      "ruralAccessHeading": z.string(),
      "ruralAccessBody": z.string(),
      "ruralAccessItems": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "largeBuildsHeading": z.string(),
      "largeBuildsBody": z.string(),
      "largeBuildsItems": z.array(z.string()),
      "heritageHeading": z.string(),
      "heritageBody": z.string(),
      "heritageNote": z.string(),
      "tempRoofHeading": z.string(),
      "tempRoofBody": z.string(),
      "tempRoofNote": z.string(),
      "safetyHeading": z.string(),
      "safetyBody": z.string(),
      "safetyItems": z.array(z.string()),
      "commercialHeading": z.string(),
      "commercialBody": z.string(),
      "commercialClients": z.array(z.string()),
      "commercialProjects": z.array(z.string()),
      "whoWeWorkWithHeading": z.string(),
      "whoWeWorkWithBody": z.string(),
      "whoWeWorkWith": z.array(z.string()),
      "processHeading": z.string(),
      "processSteps": z.array(z.object({
        "id": z.string(),
        "num": z.string(),
        "step": z.string(),
        "body": z.string()
      })),
      "pricingHeading": z.string(),
      "pricingBody": z.string(),
      "pricingFactors": z.array(z.string()),
      "areasHeading": z.string(),
      "areasBody": z.string(),
      "faqs": z.array(z.object({
        "id": z.string(),
        "q": z.string(),
        "a": z.string()
      })),
      "relatedServices": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "href": z.string(),
        "desc": z.string()
      })),
      "areaLinks": z.array(z.object({
        "id": z.string(),
        "href": z.string(),
        "label": z.string()
      }))
    }),
    hvac_plant_access_scaffolding: z.object({
      "metaTitle": z.string(),
      "metaDesc": z.string(),
      "h1": z.string(),
      "eyebrow": z.string(),
      "tagline": z.string(),
      "intro": z.string(),
      "introCredentials": z.array(z.string()),
      "hvacHeading": z.string(),
      "hvacBody": z.string(),
      "hvacItems": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "acHeading": z.string(),
      "acBody": z.string(),
      "acItems": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "ventilationHeading": z.string(),
      "ventilationBody": z.string(),
      "ventilationItems": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "rooftopHeading": z.string(),
      "rooftopBody": z.string(),
      "rooftopItems": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "rooftopLoadNote": z.string(),
      "commercialHeading": z.string(),
      "commercialBody": z.string(),
      "commercialPremises": z.array(z.string()),
      "externalEquipmentHeading": z.string(),
      "externalEquipmentBody": z.string(),
      "externalEquipmentItems": z.array(z.string()),
      "workTypesHeading": z.string(),
      "workTypes": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "restrictedHeading": z.string(),
      "restrictedBody": z.string(),
      "restrictedItems": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "contractorsHeading": z.string(),
      "contractorsBody": z.string(),
      "contractors": z.array(z.string()),
      "maintenanceHeading": z.string(),
      "maintenanceBody": z.string(),
      "safetyHeading": z.string(),
      "safetyBody": z.string(),
      "safetyItems": z.array(z.string()),
      "designHeading": z.string(),
      "designBody": z.string(),
      "occupiedHeading": z.string(),
      "occupiedBody": z.string(),
      "occupiedNote": z.string(),
      "pricingHeading": z.string(),
      "pricingBody": z.string(),
      "pricingFactors": z.array(z.string()),
      "whoWeWorkWithHeading": z.string(),
      "whoWeWorkWithBody": z.string(),
      "whoWeWorkWith": z.array(z.string()),
      "processHeading": z.string(),
      "processSteps": z.array(z.object({
        "id": z.string(),
        "num": z.string(),
        "step": z.string(),
        "body": z.string()
      })),
      "areasHeading": z.string(),
      "areasBody": z.string(),
      "faqs": z.array(z.object({
        "id": z.string(),
        "q": z.string(),
        "a": z.string()
      })),
      "relatedServices": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "href": z.string(),
        "desc": z.string()
      })),
      "areaLinks": z.array(z.object({
        "id": z.string(),
        "href": z.string(),
        "label": z.string()
      }))
    }),
    external_flue_extraction_ductwork_scaffolding: z.object({
      "metaTitle": z.string(),
      "metaDesc": z.string(),
      "h1": z.string(),
      "eyebrow": z.string(),
      "tagline": z.string(),
      "intro": z.string(),
      "introCredentials": z.array(z.string()),
      "flueHeading": z.string(),
      "flueBody": z.string(),
      "flueItems": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "flueChimneyNote": z.string(),
      "extractionHeading": z.string(),
      "extractionBody": z.string(),
      "extractionItems": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "ventilationHeading": z.string(),
      "ventilationBody": z.string(),
      "ventilationItems": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "kitchenHeading": z.string(),
      "kitchenBody": z.string(),
      "kitchenPremises": z.array(z.string()),
      "industrialHeading": z.string(),
      "industrialBody": z.string(),
      "industrialItems": z.array(z.string()),
      "roofElevationHeading": z.string(),
      "roofElevationBody": z.string(),
      "roofElevationItems": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "restrictedHeading": z.string(),
      "restrictedBody": z.string(),
      "restrictedItems": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "contractorsHeading": z.string(),
      "contractorsBody": z.string(),
      "contractors": z.array(z.string()),
      "workTypesHeading": z.string(),
      "workTypes": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "occupiedHeading": z.string(),
      "occupiedBody": z.string(),
      "occupiedPremises": z.array(z.string()),
      "occupiedNote": z.string(),
      "safetyHeading": z.string(),
      "safetyBody": z.string(),
      "safetyItems": z.array(z.string()),
      "designHeading": z.string(),
      "designBody": z.string(),
      "pedestrianHeading": z.string(),
      "pedestrianBody": z.string(),
      "pedestrianNote": z.string(),
      "pricingHeading": z.string(),
      "pricingBody": z.string(),
      "pricingFactors": z.array(z.string()),
      "whoWeWorkWithHeading": z.string(),
      "whoWeWorkWithBody": z.string(),
      "whoWeWorkWith": z.array(z.string()),
      "processHeading": z.string(),
      "processSteps": z.array(z.object({
        "id": z.string(),
        "num": z.string(),
        "step": z.string(),
        "body": z.string()
      })),
      "areasHeading": z.string(),
      "areasBody": z.string(),
      "faqs": z.array(z.object({
        "id": z.string(),
        "q": z.string(),
        "a": z.string()
      })),
      "relatedServices": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "href": z.string(),
        "desc": z.string()
      })),
      "areaLinks": z.array(z.object({
        "id": z.string(),
        "href": z.string(),
        "label": z.string()
      }))
    }),
    cctv_security_lighting_access_scaffolding: z.object({
      "metaTitle": z.string(),
      "metaDesc": z.string(),
      "h1": z.string(),
      "eyebrow": z.string(),
      "tagline": z.string(),
      "intro": z.string(),
      "introCredentials": z.array(z.string()),
      "cctvHeading": z.string(),
      "cctvBody": z.string(),
      "cctvItems": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "securityHeading": z.string(),
      "securityBody": z.string(),
      "securityItems": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "lightingHeading": z.string(),
      "lightingBody": z.string(),
      "lightingItems": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "signageHeading": z.string(),
      "signageBody": z.string(),
      "signageItems": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "retailHeading": z.string(),
      "retailBody": z.string(),
      "retailPremises": z.array(z.string()),
      "retailPedestrianNote": z.string(),
      "industrialHeading": z.string(),
      "industrialBody": z.string(),
      "industrialItems": z.array(z.string()),
      "publicBuildingsHeading": z.string(),
      "publicBuildingsBody": z.string(),
      "highLevelHeading": z.string(),
      "highLevelBody": z.string(),
      "highLevelItems": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "restrictedHeading": z.string(),
      "restrictedBody": z.string(),
      "restrictedItems": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "workTypesHeading": z.string(),
      "workTypes": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "contractorsHeading": z.string(),
      "contractorsBody": z.string(),
      "contractors": z.array(z.string()),
      "pedestrianHeading": z.string(),
      "pedestrianBody": z.string(),
      "pedestrianNote": z.string(),
      "safetyHeading": z.string(),
      "safetyBody": z.string(),
      "safetyItems": z.array(z.string()),
      "designHeading": z.string(),
      "designBody": z.string(),
      "pricingHeading": z.string(),
      "pricingBody": z.string(),
      "pricingFactors": z.array(z.string()),
      "whoWeWorkWithHeading": z.string(),
      "whoWeWorkWithBody": z.string(),
      "whoWeWorkWith": z.array(z.string()),
      "processHeading": z.string(),
      "processSteps": z.array(z.object({
        "id": z.string(),
        "num": z.string(),
        "step": z.string(),
        "body": z.string()
      })),
      "areasHeading": z.string(),
      "areasBody": z.string(),
      "faqs": z.array(z.object({
        "id": z.string(),
        "q": z.string(),
        "a": z.string()
      })),
      "relatedServices": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "href": z.string(),
        "desc": z.string()
      })),
      "areaLinks": z.array(z.object({
        "id": z.string(),
        "href": z.string(),
        "label": z.string()
      }))
    }),
    scaffold_loading_bays_material_access: z.object({
      "metaTitle": z.string(),
      "metaDesc": z.string(),
      "h1": z.string(),
      "eyebrow": z.string(),
      "tagline": z.string(),
      "intro": z.string(),
      "introCredentials": z.array(z.string()),
      "whatIsHeading": z.string(),
      "whatIsBody": z.string(),
      "loadingBayTypes": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "buildingWorkHeading": z.string(),
      "buildingWorkBody": z.string(),
      "buildingWorkItems": z.array(z.string()),
      "roofersHeading": z.string(),
      "roofersBody": z.string(),
      "roofersMaterials": z.array(z.string()),
      "roofersNote": z.string(),
      "bricklayersHeading": z.string(),
      "bricklayersBody": z.string(),
      "bricklayersItems": z.array(z.string()),
      "bricklayersNote": z.string(),
      "logisticsHeading": z.string(),
      "logisticsBody": z.string(),
      "logisticsItems": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "commercialHeading": z.string(),
      "commercialBody": z.string(),
      "commercialItems": z.array(z.string()),
      "commercialNote": z.string(),
      "mechanicalHeading": z.string(),
      "mechanicalBody": z.string(),
      "mechanicalItems": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "gatesHeading": z.string(),
      "gatesBody": z.string(),
      "gatesItems": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "designHeading": z.string(),
      "designBody": z.string(),
      "designFactors": z.array(z.string()),
      "accessHeading": z.string(),
      "accessBody": z.string(),
      "accessItems": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "accessDesignNote": z.string(),
      "tradesHeading": z.string(),
      "tradesBody": z.string(),
      "trades": z.array(z.string()),
      "newBuildsHeading": z.string(),
      "newBuildsBody": z.string(),
      "newBuildsItems": z.array(z.string()),
      "difficultAccessHeading": z.string(),
      "difficultAccessBody": z.string(),
      "difficultAccessItems": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "safetyHeading": z.string(),
      "safetyBody": z.string(),
      "safetyItems": z.array(z.string()),
      "pricingHeading": z.string(),
      "pricingBody": z.string(),
      "pricingFactors": z.array(z.string()),
      "whoWeWorkWithHeading": z.string(),
      "whoWeWorkWithBody": z.string(),
      "whoWeWorkWith": z.array(z.string()),
      "processHeading": z.string(),
      "processSteps": z.array(z.object({
        "id": z.string(),
        "num": z.string(),
        "step": z.string(),
        "body": z.string()
      })),
      "areasHeading": z.string(),
      "areasBody": z.string(),
      "faqs": z.array(z.object({
        "id": z.string(),
        "q": z.string(),
        "a": z.string()
      })),
      "relatedServices": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "href": z.string(),
        "desc": z.string()
      })),
      "areaLinks": z.array(z.object({
        "id": z.string(),
        "href": z.string(),
        "label": z.string()
      }))
    }),
    window_installation_glazing_scaffolding: z.object({
      "metaTitle": z.string(),
      "metaDesc": z.string(),
      "h1": z.string(),
      "eyebrow": z.string(),
      "tagline": z.string(),
      "introCredentials": z.array(z.string()),
      "installersHeading": z.string(),
      "installersBody": z.string(),
      "installersItems": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "floorAccessHeading": z.string(),
      "floorAccessBody": z.string(),
      "floorAccessItems": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "bayWindowHeading": z.string(),
      "bayWindowBody": z.string(),
      "bayWindowItems": z.array(z.string()),
      "dormerHeading": z.string(),
      "dormerBody": z.string(),
      "dormerItems": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "dormerNote": z.string(),
      "extensionsHeading": z.string(),
      "extensionsBody": z.string(),
      "extensionsItems": z.array(z.string()),
      "extensionsNote": z.string(),
      "doorsHeading": z.string(),
      "doorsBody": z.string(),
      "doorsItems": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "commercialHeading": z.string(),
      "commercialBody": z.string(),
      "commercialItems": z.array(z.string()),
      "commercialNote": z.string(),
      "tradeHeading": z.string(),
      "tradeBody": z.string(),
      "tradeItems": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "repairsHeading": z.string(),
      "repairsBody": z.string(),
      "repairsItems": z.array(z.string()),
      "restrictedHeading": z.string(),
      "restrictedBody": z.string(),
      "restrictedItems": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "protectionHeading": z.string(),
      "protectionBody": z.string(),
      "protectionItems": z.array(z.string()),
      "safetyHeading": z.string(),
      "safetyBody": z.string(),
      "safetyItems": z.array(z.string()),
      "processHeading": z.string(),
      "processSteps": z.array(z.object({
        "id": z.string(),
        "num": z.string(),
        "step": z.string(),
        "body": z.string()
      })),
      "pricingHeading": z.string(),
      "pricingBody": z.string(),
      "pricingFactors": z.array(z.string()),
      "whoWeWorkWithHeading": z.string(),
      "whoWeWorkWithBody": z.string(),
      "whoWeWorkWith": z.array(z.string()),
      "areasHeading": z.string(),
      "areasBody": z.string(),
      "faqs": z.array(z.object({
        "id": z.string(),
        "q": z.string(),
        "a": z.string()
      })),
      "relatedServices": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "href": z.string(),
        "desc": z.string()
      })),
      "areaLinks": z.array(z.object({
        "id": z.string(),
        "href": z.string(),
        "label": z.string()
      }))
    }),
    cladding_facade_scaffolding: z.object({
      "metaTitle": z.string(),
      "metaDesc": z.string(),
      "h1": z.string(),
      "eyebrow": z.string(),
      "tagline": z.string(),
      "introCredentials": z.array(z.string()),
      "installersHeading": z.string(),
      "installersBody": z.string(),
      "installersItems": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "claddingTypesHeading": z.string(),
      "claddingTypesBody": z.string(),
      "claddingTypes": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "residentialHeading": z.string(),
      "residentialBody": z.string(),
      "residentialItems": z.array(z.string()),
      "residentialNote": z.string(),
      "commercialHeading": z.string(),
      "commercialBody": z.string(),
      "commercialItems": z.array(z.string()),
      "commercialNote": z.string(),
      "industrialHeading": z.string(),
      "industrialBody": z.string(),
      "industrialItems": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "facadeRefurbHeading": z.string(),
      "facadeRefurbBody": z.string(),
      "facadeRefurbItems": z.array(z.string()),
      "windowsDoorsHeading": z.string(),
      "windowsDoorsBody": z.string(),
      "windowsDoorsItems": z.array(z.string()),
      "windowsDoorsNote": z.string(),
      "insulationRenderHeading": z.string(),
      "insulationRenderBody": z.string(),
      "insulationRenderItems": z.array(z.string()),
      "insulationRenderNote": z.string(),
      "newBuildHeading": z.string(),
      "newBuildBody": z.string(),
      "newBuildItems": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "highLevelHeading": z.string(),
      "highLevelBody": z.string(),
      "highLevelItems": z.array(z.string()),
      "restrictedHeading": z.string(),
      "restrictedBody": z.string(),
      "restrictedItems": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "pedestrianHeading": z.string(),
      "pedestrianBody": z.string(),
      "pedestrianItems": z.array(z.string()),
      "pedestrianNote": z.string(),
      "loadingHeading": z.string(),
      "loadingBody": z.string(),
      "loadingNote": z.string(),
      "protectionHeading": z.string(),
      "protectionBody": z.string(),
      "protectionItems": z.array(z.string()),
      "safetyHeading": z.string(),
      "safetyBody": z.string(),
      "safetyItems": z.array(z.string()),
      "processHeading": z.string(),
      "processSteps": z.array(z.object({
        "id": z.string(),
        "num": z.string(),
        "step": z.string(),
        "body": z.string()
      })),
      "pricingHeading": z.string(),
      "pricingBody": z.string(),
      "pricingFactors": z.array(z.string()),
      "whoWeWorkWithHeading": z.string(),
      "whoWeWorkWithBody": z.string(),
      "whoWeWorkWith": z.array(z.string()),
      "areasHeading": z.string(),
      "areasBody": z.string(),
      "faqs": z.array(z.object({
        "id": z.string(),
        "q": z.string(),
        "a": z.string()
      })),
      "relatedServices": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "href": z.string(),
        "desc": z.string()
      })),
      "areaLinks": z.array(z.object({
        "id": z.string(),
        "href": z.string(),
        "label": z.string()
      }))
    }),
    stair_tower_access_scaffolding: z.object({
      "metaTitle": z.string(),
      "metaDesc": z.string(),
      "h1": z.string(),
      "eyebrow": z.string(),
      "tagline": z.string(),
      "introCredentials": z.array(z.string()),
      "whatIsHeading": z.string(),
      "whatIsBody": z.string(),
      "whatIsItems": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "accessTowerHeading": z.string(),
      "accessTowerBody": z.string(),
      "accessTowerItems": z.array(z.string()),
      "roofingConstructionHeading": z.string(),
      "roofingConstructionBody": z.string(),
      "roofingConstructionItems": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "commercialIndustrialHeading": z.string(),
      "commercialIndustrialBody": z.string(),
      "commercialIndustrialItems": z.array(z.string()),
      "largeProjectsHeading": z.string(),
      "largeProjectsBody": z.string(),
      "largeProjectsItems": z.array(z.string()),
      "safeAccessHeading": z.string(),
      "safeAccessBody": z.string(),
      "safeAccessItems": z.array(z.string()),
      "materialMovementHeading": z.string(),
      "materialMovementBody": z.string(),
      "materialMovementNote": z.string(),
      "publicBuildingsHeading": z.string(),
      "publicBuildingsBody": z.string(),
      "publicBuildingsItems": z.array(z.string()),
      "publicBuildingsNote": z.string(),
      "fireEscapeHeading": z.string(),
      "fireEscapeBody": z.string(),
      "restrictedHeading": z.string(),
      "restrictedBody": z.string(),
      "restrictedItems": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "newBuildsHeading": z.string(),
      "newBuildsBody": z.string(),
      "newBuildsItems": z.array(z.string()),
      "newBuildsNote": z.string(),
      "safetyHeading": z.string(),
      "safetyBody": z.string(),
      "safetyItems": z.array(z.string()),
      "processHeading": z.string(),
      "processSteps": z.array(z.object({
        "id": z.string(),
        "num": z.string(),
        "step": z.string(),
        "body": z.string()
      })),
      "pricingHeading": z.string(),
      "pricingBody": z.string(),
      "pricingFactors": z.array(z.string()),
      "whoWeWorkWithHeading": z.string(),
      "whoWeWorkWithBody": z.string(),
      "whoWeWorkWith": z.array(z.string()),
      "areasHeading": z.string(),
      "areasBody": z.string(),
      "faqs": z.array(z.object({
        "id": z.string(),
        "q": z.string(),
        "a": z.string()
      })),
      "relatedServices": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "href": z.string(),
        "desc": z.string()
      })),
      "areaLinks": z.array(z.object({
        "id": z.string(),
        "href": z.string(),
        "label": z.string()
      }))
    }),
    external_cavity_wall_insulation_scaffolding: z.object({
      "metaTitle": z.string(),
      "metaDesc": z.string(),
      "h1": z.string(),
      "eyebrow": z.string(),
      "tagline": z.string(),
      "introCredentials": z.array(z.string()),
      "cwiHeading": z.string(),
      "cwiBody": z.string(),
      "cwiFactors": z.array(z.string()),
      "cwiNote": z.string(),
      "installationHeading": z.string(),
      "installationBody": z.string(),
      "installationItems": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "upperFloorHeading": z.string(),
      "upperFloorBody": z.string(),
      "upperFloorItems": z.array(z.string()),
      "propertyTypesHeading": z.string(),
      "propertyTypesBody": z.string(),
      "propertyTypes": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "windowsDoorsHeading": z.string(),
      "windowsDoorsBody": z.string(),
      "windowsDoorsItems": z.array(z.string()),
      "windowsDoorsNote": z.string(),
      "extensionsHeading": z.string(),
      "extensionsBody": z.string(),
      "extensionsItems": z.array(z.string()),
      "extensionsNote": z.string(),
      "removalHeading": z.string(),
      "removalBody": z.string(),
      "removalItems": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "removalNote": z.string(),
      "inspectionHeading": z.string(),
      "inspectionBody": z.string(),
      "inspectionItems": z.array(z.string()),
      "remedialHeading": z.string(),
      "remedialBody": z.string(),
      "remedialItems": z.array(z.string()),
      "ewiHeading": z.string(),
      "ewiBody": z.string(),
      "ewiItems": z.array(z.string()),
      "contractorsHeading": z.string(),
      "contractorsBody": z.string(),
      "contractors": z.array(z.string()),
      "restrictedHeading": z.string(),
      "restrictedBody": z.string(),
      "restrictedItems": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "commercialHeading": z.string(),
      "commercialBody": z.string(),
      "commercialItems": z.array(z.string()),
      "platformsHeading": z.string(),
      "platformsBody": z.string(),
      "platformsItems": z.array(z.string()),
      "protectionHeading": z.string(),
      "protectionBody": z.string(),
      "protectionItems": z.array(z.string()),
      "safetyHeading": z.string(),
      "safetyBody": z.string(),
      "safetyItems": z.array(z.string()),
      "processHeading": z.string(),
      "processSteps": z.array(z.object({
        "id": z.string(),
        "num": z.string(),
        "step": z.string(),
        "body": z.string()
      })),
      "pricingHeading": z.string(),
      "pricingBody": z.string(),
      "pricingFactors": z.array(z.string()),
      "areasHeading": z.string(),
      "areasBody": z.string(),
      "faqs": z.array(z.object({
        "id": z.string(),
        "q": z.string(),
        "a": z.string()
      })),
      "relatedServices": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "href": z.string(),
        "desc": z.string()
      })),
      "areaLinks": z.array(z.object({
        "id": z.string(),
        "href": z.string(),
        "label": z.string()
      }))
    }),
    high_level_painting_decorating_scaffolding: z.object({
      "metaTitle": z.string(),
      "metaDesc": z.string(),
      "h1": z.string(),
      "eyebrow": z.string(),
      "tagline": z.string(),
      "introCredentials": z.array(z.string()),
      "paintersHeading": z.string(),
      "paintersBody": z.string(),
      "paintersItems": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "houseHeading": z.string(),
      "houseBody": z.string(),
      "houseItems": z.array(z.string()),
      "houseNote": z.string(),
      "highLevelHeading": z.string(),
      "highLevelBody": z.string(),
      "highLevelItems": z.array(z.string()),
      "commercialHeading": z.string(),
      "commercialBody": z.string(),
      "commercialItems": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "industrialHeading": z.string(),
      "industrialBody": z.string(),
      "industrialItems": z.array(z.string()),
      "masonryHeading": z.string(),
      "masonryBody": z.string(),
      "masonryItems": z.array(z.string()),
      "masonryNote": z.string(),
      "windowsHeading": z.string(),
      "windowsBody": z.string(),
      "windowsItems": z.array(z.string()),
      "chimneysHeading": z.string(),
      "chimneysBody": z.string(),
      "chimneysItems": z.array(z.string()),
      "heritageHeading": z.string(),
      "heritageBody": z.string(),
      "heritageItems": z.array(z.string()),
      "heritageNote": z.string(),
      "extensionsHeading": z.string(),
      "extensionsBody": z.string(),
      "extensionsItems": z.array(z.string()),
      "extensionsNote": z.string(),
      "restrictedHeading": z.string(),
      "restrictedBody": z.string(),
      "restrictedItems": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "maintenanceHeading": z.string(),
      "maintenanceBody": z.string(),
      "maintenanceItems": z.array(z.string()),
      "occupiedHeading": z.string(),
      "occupiedBody": z.string(),
      "occupiedItems": z.array(z.string()),
      "occupiedNote": z.string(),
      "platformsHeading": z.string(),
      "platformsBody": z.string(),
      "platformsItems": z.array(z.string()),
      "safetyHeading": z.string(),
      "safetyBody": z.string(),
      "safetyItems": z.array(z.string()),
      "whoWeWorkWithHeading": z.string(),
      "whoWeWorkWith": z.array(z.string()),
      "processHeading": z.string(),
      "processSteps": z.array(z.object({
        "id": z.string(),
        "num": z.string(),
        "step": z.string(),
        "body": z.string()
      })),
      "pricingHeading": z.string(),
      "pricingBody": z.string(),
      "pricingFactors": z.array(z.string()),
      "areasHeading": z.string(),
      "areasBody": z.string(),
      "faqs": z.array(z.object({
        "id": z.string(),
        "q": z.string(),
        "a": z.string()
      })),
      "relatedServices": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "href": z.string(),
        "desc": z.string()
      })),
      "areaLinks": z.array(z.object({
        "id": z.string(),
        "href": z.string(),
        "label": z.string()
      }))
    }),
    bird_proofing_pest_control_access_scaffolding: z.object({
      "metaTitle": z.string(),
      "metaDesc": z.string(),
      "h1": z.string(),
      "eyebrow": z.string(),
      "tagline": z.string(),
      "introCredentials": z.array(z.string()),
      "birdProofingContractorsHeading": z.string(),
      "birdProofingContractorsBody": z.string(),
      "birdProofingContractorsItems": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "pigeonHeading": z.string(),
      "pigeonBody": z.string(),
      "pigeonItems": z.array(z.string()),
      "pigeonNote": z.string(),
      "nettingHeading": z.string(),
      "nettingBody": z.string(),
      "nettingLocations": z.array(z.string()),
      "nettingNote": z.string(),
      "spikesHeading": z.string(),
      "spikesBody": z.string(),
      "spikesItems": z.array(z.string()),
      "commercialHeading": z.string(),
      "commercialBody": z.string(),
      "commercialItems": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "roofHeading": z.string(),
      "roofBody": z.string(),
      "roofItems": z.array(z.string()),
      "solarHeading": z.string(),
      "solarBody": z.string(),
      "solarItems": z.array(z.string()),
      "solarNote": z.string(),
      "chimneyHeading": z.string(),
      "chimneyBody": z.string(),
      "chimneyItems": z.array(z.string()),
      "heritageHeading": z.string(),
      "heritageBody": z.string(),
      "heritageItems": z.array(z.string()),
      "loadingHeading": z.string(),
      "loadingBody": z.string(),
      "loadingItems": z.array(z.string()),
      "pestHeading": z.string(),
      "pestBody": z.string(),
      "pestItems": z.array(z.string()),
      "restrictedHeading": z.string(),
      "restrictedBody": z.string(),
      "restrictedItems": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "occupiedHeading": z.string(),
      "occupiedBody": z.string(),
      "occupiedItems": z.array(z.string()),
      "occupiedNote": z.string(),
      "platformsHeading": z.string(),
      "platformsBody": z.string(),
      "platformsItems": z.array(z.string()),
      "safetyHeading": z.string(),
      "safetyBody": z.string(),
      "safetyItems": z.array(z.string()),
      "wildlifeHeading": z.string(),
      "wildlifeBody": z.string(),
      "whoWeWorkWithHeading": z.string(),
      "whoWeWorkWith": z.array(z.string()),
      "processHeading": z.string(),
      "processSteps": z.array(z.object({
        "id": z.string(),
        "num": z.string(),
        "step": z.string(),
        "body": z.string()
      })),
      "pricingHeading": z.string(),
      "pricingBody": z.string(),
      "pricingFactors": z.array(z.string()),
      "areasHeading": z.string(),
      "areasBody": z.string(),
      "faqs": z.array(z.object({
        "id": z.string(),
        "q": z.string(),
        "a": z.string()
      })),
      "relatedServices": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "href": z.string(),
        "desc": z.string()
      })),
      "areaLinks": z.array(z.object({
        "id": z.string(),
        "href": z.string(),
        "label": z.string()
      }))
    }),
    lift_shaft_scaffolding: z.object({
      "metaTitle": z.string(),
      "metaDesc": z.string(),
      "h1": z.string(),
      "eyebrow": z.string(),
      "tagline": z.string(),
      "introHeading": z.string(),
      "introBody": z.string(),
      "introItems": z.array(z.string()),
      "newInstallHeading": z.string(),
      "newInstallBody": z.string(),
      "newInstallItems": z.array(z.string()),
      "refurbHeading": z.string(),
      "refurbBody": z.string(),
      "refurbItems": z.array(z.string()),
      "platformsHeading": z.string(),
      "platformsBody": z.string(),
      "platformsItems": z.array(z.string()),
      "liftPitHeading": z.string(),
      "liftPitBody": z.string(),
      "landingsHeading": z.string(),
      "landingsBody": z.string(),
      "landingsItems": z.array(z.string()),
      "clearanceHeading": z.string(),
      "clearanceBody": z.string(),
      "commercialHeading": z.string(),
      "commercialBody": z.string(),
      "commercialItems": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "newBuildHeading": z.string(),
      "newBuildBody": z.string(),
      "newBuildItems": z.array(z.string()),
      "existingBuildingsHeading": z.string(),
      "existingBuildingsBody": z.string(),
      "existingBuildingsItems": z.array(z.string()),
      "restrictedHeading": z.string(),
      "restrictedBody": z.string(),
      "restrictedItems": z.array(z.string()),
      "safetyHeading": z.string(),
      "safetyBody": z.string(),
      "safetyItems": z.array(z.string()),
      "designHeading": z.string(),
      "designBody": z.string(),
      "designItems": z.array(z.string()),
      "whoWeWorkWithHeading": z.string(),
      "whoWeWorkWith": z.array(z.string()),
      "complianceHeading": z.string(),
      "complianceBody": z.string(),
      "complianceItems": z.array(z.string()),
      "processHeading": z.string(),
      "processSteps": z.array(z.object({
        "id": z.string(),
        "num": z.string(),
        "step": z.string(),
        "body": z.string()
      })),
      "pricingHeading": z.string(),
      "pricingBody": z.string(),
      "pricingFactors": z.array(z.string()),
      "areasHeading": z.string(),
      "areasBody": z.string(),
      "faqs": z.array(z.object({
        "id": z.string(),
        "q": z.string(),
        "a": z.string()
      })),
      "relatedServices": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "href": z.string(),
        "desc": z.string()
      })),
      "areaLinks": z.array(z.object({
        "id": z.string(),
        "href": z.string(),
        "label": z.string()
      }))
    }),
    balcony_roof_terrace_scaffolding: z.object({
      "metaTitle": z.string(),
      "metaDesc": z.string(),
      "h1": z.string(),
      "eyebrow": z.string(),
      "tagline": z.string(),
      "introHeading": z.string(),
      "introBody": z.string(),
      "introItems": z.array(z.string()),
      "repairHeading": z.string(),
      "repairBody": z.string(),
      "repairItems": z.array(z.string()),
      "refurbHeading": z.string(),
      "refurbBody": z.string(),
      "refurbItems": z.array(z.string()),
      "paintingHeading": z.string(),
      "paintingBody": z.string(),
      "paintingItems": z.array(z.string()),
      "concreteHeading": z.string(),
      "concreteBody": z.string(),
      "concreteItems": z.array(z.string()),
      "waterproofingHeading": z.string(),
      "waterproofingBody": z.string(),
      "waterproofingItems": z.array(z.string()),
      "balustradeHeading": z.string(),
      "balustradeBody": z.string(),
      "balustradeItems": z.array(z.string()),
      "roofTerraceHeading": z.string(),
      "roofTerraceBody": z.string(),
      "roofTerraceItems": z.array(z.string()),
      "apartmentHeading": z.string(),
      "apartmentBody": z.string(),
      "apartmentItems": z.array(z.string()),
      "commercialHeading": z.string(),
      "commercialBody": z.string(),
      "commercialItems": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "restrictedHeading": z.string(),
      "restrictedBody": z.string(),
      "restrictedItems": z.array(z.string()),
      "edgeProtectionHeading": z.string(),
      "edgeProtectionBody": z.string(),
      "edgeProtectionItems": z.array(z.string()),
      "pedestrianHeading": z.string(),
      "pedestrianBody": z.string(),
      "occupiedHeading": z.string(),
      "occupiedBody": z.string(),
      "occupiedItems": z.array(z.string()),
      "whoWeWorkWithHeading": z.string(),
      "whoWeWorkWith": z.array(z.string()),
      "complianceHeading": z.string(),
      "complianceBody": z.string(),
      "complianceItems": z.array(z.string()),
      "processHeading": z.string(),
      "processSteps": z.array(z.object({
        "id": z.string(),
        "num": z.string(),
        "step": z.string(),
        "body": z.string()
      })),
      "pricingHeading": z.string(),
      "pricingBody": z.string(),
      "pricingFactors": z.array(z.string()),
      "areasHeading": z.string(),
      "areasBody": z.string(),
      "faqs": z.array(z.object({
        "id": z.string(),
        "q": z.string(),
        "a": z.string()
      })),
      "relatedServices": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "href": z.string(),
        "desc": z.string()
      })),
      "areaLinks": z.array(z.object({
        "id": z.string(),
        "href": z.string(),
        "label": z.string()
      }))
    }),
    lightwell_scaffolding: z.object({
      "metaTitle": z.string(),
      "metaDesc": z.string(),
      "h1": z.string(),
      "eyebrow": z.string(),
      "tagline": z.string(),
      "whatIsHeading": z.string(),
      "whatIsBody": z.string(),
      "whySpecialistHeading": z.string(),
      "whySpecialistBody": z.string(),
      "whySpecialistItems": z.array(z.string()),
      "confinedHeading": z.string(),
      "confinedBody": z.string(),
      "confinedItems": z.array(z.string()),
      "basementHeading": z.string(),
      "basementBody": z.string(),
      "basementItems": z.array(z.string()),
      "windowHeading": z.string(),
      "windowBody": z.string(),
      "windowItems": z.array(z.string()),
      "renderingHeading": z.string(),
      "renderingBody": z.string(),
      "renderingItems": z.array(z.string()),
      "paintingHeading": z.string(),
      "paintingBody": z.string(),
      "paintingItems": z.array(z.string()),
      "hvacHeading": z.string(),
      "hvacBody": z.string(),
      "hvacItems": z.array(z.string()),
      "maintenanceHeading": z.string(),
      "maintenanceBody": z.string(),
      "maintenanceItems": z.array(z.string()),
      "occupiedHeading": z.string(),
      "occupiedBody": z.string(),
      "occupiedItems": z.array(z.string()),
      "restrictedHeading": z.string(),
      "restrictedBody": z.string(),
      "restrictedItems": z.array(z.string()),
      "platformsHeading": z.string(),
      "platformsBody": z.string(),
      "platformsItems": z.array(z.string()),
      "complexHeading": z.string(),
      "complexBody": z.string(),
      "complexItems": z.array(z.string()),
      "commercialHeading": z.string(),
      "commercialBody": z.string(),
      "commercialItems": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "residentialHeading": z.string(),
      "residentialBody": z.string(),
      "residentialItems": z.array(z.string()),
      "whoWeWorkWithHeading": z.string(),
      "whoWeWorkWith": z.array(z.string()),
      "whoWeWorkWithNote": z.string(),
      "complianceHeading": z.string(),
      "complianceBody": z.string(),
      "complianceItems": z.array(z.string()),
      "processHeading": z.string(),
      "processSteps": z.array(z.object({
        "id": z.string(),
        "num": z.string(),
        "step": z.string(),
        "body": z.string()
      })),
      "pricingHeading": z.string(),
      "pricingBody": z.string(),
      "pricingFactors": z.array(z.string()),
      "areasHeading": z.string(),
      "areasBody": z.string(),
      "faqs": z.array(z.object({
        "id": z.string(),
        "q": z.string(),
        "a": z.string()
      })),
      "relatedServices": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "href": z.string(),
        "desc": z.string()
      })),
      "areaLinks": z.array(z.object({
        "id": z.string(),
        "href": z.string(),
        "label": z.string()
      }))
    }),
    heat_pump_scaffolding: z.object({
      "metaTitle": z.string(),
      "metaDesc": z.string(),
      "eyebrow": z.string(),
      "h1": z.string(),
      "tagline": z.string(),
      "introHeading": z.string(),
      "introParagraphs": z.array(z.string()),
      "whenNeededHeading": z.string(),
      "whenNeededIntro": z.string(),
      "whenNeededItems": z.array(z.string()),
      "whenNeededNote": z.string(),
      "scenariosHeading": z.string(),
      "scenarios": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "installersHeading": z.string(),
      "installersBody": z.string(),
      "installersItems": z.array(z.string()),
      "whatWeProvideHeading": z.string(),
      "whatWeProvideBody": z.string(),
      "whatWeProvideItems": z.array(z.string()),
      "domesticHeading": z.string(),
      "domesticBody": z.string(),
      "domesticItems": z.array(z.string()),
      "domesticNote": z.string(),
      "commercialHeading": z.string(),
      "commercialBody": z.string(),
      "commercialItems": z.array(z.string()),
      "commercialNote": z.string(),
      "whyContractorHeading": z.string(),
      "whyContractorBody": z.string(),
      "whyContractorItems": z.array(z.string()),
      "processHeading": z.string(),
      "processSteps": z.array(z.object({
        "id": z.string(),
        "num": z.string(),
        "step": z.string(),
        "body": z.string()
      })),
      "pricingHeading": z.string(),
      "pricingBody": z.string(),
      "pricingFactors": z.array(z.string()),
      "pricingCta": z.string(),
      "areasHeading": z.string(),
      "areasBody": z.string(),
      "faqs": z.array(z.object({
        "id": z.string(),
        "q": z.string(),
        "a": z.string()
      })),
      "relatedServices": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "href": z.string(),
        "desc": z.string()
      })),
      "areaLinks": z.array(z.object({
        "id": z.string(),
        "href": z.string(),
        "label": z.string()
      }))
    }),
    new_build_developer_scaffolding: z.object({
      "metaTitle": z.string(),
      "metaDesc": z.string(),
      "eyebrow": z.string(),
      "h1": z.string(),
      "tagline": z.string(),
      "introParagraphs": z.array(z.string()),
      "whoWeWorkWithHeading": z.string(),
      "whoWeWorkWithBody": z.string(),
      "whoWeWorkWithItems": z.array(z.string()),
      "projectTypesHeading": z.string(),
      "projectTypes": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "programmeHeading": z.string(),
      "programmeIntro": z.string(),
      "programmeSteps": z.array(z.object({
        "id": z.string(),
        "num": z.string(),
        "step": z.string(),
        "body": z.string()
      })),
      "programmeNote": z.string(),
      "brickworkHeading": z.string(),
      "brickworkBody": z.string(),
      "roofingHeading": z.string(),
      "roofingBody": z.string(),
      "externalFinishesHeading": z.string(),
      "externalFinishesBody": z.string(),
      "externalFinishesLinks": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "href": z.string()
      })),
      "windowsHeading": z.string(),
      "windowsBody": z.string(),
      "multipleTradesHeading": z.string(),
      "multipleTradesBody": z.string(),
      "multipleTradesNote": z.string(),
      "siteAccessHeading": z.string(),
      "siteAccessBody": z.string(),
      "siteAccessItems": z.array(z.string()),
      "siteAccessNote": z.string(),
      "contractorReqsHeading": z.string(),
      "contractorReqsBody": z.string(),
      "contractorReqsItems": z.array(z.string()),
      "complianceHeading": z.string(),
      "complianceBody": z.string(),
      "complianceItems": z.array(z.string()),
      "complianceNote": z.string(),
      "designPlanningHeading": z.string(),
      "designPlanningBody": z.string(),
      "designPlanningItems": z.array(z.string()),
      "designPlanningNote": z.string(),
      "smallDevelopersHeading": z.string(),
      "smallDevelopersBody": z.string(),
      "pricingHeading": z.string(),
      "pricingBody": z.string(),
      "pricingFactors": z.array(z.string()),
      "pricingCta": z.string(),
      "quoteHeading": z.string(),
      "quoteBody": z.string(),
      "quoteItems": z.array(z.string()),
      "quoteNote": z.string(),
      "areasHeading": z.string(),
      "areasBody": z.string(),
      "faqs": z.array(z.object({
        "id": z.string(),
        "q": z.string(),
        "a": z.string()
      })),
      "areaLinks": z.array(z.object({
        "id": z.string(),
        "href": z.string(),
        "label": z.string()
      }))
    }),
    scaffolding_for_rendering: z.object({
      "renderSystemsHeading": z.string(),
      "renderSystemsBody": z.string(),
      "renderSystems": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "platformsHeading": z.string(),
      "platformsBody": z.string(),
      "platformItems": z.array(z.string()),
      "projectTypesHeading": z.string(),
      "projectTypes": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "safetyHeading": z.string(),
      "safetyItems": z.array(z.string()),
      "whyParagraph": z.string(),
      "whyItems": z.array(z.string()),
      "faqs": z.array(z.object({
        "id": z.string(),
        "q": z.string(),
        "a": z.string()
      })),
      "pricingHeading": z.string(),
      "pricingFactors": z.array(z.string()),
      "areaLinks": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "href": z.string()
      })).default([])
    }),
    scaffolding_for_roofers: z.object({
      "roofTypesHeading": z.string(),
      "roofTypes": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "tempRoofHeading": z.string(),
      "tempRoofBody": z.string(),
      "tempRoofItems": z.array(z.string()),
      "platformsHeading": z.string(),
      "platformsBody": z.string(),
      "platformItems": z.array(z.string()),
      "safetyHeading": z.string(),
      "safetyBody": z.string(),
      "safetyItems": z.array(z.string()),
      "tradePartnerHeading": z.string(),
      "tradePartnerBody": z.string(),
      "tradePartnerItems": z.array(z.string()),
      "whyItems": z.array(z.string()),
      "faqs": z.array(z.object({
        "id": z.string(),
        "q": z.string(),
        "a": z.string()
      })),
      "pricingHeading": z.string(),
      "pricingFactors": z.array(z.string()),
      "areaLinks": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "href": z.string()
      })),
      "relatedServices": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "href": z.string()
      }))
    }),
    scaffolding_in_strood: z.object({
      "metaTitle": z.string(),
      "metaDesc": z.string(),
      "h1": z.string(),
      "eyebrow": z.string(),
      "breadcrumb": z.string(),
      "tagline": z.string(),
      "coreAreaHeading": z.string(),
      "coreAreaBody1": z.string(),
      "coreAreaBody2": z.string(),
      "coreAreaBody3": z.string(),
      "domesticHeading": z.string(),
      "domesticBody1": z.string(),
      "domesticBody2": z.string(),
      "domesticServices": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "roofingHeading": z.string(),
      "roofingBody1": z.string(),
      "roofingBody2": z.string(),
      "roofingBody3": z.string(),
      "loftExtensionHeading": z.string(),
      "loftExtensionBody1": z.string(),
      "loftExtensionBody2": z.string(),
      "loftExtensionBody3": z.string(),
      "commercialHeading": z.string(),
      "commercialBody1": z.string(),
      "commercialBody2": z.string(),
      "commercialBody3": z.string(),
      "tradeHeading": z.string(),
      "tradeBody1": z.string(),
      "tradeItems": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "tradeBody2": z.string(),
      "tempRoofHeading": z.string(),
      "tempRoofBody1": z.string(),
      "tempRoofBody2": z.string(),
      "tempRoofBody3": z.string(),
      "chimneyHeading": z.string(),
      "chimneyBody1": z.string(),
      "chimneyBody2": z.string(),
      "chimneyBody3": z.string(),
      "hireHeading": z.string(),
      "hireBody1": z.string(),
      "hireBody2": z.string(),
      "hireBody3": z.string(),
      "emergencyHeading": z.string(),
      "emergencyBody1": z.string(),
      "emergencyBody2": z.string(),
      "propertyTypesHeading": z.string(),
      "propertyTypesBody1": z.string(),
      "propertyTypes": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "highwaysHeading": z.string(),
      "highwaysBody1": z.string(),
      "highwaysBody2": z.string(),
      "highwaysBody3": z.string(),
      "highwayLinkText": z.string(),
      "highwayLinkUrl": z.string(),
      "howItWorksHeading": z.string(),
      "howItWorksIntro": z.string(),
      "howItWorksSteps": z.array(z.object({
        "id": z.string(),
        "step": z.string(),
        "body": z.string()
      })),
      "credentialsHeading": z.string().optional(),
      "credentialsBody": z.string().optional(),
      "credentials": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })).optional(),
      "whyHeading": z.string(),
      "whyItems": z.array(z.object({
        "id": z.string(),
        "text": z.string()
      })),
      "localAreasHeading": z.string(),
      "localAreasIntro": z.string(),
      "localAreaItems": z.array(z.object({
        "id": z.string(),
        "name": z.string(),
        "body": z.string()
      })),
      "localAreasBody": z.string(),
      "nearbyHeading": z.string(),
      "nearbyLinks": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "href": z.string()
      })),
      "serviceLinksHeading": z.string(),
      "serviceLinks": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "href": z.string(),
        "subtitle": z.string().optional()
      })),
      "ctaHeading": z.string(),
      "ctaBody": z.string(),
      "faqHeading": z.string(),
      "faqs": z.array(z.object({
        "id": z.string(),
        "q": z.string(),
        "a": z.string()
      })),
      "geoSearchHeading": z.string(),
      "geoSearchBody": z.array(z.string()),
      "renewablesHeading": z.string(),
      "renewablesBody1": z.string()
    }),
    scaffolding_in_thamesmead: z.object({
      "metaTitle": z.string(),
      "metaDesc": z.string(),
      "h1": z.string(),
      "eyebrow": z.string(),
      "breadcrumb": z.string(),
      "tagline": z.string(),
      "coreAreaHeading": z.string(),
      "coreAreaBody1": z.string(),
      "coreAreaBody2": z.string(),
      "coreAreaBody3": z.string(),
      "domesticHeading": z.string(),
      "domesticBody1": z.string(),
      "domesticBody2": z.string(),
      "domesticServices": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "roofingHeading": z.string(),
      "roofingBody1": z.string(),
      "roofingBody2": z.string(),
      "roofingBody3": z.string(),
      "loftExtensionHeading": z.string(),
      "loftExtensionBody1": z.string(),
      "loftExtensionBody2": z.string(),
      "loftExtensionBody3": z.string(),
      "commercialHeading": z.string(),
      "commercialBody1": z.string(),
      "commercialBody2": z.string(),
      "commercialBody3": z.string(),
      "tradeHeading": z.string(),
      "tradeBody1": z.string(),
      "tradeItems": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "tradeBody2": z.string(),
      "tempRoofHeading": z.string(),
      "tempRoofBody1": z.string(),
      "tempRoofBody2": z.string(),
      "tempRoofBody3": z.string(),
      "chimneyHeading": z.string(),
      "chimneyBody1": z.string(),
      "chimneyBody2": z.string(),
      "chimneyBody3": z.string(),
      "hireHeading": z.string(),
      "hireBody1": z.string(),
      "hireBody2": z.string(),
      "hireBody3": z.string(),
      "emergencyHeading": z.string(),
      "emergencyBody1": z.string(),
      "emergencyBody2": z.string(),
      "propertyTypesHeading": z.string(),
      "propertyTypesBody1": z.string(),
      "propertyTypes": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "highwaysHeading": z.string(),
      "highwaysBody1": z.string(),
      "highwaysBody2": z.string(),
      "highwaysBody3": z.string(),
      "highwayLinkText": z.string(),
      "highwayLinkUrl": z.string(),
      "howItWorksHeading": z.string(),
      "howItWorksIntro": z.string(),
      "howItWorksSteps": z.array(z.object({
        "id": z.string(),
        "step": z.string(),
        "body": z.string()
      })),
      "credentialsHeading": z.string().optional(),
      "credentialsBody": z.string().optional(),
      "credentials": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })).optional(),
      "whyHeading": z.string(),
      "whyItems": z.array(z.object({
        "id": z.string(),
        "text": z.string()
      })),
      "localAreasHeading": z.string(),
      "localAreasIntro": z.string(),
      "localAreaItems": z.array(z.object({
        "id": z.string(),
        "name": z.string(),
        "body": z.string()
      })),
      "localAreasBody": z.string(),
      "nearbyHeading": z.string(),
      "nearbyLinks": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "href": z.string()
      })),
      "serviceLinksHeading": z.string(),
      "serviceLinks": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "href": z.string(),
        "subtitle": z.string().optional()
      })),
      "ctaHeading": z.string(),
      "ctaBody": z.string(),
      "faqHeading": z.string(),
      "faqs": z.array(z.object({
        "id": z.string(),
        "q": z.string(),
        "a": z.string()
      })),
      "geoSearchHeading": z.string(),
      "geoSearchBody": z.array(z.string()),
      "renewablesHeading": z.string(),
      "renewablesBody1": z.string()
    }),
    scaffolding_in_faversham: z.object({
      "metaTitle": z.string(),
      "metaDesc": z.string(),
      "h1": z.string(),
      "eyebrow": z.string(),
      "breadcrumb": z.string(),
      "tagline": z.string(),
      "coreAreaHeading": z.string(),
      "coreAreaBody1": z.string(),
      "coreAreaBody2": z.string(),
      "coreAreaBody3": z.string(),
      "domesticHeading": z.string(),
      "domesticBody1": z.string(),
      "domesticBody2": z.string(),
      "domesticServices": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "roofingHeading": z.string(),
      "roofingBody1": z.string(),
      "roofingBody2": z.string(),
      "roofingBody3": z.string(),
      "loftExtensionHeading": z.string(),
      "loftExtensionBody1": z.string(),
      "loftExtensionBody2": z.string(),
      "loftExtensionBody3": z.string(),
      "commercialHeading": z.string(),
      "commercialBody1": z.string(),
      "commercialBody2": z.string(),
      "commercialBody3": z.string(),
      "tradeHeading": z.string(),
      "tradeBody1": z.string(),
      "tradeItems": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "tradeBody2": z.string(),
      "tempRoofHeading": z.string(),
      "tempRoofBody1": z.string(),
      "tempRoofBody2": z.string(),
      "tempRoofBody3": z.string(),
      "chimneyHeading": z.string(),
      "chimneyBody1": z.string(),
      "chimneyBody2": z.string(),
      "chimneyBody3": z.string(),
      "hireHeading": z.string(),
      "hireBody1": z.string(),
      "hireBody2": z.string(),
      "hireBody3": z.string(),
      "emergencyHeading": z.string(),
      "emergencyBody1": z.string(),
      "emergencyBody2": z.string(),
      "propertyTypesHeading": z.string(),
      "propertyTypesBody1": z.string(),
      "propertyTypes": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "highwaysHeading": z.string(),
      "highwaysBody1": z.string(),
      "highwaysBody2": z.string(),
      "highwaysBody3": z.string(),
      "highwayLinkText": z.string(),
      "highwayLinkUrl": z.string(),
      "howItWorksHeading": z.string(),
      "howItWorksIntro": z.string(),
      "howItWorksSteps": z.array(z.object({
        "id": z.string(),
        "step": z.string(),
        "body": z.string()
      })),
      "credentialsHeading": z.string().optional(),
      "credentialsBody": z.string().optional(),
      "credentials": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })).optional(),
      "whyHeading": z.string(),
      "whyItems": z.array(z.object({
        "id": z.string(),
        "text": z.string()
      })),
      "localAreasHeading": z.string(),
      "localAreasIntro": z.string(),
      "localAreaItems": z.array(z.object({
        "id": z.string(),
        "name": z.string(),
        "body": z.string()
      })),
      "localAreasBody": z.string(),
      "nearbyHeading": z.string(),
      "nearbyLinks": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "href": z.string()
      })),
      "serviceLinksHeading": z.string(),
      "serviceLinks": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "href": z.string(),
        "subtitle": z.string().optional()
      })),
      "ctaHeading": z.string(),
      "ctaBody": z.string(),
      "faqHeading": z.string(),
      "faqs": z.array(z.object({
        "id": z.string(),
        "q": z.string(),
        "a": z.string()
      })),
      "geoSearchHeading": z.string(),
      "geoSearchBody": z.array(z.string()),
      "renewablesHeading": z.string(),
      "renewablesBody1": z.string()
    }),
    scaffolding_in_tonbridge: z.object({
      "metaTitle": z.string(),
      "metaDesc": z.string(),
      "h1": z.string(),
      "eyebrow": z.string(),
      "breadcrumb": z.string(),
      "tagline": z.string(),
      "coreAreaHeading": z.string(),
      "coreAreaBody1": z.string(),
      "coreAreaBody2": z.string(),
      "coreAreaBody3": z.string(),
      "domesticHeading": z.string(),
      "domesticBody1": z.string(),
      "domesticBody2": z.string(),
      "domesticServices": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "roofingHeading": z.string(),
      "roofingBody1": z.string(),
      "roofingBody2": z.string(),
      "roofingBody3": z.string(),
      "loftExtensionHeading": z.string(),
      "loftExtensionBody1": z.string(),
      "loftExtensionBody2": z.string(),
      "loftExtensionBody3": z.string(),
      "commercialHeading": z.string(),
      "commercialBody1": z.string(),
      "commercialBody2": z.string(),
      "commercialBody3": z.string(),
      "tradeHeading": z.string(),
      "tradeBody1": z.string(),
      "tradeItems": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "tradeBody2": z.string(),
      "tempRoofHeading": z.string(),
      "tempRoofBody1": z.string(),
      "tempRoofBody2": z.string(),
      "tempRoofBody3": z.string(),
      "chimneyHeading": z.string(),
      "chimneyBody1": z.string(),
      "chimneyBody2": z.string(),
      "chimneyBody3": z.string(),
      "hireHeading": z.string(),
      "hireBody1": z.string(),
      "hireBody2": z.string(),
      "hireBody3": z.string(),
      "emergencyHeading": z.string(),
      "emergencyBody1": z.string(),
      "emergencyBody2": z.string(),
      "propertyTypesHeading": z.string(),
      "propertyTypesBody1": z.string(),
      "propertyTypes": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "highwaysHeading": z.string(),
      "highwaysBody1": z.string(),
      "highwaysBody2": z.string(),
      "highwaysBody3": z.string(),
      "highwayLinkText": z.string(),
      "highwayLinkUrl": z.string(),
      "howItWorksHeading": z.string(),
      "howItWorksIntro": z.string(),
      "howItWorksSteps": z.array(z.object({
        "id": z.string(),
        "step": z.string(),
        "body": z.string()
      })),
      "credentialsHeading": z.string().optional(),
      "credentialsBody": z.string().optional(),
      "credentials": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })).optional(),
      "whyHeading": z.string(),
      "whyItems": z.array(z.object({
        "id": z.string(),
        "text": z.string()
      })),
      "localAreasHeading": z.string(),
      "localAreasIntro": z.string(),
      "localAreaItems": z.array(z.object({
        "id": z.string(),
        "name": z.string(),
        "body": z.string()
      })),
      "localAreasBody": z.string(),
      "nearbyHeading": z.string(),
      "nearbyLinks": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "href": z.string()
      })),
      "serviceLinksHeading": z.string(),
      "serviceLinks": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "href": z.string(),
        "subtitle": z.string().optional()
      })),
      "ctaHeading": z.string(),
      "ctaBody": z.string(),
      "faqHeading": z.string(),
      "faqs": z.array(z.object({
        "id": z.string(),
        "q": z.string(),
        "a": z.string()
      })),
      "geoSearchHeading": z.string(),
      "geoSearchBody": z.array(z.string()),
      "renewablesHeading": z.string(),
      "renewablesBody1": z.string()
    }),
    scaffolding_in_eltham: z.object({
      "metaTitle": z.string(),
      "metaDesc": z.string(),
      "h1": z.string(),
      "eyebrow": z.string(),
      "breadcrumb": z.string(),
      "tagline": z.string(),
      "coreAreaHeading": z.string(),
      "coreAreaBody1": z.string(),
      "coreAreaBody2": z.string(),
      "coreAreaBody3": z.string(),
      "domesticHeading": z.string(),
      "domesticBody1": z.string(),
      "domesticBody2": z.string(),
      "domesticServices": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "roofingHeading": z.string(),
      "roofingBody1": z.string(),
      "roofingBody2": z.string(),
      "roofingBody3": z.string(),
      "loftExtensionHeading": z.string(),
      "loftExtensionBody1": z.string(),
      "loftExtensionBody2": z.string(),
      "loftExtensionBody3": z.string(),
      "commercialHeading": z.string(),
      "commercialBody1": z.string(),
      "commercialBody2": z.string(),
      "commercialBody3": z.string(),
      "tradeHeading": z.string(),
      "tradeBody1": z.string(),
      "tradeItems": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "tradeBody2": z.string(),
      "tempRoofHeading": z.string(),
      "tempRoofBody1": z.string(),
      "tempRoofBody2": z.string(),
      "tempRoofBody3": z.string(),
      "chimneyHeading": z.string(),
      "chimneyBody1": z.string(),
      "chimneyBody2": z.string(),
      "chimneyBody3": z.string(),
      "hireHeading": z.string(),
      "hireBody1": z.string(),
      "hireBody2": z.string(),
      "hireBody3": z.string(),
      "emergencyHeading": z.string(),
      "emergencyBody1": z.string(),
      "emergencyBody2": z.string(),
      "propertyTypesHeading": z.string(),
      "propertyTypesBody1": z.string(),
      "propertyTypes": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "highwaysHeading": z.string(),
      "highwaysBody1": z.string(),
      "highwaysBody2": z.string(),
      "highwaysBody3": z.string(),
      "highwayLinkText": z.string(),
      "highwayLinkUrl": z.string(),
      "howItWorksHeading": z.string(),
      "howItWorksIntro": z.string(),
      "howItWorksSteps": z.array(z.object({
        "id": z.string(),
        "step": z.string(),
        "body": z.string()
      })),
      "credentialsHeading": z.string().optional(),
      "credentialsBody": z.string().optional(),
      "credentials": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })).optional(),
      "whyHeading": z.string(),
      "whyItems": z.array(z.object({
        "id": z.string(),
        "text": z.string()
      })),
      "localAreasHeading": z.string(),
      "localAreasIntro": z.string(),
      "localAreaItems": z.array(z.object({
        "id": z.string(),
        "name": z.string(),
        "body": z.string()
      })),
      "localAreasBody": z.string(),
      "nearbyHeading": z.string(),
      "nearbyLinks": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "href": z.string()
      })),
      "serviceLinksHeading": z.string(),
      "serviceLinks": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "href": z.string(),
        "subtitle": z.string().optional()
      })),
      "ctaHeading": z.string(),
      "ctaBody": z.string(),
      "faqHeading": z.string(),
      "faqs": z.array(z.object({
        "id": z.string(),
        "q": z.string(),
        "a": z.string()
      })),
      "geoSearchHeading": z.string(),
      "geoSearchBody": z.array(z.string()),
      "renewablesHeading": z.string(),
      "renewablesBody1": z.string()
    }),
    scaffolding_in_greenwich: z.object({
      "metaTitle": z.string(),
      "metaDesc": z.string(),
      "h1": z.string(),
      "eyebrow": z.string(),
      "breadcrumb": z.string(),
      "tagline": z.string(),
      "coreAreaHeading": z.string(),
      "coreAreaBody1": z.string(),
      "coreAreaBody2": z.string(),
      "coreAreaBody3": z.string(),
      "domesticHeading": z.string(),
      "domesticBody1": z.string(),
      "domesticBody2": z.string(),
      "domesticServices": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "roofingHeading": z.string(),
      "roofingBody1": z.string(),
      "roofingBody2": z.string(),
      "roofingBody3": z.string(),
      "loftExtensionHeading": z.string(),
      "loftExtensionBody1": z.string(),
      "loftExtensionBody2": z.string(),
      "loftExtensionBody3": z.string(),
      "commercialHeading": z.string(),
      "commercialBody1": z.string(),
      "commercialBody2": z.string(),
      "commercialBody3": z.string(),
      "tradeHeading": z.string(),
      "tradeBody1": z.string(),
      "tradeItems": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "tradeBody2": z.string(),
      "tempRoofHeading": z.string(),
      "tempRoofBody1": z.string(),
      "tempRoofBody2": z.string(),
      "tempRoofBody3": z.string(),
      "chimneyHeading": z.string(),
      "chimneyBody1": z.string(),
      "chimneyBody2": z.string(),
      "chimneyBody3": z.string(),
      "hireHeading": z.string(),
      "hireBody1": z.string(),
      "hireBody2": z.string(),
      "hireBody3": z.string(),
      "emergencyHeading": z.string(),
      "emergencyBody1": z.string(),
      "emergencyBody2": z.string(),
      "propertyTypesHeading": z.string(),
      "propertyTypesBody1": z.string(),
      "propertyTypes": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "highwaysHeading": z.string(),
      "highwaysBody1": z.string(),
      "highwaysBody2": z.string(),
      "highwaysBody3": z.string(),
      "highwayLinkText": z.string(),
      "highwayLinkUrl": z.string(),
      "howItWorksHeading": z.string(),
      "howItWorksIntro": z.string(),
      "howItWorksSteps": z.array(z.object({
        "id": z.string(),
        "step": z.string(),
        "body": z.string()
      })),
      "credentialsHeading": z.string().optional(),
      "credentialsBody": z.string().optional(),
      "credentials": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })).optional(),
      "whyHeading": z.string(),
      "whyItems": z.array(z.object({
        "id": z.string(),
        "text": z.string()
      })),
      "localAreasHeading": z.string(),
      "localAreasIntro": z.string(),
      "localAreaItems": z.array(z.object({
        "id": z.string(),
        "name": z.string(),
        "body": z.string(),
        "href": z.string().optional()
      })),
      "localAreasBody": z.string(),
      "nearbyHeading": z.string(),
      "nearbyLinks": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "href": z.string()
      })),
      "serviceLinksHeading": z.string(),
      "serviceLinks": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "href": z.string(),
        "subtitle": z.string().optional()
      })),
      "ctaHeading": z.string(),
      "ctaBody": z.string(),
      "faqHeading": z.string(),
      "faqs": z.array(z.object({
        "id": z.string(),
        "q": z.string(),
        "a": z.string()
      })),
      "geoSearchHeading": z.string(),
      "geoSearchBody": z.array(z.string()),
      "renewablesHeading": z.string(),
      "renewablesBody1": z.string(),
      "renewablesLinks": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "subtitle": z.string(),
        "href": z.string()
      }))
    }),
    extension_scaffolding: z.object({
      "metaTitle": z.string(),
      "metaDesc": z.string(),
      "breadcrumb": z.string(),
      "h1": z.string(),
      "eyebrow": z.string(),
      "tagline": z.string(),
      "introHeading": z.string(),
      "introParagraphs": z.array(z.string()),
      "extensionTypesHeading": z.string(),
      "extensionTypes": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "tradesHeading": z.string(),
      "tradesBody": z.string(),
      "tradesItems": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "domesticHeading": z.string(),
      "domesticBody": z.string(),
      "domesticItems": z.array(z.object({
        "id": z.string(),
        "text": z.string()
      })),
      "commercialHeading": z.string(),
      "commercialBody": z.string(),
      "commercialItems": z.array(z.object({
        "id": z.string(),
        "text": z.string()
      })),
      "accessHeading": z.string(),
      "accessBody": z.string(),
      "accessItems": z.array(z.object({
        "id": z.string(),
        "text": z.string()
      })),
      "pricingHeading": z.string(),
      "pricingBody": z.string(),
      "pricingFactors": z.array(z.object({
        "id": z.string(),
        "text": z.string()
      })),
      "pricingCta": z.string(),
      "areasHeading": z.string(),
      "areasBody": z.string(),
      "areaLinks": z.array(z.object({
        "id": z.string(),
        "href": z.string(),
        "label": z.string()
      })),
      "relatedServices": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "href": z.string()
      })),
      "faqs": z.array(z.object({
        "id": z.string(),
        "q": z.string(),
        "a": z.string()
      }))
    }),
    repointing_scaffolding: z.object({
      "metaTitle": z.string(),
      "metaDesc": z.string(),
      "breadcrumb": z.string(),
      "h1": z.string(),
      "eyebrow": z.string(),
      "tagline": z.string(),
      "introHeading": z.string(),
      "introParagraphs": z.array(z.string()),
      "workTypesHeading": z.string(),
      "workTypes": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "tradesHeading": z.string(),
      "tradesBody": z.string(),
      "tradesItems": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "domesticHeading": z.string(),
      "domesticBody": z.string(),
      "domesticItems": z.array(z.object({
        "id": z.string(),
        "text": z.string()
      })),
      "commercialHeading": z.string(),
      "commercialBody": z.string(),
      "commercialItems": z.array(z.object({
        "id": z.string(),
        "text": z.string()
      })),
      "accessHeading": z.string(),
      "accessBody": z.string(),
      "accessItems": z.array(z.object({
        "id": z.string(),
        "text": z.string()
      })),
      "pricingHeading": z.string(),
      "pricingBody": z.string(),
      "pricingFactors": z.array(z.object({
        "id": z.string(),
        "text": z.string()
      })),
      "pricingCta": z.string(),
      "areasHeading": z.string(),
      "areasBody": z.string(),
      "areaLinks": z.array(z.object({
        "id": z.string(),
        "href": z.string(),
        "label": z.string()
      })),
      "relatedServices": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "href": z.string()
      })),
      "faqs": z.array(z.object({
        "id": z.string(),
        "q": z.string(),
        "a": z.string()
      }))
    }),
    fascia_soffit_gutter_scaffolding: z.object({
      "metaTitle": z.string(),
      "metaDesc": z.string(),
      "breadcrumb": z.string(),
      "h1": z.string(),
      "eyebrow": z.string(),
      "tagline": z.string(),
      "introHeading": z.string(),
      "introParagraphs": z.array(z.string()),
      "workTypesHeading": z.string(),
      "workTypes": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "tradesHeading": z.string(),
      "tradesBody": z.string(),
      "tradesItems": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "domesticHeading": z.string(),
      "domesticBody": z.string(),
      "domesticItems": z.array(z.object({
        "id": z.string(),
        "text": z.string()
      })),
      "commercialHeading": z.string(),
      "commercialBody": z.string(),
      "commercialItems": z.array(z.object({
        "id": z.string(),
        "text": z.string()
      })),
      "safetyHeading": z.string(),
      "safetyBody": z.string(),
      "safetyItems": z.array(z.object({
        "id": z.string(),
        "text": z.string()
      })),
      "pricingHeading": z.string(),
      "pricingBody": z.string(),
      "pricingFactors": z.array(z.object({
        "id": z.string(),
        "text": z.string()
      })),
      "pricingCta": z.string(),
      "areasHeading": z.string(),
      "areasBody": z.string(),
      "areaLinks": z.array(z.object({
        "id": z.string(),
        "href": z.string(),
        "label": z.string()
      })),
      "relatedServices": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "href": z.string()
      })),
      "faqs": z.array(z.object({
        "id": z.string(),
        "q": z.string(),
        "a": z.string()
      }))
    }),
    scaffolding_in_lewisham: z.object({
      "metaTitle": z.string(),
      "metaDesc": z.string(),
      "h1": z.string(),
      "eyebrow": z.string(),
      "breadcrumb": z.string(),
      "tagline": z.string(),
      "coreAreaHeading": z.string(),
      "coreAreaBody1": z.string(),
      "coreAreaBody2": z.string(),
      "coreAreaBody3": z.string(),
      "domesticHeading": z.string(),
      "domesticBody1": z.string(),
      "domesticBody2": z.string(),
      "domesticServices": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "roofingHeading": z.string(),
      "roofingBody1": z.string(),
      "roofingBody2": z.string(),
      "roofingBody3": z.string(),
      "loftExtensionHeading": z.string(),
      "loftExtensionBody1": z.string(),
      "loftExtensionBody2": z.string(),
      "loftExtensionBody3": z.string(),
      "commercialHeading": z.string(),
      "commercialBody1": z.string(),
      "commercialBody2": z.string(),
      "commercialBody3": z.string(),
      "tradeHeading": z.string(),
      "tradeBody1": z.string(),
      "tradeItems": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "tradeBody2": z.string(),
      "tempRoofHeading": z.string(),
      "tempRoofBody1": z.string(),
      "tempRoofBody2": z.string(),
      "tempRoofBody3": z.string(),
      "chimneyHeading": z.string(),
      "chimneyBody1": z.string(),
      "chimneyBody2": z.string(),
      "chimneyBody3": z.string(),
      "hireHeading": z.string(),
      "hireBody1": z.string(),
      "hireBody2": z.string(),
      "hireBody3": z.string(),
      "emergencyHeading": z.string(),
      "emergencyBody1": z.string(),
      "emergencyBody2": z.string(),
      "propertyTypesHeading": z.string(),
      "propertyTypesBody1": z.string(),
      "propertyTypes": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "highwaysHeading": z.string(),
      "highwaysBody1": z.string(),
      "highwaysBody2": z.string(),
      "highwaysBody3": z.string(),
      "highwayLinkText": z.string(),
      "highwayLinkUrl": z.string(),
      "howItWorksHeading": z.string(),
      "howItWorksIntro": z.string(),
      "howItWorksSteps": z.array(z.object({
        "id": z.string(),
        "step": z.string(),
        "body": z.string()
      })),
      "credentialsHeading": z.string().optional(),
      "credentialsBody": z.string().optional(),
      "credentials": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })).optional(),
      "whyHeading": z.string(),
      "whyItems": z.array(z.object({
        "id": z.string(),
        "text": z.string()
      })),
      "localAreasHeading": z.string(),
      "localAreasIntro": z.string(),
      "localAreaItems": z.array(z.object({
        "id": z.string(),
        "name": z.string(),
        "body": z.string()
      })),
      "localAreasBody": z.string(),
      "nearbyHeading": z.string(),
      "nearbyLinks": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "href": z.string()
      })),
      "serviceLinksHeading": z.string(),
      "serviceLinks": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "href": z.string(),
        "subtitle": z.string().optional()
      })),
      "ctaHeading": z.string(),
      "ctaBody": z.string(),
      "faqHeading": z.string(),
      "faqs": z.array(z.object({
        "id": z.string(),
        "q": z.string(),
        "a": z.string()
      })),
      "geoSearchHeading": z.string(),
      "geoSearchBody": z.array(z.string()),
      "renewablesHeading": z.string(),
      "renewablesBody1": z.string()
    }),
    scaffolding_in_woolwich: z.object({
      "metaTitle": z.string(),
      "metaDesc": z.string(),
      "h1": z.string(),
      "eyebrow": z.string(),
      "breadcrumb": z.string(),
      "tagline": z.string(),
      "coreAreaHeading": z.string(),
      "coreAreaBody1": z.string(),
      "coreAreaBody2": z.string(),
      "coreAreaBody3": z.string(),
      "domesticHeading": z.string(),
      "domesticBody1": z.string(),
      "domesticBody2": z.string(),
      "domesticServices": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "roofingHeading": z.string(),
      "roofingBody1": z.string(),
      "roofingBody2": z.string(),
      "roofingBody3": z.string(),
      "loftExtensionHeading": z.string(),
      "loftExtensionBody1": z.string(),
      "loftExtensionBody2": z.string(),
      "loftExtensionBody3": z.string(),
      "commercialHeading": z.string(),
      "commercialBody1": z.string(),
      "commercialBody2": z.string(),
      "commercialBody3": z.string(),
      "tradeHeading": z.string(),
      "tradeBody1": z.string(),
      "tradeItems": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "tradeBody2": z.string(),
      "tempRoofHeading": z.string(),
      "tempRoofBody1": z.string(),
      "tempRoofBody2": z.string(),
      "tempRoofBody3": z.string(),
      "chimneyHeading": z.string(),
      "chimneyBody1": z.string(),
      "chimneyBody2": z.string(),
      "chimneyBody3": z.string(),
      "hireHeading": z.string(),
      "hireBody1": z.string(),
      "hireBody2": z.string(),
      "hireBody3": z.string(),
      "emergencyHeading": z.string(),
      "emergencyBody1": z.string(),
      "emergencyBody2": z.string(),
      "propertyTypesHeading": z.string(),
      "propertyTypesBody1": z.string(),
      "propertyTypes": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "highwaysHeading": z.string(),
      "highwaysBody1": z.string(),
      "highwaysBody2": z.string(),
      "highwaysBody3": z.string(),
      "highwayLinkText": z.string(),
      "highwayLinkUrl": z.string(),
      "howItWorksHeading": z.string(),
      "howItWorksIntro": z.string(),
      "howItWorksSteps": z.array(z.object({
        "id": z.string(),
        "step": z.string(),
        "body": z.string()
      })),
      "credentialsHeading": z.string().optional(),
      "credentialsBody": z.string().optional(),
      "credentials": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })).optional(),
      "whyHeading": z.string(),
      "whyItems": z.array(z.object({
        "id": z.string(),
        "text": z.string()
      })),
      "localAreasHeading": z.string(),
      "localAreasIntro": z.string(),
      "localAreaItems": z.array(z.object({
        "id": z.string(),
        "name": z.string(),
        "body": z.string()
      })),
      "localAreasBody": z.string(),
      "nearbyHeading": z.string(),
      "nearbyLinks": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "href": z.string()
      })),
      "serviceLinksHeading": z.string(),
      "serviceLinks": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "href": z.string(),
        "subtitle": z.string().optional()
      })),
      "ctaHeading": z.string(),
      "ctaBody": z.string(),
      "faqHeading": z.string(),
      "faqs": z.array(z.object({
        "id": z.string(),
        "q": z.string(),
        "a": z.string()
      })),
      "geoSearchHeading": z.string(),
      "geoSearchBody": z.array(z.string()),
      "renewablesHeading": z.string(),
      "renewablesBody1": z.string()
    }),
    scaffolding_in_blackheath: z.object({
      "metaTitle": z.string(),
      "metaDesc": z.string(),
      "h1": z.string(),
      "eyebrow": z.string(),
      "breadcrumb": z.string(),
      "tagline": z.string(),
      "coreAreaHeading": z.string(),
      "coreAreaBody1": z.string(),
      "coreAreaBody2": z.string(),
      "coreAreaBody3": z.string(),
      "domesticHeading": z.string(),
      "domesticBody1": z.string(),
      "domesticBody2": z.string(),
      "domesticServices": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "roofingHeading": z.string(),
      "roofingBody1": z.string(),
      "roofingBody2": z.string(),
      "roofingBody3": z.string(),
      "loftExtensionHeading": z.string(),
      "loftExtensionBody1": z.string(),
      "loftExtensionBody2": z.string(),
      "loftExtensionBody3": z.string(),
      "commercialHeading": z.string(),
      "commercialBody1": z.string(),
      "commercialBody2": z.string(),
      "commercialBody3": z.string(),
      "tradeHeading": z.string(),
      "tradeBody1": z.string(),
      "tradeItems": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "tradeBody2": z.string(),
      "tempRoofHeading": z.string(),
      "tempRoofBody1": z.string(),
      "tempRoofBody2": z.string(),
      "tempRoofBody3": z.string(),
      "chimneyHeading": z.string(),
      "chimneyBody1": z.string(),
      "chimneyBody2": z.string(),
      "chimneyBody3": z.string(),
      "hireHeading": z.string(),
      "hireBody1": z.string(),
      "hireBody2": z.string(),
      "hireBody3": z.string(),
      "emergencyHeading": z.string(),
      "emergencyBody1": z.string(),
      "emergencyBody2": z.string(),
      "propertyTypesHeading": z.string(),
      "propertyTypesBody1": z.string(),
      "propertyTypes": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "highwaysHeading": z.string(),
      "highwaysBody1": z.string(),
      "highwaysBody2": z.string(),
      "highwaysBody3": z.string(),
      "highwayLinkText": z.string(),
      "highwayLinkUrl": z.string(),
      "howItWorksHeading": z.string(),
      "howItWorksIntro": z.string(),
      "howItWorksSteps": z.array(z.object({
        "id": z.string(),
        "step": z.string(),
        "body": z.string()
      })),
      "credentialsHeading": z.string().optional(),
      "credentialsBody": z.string().optional(),
      "credentials": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })).optional(),
      "whyHeading": z.string(),
      "whyItems": z.array(z.object({
        "id": z.string(),
        "text": z.string()
      })),
      "localAreasHeading": z.string(),
      "localAreasIntro": z.string(),
      "localAreaItems": z.array(z.object({
        "id": z.string(),
        "name": z.string(),
        "body": z.string()
      })),
      "localAreasBody": z.string(),
      "nearbyHeading": z.string(),
      "nearbyLinks": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "href": z.string()
      })),
      "serviceLinksHeading": z.string(),
      "serviceLinks": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "href": z.string(),
        "subtitle": z.string().optional()
      })),
      "ctaHeading": z.string(),
      "ctaBody": z.string(),
      "faqHeading": z.string(),
      "faqs": z.array(z.object({
        "id": z.string(),
        "q": z.string(),
        "a": z.string()
      })),
      "geoSearchHeading": z.string(),
      "geoSearchBody": z.array(z.string()),
      "renewablesHeading": z.string(),
      "renewablesBody1": z.string()
    }),
    scaffolding_in_deptford: z.object({
      "metaTitle": z.string(),
      "metaDesc": z.string(),
      "h1": z.string(),
      "eyebrow": z.string(),
      "breadcrumb": z.string(),
      "tagline": z.string(),
      "coreAreaHeading": z.string(),
      "coreAreaBody1": z.string(),
      "coreAreaBody2": z.string(),
      "coreAreaBody3": z.string(),
      "domesticHeading": z.string(),
      "domesticBody1": z.string(),
      "domesticBody2": z.string(),
      "domesticServices": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "roofingHeading": z.string(),
      "roofingBody1": z.string(),
      "roofingBody2": z.string(),
      "roofingBody3": z.string(),
      "loftExtensionHeading": z.string(),
      "loftExtensionBody1": z.string(),
      "loftExtensionBody2": z.string(),
      "loftExtensionBody3": z.string(),
      "commercialHeading": z.string(),
      "commercialBody1": z.string(),
      "commercialBody2": z.string(),
      "commercialBody3": z.string(),
      "tradeHeading": z.string(),
      "tradeBody1": z.string(),
      "tradeItems": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "tradeBody2": z.string(),
      "tempRoofHeading": z.string(),
      "tempRoofBody1": z.string(),
      "tempRoofBody2": z.string(),
      "tempRoofBody3": z.string(),
      "chimneyHeading": z.string(),
      "chimneyBody1": z.string(),
      "chimneyBody2": z.string(),
      "chimneyBody3": z.string(),
      "hireHeading": z.string(),
      "hireBody1": z.string(),
      "hireBody2": z.string(),
      "hireBody3": z.string(),
      "emergencyHeading": z.string(),
      "emergencyBody1": z.string(),
      "emergencyBody2": z.string(),
      "propertyTypesHeading": z.string(),
      "propertyTypesBody1": z.string(),
      "propertyTypes": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "highwaysHeading": z.string(),
      "highwaysBody1": z.string(),
      "highwaysBody2": z.string(),
      "highwaysBody3": z.string(),
      "highwayLinkText": z.string(),
      "highwayLinkUrl": z.string(),
      "howItWorksHeading": z.string(),
      "howItWorksIntro": z.string(),
      "howItWorksSteps": z.array(z.object({
        "id": z.string(),
        "step": z.string(),
        "body": z.string()
      })),
      "credentialsHeading": z.string().optional(),
      "credentialsBody": z.string().optional(),
      "credentials": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })).optional(),
      "whyHeading": z.string(),
      "whyItems": z.array(z.object({
        "id": z.string(),
        "text": z.string()
      })),
      "localAreasHeading": z.string(),
      "localAreasIntro": z.string(),
      "localAreaItems": z.array(z.object({
        "id": z.string(),
        "name": z.string(),
        "body": z.string()
      })),
      "localAreasBody": z.string(),
      "nearbyHeading": z.string(),
      "nearbyLinks": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "href": z.string()
      })),
      "serviceLinksHeading": z.string(),
      "serviceLinks": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "href": z.string(),
        "subtitle": z.string().optional()
      })),
      "ctaHeading": z.string(),
      "ctaBody": z.string(),
      "faqHeading": z.string(),
      "faqs": z.array(z.object({
        "id": z.string(),
        "q": z.string(),
        "a": z.string()
      })),
      "geoSearchHeading": z.string(),
      "geoSearchBody": z.array(z.string()),
      "renewablesHeading": z.string(),
      "renewablesBody1": z.string()
    }),
    scaffolding_in_crystal_palace: z.object({
      "metaTitle": z.string(),
      "metaDesc": z.string(),
      "h1": z.string(),
      "eyebrow": z.string(),
      "breadcrumb": z.string(),
      "tagline": z.string(),
      "coreAreaHeading": z.string(),
      "coreAreaBody1": z.string(),
      "coreAreaBody2": z.string(),
      "coreAreaBody3": z.string(),
      "domesticHeading": z.string(),
      "domesticBody1": z.string(),
      "domesticBody2": z.string(),
      "domesticServices": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "roofingHeading": z.string(),
      "roofingBody1": z.string(),
      "roofingBody2": z.string(),
      "roofingBody3": z.string(),
      "loftExtensionHeading": z.string(),
      "loftExtensionBody1": z.string(),
      "loftExtensionBody2": z.string(),
      "loftExtensionBody3": z.string(),
      "commercialHeading": z.string(),
      "commercialBody1": z.string(),
      "commercialBody2": z.string(),
      "commercialBody3": z.string(),
      "tradeHeading": z.string(),
      "tradeBody1": z.string(),
      "tradeItems": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "tradeBody2": z.string(),
      "tempRoofHeading": z.string(),
      "tempRoofBody1": z.string(),
      "tempRoofBody2": z.string(),
      "tempRoofBody3": z.string(),
      "chimneyHeading": z.string(),
      "chimneyBody1": z.string(),
      "chimneyBody2": z.string(),
      "chimneyBody3": z.string(),
      "hireHeading": z.string(),
      "hireBody1": z.string(),
      "hireBody2": z.string(),
      "hireBody3": z.string(),
      "emergencyHeading": z.string(),
      "emergencyBody1": z.string(),
      "emergencyBody2": z.string(),
      "propertyTypesHeading": z.string(),
      "propertyTypesBody1": z.string(),
      "propertyTypes": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "highwaysHeading": z.string(),
      "highwaysBody1": z.string(),
      "highwaysBody2": z.string(),
      "highwaysBody3": z.string(),
      "highwayLinkText": z.string(),
      "highwayLinkUrl": z.string(),
      "howItWorksHeading": z.string(),
      "howItWorksIntro": z.string(),
      "howItWorksSteps": z.array(z.object({
        "id": z.string(),
        "step": z.string(),
        "body": z.string()
      })),
      "credentialsHeading": z.string().optional(),
      "credentialsBody": z.string().optional(),
      "credentials": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })).optional(),
      "whyHeading": z.string(),
      "whyItems": z.array(z.object({
        "id": z.string(),
        "text": z.string()
      })),
      "localAreasHeading": z.string(),
      "localAreasIntro": z.string(),
      "localAreaItems": z.array(z.object({
        "id": z.string(),
        "name": z.string(),
        "body": z.string()
      })),
      "localAreasBody": z.string(),
      "nearbyHeading": z.string(),
      "nearbyLinks": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "href": z.string()
      })),
      "serviceLinksHeading": z.string(),
      "serviceLinks": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "href": z.string(),
        "subtitle": z.string().optional()
      })),
      "ctaHeading": z.string(),
      "ctaBody": z.string(),
      "faqHeading": z.string(),
      "faqs": z.array(z.object({
        "id": z.string(),
        "q": z.string(),
        "a": z.string()
      })),
      "geoSearchHeading": z.string(),
      "geoSearchBody": z.array(z.string()),
      "renewablesHeading": z.string(),
      "renewablesBody1": z.string()
    }),
    scaffolding_in_bermondsey: z.object({
      "metaTitle": z.string(),
      "metaDesc": z.string(),
      "h1": z.string(),
      "eyebrow": z.string(),
      "breadcrumb": z.string(),
      "tagline": z.string(),
      "coreAreaHeading": z.string(),
      "coreAreaBody1": z.string(),
      "coreAreaBody2": z.string(),
      "coreAreaBody3": z.string(),
      "domesticHeading": z.string(),
      "domesticBody1": z.string(),
      "domesticBody2": z.string(),
      "domesticServices": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "roofingHeading": z.string(),
      "roofingBody1": z.string(),
      "roofingBody2": z.string(),
      "roofingBody3": z.string(),
      "loftExtensionHeading": z.string(),
      "loftExtensionBody1": z.string(),
      "loftExtensionBody2": z.string(),
      "loftExtensionBody3": z.string(),
      "commercialHeading": z.string(),
      "commercialBody1": z.string(),
      "commercialBody2": z.string(),
      "commercialBody3": z.string(),
      "tradeHeading": z.string(),
      "tradeBody1": z.string(),
      "tradeItems": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "tradeBody2": z.string(),
      "tempRoofHeading": z.string(),
      "tempRoofBody1": z.string(),
      "tempRoofBody2": z.string(),
      "tempRoofBody3": z.string(),
      "chimneyHeading": z.string(),
      "chimneyBody1": z.string(),
      "chimneyBody2": z.string(),
      "chimneyBody3": z.string(),
      "hireHeading": z.string(),
      "hireBody1": z.string(),
      "hireBody2": z.string(),
      "hireBody3": z.string(),
      "emergencyHeading": z.string(),
      "emergencyBody1": z.string(),
      "emergencyBody2": z.string(),
      "propertyTypesHeading": z.string(),
      "propertyTypesBody1": z.string(),
      "propertyTypes": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "highwaysHeading": z.string(),
      "highwaysBody1": z.string(),
      "highwaysBody2": z.string(),
      "highwaysBody3": z.string(),
      "highwayLinkText": z.string(),
      "highwayLinkUrl": z.string(),
      "howItWorksHeading": z.string(),
      "howItWorksIntro": z.string(),
      "howItWorksSteps": z.array(z.object({
        "id": z.string(),
        "step": z.string(),
        "body": z.string()
      })),
      "credentialsHeading": z.string().optional(),
      "credentialsBody": z.string().optional(),
      "credentials": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })).optional(),
      "whyHeading": z.string(),
      "whyItems": z.array(z.object({
        "id": z.string(),
        "text": z.string()
      })),
      "localAreasHeading": z.string(),
      "localAreasIntro": z.string(),
      "localAreaItems": z.array(z.object({
        "id": z.string(),
        "name": z.string(),
        "body": z.string()
      })),
      "localAreasBody": z.string(),
      "nearbyHeading": z.string(),
      "nearbyLinks": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "href": z.string()
      })),
      "serviceLinksHeading": z.string(),
      "serviceLinks": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "href": z.string(),
        "subtitle": z.string().optional()
      })),
      "ctaHeading": z.string(),
      "ctaBody": z.string(),
      "faqHeading": z.string(),
      "faqs": z.array(z.object({
        "id": z.string(),
        "q": z.string(),
        "a": z.string()
      })),
      "geoSearchHeading": z.string(),
      "geoSearchBody": z.array(z.string()),
      "renewablesHeading": z.string(),
      "renewablesBody1": z.string()
    }),
    scaffolding_in_southwark: z.object({
      "metaTitle": z.string(),
      "metaDesc": z.string(),
      "h1": z.string(),
      "eyebrow": z.string(),
      "breadcrumb": z.string(),
      "tagline": z.string(),
      "coreAreaHeading": z.string(),
      "coreAreaBody1": z.string(),
      "coreAreaBody2": z.string(),
      "coreAreaBody3": z.string(),
      "domesticHeading": z.string(),
      "domesticBody1": z.string(),
      "domesticBody2": z.string(),
      "domesticServices": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "roofingHeading": z.string(),
      "roofingBody1": z.string(),
      "roofingBody2": z.string(),
      "roofingBody3": z.string(),
      "loftExtensionHeading": z.string(),
      "loftExtensionBody1": z.string(),
      "loftExtensionBody2": z.string(),
      "loftExtensionBody3": z.string(),
      "commercialHeading": z.string(),
      "commercialBody1": z.string(),
      "commercialBody2": z.string(),
      "commercialBody3": z.string(),
      "tradeHeading": z.string(),
      "tradeBody1": z.string(),
      "tradeItems": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "tradeBody2": z.string(),
      "tempRoofHeading": z.string(),
      "tempRoofBody1": z.string(),
      "tempRoofBody2": z.string(),
      "tempRoofBody3": z.string(),
      "chimneyHeading": z.string(),
      "chimneyBody1": z.string(),
      "chimneyBody2": z.string(),
      "chimneyBody3": z.string(),
      "hireHeading": z.string(),
      "hireBody1": z.string(),
      "hireBody2": z.string(),
      "hireBody3": z.string(),
      "emergencyHeading": z.string(),
      "emergencyBody1": z.string(),
      "emergencyBody2": z.string(),
      "propertyTypesHeading": z.string(),
      "propertyTypesBody1": z.string(),
      "propertyTypes": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "highwaysHeading": z.string(),
      "highwaysBody1": z.string(),
      "highwaysBody2": z.string(),
      "highwaysBody3": z.string(),
      "highwayLinkText": z.string(),
      "highwayLinkUrl": z.string(),
      "howItWorksHeading": z.string(),
      "howItWorksIntro": z.string(),
      "howItWorksSteps": z.array(z.object({
        "id": z.string(),
        "step": z.string(),
        "body": z.string()
      })),
      "credentialsHeading": z.string().optional(),
      "credentialsBody": z.string().optional(),
      "credentials": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })).optional(),
      "whyHeading": z.string(),
      "whyItems": z.array(z.object({
        "id": z.string(),
        "text": z.string()
      })),
      "localAreasHeading": z.string(),
      "localAreasIntro": z.string(),
      "localAreaItems": z.array(z.object({
        "id": z.string(),
        "name": z.string(),
        "body": z.string()
      })),
      "localAreasBody": z.string(),
      "nearbyHeading": z.string(),
      "nearbyLinks": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "href": z.string()
      })),
      "serviceLinksHeading": z.string(),
      "serviceLinks": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "href": z.string(),
        "subtitle": z.string().optional()
      })),
      "ctaHeading": z.string(),
      "ctaBody": z.string(),
      "faqHeading": z.string(),
      "faqs": z.array(z.object({
        "id": z.string(),
        "q": z.string(),
        "a": z.string()
      })),
      "geoSearchHeading": z.string(),
      "geoSearchBody": z.array(z.string()),
      "renewablesHeading": z.string(),
      "renewablesBody1": z.string()
    }),
    scaffolding_in_elephant_and_castle: z.object({
      "metaTitle": z.string(),
      "metaDesc": z.string(),
      "h1": z.string(),
      "eyebrow": z.string(),
      "breadcrumb": z.string(),
      "tagline": z.string(),
      "coreAreaHeading": z.string(),
      "coreAreaBody1": z.string(),
      "coreAreaBody2": z.string(),
      "coreAreaBody3": z.string(),
      "domesticHeading": z.string(),
      "domesticBody1": z.string(),
      "domesticBody2": z.string(),
      "domesticServices": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "roofingHeading": z.string(),
      "roofingBody1": z.string(),
      "roofingBody2": z.string(),
      "roofingBody3": z.string(),
      "loftExtensionHeading": z.string(),
      "loftExtensionBody1": z.string(),
      "loftExtensionBody2": z.string(),
      "loftExtensionBody3": z.string(),
      "commercialHeading": z.string(),
      "commercialBody1": z.string(),
      "commercialBody2": z.string(),
      "commercialBody3": z.string(),
      "tradeHeading": z.string(),
      "tradeBody1": z.string(),
      "tradeItems": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "tradeBody2": z.string(),
      "tempRoofHeading": z.string(),
      "tempRoofBody1": z.string(),
      "tempRoofBody2": z.string(),
      "tempRoofBody3": z.string(),
      "chimneyHeading": z.string(),
      "chimneyBody1": z.string(),
      "chimneyBody2": z.string(),
      "chimneyBody3": z.string(),
      "hireHeading": z.string(),
      "hireBody1": z.string(),
      "hireBody2": z.string(),
      "hireBody3": z.string(),
      "emergencyHeading": z.string(),
      "emergencyBody1": z.string(),
      "emergencyBody2": z.string(),
      "propertyTypesHeading": z.string(),
      "propertyTypesBody1": z.string(),
      "propertyTypes": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "highwaysHeading": z.string(),
      "highwaysBody1": z.string(),
      "highwaysBody2": z.string(),
      "highwaysBody3": z.string(),
      "highwayLinkText": z.string(),
      "highwayLinkUrl": z.string(),
      "howItWorksHeading": z.string(),
      "howItWorksIntro": z.string(),
      "howItWorksSteps": z.array(z.object({
        "id": z.string(),
        "step": z.string(),
        "body": z.string()
      })),
      "credentialsHeading": z.string().optional(),
      "credentialsBody": z.string().optional(),
      "credentials": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })).optional(),
      "whyHeading": z.string(),
      "whyItems": z.array(z.object({
        "id": z.string(),
        "text": z.string()
      })),
      "localAreasHeading": z.string(),
      "localAreasIntro": z.string(),
      "localAreaItems": z.array(z.object({
        "id": z.string(),
        "name": z.string(),
        "body": z.string()
      })),
      "localAreasBody": z.string(),
      "nearbyHeading": z.string(),
      "nearbyLinks": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "href": z.string()
      })),
      "serviceLinksHeading": z.string(),
      "serviceLinks": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "href": z.string(),
        "subtitle": z.string().optional()
      })),
      "ctaHeading": z.string(),
      "ctaBody": z.string(),
      "faqHeading": z.string(),
      "faqs": z.array(z.object({
        "id": z.string(),
        "q": z.string(),
        "a": z.string()
      })),
      "geoSearchHeading": z.string(),
      "geoSearchBody": z.array(z.string()),
      "renewablesHeading": z.string(),
      "renewablesBody1": z.string()
    }),
    scaffolding_in_camberwell: z.object({
      "metaTitle": z.string(),
      "metaDesc": z.string(),
      "h1": z.string(),
      "eyebrow": z.string(),
      "breadcrumb": z.string(),
      "tagline": z.string(),
      "coreAreaHeading": z.string(),
      "coreAreaBody1": z.string(),
      "coreAreaBody2": z.string(),
      "coreAreaBody3": z.string(),
      "domesticHeading": z.string(),
      "domesticBody1": z.string(),
      "domesticBody2": z.string(),
      "domesticServices": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "roofingHeading": z.string(),
      "roofingBody1": z.string(),
      "roofingBody2": z.string(),
      "roofingBody3": z.string(),
      "loftExtensionHeading": z.string(),
      "loftExtensionBody1": z.string(),
      "loftExtensionBody2": z.string(),
      "loftExtensionBody3": z.string(),
      "commercialHeading": z.string(),
      "commercialBody1": z.string(),
      "commercialBody2": z.string(),
      "commercialBody3": z.string(),
      "tradeHeading": z.string(),
      "tradeBody1": z.string(),
      "tradeItems": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "tradeBody2": z.string(),
      "tempRoofHeading": z.string(),
      "tempRoofBody1": z.string(),
      "tempRoofBody2": z.string(),
      "tempRoofBody3": z.string(),
      "chimneyHeading": z.string(),
      "chimneyBody1": z.string(),
      "chimneyBody2": z.string(),
      "chimneyBody3": z.string(),
      "hireHeading": z.string(),
      "hireBody1": z.string(),
      "hireBody2": z.string(),
      "hireBody3": z.string(),
      "emergencyHeading": z.string(),
      "emergencyBody1": z.string(),
      "emergencyBody2": z.string(),
      "propertyTypesHeading": z.string(),
      "propertyTypesBody1": z.string(),
      "propertyTypes": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "highwaysHeading": z.string(),
      "highwaysBody1": z.string(),
      "highwaysBody2": z.string(),
      "highwaysBody3": z.string(),
      "highwayLinkText": z.string(),
      "highwayLinkUrl": z.string(),
      "howItWorksHeading": z.string(),
      "howItWorksIntro": z.string(),
      "howItWorksSteps": z.array(z.object({
        "id": z.string(),
        "step": z.string(),
        "body": z.string()
      })),
      "credentialsHeading": z.string().optional(),
      "credentialsBody": z.string().optional(),
      "credentials": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })).optional(),
      "whyHeading": z.string(),
      "whyItems": z.array(z.object({
        "id": z.string(),
        "text": z.string()
      })),
      "localAreasHeading": z.string(),
      "localAreasIntro": z.string(),
      "localAreaItems": z.array(z.object({
        "id": z.string(),
        "name": z.string(),
        "body": z.string()
      })),
      "localAreasBody": z.string(),
      "nearbyHeading": z.string(),
      "nearbyLinks": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "href": z.string()
      })),
      "serviceLinksHeading": z.string(),
      "serviceLinks": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "href": z.string(),
        "subtitle": z.string().optional()
      })),
      "ctaHeading": z.string(),
      "ctaBody": z.string(),
      "faqHeading": z.string(),
      "faqs": z.array(z.object({
        "id": z.string(),
        "q": z.string(),
        "a": z.string()
      })),
      "geoSearchHeading": z.string(),
      "geoSearchBody": z.array(z.string()),
      "renewablesHeading": z.string(),
      "renewablesBody1": z.string()
    }),
    scaffolding_in_peckham: z.object({
      "metaTitle": z.string(),
      "metaDesc": z.string(),
      "h1": z.string(),
      "eyebrow": z.string(),
      "breadcrumb": z.string(),
      "tagline": z.string(),
      "coreAreaHeading": z.string(),
      "coreAreaBody1": z.string(),
      "coreAreaBody2": z.string(),
      "coreAreaBody3": z.string(),
      "domesticHeading": z.string(),
      "domesticBody1": z.string(),
      "domesticBody2": z.string(),
      "domesticServices": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "roofingHeading": z.string(),
      "roofingBody1": z.string(),
      "roofingBody2": z.string(),
      "roofingBody3": z.string(),
      "loftExtensionHeading": z.string(),
      "loftExtensionBody1": z.string(),
      "loftExtensionBody2": z.string(),
      "loftExtensionBody3": z.string(),
      "commercialHeading": z.string(),
      "commercialBody1": z.string(),
      "commercialBody2": z.string(),
      "commercialBody3": z.string(),
      "tradeHeading": z.string(),
      "tradeBody1": z.string(),
      "tradeItems": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "tradeBody2": z.string(),
      "tempRoofHeading": z.string(),
      "tempRoofBody1": z.string(),
      "tempRoofBody2": z.string(),
      "tempRoofBody3": z.string(),
      "chimneyHeading": z.string(),
      "chimneyBody1": z.string(),
      "chimneyBody2": z.string(),
      "chimneyBody3": z.string(),
      "hireHeading": z.string(),
      "hireBody1": z.string(),
      "hireBody2": z.string(),
      "hireBody3": z.string(),
      "emergencyHeading": z.string(),
      "emergencyBody1": z.string(),
      "emergencyBody2": z.string(),
      "propertyTypesHeading": z.string(),
      "propertyTypesBody1": z.string(),
      "propertyTypes": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "highwaysHeading": z.string(),
      "highwaysBody1": z.string(),
      "highwaysBody2": z.string(),
      "highwaysBody3": z.string(),
      "highwayLinkText": z.string(),
      "highwayLinkUrl": z.string(),
      "howItWorksHeading": z.string(),
      "howItWorksIntro": z.string(),
      "howItWorksSteps": z.array(z.object({
        "id": z.string(),
        "step": z.string(),
        "body": z.string()
      })),
      "credentialsHeading": z.string().optional(),
      "credentialsBody": z.string().optional(),
      "credentials": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })).optional(),
      "whyHeading": z.string(),
      "whyItems": z.array(z.object({
        "id": z.string(),
        "text": z.string()
      })),
      "localAreasHeading": z.string(),
      "localAreasIntro": z.string(),
      "localAreaItems": z.array(z.object({
        "id": z.string(),
        "name": z.string(),
        "body": z.string()
      })),
      "localAreasBody": z.string(),
      "nearbyHeading": z.string(),
      "nearbyLinks": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "href": z.string()
      })),
      "serviceLinksHeading": z.string(),
      "serviceLinks": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "href": z.string(),
        "subtitle": z.string().optional()
      })),
      "ctaHeading": z.string(),
      "ctaBody": z.string(),
      "faqHeading": z.string(),
      "faqs": z.array(z.object({
        "id": z.string(),
        "q": z.string(),
        "a": z.string()
      })),
      "geoSearchHeading": z.string(),
      "geoSearchBody": z.array(z.string()),
      "renewablesHeading": z.string(),
      "renewablesBody1": z.string()
    }),
    scaffolding_in_northfleet: z.object({
      "metaTitle": z.string(),
      "metaDesc": z.string(),
      "h1": z.string(),
      "eyebrow": z.string(),
      "breadcrumb": z.string(),
      "tagline": z.string(),
      "coreAreaHeading": z.string(),
      "coreAreaBody1": z.string(),
      "coreAreaBody2": z.string(),
      "coreAreaBody3": z.string(),
      "domesticHeading": z.string(),
      "domesticBody1": z.string(),
      "domesticBody2": z.string(),
      "domesticServices": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "roofingHeading": z.string(),
      "roofingBody1": z.string(),
      "roofingBody2": z.string(),
      "roofingBody3": z.string(),
      "loftExtensionHeading": z.string(),
      "loftExtensionBody1": z.string(),
      "loftExtensionBody2": z.string(),
      "loftExtensionBody3": z.string(),
      "commercialHeading": z.string(),
      "commercialBody1": z.string(),
      "commercialBody2": z.string(),
      "commercialBody3": z.string(),
      "tradeHeading": z.string(),
      "tradeBody1": z.string(),
      "tradeItems": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "tradeBody2": z.string(),
      "tempRoofHeading": z.string(),
      "tempRoofBody1": z.string(),
      "tempRoofBody2": z.string(),
      "tempRoofBody3": z.string(),
      "chimneyHeading": z.string(),
      "chimneyBody1": z.string(),
      "chimneyBody2": z.string(),
      "chimneyBody3": z.string(),
      "hireHeading": z.string(),
      "hireBody1": z.string(),
      "hireBody2": z.string(),
      "hireBody3": z.string(),
      "emergencyHeading": z.string(),
      "emergencyBody1": z.string(),
      "emergencyBody2": z.string(),
      "propertyTypesHeading": z.string(),
      "propertyTypesBody1": z.string(),
      "propertyTypes": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "highwaysHeading": z.string(),
      "highwaysBody1": z.string(),
      "highwaysBody2": z.string(),
      "highwaysBody3": z.string(),
      "highwayLinkText": z.string(),
      "highwayLinkUrl": z.string(),
      "howItWorksHeading": z.string(),
      "howItWorksIntro": z.string(),
      "howItWorksSteps": z.array(z.object({
        "id": z.string(),
        "step": z.string(),
        "body": z.string()
      })),
      "credentialsHeading": z.string().optional(),
      "credentialsBody": z.string().optional(),
      "credentials": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })).optional(),
      "whyHeading": z.string(),
      "whyItems": z.array(z.object({
        "id": z.string(),
        "text": z.string()
      })),
      "localAreasHeading": z.string(),
      "localAreasIntro": z.string(),
      "localAreaItems": z.array(z.object({
        "id": z.string(),
        "name": z.string(),
        "body": z.string()
      })),
      "localAreasBody": z.string(),
      "nearbyHeading": z.string(),
      "nearbyLinks": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "href": z.string()
      })),
      "serviceLinksHeading": z.string(),
      "serviceLinks": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "href": z.string(),
        "subtitle": z.string().optional()
      })),
      "ctaHeading": z.string(),
      "ctaBody": z.string(),
      "faqHeading": z.string(),
      "faqs": z.array(z.object({
        "id": z.string(),
        "q": z.string(),
        "a": z.string()
      })),
      "geoSearchHeading": z.string(),
      "geoSearchBody": z.array(z.string()),
      "renewablesHeading": z.string(),
      "renewablesBody1": z.string()
    }),
    scaffolding_in_ebbsfleet: z.object({
      "metaTitle": z.string(),
      "metaDesc": z.string(),
      "h1": z.string(),
      "eyebrow": z.string(),
      "breadcrumb": z.string(),
      "tagline": z.string(),
      "coreAreaHeading": z.string(),
      "coreAreaBody1": z.string(),
      "coreAreaBody2": z.string(),
      "coreAreaBody3": z.string(),
      "domesticHeading": z.string(),
      "domesticBody1": z.string(),
      "domesticBody2": z.string(),
      "domesticServices": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "roofingHeading": z.string(),
      "roofingBody1": z.string(),
      "roofingBody2": z.string(),
      "roofingBody3": z.string(),
      "loftExtensionHeading": z.string(),
      "loftExtensionBody1": z.string(),
      "loftExtensionBody2": z.string(),
      "loftExtensionBody3": z.string(),
      "commercialHeading": z.string(),
      "commercialBody1": z.string(),
      "commercialBody2": z.string(),
      "commercialBody3": z.string(),
      "tradeHeading": z.string(),
      "tradeBody1": z.string(),
      "tradeItems": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "tradeBody2": z.string(),
      "tempRoofHeading": z.string(),
      "tempRoofBody1": z.string(),
      "tempRoofBody2": z.string(),
      "tempRoofBody3": z.string(),
      "chimneyHeading": z.string(),
      "chimneyBody1": z.string(),
      "chimneyBody2": z.string(),
      "chimneyBody3": z.string(),
      "hireHeading": z.string(),
      "hireBody1": z.string(),
      "hireBody2": z.string(),
      "hireBody3": z.string(),
      "emergencyHeading": z.string(),
      "emergencyBody1": z.string(),
      "emergencyBody2": z.string(),
      "propertyTypesHeading": z.string(),
      "propertyTypesBody1": z.string(),
      "propertyTypes": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "highwaysHeading": z.string(),
      "highwaysBody1": z.string(),
      "highwaysBody2": z.string(),
      "highwaysBody3": z.string(),
      "highwayLinkText": z.string(),
      "highwayLinkUrl": z.string(),
      "howItWorksHeading": z.string(),
      "howItWorksIntro": z.string(),
      "howItWorksSteps": z.array(z.object({
        "id": z.string(),
        "step": z.string(),
        "body": z.string()
      })),
      "credentialsHeading": z.string().optional(),
      "credentialsBody": z.string().optional(),
      "credentials": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })).optional(),
      "whyHeading": z.string(),
      "whyItems": z.array(z.object({
        "id": z.string(),
        "text": z.string()
      })),
      "localAreasHeading": z.string(),
      "localAreasIntro": z.string(),
      "localAreaItems": z.array(z.object({
        "id": z.string(),
        "name": z.string(),
        "body": z.string()
      })),
      "localAreasBody": z.string(),
      "nearbyHeading": z.string(),
      "nearbyLinks": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "href": z.string()
      })),
      "serviceLinksHeading": z.string(),
      "serviceLinks": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "href": z.string(),
        "subtitle": z.string().optional()
      })),
      "ctaHeading": z.string(),
      "ctaBody": z.string(),
      "faqHeading": z.string(),
      "faqs": z.array(z.object({
        "id": z.string(),
        "q": z.string(),
        "a": z.string()
      })),
      "geoSearchHeading": z.string(),
      "geoSearchBody": z.array(z.string()),
      "renewablesHeading": z.string(),
      "renewablesBody1": z.string()
    }),
    scaffolding_in_west_malling: z.object({
      "metaTitle": z.string(),
      "metaDesc": z.string(),
      "h1": z.string(),
      "eyebrow": z.string(),
      "breadcrumb": z.string(),
      "tagline": z.string(),
      "coreAreaHeading": z.string(),
      "coreAreaBody1": z.string(),
      "coreAreaBody2": z.string(),
      "coreAreaBody3": z.string(),
      "domesticHeading": z.string(),
      "domesticBody1": z.string(),
      "domesticBody2": z.string(),
      "domesticServices": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "roofingHeading": z.string(),
      "roofingBody1": z.string(),
      "roofingBody2": z.string(),
      "roofingBody3": z.string(),
      "loftExtensionHeading": z.string(),
      "loftExtensionBody1": z.string(),
      "loftExtensionBody2": z.string(),
      "loftExtensionBody3": z.string(),
      "commercialHeading": z.string(),
      "commercialBody1": z.string(),
      "commercialBody2": z.string(),
      "commercialBody3": z.string(),
      "tradeHeading": z.string(),
      "tradeBody1": z.string(),
      "tradeItems": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "tradeBody2": z.string(),
      "tempRoofHeading": z.string(),
      "tempRoofBody1": z.string(),
      "tempRoofBody2": z.string(),
      "tempRoofBody3": z.string(),
      "chimneyHeading": z.string(),
      "chimneyBody1": z.string(),
      "chimneyBody2": z.string(),
      "chimneyBody3": z.string(),
      "hireHeading": z.string(),
      "hireBody1": z.string(),
      "hireBody2": z.string(),
      "hireBody3": z.string(),
      "emergencyHeading": z.string(),
      "emergencyBody1": z.string(),
      "emergencyBody2": z.string(),
      "propertyTypesHeading": z.string(),
      "propertyTypesBody1": z.string(),
      "propertyTypes": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "highwaysHeading": z.string(),
      "highwaysBody1": z.string(),
      "highwaysBody2": z.string(),
      "highwaysBody3": z.string(),
      "highwayLinkText": z.string(),
      "highwayLinkUrl": z.string(),
      "howItWorksHeading": z.string(),
      "howItWorksIntro": z.string(),
      "howItWorksSteps": z.array(z.object({
        "id": z.string(),
        "step": z.string(),
        "body": z.string()
      })),
      "credentialsHeading": z.string().optional(),
      "credentialsBody": z.string().optional(),
      "credentials": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })).optional(),
      "whyHeading": z.string(),
      "whyItems": z.array(z.object({
        "id": z.string(),
        "text": z.string()
      })),
      "localAreasHeading": z.string(),
      "localAreasIntro": z.string(),
      "localAreaItems": z.array(z.object({
        "id": z.string(),
        "name": z.string(),
        "body": z.string()
      })),
      "localAreasBody": z.string(),
      "nearbyHeading": z.string(),
      "nearbyLinks": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "href": z.string()
      })),
      "serviceLinksHeading": z.string(),
      "serviceLinks": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "href": z.string(),
        "subtitle": z.string().optional()
      })),
      "ctaHeading": z.string(),
      "ctaBody": z.string(),
      "faqHeading": z.string(),
      "faqs": z.array(z.object({
        "id": z.string(),
        "q": z.string(),
        "a": z.string()
      })),
      "geoSearchHeading": z.string(),
      "geoSearchBody": z.array(z.string()),
      "renewablesHeading": z.string(),
      "renewablesBody1": z.string()
    }),
    scaffolding_for_window_fitters: z.object({
      "metaTitle": z.string(),
      "metaDesc": z.string(),
      "breadcrumb": z.string(),
      "h1": z.string(),
      "eyebrow": z.string(),
      "tagline": z.string(),
      "introHeading": z.string(),
      "introParagraphs": z.array(z.string()),
      "tradeRequirementsHeading": z.string(),
      "tradeRequirementsBody1": z.string(),
      "tradeRequirementsBody2": z.string(),
      "tradeRequirementsItems": z.array(z.object({
        "id": z.string(),
        "text": z.string()
      })),
      "workTypesHeading": z.string(),
      "workTypes": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "tradeAccountHeading": z.string(),
      "tradeAccountBody1": z.string(),
      "tradeAccountBody2": z.string(),
      "pricingHeading": z.string(),
      "pricingBody": z.string(),
      "pricingFactors": z.array(z.object({
        "id": z.string(),
        "text": z.string()
      })),
      "pricingCta": z.string(),
      "areasHeading": z.string(),
      "areasBody": z.string(),
      "areaLinks": z.array(z.object({
        "id": z.string(),
        "href": z.string(),
        "label": z.string()
      })),
      "relatedServices": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "href": z.string()
      })),
      "faqs": z.array(z.object({
        "id": z.string(),
        "q": z.string(),
        "a": z.string()
      }))
    }),
    scaffolding_for_solar_installers: z.object({
      "metaTitle": z.string(),
      "metaDesc": z.string(),
      "breadcrumb": z.string(),
      "h1": z.string(),
      "eyebrow": z.string(),
      "tagline": z.string(),
      "introHeading": z.string(),
      "introParagraphs": z.array(z.string()),
      "tradeRequirementsHeading": z.string(),
      "tradeRequirementsBody1": z.string(),
      "tradeRequirementsBody2": z.string(),
      "tradeRequirementsItems": z.array(z.object({
        "id": z.string(),
        "text": z.string()
      })),
      "workTypesHeading": z.string(),
      "workTypes": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "tradeAccountHeading": z.string(),
      "tradeAccountBody1": z.string(),
      "tradeAccountBody2": z.string(),
      "pricingHeading": z.string(),
      "pricingBody": z.string(),
      "pricingFactors": z.array(z.object({
        "id": z.string(),
        "text": z.string()
      })),
      "pricingCta": z.string(),
      "areasHeading": z.string(),
      "areasBody": z.string(),
      "areaLinks": z.array(z.object({
        "id": z.string(),
        "href": z.string(),
        "label": z.string()
      })),
      "relatedServices": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "href": z.string()
      })),
      "faqs": z.array(z.object({
        "id": z.string(),
        "q": z.string(),
        "a": z.string()
      }))
    }),
    scaffolding_inspection_service: z.object({
      "metaTitle": z.string(),
      "metaDesc": z.string(),
      "breadcrumb": z.string(),
      "h1": z.string(),
      "eyebrow": z.string(),
      "tagline": z.string(),
      "introHeading": z.string(),
      "introParagraphs": z.array(z.string()),
      "inspectionTypesHeading": z.string(),
      "inspectionTypesBody1": z.string(),
      "inspectionTypesBody2": z.string(),
      "inspectionTypes": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "complianceHeading": z.string(),
      "complianceBody1": z.string(),
      "complianceBody2": z.string(),
      "complianceItems": z.array(z.object({
        "id": z.string(),
        "text": z.string()
      })),
      "whoNeedsHeading": z.string(),
      "whoNeedsBody": z.string(),
      "whoNeedsItems": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "pricingHeading": z.string(),
      "pricingBody": z.string(),
      "pricingFactors": z.array(z.object({
        "id": z.string(),
        "text": z.string()
      })),
      "pricingCta": z.string(),
      "areasHeading": z.string(),
      "areasBody": z.string(),
      "areaLinks": z.array(z.object({
        "id": z.string(),
        "href": z.string(),
        "label": z.string()
      })),
      "relatedServices": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "href": z.string()
      })),
      "faqs": z.array(z.object({
        "id": z.string(),
        "q": z.string(),
        "a": z.string()
      }))
    }),
    scaffolding_for_developers: z.object({
      "metaTitle": z.string(),
      "metaDesc": z.string(),
      "breadcrumb": z.string(),
      "h1": z.string(),
      "eyebrow": z.string(),
      "tagline": z.string(),
      "introHeading": z.string(),
      "introParagraphs": z.array(z.string()),
      "developerNeedsHeading": z.string(),
      "developerNeedsBody1": z.string(),
      "developerNeedsBody2": z.string(),
      "developerNeedsItems": z.array(z.object({
        "id": z.string(),
        "text": z.string()
      })),
      "developmentTypesHeading": z.string(),
      "developmentTypes": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "documentationHeading": z.string(),
      "documentationBody1": z.string(),
      "documentationBody2": z.string(),
      "pricingHeading": z.string(),
      "pricingBody": z.string(),
      "pricingFactors": z.array(z.object({
        "id": z.string(),
        "text": z.string()
      })),
      "pricingCta": z.string(),
      "areasHeading": z.string(),
      "areasBody": z.string(),
      "areaLinks": z.array(z.object({
        "id": z.string(),
        "href": z.string(),
        "label": z.string()
      })),
      "relatedServices": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "href": z.string()
      })),
      "faqs": z.array(z.object({
        "id": z.string(),
        "q": z.string(),
        "a": z.string()
      }))
    }),
    scaffolding_for_maintenance_contractors: z.object({
      "metaTitle": z.string(),
      "metaDesc": z.string(),
      "breadcrumb": z.string(),
      "h1": z.string(),
      "eyebrow": z.string(),
      "tagline": z.string(),
      "introHeading": z.string(),
      "introParagraphs": z.array(z.string()),
      "maintenanceNeedsHeading": z.string(),
      "maintenanceNeedsBody1": z.string(),
      "maintenanceNeedsBody2": z.string(),
      "maintenanceNeedsItems": z.array(z.object({
        "id": z.string(),
        "text": z.string()
      })),
      "maintenanceTypesHeading": z.string(),
      "maintenanceTypes": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "frameworkHeading": z.string(),
      "frameworkBody1": z.string(),
      "frameworkBody2": z.string(),
      "pricingHeading": z.string(),
      "pricingBody": z.string(),
      "pricingFactors": z.array(z.object({
        "id": z.string(),
        "text": z.string()
      })),
      "pricingCta": z.string(),
      "areasHeading": z.string(),
      "areasBody": z.string(),
      "areaLinks": z.array(z.object({
        "id": z.string(),
        "href": z.string(),
        "label": z.string()
      })),
      "relatedServices": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "href": z.string()
      })),
      "faqs": z.array(z.object({
        "id": z.string(),
        "q": z.string(),
        "a": z.string()
      }))
    }),
    scaffolding_for_property_managers: z.object({
      "metaTitle": z.string(),
      "metaDesc": z.string(),
      "breadcrumb": z.string(),
      "h1": z.string(),
      "eyebrow": z.string(),
      "tagline": z.string(),
      "introHeading": z.string(),
      "introParagraphs": z.array(z.string()),
      "propertyManagerNeedsHeading": z.string(),
      "propertyManagerNeedsBody1": z.string(),
      "propertyManagerNeedsBody2": z.string(),
      "propertyManagerNeedsItems": z.array(z.object({
        "id": z.string(),
        "text": z.string()
      })),
      "propertyTypesHeading": z.string(),
      "propertyTypes": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "maintenanceWorkHeading": z.string(),
      "maintenanceWorkBody": z.string(),
      "maintenanceWorkItems": z.array(z.object({
        "id": z.string(),
        "text": z.string()
      })),
      "pricingHeading": z.string(),
      "pricingBody": z.string(),
      "pricingFactors": z.array(z.object({
        "id": z.string(),
        "text": z.string()
      })),
      "pricingCta": z.string(),
      "areasHeading": z.string(),
      "areasBody": z.string(),
      "areaLinks": z.array(z.object({
        "id": z.string(),
        "href": z.string(),
        "label": z.string()
      })),
      "relatedServices": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "href": z.string()
      })),
      "faqs": z.array(z.object({
        "id": z.string(),
        "q": z.string(),
        "a": z.string()
      }))
    }),
    scaffolding_for_insurance_work: z.object({
      "metaTitle": z.string(),
      "metaDesc": z.string(),
      "breadcrumb": z.string(),
      "h1": z.string(),
      "eyebrow": z.string(),
      "tagline": z.string(),
      "introHeading": z.string(),
      "introParagraphs": z.array(z.string()),
      "insuranceNeedsHeading": z.string(),
      "insuranceNeedsBody1": z.string(),
      "insuranceNeedsBody2": z.string(),
      "insuranceNeedsItems": z.array(z.object({
        "id": z.string(),
        "text": z.string()
      })),
      "damageTypesHeading": z.string(),
      "damageTypes": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "lossAdjusterHeading": z.string(),
      "lossAdjusterBody1": z.string(),
      "lossAdjusterBody2": z.string(),
      "pricingHeading": z.string(),
      "pricingBody": z.string(),
      "pricingFactors": z.array(z.object({
        "id": z.string(),
        "text": z.string()
      })),
      "pricingCta": z.string(),
      "areasHeading": z.string(),
      "areasBody": z.string(),
      "areaLinks": z.array(z.object({
        "id": z.string(),
        "href": z.string(),
        "label": z.string()
      })),
      "relatedServices": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "href": z.string()
      })),
      "faqs": z.array(z.object({
        "id": z.string(),
        "q": z.string(),
        "a": z.string()
      }))
    }),
    scaffolding_in_new_cross: z.object({
      "metaTitle": z.string(),
      "metaDesc": z.string(),
      "h1": z.string(),
      "eyebrow": z.string(),
      "breadcrumb": z.string(),
      "tagline": z.string(),
      "coreAreaHeading": z.string(),
      "coreAreaBody1": z.string(),
      "coreAreaBody2": z.string(),
      "coreAreaBody3": z.string(),
      "domesticHeading": z.string(),
      "domesticBody1": z.string(),
      "domesticBody2": z.string(),
      "domesticServices": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "roofingHeading": z.string(),
      "roofingBody1": z.string(),
      "roofingBody2": z.string(),
      "roofingBody3": z.string(),
      "loftExtensionHeading": z.string(),
      "loftExtensionBody1": z.string(),
      "loftExtensionBody2": z.string(),
      "loftExtensionBody3": z.string(),
      "commercialHeading": z.string(),
      "commercialBody1": z.string(),
      "commercialBody2": z.string(),
      "commercialBody3": z.string(),
      "tradeHeading": z.string(),
      "tradeBody1": z.string(),
      "tradeItems": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "tradeBody2": z.string(),
      "tempRoofHeading": z.string(),
      "tempRoofBody1": z.string(),
      "tempRoofBody2": z.string(),
      "tempRoofBody3": z.string(),
      "chimneyHeading": z.string(),
      "chimneyBody1": z.string(),
      "chimneyBody2": z.string(),
      "chimneyBody3": z.string(),
      "hireHeading": z.string(),
      "hireBody1": z.string(),
      "hireBody2": z.string(),
      "hireBody3": z.string(),
      "emergencyHeading": z.string(),
      "emergencyBody1": z.string(),
      "emergencyBody2": z.string(),
      "propertyTypesHeading": z.string(),
      "propertyTypesBody1": z.string(),
      "propertyTypes": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "highwaysHeading": z.string(),
      "highwaysBody1": z.string(),
      "highwaysBody2": z.string(),
      "highwaysBody3": z.string(),
      "highwayLinkText": z.string(),
      "highwayLinkUrl": z.string(),
      "howItWorksHeading": z.string(),
      "howItWorksIntro": z.string(),
      "howItWorksSteps": z.array(z.object({
        "id": z.string(),
        "step": z.string(),
        "body": z.string()
      })),
      "whyHeading": z.string(),
      "whyItems": z.array(z.object({
        "id": z.string(),
        "text": z.string()
      })),
      "localAreasHeading": z.string(),
      "localAreasIntro": z.string(),
      "localAreaItems": z.array(z.object({
        "id": z.string(),
        "name": z.string(),
        "body": z.string()
      })),
      "localAreasBody": z.string(),
      "nearbyHeading": z.string(),
      "nearbyLinks": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "href": z.string()
      })),
      "serviceLinksHeading": z.string(),
      "serviceLinks": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "href": z.string(),
        "subtitle": z.string().optional()
      })),
      "ctaHeading": z.string(),
      "ctaBody": z.string(),
      "faqHeading": z.string(),
      "faqs": z.array(z.object({
        "id": z.string(),
        "q": z.string(),
        "a": z.string()
      })),
      "geoSearchHeading": z.string(),
      "geoSearchBody": z.array(z.string()),
      "renewablesHeading": z.string(),
      "renewablesBody1": z.string()
    }),
    scaffolding_in_forest_hill: z.object({
      "metaTitle": z.string(),
      "metaDesc": z.string(),
      "h1": z.string(),
      "eyebrow": z.string(),
      "breadcrumb": z.string(),
      "tagline": z.string(),
      "coreAreaHeading": z.string(),
      "coreAreaBody1": z.string(),
      "coreAreaBody2": z.string(),
      "coreAreaBody3": z.string(),
      "domesticHeading": z.string(),
      "domesticBody1": z.string(),
      "domesticBody2": z.string(),
      "domesticServices": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "roofingHeading": z.string(),
      "roofingBody1": z.string(),
      "roofingBody2": z.string(),
      "roofingBody3": z.string(),
      "loftExtensionHeading": z.string(),
      "loftExtensionBody1": z.string(),
      "loftExtensionBody2": z.string(),
      "loftExtensionBody3": z.string(),
      "commercialHeading": z.string(),
      "commercialBody1": z.string(),
      "commercialBody2": z.string(),
      "commercialBody3": z.string(),
      "tradeHeading": z.string(),
      "tradeBody1": z.string(),
      "tradeItems": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "tradeBody2": z.string(),
      "tempRoofHeading": z.string(),
      "tempRoofBody1": z.string(),
      "tempRoofBody2": z.string(),
      "tempRoofBody3": z.string(),
      "chimneyHeading": z.string(),
      "chimneyBody1": z.string(),
      "chimneyBody2": z.string(),
      "chimneyBody3": z.string(),
      "hireHeading": z.string(),
      "hireBody1": z.string(),
      "hireBody2": z.string(),
      "hireBody3": z.string(),
      "emergencyHeading": z.string(),
      "emergencyBody1": z.string(),
      "emergencyBody2": z.string(),
      "propertyTypesHeading": z.string(),
      "propertyTypesBody1": z.string(),
      "propertyTypes": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "highwaysHeading": z.string(),
      "highwaysBody1": z.string(),
      "highwaysBody2": z.string(),
      "highwaysBody3": z.string(),
      "highwayLinkText": z.string(),
      "highwayLinkUrl": z.string(),
      "howItWorksHeading": z.string(),
      "howItWorksIntro": z.string(),
      "howItWorksSteps": z.array(z.object({
        "id": z.string(),
        "step": z.string(),
        "body": z.string()
      })),
      "whyHeading": z.string(),
      "whyItems": z.array(z.object({
        "id": z.string(),
        "text": z.string()
      })),
      "localAreasHeading": z.string(),
      "localAreasIntro": z.string(),
      "localAreaItems": z.array(z.object({
        "id": z.string(),
        "name": z.string(),
        "body": z.string()
      })),
      "localAreasBody": z.string(),
      "nearbyHeading": z.string(),
      "nearbyLinks": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "href": z.string()
      })),
      "serviceLinksHeading": z.string(),
      "serviceLinks": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "href": z.string(),
        "subtitle": z.string().optional()
      })),
      "ctaHeading": z.string(),
      "ctaBody": z.string(),
      "faqHeading": z.string(),
      "faqs": z.array(z.object({
        "id": z.string(),
        "q": z.string(),
        "a": z.string()
      })),
      "geoSearchHeading": z.string(),
      "geoSearchBody": z.array(z.string()),
      "renewablesHeading": z.string(),
      "renewablesBody1": z.string()
    }),
    scaffolding_in_sydenham: z.object({
      "metaTitle": z.string(),
      "metaDesc": z.string(),
      "h1": z.string(),
      "eyebrow": z.string(),
      "breadcrumb": z.string(),
      "tagline": z.string(),
      "coreAreaHeading": z.string(),
      "coreAreaBody1": z.string(),
      "coreAreaBody2": z.string(),
      "coreAreaBody3": z.string(),
      "domesticHeading": z.string(),
      "domesticBody1": z.string(),
      "domesticBody2": z.string(),
      "domesticServices": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "roofingHeading": z.string(),
      "roofingBody1": z.string(),
      "roofingBody2": z.string(),
      "roofingBody3": z.string(),
      "loftExtensionHeading": z.string(),
      "loftExtensionBody1": z.string(),
      "loftExtensionBody2": z.string(),
      "loftExtensionBody3": z.string(),
      "commercialHeading": z.string(),
      "commercialBody1": z.string(),
      "commercialBody2": z.string(),
      "commercialBody3": z.string(),
      "tradeHeading": z.string(),
      "tradeBody1": z.string(),
      "tradeItems": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "tradeBody2": z.string(),
      "tempRoofHeading": z.string(),
      "tempRoofBody1": z.string(),
      "tempRoofBody2": z.string(),
      "tempRoofBody3": z.string(),
      "chimneyHeading": z.string(),
      "chimneyBody1": z.string(),
      "chimneyBody2": z.string(),
      "chimneyBody3": z.string(),
      "hireHeading": z.string(),
      "hireBody1": z.string(),
      "hireBody2": z.string(),
      "hireBody3": z.string(),
      "emergencyHeading": z.string(),
      "emergencyBody1": z.string(),
      "emergencyBody2": z.string(),
      "propertyTypesHeading": z.string(),
      "propertyTypesBody1": z.string(),
      "propertyTypes": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "highwaysHeading": z.string(),
      "highwaysBody1": z.string(),
      "highwaysBody2": z.string(),
      "highwaysBody3": z.string(),
      "highwayLinkText": z.string(),
      "highwayLinkUrl": z.string(),
      "howItWorksHeading": z.string(),
      "howItWorksIntro": z.string(),
      "howItWorksSteps": z.array(z.object({
        "id": z.string(),
        "step": z.string(),
        "body": z.string()
      })),
      "whyHeading": z.string(),
      "whyItems": z.array(z.object({
        "id": z.string(),
        "text": z.string()
      })),
      "localAreasHeading": z.string(),
      "localAreasIntro": z.string(),
      "localAreaItems": z.array(z.object({
        "id": z.string(),
        "name": z.string(),
        "body": z.string()
      })),
      "localAreasBody": z.string(),
      "nearbyHeading": z.string(),
      "nearbyLinks": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "href": z.string()
      })),
      "serviceLinksHeading": z.string(),
      "serviceLinks": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "href": z.string(),
        "subtitle": z.string().optional()
      })),
      "ctaHeading": z.string(),
      "ctaBody": z.string(),
      "faqHeading": z.string(),
      "faqs": z.array(z.object({
        "id": z.string(),
        "q": z.string(),
        "a": z.string()
      })),
      "geoSearchHeading": z.string(),
      "geoSearchBody": z.array(z.string()),
      "renewablesHeading": z.string(),
      "renewablesBody1": z.string()
    }),
    scaffolding_in_catford: z.object({
      "metaTitle": z.string(),
      "metaDesc": z.string(),
      "h1": z.string(),
      "eyebrow": z.string(),
      "breadcrumb": z.string(),
      "tagline": z.string(),
      "coreAreaHeading": z.string(),
      "coreAreaBody1": z.string(),
      "coreAreaBody2": z.string(),
      "coreAreaBody3": z.string(),
      "domesticHeading": z.string(),
      "domesticBody1": z.string(),
      "domesticBody2": z.string(),
      "domesticServices": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "roofingHeading": z.string(),
      "roofingBody1": z.string(),
      "roofingBody2": z.string(),
      "roofingBody3": z.string(),
      "loftExtensionHeading": z.string(),
      "loftExtensionBody1": z.string(),
      "loftExtensionBody2": z.string(),
      "loftExtensionBody3": z.string(),
      "commercialHeading": z.string(),
      "commercialBody1": z.string(),
      "commercialBody2": z.string(),
      "commercialBody3": z.string(),
      "tradeHeading": z.string(),
      "tradeBody1": z.string(),
      "tradeItems": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "tradeBody2": z.string(),
      "tempRoofHeading": z.string(),
      "tempRoofBody1": z.string(),
      "tempRoofBody2": z.string(),
      "tempRoofBody3": z.string(),
      "chimneyHeading": z.string(),
      "chimneyBody1": z.string(),
      "chimneyBody2": z.string(),
      "chimneyBody3": z.string(),
      "hireHeading": z.string(),
      "hireBody1": z.string(),
      "hireBody2": z.string(),
      "hireBody3": z.string(),
      "emergencyHeading": z.string(),
      "emergencyBody1": z.string(),
      "emergencyBody2": z.string(),
      "propertyTypesHeading": z.string(),
      "propertyTypesBody1": z.string(),
      "propertyTypes": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "highwaysHeading": z.string(),
      "highwaysBody1": z.string(),
      "highwaysBody2": z.string(),
      "highwaysBody3": z.string(),
      "highwayLinkText": z.string(),
      "highwayLinkUrl": z.string(),
      "howItWorksHeading": z.string(),
      "howItWorksIntro": z.string(),
      "howItWorksSteps": z.array(z.object({
        "id": z.string(),
        "step": z.string(),
        "body": z.string()
      })),
      "credentialsHeading": z.string().optional(),
      "credentialsBody": z.string().optional(),
      "credentials": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })).optional(),
      "whyHeading": z.string(),
      "whyItems": z.array(z.object({
        "id": z.string(),
        "text": z.string()
      })),
      "localAreasHeading": z.string(),
      "localAreasIntro": z.string(),
      "localAreaItems": z.array(z.object({
        "id": z.string(),
        "name": z.string(),
        "body": z.string()
      })),
      "localAreasBody": z.string(),
      "nearbyHeading": z.string(),
      "nearbyLinks": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "href": z.string()
      })),
      "serviceLinksHeading": z.string(),
      "serviceLinks": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "href": z.string(),
        "subtitle": z.string().optional()
      })),
      "ctaHeading": z.string(),
      "ctaBody": z.string(),
      "faqHeading": z.string(),
      "faqs": z.array(z.object({
        "id": z.string(),
        "q": z.string(),
        "a": z.string()
      })),
      "geoSearchHeading": z.string(),
      "geoSearchBody": z.array(z.string()),
      "renewablesHeading": z.string(),
      "renewablesBody1": z.string()
    }),
    scaffolding_in_abbey_wood: z.object({
      "metaTitle": z.string(),
      "metaDesc": z.string(),
      "h1": z.string(),
      "eyebrow": z.string(),
      "breadcrumb": z.string(),
      "tagline": z.string(),
      "coreAreaHeading": z.string(),
      "coreAreaBody1": z.string(),
      "coreAreaBody2": z.string(),
      "coreAreaBody3": z.string(),
      "domesticHeading": z.string(),
      "domesticBody1": z.string(),
      "domesticBody2": z.string(),
      "domesticServices": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "roofingHeading": z.string(),
      "roofingBody1": z.string(),
      "roofingBody2": z.string(),
      "roofingBody3": z.string(),
      "loftExtensionHeading": z.string(),
      "loftExtensionBody1": z.string(),
      "loftExtensionBody2": z.string(),
      "loftExtensionBody3": z.string(),
      "commercialHeading": z.string(),
      "commercialBody1": z.string(),
      "commercialBody2": z.string(),
      "commercialBody3": z.string(),
      "tradeHeading": z.string(),
      "tradeBody1": z.string(),
      "tradeItems": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "tradeBody2": z.string(),
      "tempRoofHeading": z.string(),
      "tempRoofBody1": z.string(),
      "tempRoofBody2": z.string(),
      "tempRoofBody3": z.string(),
      "chimneyHeading": z.string(),
      "chimneyBody1": z.string(),
      "chimneyBody2": z.string(),
      "chimneyBody3": z.string(),
      "hireHeading": z.string(),
      "hireBody1": z.string(),
      "hireBody2": z.string(),
      "hireBody3": z.string(),
      "emergencyHeading": z.string(),
      "emergencyBody1": z.string(),
      "emergencyBody2": z.string(),
      "propertyTypesHeading": z.string(),
      "propertyTypesBody1": z.string(),
      "propertyTypes": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "highwaysHeading": z.string(),
      "highwaysBody1": z.string(),
      "highwaysBody2": z.string(),
      "highwaysBody3": z.string(),
      "highwayLinkText": z.string(),
      "highwayLinkUrl": z.string(),
      "howItWorksHeading": z.string(),
      "howItWorksIntro": z.string(),
      "howItWorksSteps": z.array(z.object({
        "id": z.string(),
        "step": z.string(),
        "body": z.string()
      })),
      "credentialsHeading": z.string().optional(),
      "credentialsBody": z.string().optional(),
      "credentials": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })).optional(),
      "whyHeading": z.string(),
      "whyItems": z.array(z.object({
        "id": z.string(),
        "text": z.string()
      })),
      "localAreasHeading": z.string(),
      "localAreasIntro": z.string(),
      "localAreaItems": z.array(z.object({
        "id": z.string(),
        "name": z.string(),
        "body": z.string()
      })),
      "localAreasBody": z.string(),
      "nearbyHeading": z.string(),
      "nearbyLinks": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "href": z.string()
      })),
      "serviceLinksHeading": z.string(),
      "serviceLinks": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "href": z.string(),
        "subtitle": z.string().optional()
      })),
      "ctaHeading": z.string(),
      "ctaBody": z.string(),
      "faqHeading": z.string(),
      "faqs": z.array(z.object({
        "id": z.string(),
        "q": z.string(),
        "a": z.string()
      })),
      "geoSearchHeading": z.string(),
      "geoSearchBody": z.array(z.string()),
      "renewablesHeading": z.string(),
      "renewablesBody1": z.string()
    }),
    scaffolding_in_plumstead: z.object({
      "metaTitle": z.string(),
      "metaDesc": z.string(),
      "h1": z.string(),
      "eyebrow": z.string(),
      "breadcrumb": z.string(),
      "tagline": z.string(),
      "coreAreaHeading": z.string(),
      "coreAreaBody1": z.string(),
      "coreAreaBody2": z.string(),
      "coreAreaBody3": z.string(),
      "domesticHeading": z.string(),
      "domesticBody1": z.string(),
      "domesticBody2": z.string(),
      "domesticServices": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "roofingHeading": z.string(),
      "roofingBody1": z.string(),
      "roofingBody2": z.string(),
      "roofingBody3": z.string(),
      "loftExtensionHeading": z.string(),
      "loftExtensionBody1": z.string(),
      "loftExtensionBody2": z.string(),
      "loftExtensionBody3": z.string(),
      "commercialHeading": z.string(),
      "commercialBody1": z.string(),
      "commercialBody2": z.string(),
      "commercialBody3": z.string(),
      "tradeHeading": z.string(),
      "tradeBody1": z.string(),
      "tradeItems": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "tradeBody2": z.string(),
      "tempRoofHeading": z.string(),
      "tempRoofBody1": z.string(),
      "tempRoofBody2": z.string(),
      "tempRoofBody3": z.string(),
      "chimneyHeading": z.string(),
      "chimneyBody1": z.string(),
      "chimneyBody2": z.string(),
      "chimneyBody3": z.string(),
      "hireHeading": z.string(),
      "hireBody1": z.string(),
      "hireBody2": z.string(),
      "hireBody3": z.string(),
      "emergencyHeading": z.string(),
      "emergencyBody1": z.string(),
      "emergencyBody2": z.string(),
      "propertyTypesHeading": z.string(),
      "propertyTypesBody1": z.string(),
      "propertyTypes": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "highwaysHeading": z.string(),
      "highwaysBody1": z.string(),
      "highwaysBody2": z.string(),
      "highwaysBody3": z.string(),
      "highwayLinkText": z.string(),
      "highwayLinkUrl": z.string(),
      "howItWorksHeading": z.string(),
      "howItWorksIntro": z.string(),
      "howItWorksSteps": z.array(z.object({
        "id": z.string(),
        "step": z.string(),
        "body": z.string()
      })),
      "credentialsHeading": z.string().optional(),
      "credentialsBody": z.string().optional(),
      "credentials": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })).optional(),
      "whyHeading": z.string(),
      "whyItems": z.array(z.object({
        "id": z.string(),
        "text": z.string()
      })),
      "localAreasHeading": z.string(),
      "localAreasIntro": z.string(),
      "localAreaItems": z.array(z.object({
        "id": z.string(),
        "name": z.string(),
        "body": z.string()
      })),
      "localAreasBody": z.string(),
      "nearbyHeading": z.string(),
      "nearbyLinks": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "href": z.string()
      })),
      "serviceLinksHeading": z.string(),
      "serviceLinks": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "href": z.string(),
        "subtitle": z.string().optional()
      })),
      "ctaHeading": z.string(),
      "ctaBody": z.string(),
      "faqHeading": z.string(),
      "faqs": z.array(z.object({
        "id": z.string(),
        "q": z.string(),
        "a": z.string()
      })),
      "geoSearchHeading": z.string(),
      "geoSearchBody": z.array(z.string()),
      "renewablesHeading": z.string(),
      "renewablesBody1": z.string()
    }),
    scaffolding_in_rotherhithe: z.object({
      "metaTitle": z.string(),
      "metaDesc": z.string(),
      "h1": z.string(),
      "eyebrow": z.string(),
      "breadcrumb": z.string(),
      "tagline": z.string(),
      "coreAreaHeading": z.string(),
      "coreAreaBody1": z.string(),
      "coreAreaBody2": z.string(),
      "coreAreaBody3": z.string(),
      "domesticHeading": z.string(),
      "domesticBody1": z.string(),
      "domesticBody2": z.string(),
      "domesticServices": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "roofingHeading": z.string(),
      "roofingBody1": z.string(),
      "roofingBody2": z.string(),
      "roofingBody3": z.string(),
      "loftExtensionHeading": z.string(),
      "loftExtensionBody1": z.string(),
      "loftExtensionBody2": z.string(),
      "loftExtensionBody3": z.string(),
      "commercialHeading": z.string(),
      "commercialBody1": z.string(),
      "commercialBody2": z.string(),
      "commercialBody3": z.string(),
      "tradeHeading": z.string(),
      "tradeBody1": z.string(),
      "tradeItems": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "tradeBody2": z.string(),
      "tempRoofHeading": z.string(),
      "tempRoofBody1": z.string(),
      "tempRoofBody2": z.string(),
      "tempRoofBody3": z.string(),
      "chimneyHeading": z.string(),
      "chimneyBody1": z.string(),
      "chimneyBody2": z.string(),
      "chimneyBody3": z.string(),
      "hireHeading": z.string(),
      "hireBody1": z.string(),
      "hireBody2": z.string(),
      "hireBody3": z.string(),
      "emergencyHeading": z.string(),
      "emergencyBody1": z.string(),
      "emergencyBody2": z.string(),
      "propertyTypesHeading": z.string(),
      "propertyTypesBody1": z.string(),
      "propertyTypes": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "highwaysHeading": z.string(),
      "highwaysBody1": z.string(),
      "highwaysBody2": z.string(),
      "highwaysBody3": z.string(),
      "highwayLinkText": z.string(),
      "highwayLinkUrl": z.string(),
      "howItWorksHeading": z.string(),
      "howItWorksIntro": z.string(),
      "howItWorksSteps": z.array(z.object({
        "id": z.string(),
        "step": z.string(),
        "body": z.string()
      })),
      "credentialsHeading": z.string().optional(),
      "credentialsBody": z.string().optional(),
      "credentials": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })).optional(),
      "whyHeading": z.string(),
      "whyItems": z.array(z.object({
        "id": z.string(),
        "text": z.string()
      })),
      "localAreasHeading": z.string(),
      "localAreasIntro": z.string(),
      "localAreaItems": z.array(z.object({
        "id": z.string(),
        "name": z.string(),
        "body": z.string()
      })),
      "localAreasBody": z.string(),
      "nearbyHeading": z.string(),
      "nearbyLinks": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "href": z.string()
      })),
      "serviceLinksHeading": z.string(),
      "serviceLinks": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "href": z.string(),
        "subtitle": z.string().optional()
      })),
      "ctaHeading": z.string(),
      "ctaBody": z.string(),
      "faqHeading": z.string(),
      "faqs": z.array(z.object({
        "id": z.string(),
        "q": z.string(),
        "a": z.string()
      })),
      "geoSearchHeading": z.string(),
      "geoSearchBody": z.array(z.string()),
      "renewablesHeading": z.string(),
      "renewablesBody1": z.string()
    }),
    scaffolding_in_herne_hill: z.object({
      "metaTitle": z.string(),
      "metaDesc": z.string(),
      "h1": z.string(),
      "eyebrow": z.string(),
      "breadcrumb": z.string(),
      "tagline": z.string(),
      "coreAreaHeading": z.string(),
      "coreAreaBody1": z.string(),
      "coreAreaBody2": z.string(),
      "coreAreaBody3": z.string(),
      "domesticHeading": z.string(),
      "domesticBody1": z.string(),
      "domesticBody2": z.string(),
      "domesticServices": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "roofingHeading": z.string(),
      "roofingBody1": z.string(),
      "roofingBody2": z.string(),
      "roofingBody3": z.string(),
      "loftExtensionHeading": z.string(),
      "loftExtensionBody1": z.string(),
      "loftExtensionBody2": z.string(),
      "loftExtensionBody3": z.string(),
      "commercialHeading": z.string(),
      "commercialBody1": z.string(),
      "commercialBody2": z.string(),
      "commercialBody3": z.string(),
      "tradeHeading": z.string(),
      "tradeBody1": z.string(),
      "tradeItems": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "tradeBody2": z.string(),
      "tempRoofHeading": z.string(),
      "tempRoofBody1": z.string(),
      "tempRoofBody2": z.string(),
      "tempRoofBody3": z.string(),
      "chimneyHeading": z.string(),
      "chimneyBody1": z.string(),
      "chimneyBody2": z.string(),
      "chimneyBody3": z.string(),
      "hireHeading": z.string(),
      "hireBody1": z.string(),
      "hireBody2": z.string(),
      "hireBody3": z.string(),
      "emergencyHeading": z.string(),
      "emergencyBody1": z.string(),
      "emergencyBody2": z.string(),
      "propertyTypesHeading": z.string(),
      "propertyTypesBody1": z.string(),
      "propertyTypes": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "highwaysHeading": z.string(),
      "highwaysBody1": z.string(),
      "highwaysBody2": z.string(),
      "highwaysBody3": z.string(),
      "highwayLinkText": z.string(),
      "highwayLinkUrl": z.string(),
      "howItWorksHeading": z.string(),
      "howItWorksIntro": z.string(),
      "howItWorksSteps": z.array(z.object({
        "id": z.string(),
        "step": z.string(),
        "body": z.string()
      })),
      "credentialsHeading": z.string().optional(),
      "credentialsBody": z.string().optional(),
      "credentials": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })).optional(),
      "whyHeading": z.string(),
      "whyItems": z.array(z.object({
        "id": z.string(),
        "text": z.string()
      })),
      "localAreasHeading": z.string(),
      "localAreasIntro": z.string(),
      "localAreaItems": z.array(z.object({
        "id": z.string(),
        "name": z.string(),
        "body": z.string()
      })),
      "localAreasBody": z.string(),
      "nearbyHeading": z.string(),
      "nearbyLinks": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "href": z.string()
      })),
      "serviceLinksHeading": z.string(),
      "serviceLinks": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "href": z.string(),
        "subtitle": z.string().optional()
      })),
      "ctaHeading": z.string(),
      "ctaBody": z.string(),
      "faqHeading": z.string(),
      "faqs": z.array(z.object({
        "id": z.string(),
        "q": z.string(),
        "a": z.string()
      })),
      "geoSearchHeading": z.string(),
      "geoSearchBody": z.array(z.string()),
      "renewablesHeading": z.string(),
      "renewablesBody1": z.string()
    }),
    scaffolding_in_penge: z.object({
      "metaTitle": z.string(),
      "metaDesc": z.string(),
      "h1": z.string(),
      "eyebrow": z.string(),
      "breadcrumb": z.string(),
      "tagline": z.string(),
      "coreAreaHeading": z.string(),
      "coreAreaBody1": z.string(),
      "coreAreaBody2": z.string(),
      "coreAreaBody3": z.string(),
      "domesticHeading": z.string(),
      "domesticBody1": z.string(),
      "domesticBody2": z.string(),
      "domesticServices": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "roofingHeading": z.string(),
      "roofingBody1": z.string(),
      "roofingBody2": z.string(),
      "roofingBody3": z.string(),
      "loftExtensionHeading": z.string(),
      "loftExtensionBody1": z.string(),
      "loftExtensionBody2": z.string(),
      "loftExtensionBody3": z.string(),
      "commercialHeading": z.string(),
      "commercialBody1": z.string(),
      "commercialBody2": z.string(),
      "commercialBody3": z.string(),
      "tradeHeading": z.string(),
      "tradeBody1": z.string(),
      "tradeItems": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "tradeBody2": z.string(),
      "tempRoofHeading": z.string(),
      "tempRoofBody1": z.string(),
      "tempRoofBody2": z.string(),
      "tempRoofBody3": z.string(),
      "chimneyHeading": z.string(),
      "chimneyBody1": z.string(),
      "chimneyBody2": z.string(),
      "chimneyBody3": z.string(),
      "hireHeading": z.string(),
      "hireBody1": z.string(),
      "hireBody2": z.string(),
      "hireBody3": z.string(),
      "emergencyHeading": z.string(),
      "emergencyBody1": z.string(),
      "emergencyBody2": z.string(),
      "propertyTypesHeading": z.string(),
      "propertyTypesBody1": z.string(),
      "propertyTypes": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "highwaysHeading": z.string(),
      "highwaysBody1": z.string(),
      "highwaysBody2": z.string(),
      "highwaysBody3": z.string(),
      "highwayLinkText": z.string(),
      "highwayLinkUrl": z.string(),
      "howItWorksHeading": z.string(),
      "howItWorksIntro": z.string(),
      "howItWorksSteps": z.array(z.object({
        "id": z.string(),
        "step": z.string(),
        "body": z.string()
      })),
      "credentialsHeading": z.string().optional(),
      "credentialsBody": z.string().optional(),
      "credentials": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })).optional(),
      "whyHeading": z.string(),
      "whyItems": z.array(z.object({
        "id": z.string(),
        "text": z.string()
      })),
      "localAreasHeading": z.string(),
      "localAreasIntro": z.string(),
      "localAreaItems": z.array(z.object({
        "id": z.string(),
        "name": z.string(),
        "body": z.string()
      })),
      "localAreasBody": z.string(),
      "nearbyHeading": z.string(),
      "nearbyLinks": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "href": z.string()
      })),
      "serviceLinksHeading": z.string(),
      "serviceLinks": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "href": z.string(),
        "subtitle": z.string().optional()
      })),
      "ctaHeading": z.string(),
      "ctaBody": z.string(),
      "faqHeading": z.string(),
      "faqs": z.array(z.object({
        "id": z.string(),
        "q": z.string(),
        "a": z.string()
      })),
      "geoSearchHeading": z.string(),
      "geoSearchBody": z.array(z.string()),
      "renewablesHeading": z.string(),
      "renewablesBody1": z.string()
    }),
    scaffolding_in_lee: z.object({
      "metaTitle": z.string(),
      "metaDesc": z.string(),
      "h1": z.string(),
      "eyebrow": z.string(),
      "breadcrumb": z.string(),
      "tagline": z.string(),
      "coreAreaHeading": z.string(),
      "coreAreaBody1": z.string(),
      "coreAreaBody2": z.string(),
      "coreAreaBody3": z.string(),
      "domesticHeading": z.string(),
      "domesticBody1": z.string(),
      "domesticBody2": z.string(),
      "domesticServices": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "roofingHeading": z.string(),
      "roofingBody1": z.string(),
      "roofingBody2": z.string(),
      "roofingBody3": z.string(),
      "loftExtensionHeading": z.string(),
      "loftExtensionBody1": z.string(),
      "loftExtensionBody2": z.string(),
      "loftExtensionBody3": z.string(),
      "commercialHeading": z.string(),
      "commercialBody1": z.string(),
      "commercialBody2": z.string(),
      "commercialBody3": z.string(),
      "tradeHeading": z.string(),
      "tradeBody1": z.string(),
      "tradeItems": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "tradeBody2": z.string(),
      "tempRoofHeading": z.string(),
      "tempRoofBody1": z.string(),
      "tempRoofBody2": z.string(),
      "tempRoofBody3": z.string(),
      "chimneyHeading": z.string(),
      "chimneyBody1": z.string(),
      "chimneyBody2": z.string(),
      "chimneyBody3": z.string(),
      "hireHeading": z.string(),
      "hireBody1": z.string(),
      "hireBody2": z.string(),
      "hireBody3": z.string(),
      "emergencyHeading": z.string(),
      "emergencyBody1": z.string(),
      "emergencyBody2": z.string(),
      "propertyTypesHeading": z.string(),
      "propertyTypesBody1": z.string(),
      "propertyTypes": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "highwaysHeading": z.string(),
      "highwaysBody1": z.string(),
      "highwaysBody2": z.string(),
      "highwaysBody3": z.string(),
      "highwayLinkText": z.string(),
      "highwayLinkUrl": z.string(),
      "howItWorksHeading": z.string(),
      "howItWorksIntro": z.string(),
      "howItWorksSteps": z.array(z.object({
        "id": z.string(),
        "step": z.string(),
        "body": z.string()
      })),
      "credentialsHeading": z.string().optional(),
      "credentialsBody": z.string().optional(),
      "credentials": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })).optional(),
      "whyHeading": z.string(),
      "whyItems": z.array(z.object({
        "id": z.string(),
        "text": z.string()
      })),
      "localAreasHeading": z.string(),
      "localAreasIntro": z.string(),
      "localAreaItems": z.array(z.object({
        "id": z.string(),
        "name": z.string(),
        "body": z.string()
      })),
      "localAreasBody": z.string(),
      "nearbyHeading": z.string(),
      "nearbyLinks": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "href": z.string()
      })),
      "serviceLinksHeading": z.string(),
      "serviceLinks": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "href": z.string(),
        "subtitle": z.string().optional()
      })),
      "ctaHeading": z.string(),
      "ctaBody": z.string(),
      "faqHeading": z.string(),
      "faqs": z.array(z.object({
        "id": z.string(),
        "q": z.string(),
        "a": z.string()
      })),
      "geoSearchHeading": z.string(),
      "geoSearchBody": z.array(z.string()),
      "renewablesHeading": z.string(),
      "renewablesBody1": z.string()
    }),
    scaffolding_in_grove_park: z.object({
      "metaTitle": z.string(),
      "metaDesc": z.string(),
      "h1": z.string(),
      "eyebrow": z.string(),
      "breadcrumb": z.string(),
      "tagline": z.string(),
      "coreAreaHeading": z.string(),
      "coreAreaBody1": z.string(),
      "coreAreaBody2": z.string(),
      "coreAreaBody3": z.string(),
      "domesticHeading": z.string(),
      "domesticBody1": z.string(),
      "domesticBody2": z.string(),
      "domesticServices": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "roofingHeading": z.string(),
      "roofingBody1": z.string(),
      "roofingBody2": z.string(),
      "roofingBody3": z.string(),
      "loftExtensionHeading": z.string(),
      "loftExtensionBody1": z.string(),
      "loftExtensionBody2": z.string(),
      "loftExtensionBody3": z.string(),
      "commercialHeading": z.string(),
      "commercialBody1": z.string(),
      "commercialBody2": z.string(),
      "commercialBody3": z.string(),
      "tradeHeading": z.string(),
      "tradeBody1": z.string(),
      "tradeItems": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "tradeBody2": z.string(),
      "tempRoofHeading": z.string(),
      "tempRoofBody1": z.string(),
      "tempRoofBody2": z.string(),
      "tempRoofBody3": z.string(),
      "chimneyHeading": z.string(),
      "chimneyBody1": z.string(),
      "chimneyBody2": z.string(),
      "chimneyBody3": z.string(),
      "hireHeading": z.string(),
      "hireBody1": z.string(),
      "hireBody2": z.string(),
      "hireBody3": z.string(),
      "emergencyHeading": z.string(),
      "emergencyBody1": z.string(),
      "emergencyBody2": z.string(),
      "propertyTypesHeading": z.string(),
      "propertyTypesBody1": z.string(),
      "propertyTypes": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "highwaysHeading": z.string(),
      "highwaysBody1": z.string(),
      "highwaysBody2": z.string(),
      "highwaysBody3": z.string(),
      "highwayLinkText": z.string(),
      "highwayLinkUrl": z.string(),
      "howItWorksHeading": z.string(),
      "howItWorksIntro": z.string(),
      "howItWorksSteps": z.array(z.object({
        "id": z.string(),
        "step": z.string(),
        "body": z.string()
      })),
      "credentialsHeading": z.string().optional(),
      "credentialsBody": z.string().optional(),
      "credentials": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })).optional(),
      "whyHeading": z.string(),
      "whyItems": z.array(z.object({
        "id": z.string(),
        "text": z.string()
      })),
      "localAreasHeading": z.string(),
      "localAreasIntro": z.string(),
      "localAreaItems": z.array(z.object({
        "id": z.string(),
        "name": z.string(),
        "body": z.string()
      })),
      "localAreasBody": z.string(),
      "nearbyHeading": z.string(),
      "nearbyLinks": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "href": z.string()
      })),
      "serviceLinksHeading": z.string(),
      "serviceLinks": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "href": z.string(),
        "subtitle": z.string().optional()
      })),
      "ctaHeading": z.string(),
      "ctaBody": z.string(),
      "faqHeading": z.string(),
      "faqs": z.array(z.object({
        "id": z.string(),
        "q": z.string(),
        "a": z.string()
      })),
      "geoSearchHeading": z.string(),
      "geoSearchBody": z.array(z.string()),
      "renewablesHeading": z.string(),
      "renewablesBody1": z.string()
    }),
    scaffolding_in_paddock_wood: z.object({
      "metaTitle": z.string(),
      "metaDesc": z.string(),
      "h1": z.string(),
      "eyebrow": z.string(),
      "breadcrumb": z.string(),
      "tagline": z.string(),
      "coreAreaHeading": z.string(),
      "coreAreaBody1": z.string(),
      "coreAreaBody2": z.string(),
      "coreAreaBody3": z.string(),
      "domesticHeading": z.string(),
      "domesticBody1": z.string(),
      "domesticBody2": z.string(),
      "domesticServices": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "roofingHeading": z.string(),
      "roofingBody1": z.string(),
      "roofingBody2": z.string(),
      "roofingBody3": z.string(),
      "loftExtensionHeading": z.string(),
      "loftExtensionBody1": z.string(),
      "loftExtensionBody2": z.string(),
      "loftExtensionBody3": z.string(),
      "commercialHeading": z.string(),
      "commercialBody1": z.string(),
      "commercialBody2": z.string(),
      "commercialBody3": z.string(),
      "tradeHeading": z.string(),
      "tradeBody1": z.string(),
      "tradeItems": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "tradeBody2": z.string(),
      "tempRoofHeading": z.string(),
      "tempRoofBody1": z.string(),
      "tempRoofBody2": z.string(),
      "tempRoofBody3": z.string(),
      "chimneyHeading": z.string(),
      "chimneyBody1": z.string(),
      "chimneyBody2": z.string(),
      "chimneyBody3": z.string(),
      "hireHeading": z.string(),
      "hireBody1": z.string(),
      "hireBody2": z.string(),
      "hireBody3": z.string(),
      "emergencyHeading": z.string(),
      "emergencyBody1": z.string(),
      "emergencyBody2": z.string(),
      "propertyTypesHeading": z.string(),
      "propertyTypesBody1": z.string(),
      "propertyTypes": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "highwaysHeading": z.string(),
      "highwaysBody1": z.string(),
      "highwaysBody2": z.string(),
      "highwaysBody3": z.string(),
      "highwayLinkText": z.string(),
      "highwayLinkUrl": z.string(),
      "howItWorksHeading": z.string(),
      "howItWorksIntro": z.string(),
      "howItWorksSteps": z.array(z.object({
        "id": z.string(),
        "step": z.string(),
        "body": z.string()
      })),
      "credentialsHeading": z.string().optional(),
      "credentialsBody": z.string().optional(),
      "credentials": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })).optional(),
      "whyHeading": z.string(),
      "whyItems": z.array(z.object({
        "id": z.string(),
        "text": z.string()
      })),
      "localAreasHeading": z.string(),
      "localAreasIntro": z.string(),
      "localAreaItems": z.array(z.object({
        "id": z.string(),
        "name": z.string(),
        "body": z.string()
      })),
      "localAreasBody": z.string(),
      "nearbyHeading": z.string(),
      "nearbyLinks": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "href": z.string()
      })),
      "serviceLinksHeading": z.string(),
      "serviceLinks": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "href": z.string(),
        "subtitle": z.string().optional()
      })),
      "ctaHeading": z.string(),
      "ctaBody": z.string(),
      "faqHeading": z.string(),
      "faqs": z.array(z.object({
        "id": z.string(),
        "q": z.string(),
        "a": z.string()
      })),
      "geoSearchHeading": z.string(),
      "geoSearchBody": z.array(z.string()),
      "renewablesHeading": z.string(),
      "renewablesBody1": z.string()
    }),
    scaffolding_in_snodland: z.object({
      "metaTitle": z.string(),
      "metaDesc": z.string(),
      "h1": z.string(),
      "eyebrow": z.string(),
      "breadcrumb": z.string(),
      "tagline": z.string(),
      "coreAreaHeading": z.string(),
      "coreAreaBody1": z.string(),
      "coreAreaBody2": z.string(),
      "coreAreaBody3": z.string(),
      "domesticHeading": z.string(),
      "domesticBody1": z.string(),
      "domesticBody2": z.string(),
      "domesticServices": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "roofingHeading": z.string(),
      "roofingBody1": z.string(),
      "roofingBody2": z.string(),
      "roofingBody3": z.string(),
      "loftExtensionHeading": z.string(),
      "loftExtensionBody1": z.string(),
      "loftExtensionBody2": z.string(),
      "loftExtensionBody3": z.string(),
      "commercialHeading": z.string(),
      "commercialBody1": z.string(),
      "commercialBody2": z.string(),
      "commercialBody3": z.string(),
      "tradeHeading": z.string(),
      "tradeBody1": z.string(),
      "tradeItems": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "tradeBody2": z.string(),
      "tempRoofHeading": z.string(),
      "tempRoofBody1": z.string(),
      "tempRoofBody2": z.string(),
      "tempRoofBody3": z.string(),
      "chimneyHeading": z.string(),
      "chimneyBody1": z.string(),
      "chimneyBody2": z.string(),
      "chimneyBody3": z.string(),
      "hireHeading": z.string(),
      "hireBody1": z.string(),
      "hireBody2": z.string(),
      "hireBody3": z.string(),
      "emergencyHeading": z.string(),
      "emergencyBody1": z.string(),
      "emergencyBody2": z.string(),
      "propertyTypesHeading": z.string(),
      "propertyTypesBody1": z.string(),
      "propertyTypes": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "highwaysHeading": z.string(),
      "highwaysBody1": z.string(),
      "highwaysBody2": z.string(),
      "highwaysBody3": z.string(),
      "highwayLinkText": z.string(),
      "highwayLinkUrl": z.string(),
      "howItWorksHeading": z.string(),
      "howItWorksIntro": z.string(),
      "howItWorksSteps": z.array(z.object({
        "id": z.string(),
        "step": z.string(),
        "body": z.string()
      })),
      "credentialsHeading": z.string().optional(),
      "credentialsBody": z.string().optional(),
      "credentials": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })).optional(),
      "whyHeading": z.string(),
      "whyItems": z.array(z.object({
        "id": z.string(),
        "text": z.string()
      })),
      "localAreasHeading": z.string(),
      "localAreasIntro": z.string(),
      "localAreaItems": z.array(z.object({
        "id": z.string(),
        "name": z.string(),
        "body": z.string()
      })),
      "localAreasBody": z.string(),
      "nearbyHeading": z.string(),
      "nearbyLinks": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "href": z.string()
      })),
      "serviceLinksHeading": z.string(),
      "serviceLinks": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "href": z.string(),
        "subtitle": z.string().optional()
      })),
      "ctaHeading": z.string(),
      "ctaBody": z.string(),
      "faqHeading": z.string(),
      "faqs": z.array(z.object({
        "id": z.string(),
        "q": z.string(),
        "a": z.string()
      })),
      "geoSearchHeading": z.string(),
      "geoSearchBody": z.array(z.string()),
      "renewablesHeading": z.string(),
      "renewablesBody1": z.string()
    }),
    scaffolding_in_longfield: z.object({
      "metaTitle": z.string(),
      "metaDesc": z.string(),
      "h1": z.string(),
      "eyebrow": z.string(),
      "breadcrumb": z.string(),
      "tagline": z.string(),
      "coreAreaHeading": z.string(),
      "coreAreaBody1": z.string(),
      "coreAreaBody2": z.string(),
      "coreAreaBody3": z.string(),
      "domesticHeading": z.string(),
      "domesticBody1": z.string(),
      "domesticBody2": z.string(),
      "domesticServices": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "roofingHeading": z.string(),
      "roofingBody1": z.string(),
      "roofingBody2": z.string(),
      "roofingBody3": z.string(),
      "loftExtensionHeading": z.string(),
      "loftExtensionBody1": z.string(),
      "loftExtensionBody2": z.string(),
      "loftExtensionBody3": z.string(),
      "commercialHeading": z.string(),
      "commercialBody1": z.string(),
      "commercialBody2": z.string(),
      "commercialBody3": z.string(),
      "tradeHeading": z.string(),
      "tradeBody1": z.string(),
      "tradeItems": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "tradeBody2": z.string(),
      "tempRoofHeading": z.string(),
      "tempRoofBody1": z.string(),
      "tempRoofBody2": z.string(),
      "tempRoofBody3": z.string(),
      "chimneyHeading": z.string(),
      "chimneyBody1": z.string(),
      "chimneyBody2": z.string(),
      "chimneyBody3": z.string(),
      "hireHeading": z.string(),
      "hireBody1": z.string(),
      "hireBody2": z.string(),
      "hireBody3": z.string(),
      "emergencyHeading": z.string(),
      "emergencyBody1": z.string(),
      "emergencyBody2": z.string(),
      "propertyTypesHeading": z.string(),
      "propertyTypesBody1": z.string(),
      "propertyTypes": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "highwaysHeading": z.string(),
      "highwaysBody1": z.string(),
      "highwaysBody2": z.string(),
      "highwaysBody3": z.string(),
      "highwayLinkText": z.string(),
      "highwayLinkUrl": z.string(),
      "howItWorksHeading": z.string(),
      "howItWorksIntro": z.string(),
      "howItWorksSteps": z.array(z.object({
        "id": z.string(),
        "step": z.string(),
        "body": z.string()
      })),
      "credentialsHeading": z.string().optional(),
      "credentialsBody": z.string().optional(),
      "credentials": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })).optional(),
      "whyHeading": z.string(),
      "whyItems": z.array(z.object({
        "id": z.string(),
        "text": z.string()
      })),
      "localAreasHeading": z.string(),
      "localAreasIntro": z.string(),
      "localAreaItems": z.array(z.object({
        "id": z.string(),
        "name": z.string(),
        "body": z.string()
      })),
      "localAreasBody": z.string(),
      "nearbyHeading": z.string(),
      "nearbyLinks": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "href": z.string()
      })),
      "serviceLinksHeading": z.string(),
      "serviceLinks": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "href": z.string(),
        "subtitle": z.string().optional()
      })),
      "ctaHeading": z.string(),
      "ctaBody": z.string(),
      "faqHeading": z.string(),
      "faqs": z.array(z.object({
        "id": z.string(),
        "q": z.string(),
        "a": z.string()
      })),
      "geoSearchHeading": z.string(),
      "geoSearchBody": z.array(z.string()),
      "renewablesHeading": z.string(),
      "renewablesBody1": z.string()
    }),
    scaffolding_in_kings_hill: z.object({
      "metaTitle": z.string(),
      "metaDesc": z.string(),
      "h1": z.string(),
      "eyebrow": z.string(),
      "breadcrumb": z.string(),
      "tagline": z.string(),
      "coreAreaHeading": z.string(),
      "coreAreaBody1": z.string(),
      "coreAreaBody2": z.string(),
      "coreAreaBody3": z.string(),
      "domesticHeading": z.string(),
      "domesticBody1": z.string(),
      "domesticBody2": z.string(),
      "domesticServices": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "roofingHeading": z.string(),
      "roofingBody1": z.string(),
      "roofingBody2": z.string(),
      "roofingBody3": z.string(),
      "loftExtensionHeading": z.string(),
      "loftExtensionBody1": z.string(),
      "loftExtensionBody2": z.string(),
      "loftExtensionBody3": z.string(),
      "commercialHeading": z.string(),
      "commercialBody1": z.string(),
      "commercialBody2": z.string(),
      "commercialBody3": z.string(),
      "tradeHeading": z.string(),
      "tradeBody1": z.string(),
      "tradeItems": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "tradeBody2": z.string(),
      "tempRoofHeading": z.string(),
      "tempRoofBody1": z.string(),
      "tempRoofBody2": z.string(),
      "tempRoofBody3": z.string(),
      "chimneyHeading": z.string(),
      "chimneyBody1": z.string(),
      "chimneyBody2": z.string(),
      "chimneyBody3": z.string(),
      "hireHeading": z.string(),
      "hireBody1": z.string(),
      "hireBody2": z.string(),
      "hireBody3": z.string(),
      "emergencyHeading": z.string(),
      "emergencyBody1": z.string(),
      "emergencyBody2": z.string(),
      "propertyTypesHeading": z.string(),
      "propertyTypesBody1": z.string(),
      "propertyTypes": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "highwaysHeading": z.string(),
      "highwaysBody1": z.string(),
      "highwaysBody2": z.string(),
      "highwaysBody3": z.string(),
      "highwayLinkText": z.string(),
      "highwayLinkUrl": z.string(),
      "howItWorksHeading": z.string(),
      "howItWorksIntro": z.string(),
      "howItWorksSteps": z.array(z.object({
        "id": z.string(),
        "step": z.string(),
        "body": z.string()
      })),
      "credentialsHeading": z.string().optional(),
      "credentialsBody": z.string().optional(),
      "credentials": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })).optional(),
      "whyHeading": z.string(),
      "whyItems": z.array(z.object({
        "id": z.string(),
        "text": z.string()
      })),
      "localAreasHeading": z.string(),
      "localAreasIntro": z.string(),
      "localAreaItems": z.array(z.object({
        "id": z.string(),
        "name": z.string(),
        "body": z.string()
      })),
      "localAreasBody": z.string(),
      "nearbyHeading": z.string(),
      "nearbyLinks": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "href": z.string()
      })),
      "serviceLinksHeading": z.string(),
      "serviceLinks": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "href": z.string(),
        "subtitle": z.string().optional()
      })),
      "ctaHeading": z.string(),
      "ctaBody": z.string(),
      "faqHeading": z.string(),
      "faqs": z.array(z.object({
        "id": z.string(),
        "q": z.string(),
        "a": z.string()
      })),
      "geoSearchHeading": z.string(),
      "geoSearchBody": z.array(z.string()),
      "renewablesHeading": z.string(),
      "renewablesBody1": z.string()
    }),
    scaffolding_in_lambeth: z.object({
      "metaTitle": z.string(),
      "metaDesc": z.string(),
      "h1": z.string(),
      "eyebrow": z.string(),
      "breadcrumb": z.string(),
      "tagline": z.string(),
      "coreAreaHeading": z.string(),
      "coreAreaBody1": z.string(),
      "coreAreaBody2": z.string(),
      "coreAreaBody3": z.string(),
      "domesticHeading": z.string(),
      "domesticBody1": z.string(),
      "domesticBody2": z.string(),
      "domesticServices": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "roofingHeading": z.string(),
      "roofingBody1": z.string(),
      "roofingBody2": z.string(),
      "roofingBody3": z.string(),
      "loftExtensionHeading": z.string(),
      "loftExtensionBody1": z.string(),
      "loftExtensionBody2": z.string(),
      "loftExtensionBody3": z.string(),
      "commercialHeading": z.string(),
      "commercialBody1": z.string(),
      "commercialBody2": z.string(),
      "commercialBody3": z.string(),
      "tradeHeading": z.string(),
      "tradeBody1": z.string(),
      "tradeItems": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "tradeBody2": z.string(),
      "tempRoofHeading": z.string(),
      "tempRoofBody1": z.string(),
      "tempRoofBody2": z.string(),
      "tempRoofBody3": z.string(),
      "chimneyHeading": z.string(),
      "chimneyBody1": z.string(),
      "chimneyBody2": z.string(),
      "chimneyBody3": z.string(),
      "hireHeading": z.string(),
      "hireBody1": z.string(),
      "hireBody2": z.string(),
      "hireBody3": z.string(),
      "emergencyHeading": z.string(),
      "emergencyBody1": z.string(),
      "emergencyBody2": z.string(),
      "propertyTypesHeading": z.string(),
      "propertyTypesBody1": z.string(),
      "propertyTypes": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "highwaysHeading": z.string(),
      "highwaysBody1": z.string(),
      "highwaysBody2": z.string(),
      "highwaysBody3": z.string(),
      "highwayLinkText": z.string(),
      "highwayLinkUrl": z.string(),
      "howItWorksHeading": z.string(),
      "howItWorksIntro": z.string(),
      "howItWorksSteps": z.array(z.object({
        "id": z.string(),
        "step": z.string(),
        "body": z.string()
      })),
      "credentialsHeading": z.string(),
      "credentialsBody": z.string(),
      "credentials": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "whyHeading": z.string(),
      "whyItems": z.array(z.object({
        "id": z.string(),
        "text": z.string()
      })),
      "localAreasHeading": z.string(),
      "localAreasIntro": z.string(),
      "localAreaItems": z.array(z.object({
        "id": z.string(),
        "name": z.string(),
        "description": z.string()
      })),
      "localAreasBody": z.string(),
      "nearbyHeading": z.string(),
      "nearbyLinks": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "href": z.string()
      })),
      "serviceLinksHeading": z.string(),
      "serviceLinks": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "href": z.string(),
        "subtitle": z.string().optional()
      })),
      "ctaHeading": z.string(),
      "ctaBody": z.string(),
      "faqHeading": z.string(),
      "faqs": z.array(z.object({
        "id": z.string(),
        "q": z.string(),
        "a": z.string()
      })),
      "geoSearchHeading": z.string(),
      "geoSearchBody": z.array(z.string()),
      "renewablesHeading": z.string(),
      "renewablesBody1": z.string()
    }),
    scaffolding_in_bexleyheath: z.object({
      "metaTitle": z.string(),
      "metaDesc": z.string(),
      "h1": z.string(),
      "eyebrow": z.string(),
      "breadcrumb": z.string(),
      "tagline": z.string(),
      "coreAreaHeading": z.string(),
      "coreAreaBody1": z.string(),
      "coreAreaBody2": z.string(),
      "coreAreaBody3": z.string(),
      "domesticHeading": z.string(),
      "domesticBody1": z.string(),
      "domesticBody2": z.string(),
      "domesticServices": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "roofingHeading": z.string(),
      "roofingBody1": z.string(),
      "roofingBody2": z.string(),
      "roofingBody3": z.string(),
      "loftExtensionHeading": z.string(),
      "loftExtensionBody1": z.string(),
      "loftExtensionBody2": z.string(),
      "loftExtensionBody3": z.string(),
      "commercialHeading": z.string(),
      "commercialBody1": z.string(),
      "commercialBody2": z.string(),
      "commercialBody3": z.string(),
      "tradeHeading": z.string(),
      "tradeBody1": z.string(),
      "tradeItems": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "tradeBody2": z.string(),
      "tempRoofHeading": z.string(),
      "tempRoofBody1": z.string(),
      "tempRoofBody2": z.string(),
      "tempRoofBody3": z.string(),
      "chimneyHeading": z.string(),
      "chimneyBody1": z.string(),
      "chimneyBody2": z.string(),
      "chimneyBody3": z.string(),
      "hireHeading": z.string(),
      "hireBody1": z.string(),
      "hireBody2": z.string(),
      "hireBody3": z.string(),
      "emergencyHeading": z.string(),
      "emergencyBody1": z.string(),
      "emergencyBody2": z.string(),
      "propertyTypesHeading": z.string(),
      "propertyTypesBody1": z.string(),
      "propertyTypes": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "highwaysHeading": z.string(),
      "highwaysBody1": z.string(),
      "highwaysBody2": z.string(),
      "highwaysBody3": z.string(),
      "highwayLinkText": z.string(),
      "highwayLinkUrl": z.string(),
      "howItWorksHeading": z.string(),
      "howItWorksIntro": z.string(),
      "howItWorksSteps": z.array(z.object({
        "id": z.string(),
        "step": z.string(),
        "body": z.string()
      })),
      "credentialsHeading": z.string(),
      "credentialsBody": z.string(),
      "credentials": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "whyHeading": z.string(),
      "whyItems": z.array(z.object({
        "id": z.string(),
        "text": z.string()
      })),
      "localAreasHeading": z.string(),
      "localAreasIntro": z.string(),
      "localAreaItems": z.array(z.object({
        "id": z.string(),
        "name": z.string(),
        "description": z.string()
      })),
      "localAreasBody": z.string(),
      "nearbyHeading": z.string(),
      "nearbyLinks": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "href": z.string()
      })),
      "serviceLinksHeading": z.string(),
      "serviceLinks": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "href": z.string(),
        "subtitle": z.string().optional()
      })),
      "ctaHeading": z.string(),
      "ctaBody": z.string(),
      "faqHeading": z.string(),
      "faqs": z.array(z.object({
        "id": z.string(),
        "q": z.string(),
        "a": z.string()
      })),
      "geoSearchHeading": z.string(),
      "geoSearchBody": z.array(z.string()),
      "renewablesHeading": z.string(),
      "renewablesBody1": z.string()
    }),
    scaffolding_in_petts_wood: z.object({
      "metaTitle": z.string(),
      "metaDesc": z.string(),
      "h1": z.string(),
      "eyebrow": z.string(),
      "breadcrumb": z.string(),
      "tagline": z.string(),
      "coreAreaHeading": z.string(),
      "coreAreaBody1": z.string(),
      "coreAreaBody2": z.string(),
      "coreAreaBody3": z.string(),
      "domesticHeading": z.string(),
      "domesticBody1": z.string(),
      "domesticBody2": z.string(),
      "domesticServices": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "roofingHeading": z.string(),
      "roofingBody1": z.string(),
      "roofingBody2": z.string(),
      "roofingBody3": z.string(),
      "loftExtensionHeading": z.string(),
      "loftExtensionBody1": z.string(),
      "loftExtensionBody2": z.string(),
      "loftExtensionBody3": z.string(),
      "commercialHeading": z.string(),
      "commercialBody1": z.string(),
      "commercialBody2": z.string(),
      "commercialBody3": z.string(),
      "tradeHeading": z.string(),
      "tradeBody1": z.string(),
      "tradeItems": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "tradeBody2": z.string(),
      "tempRoofHeading": z.string(),
      "tempRoofBody1": z.string(),
      "tempRoofBody2": z.string(),
      "tempRoofBody3": z.string(),
      "chimneyHeading": z.string(),
      "chimneyBody1": z.string(),
      "chimneyBody2": z.string(),
      "chimneyBody3": z.string(),
      "hireHeading": z.string(),
      "hireBody1": z.string(),
      "hireBody2": z.string(),
      "hireBody3": z.string(),
      "emergencyHeading": z.string(),
      "emergencyBody1": z.string(),
      "emergencyBody2": z.string(),
      "propertyTypesHeading": z.string(),
      "propertyTypesBody1": z.string(),
      "propertyTypes": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "highwaysHeading": z.string(),
      "highwaysBody1": z.string(),
      "highwaysBody2": z.string(),
      "highwaysBody3": z.string(),
      "highwayLinkText": z.string(),
      "highwayLinkUrl": z.string(),
      "howItWorksHeading": z.string(),
      "howItWorksIntro": z.string(),
      "howItWorksSteps": z.array(z.object({
        "id": z.string(),
        "step": z.string(),
        "body": z.string()
      })),
      "credentialsHeading": z.string(),
      "credentialsBody": z.string(),
      "credentials": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "whyHeading": z.string(),
      "whyItems": z.array(z.object({
        "id": z.string(),
        "text": z.string()
      })),
      "localAreasHeading": z.string(),
      "localAreasIntro": z.string(),
      "localAreaItems": z.array(z.object({
        "id": z.string(),
        "name": z.string(),
        "description": z.string()
      })),
      "localAreasBody": z.string(),
      "nearbyHeading": z.string(),
      "nearbyLinks": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "href": z.string()
      })),
      "serviceLinksHeading": z.string(),
      "serviceLinks": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "href": z.string(),
        "subtitle": z.string().optional()
      })),
      "ctaHeading": z.string(),
      "ctaBody": z.string(),
      "faqHeading": z.string(),
      "faqs": z.array(z.object({
        "id": z.string(),
        "q": z.string(),
        "a": z.string()
      })),
      "geoSearchHeading": z.string(),
      "geoSearchBody": z.array(z.string()),
      "renewablesHeading": z.string(),
      "renewablesBody1": z.string()
    }),
    scaffolding_in_westerham: z.object({
      "metaTitle": z.string(),
      "metaDesc": z.string(),
      "h1": z.string(),
      "eyebrow": z.string(),
      "breadcrumb": z.string(),
      "tagline": z.string(),
      "coreAreaHeading": z.string(),
      "coreAreaBody1": z.string(),
      "coreAreaBody2": z.string(),
      "coreAreaBody3": z.string(),
      "domesticHeading": z.string(),
      "domesticBody1": z.string(),
      "domesticBody2": z.string(),
      "domesticServices": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "roofingHeading": z.string(),
      "roofingBody1": z.string(),
      "roofingBody2": z.string(),
      "roofingBody3": z.string(),
      "loftExtensionHeading": z.string(),
      "loftExtensionBody1": z.string(),
      "loftExtensionBody2": z.string(),
      "loftExtensionBody3": z.string(),
      "commercialHeading": z.string(),
      "commercialBody1": z.string(),
      "commercialBody2": z.string(),
      "commercialBody3": z.string(),
      "tradeHeading": z.string(),
      "tradeBody1": z.string(),
      "tradeItems": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "tradeBody2": z.string(),
      "tempRoofHeading": z.string(),
      "tempRoofBody1": z.string(),
      "tempRoofBody2": z.string(),
      "tempRoofBody3": z.string(),
      "chimneyHeading": z.string(),
      "chimneyBody1": z.string(),
      "chimneyBody2": z.string(),
      "chimneyBody3": z.string(),
      "hireHeading": z.string(),
      "hireBody1": z.string(),
      "hireBody2": z.string(),
      "hireBody3": z.string(),
      "emergencyHeading": z.string(),
      "emergencyBody1": z.string(),
      "emergencyBody2": z.string(),
      "propertyTypesHeading": z.string(),
      "propertyTypesBody1": z.string(),
      "propertyTypes": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "highwaysHeading": z.string(),
      "highwaysBody1": z.string(),
      "highwaysBody2": z.string(),
      "highwaysBody3": z.string(),
      "highwayLinkText": z.string(),
      "highwayLinkUrl": z.string(),
      "howItWorksHeading": z.string(),
      "howItWorksIntro": z.string(),
      "howItWorksSteps": z.array(z.object({
        "id": z.string(),
        "step": z.string(),
        "body": z.string()
      })),
      "credentialsHeading": z.string(),
      "credentialsBody": z.string(),
      "credentials": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "whyHeading": z.string(),
      "whyItems": z.array(z.object({
        "id": z.string(),
        "text": z.string()
      })),
      "localAreasHeading": z.string(),
      "localAreasIntro": z.string(),
      "localAreaItems": z.array(z.object({
        "id": z.string(),
        "name": z.string(),
        "description": z.string()
      })),
      "localAreasBody": z.string(),
      "nearbyHeading": z.string(),
      "nearbyLinks": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "href": z.string()
      })),
      "serviceLinksHeading": z.string(),
      "serviceLinks": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "href": z.string(),
        "subtitle": z.string().optional()
      })),
      "ctaHeading": z.string(),
      "ctaBody": z.string(),
      "faqHeading": z.string(),
      "faqs": z.array(z.object({
        "id": z.string(),
        "q": z.string(),
        "a": z.string()
      })),
      "geoSearchHeading": z.string(),
      "geoSearchBody": z.array(z.string()),
      "renewablesHeading": z.string(),
      "renewablesBody1": z.string()
    }),
    scaffolding_in_hextable: z.object({
      "metaTitle": z.string(),
      "metaDesc": z.string(),
      "h1": z.string(),
      "eyebrow": z.string(),
      "breadcrumb": z.string(),
      "tagline": z.string(),
      "coreAreaHeading": z.string(),
      "coreAreaBody1": z.string(),
      "coreAreaBody2": z.string(),
      "coreAreaBody3": z.string(),
      "domesticHeading": z.string(),
      "domesticBody1": z.string(),
      "domesticBody2": z.string(),
      "domesticServices": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "roofingHeading": z.string(),
      "roofingBody1": z.string(),
      "roofingBody2": z.string(),
      "roofingBody3": z.string(),
      "loftExtensionHeading": z.string(),
      "loftExtensionBody1": z.string(),
      "loftExtensionBody2": z.string(),
      "loftExtensionBody3": z.string(),
      "commercialHeading": z.string(),
      "commercialBody1": z.string(),
      "commercialBody2": z.string(),
      "commercialBody3": z.string(),
      "tradeHeading": z.string(),
      "tradeBody1": z.string(),
      "tradeItems": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "tradeBody2": z.string(),
      "tempRoofHeading": z.string(),
      "tempRoofBody1": z.string(),
      "tempRoofBody2": z.string(),
      "tempRoofBody3": z.string(),
      "chimneyHeading": z.string(),
      "chimneyBody1": z.string(),
      "chimneyBody2": z.string(),
      "chimneyBody3": z.string(),
      "hireHeading": z.string(),
      "hireBody1": z.string(),
      "hireBody2": z.string(),
      "hireBody3": z.string(),
      "emergencyHeading": z.string(),
      "emergencyBody1": z.string(),
      "emergencyBody2": z.string(),
      "propertyTypesHeading": z.string(),
      "propertyTypesBody1": z.string(),
      "propertyTypes": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "highwaysHeading": z.string(),
      "highwaysBody1": z.string(),
      "highwaysBody2": z.string(),
      "highwaysBody3": z.string(),
      "highwayLinkText": z.string(),
      "highwayLinkUrl": z.string(),
      "howItWorksHeading": z.string(),
      "howItWorksIntro": z.string(),
      "howItWorksSteps": z.array(z.object({
        "id": z.string(),
        "step": z.string(),
        "body": z.string()
      })),
      "credentialsHeading": z.string(),
      "credentialsBody": z.string(),
      "credentials": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "whyHeading": z.string(),
      "whyItems": z.array(z.object({
        "id": z.string(),
        "text": z.string()
      })),
      "localAreasHeading": z.string(),
      "localAreasIntro": z.string(),
      "localAreaItems": z.array(z.object({
        "id": z.string(),
        "name": z.string(),
        "description": z.string()
      })),
      "localAreasBody": z.string(),
      "nearbyHeading": z.string(),
      "nearbyLinks": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "href": z.string()
      })),
      "serviceLinksHeading": z.string(),
      "serviceLinks": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "href": z.string(),
        "subtitle": z.string().optional()
      })),
      "ctaHeading": z.string(),
      "ctaBody": z.string(),
      "faqHeading": z.string(),
      "faqs": z.array(z.object({
        "id": z.string(),
        "q": z.string(),
        "a": z.string()
      })),
      "geoSearchHeading": z.string(),
      "geoSearchBody": z.array(z.string()),
      "renewablesHeading": z.string(),
      "renewablesBody1": z.string()
    }),
    scaffolding_in_lewisham_borough: z.object({
      "metaTitle": z.string(),
      "metaDesc": z.string(),
      "h1": z.string(),
      "eyebrow": z.string(),
      "breadcrumb": z.string(),
      "tagline": z.string(),
      "coreAreaHeading": z.string(),
      "coreAreaBody1": z.string(),
      "coreAreaBody2": z.string(),
      "coreAreaBody3": z.string(),
      "domesticHeading": z.string(),
      "domesticBody1": z.string(),
      "domesticBody2": z.string(),
      "domesticServices": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "roofingHeading": z.string(),
      "roofingBody1": z.string(),
      "roofingBody2": z.string(),
      "roofingBody3": z.string(),
      "loftExtensionHeading": z.string(),
      "loftExtensionBody1": z.string(),
      "loftExtensionBody2": z.string(),
      "loftExtensionBody3": z.string(),
      "commercialHeading": z.string(),
      "commercialBody1": z.string(),
      "commercialBody2": z.string(),
      "commercialBody3": z.string(),
      "tradeHeading": z.string(),
      "tradeBody1": z.string(),
      "tradeItems": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "tradeBody2": z.string(),
      "tempRoofHeading": z.string(),
      "tempRoofBody1": z.string(),
      "tempRoofBody2": z.string(),
      "tempRoofBody3": z.string(),
      "chimneyHeading": z.string(),
      "chimneyBody1": z.string(),
      "chimneyBody2": z.string(),
      "chimneyBody3": z.string(),
      "hireHeading": z.string(),
      "hireBody1": z.string(),
      "hireBody2": z.string(),
      "hireBody3": z.string(),
      "emergencyHeading": z.string(),
      "emergencyBody1": z.string(),
      "emergencyBody2": z.string(),
      "propertyTypesHeading": z.string(),
      "propertyTypesBody1": z.string(),
      "propertyTypes": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "highwaysHeading": z.string(),
      "highwaysBody1": z.string(),
      "highwaysBody2": z.string(),
      "highwaysBody3": z.string(),
      "highwayLinkText": z.string(),
      "highwayLinkUrl": z.string(),
      "howItWorksHeading": z.string(),
      "howItWorksIntro": z.string(),
      "howItWorksSteps": z.array(z.object({
        "id": z.string(),
        "step": z.string(),
        "body": z.string()
      })),
      "credentialsHeading": z.string(),
      "credentialsBody": z.string(),
      "credentials": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "whyHeading": z.string(),
      "whyItems": z.array(z.object({
        "id": z.string(),
        "text": z.string()
      })),
      "localAreasHeading": z.string(),
      "localAreasIntro": z.string(),
      "localAreaItems": z.array(z.object({
        "id": z.string(),
        "name": z.string(),
        "body": z.string(),
        "href": z.string().optional()
      })),
      "localAreasBody": z.string(),
      "nearbyHeading": z.string(),
      "nearbyLinks": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "href": z.string()
      })),
      "serviceLinksHeading": z.string(),
      "serviceLinks": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "href": z.string(),
        "subtitle": z.string().optional()
      })),
      "ctaHeading": z.string(),
      "ctaBody": z.string(),
      "faqHeading": z.string(),
      "faqs": z.array(z.object({
        "id": z.string(),
        "q": z.string(),
        "a": z.string()
      })),
      "geoSearchHeading": z.string(),
      "geoSearchBody": z.array(z.string()),
      "renewablesHeading": z.string(),
      "renewablesBody1": z.string()
    }),
    scaffolding_central_london: z.object({
      "metaTitle": z.string(),
      "metaDesc": z.string(),
      "slug": z.string(),
      "breadcrumb": z.string(),
      "eyebrow": z.string(),
      "h1": z.string(),
      "tagline": z.string(),
      "s1Heading": z.string(),
      "s1Body1": z.string(),
      "s1Body2": z.string(),
      "s2Heading": z.string(),
      "s2CommercialHeading": z.string(),
      "s2CommercialBody1": z.string(),
      "s2CommercialBody2": z.string(),
      "s2HeritageHeading": z.string(),
      "s2HeritageBody1": z.string(),
      "s2HeritageBody2": z.string(),
      "s2ResidentialHeading": z.string(),
      "s2ResidentialBody1": z.string(),
      "s2ResidentialBody2": z.string(),
      "s3Heading": z.string(),
      "s3Body1": z.string(),
      "s3Body2": z.string(),
      "s3Body3": z.string(),
      "s4Heading": z.string(),
      "s4Body1": z.string(),
      "s4Body2": z.string(),
      "s4Body3": z.string(),
      "s5Heading": z.string(),
      "s5Intro": z.string(),
      "s5Areas": z.array(z.object({
        "id": z.string(),
        "name": z.string(),
        "note": z.string(),
        "href": z.string()
      })),
      "s6Heading": z.string(),
      "s6Body": z.string(),
      "s7Heading": z.string(),
      "s7Body": z.string(),
      "faqHeading": z.string(),
      "faqs": z.array(z.object({
        "id": z.string(),
        "q": z.string(),
        "a": z.string()
      }))
    }),
    scaffolding_in_westminster: z.object({
      "metaTitle": z.string(),
      "metaDesc": z.string(),
      "h1": z.string(),
      "eyebrow": z.string(),
      "breadcrumb": z.string(),
      "tagline": z.string(),
      "coreAreaHeading": z.string(),
      "coreAreaBody1": z.string(),
      "coreAreaBody2": z.string(),
      "coreAreaBody3": z.string(),
      "domesticHeading": z.string(),
      "domesticBody1": z.string(),
      "domesticBody2": z.string(),
      "domesticServices": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "roofingHeading": z.string(),
      "roofingBody1": z.string(),
      "roofingBody2": z.string(),
      "roofingBody3": z.string(),
      "loftExtensionHeading": z.string(),
      "loftExtensionBody1": z.string(),
      "loftExtensionBody2": z.string(),
      "loftExtensionBody3": z.string(),
      "commercialHeading": z.string(),
      "commercialBody1": z.string(),
      "commercialBody2": z.string(),
      "commercialBody3": z.string(),
      "tradeHeading": z.string(),
      "tradeBody1": z.string(),
      "tradeItems": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "tradeBody2": z.string(),
      "tempRoofHeading": z.string(),
      "tempRoofBody1": z.string(),
      "tempRoofBody2": z.string(),
      "tempRoofBody3": z.string(),
      "chimneyHeading": z.string(),
      "chimneyBody1": z.string(),
      "chimneyBody2": z.string(),
      "chimneyBody3": z.string(),
      "hireHeading": z.string(),
      "hireBody1": z.string(),
      "hireBody2": z.string(),
      "hireBody3": z.string(),
      "emergencyHeading": z.string(),
      "emergencyBody1": z.string(),
      "emergencyBody2": z.string(),
      "propertyTypesHeading": z.string(),
      "propertyTypesBody1": z.string(),
      "propertyTypes": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "highwaysHeading": z.string(),
      "highwaysBody1": z.string(),
      "highwaysBody2": z.string(),
      "highwaysBody3": z.string(),
      "highwayLinkText": z.string(),
      "highwayLinkUrl": z.string(),
      "howItWorksHeading": z.string(),
      "howItWorksIntro": z.string(),
      "howItWorksSteps": z.array(z.object({
        "id": z.string(),
        "step": z.string(),
        "body": z.string()
      })),
      "whyHeading": z.string(),
      "whyItems": z.array(z.object({
        "id": z.string(),
        "text": z.string()
      })),
      "localAreasHeading": z.string(),
      "localAreasIntro": z.string(),
      "localAreaItems": z.array(z.object({
        "id": z.string(),
        "name": z.string(),
        "body": z.string()
      })),
      "localAreasBody": z.string(),
      "nearbyHeading": z.string(),
      "nearbyLinks": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "href": z.string()
      })),
      "serviceLinksHeading": z.string(),
      "serviceLinks": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "href": z.string(),
        "subtitle": z.string().optional()
      })),
      "ctaHeading": z.string(),
      "ctaBody": z.string(),
      "faqHeading": z.string(),
      "faqs": z.array(z.object({
        "id": z.string(),
        "q": z.string(),
        "a": z.string()
      })),
      "geoSearchHeading": z.string(),
      "geoSearchBody": z.array(z.string()),
      "renewablesHeading": z.string(),
      "renewablesBody1": z.string()
    }),
    scaffolding_in_kensington: z.object({
      "metaTitle": z.string(),
      "metaDesc": z.string(),
      "h1": z.string(),
      "eyebrow": z.string(),
      "breadcrumb": z.string(),
      "tagline": z.string(),
      "coreAreaHeading": z.string(),
      "coreAreaBody1": z.string(),
      "coreAreaBody2": z.string(),
      "coreAreaBody3": z.string(),
      "domesticHeading": z.string(),
      "domesticBody1": z.string(),
      "domesticBody2": z.string(),
      "domesticServices": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "roofingHeading": z.string(),
      "roofingBody1": z.string(),
      "roofingBody2": z.string(),
      "roofingBody3": z.string(),
      "loftExtensionHeading": z.string(),
      "loftExtensionBody1": z.string(),
      "loftExtensionBody2": z.string(),
      "loftExtensionBody3": z.string(),
      "commercialHeading": z.string(),
      "commercialBody1": z.string(),
      "commercialBody2": z.string(),
      "commercialBody3": z.string(),
      "tradeHeading": z.string(),
      "tradeBody1": z.string(),
      "tradeItems": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "tradeBody2": z.string(),
      "tempRoofHeading": z.string(),
      "tempRoofBody1": z.string(),
      "tempRoofBody2": z.string(),
      "tempRoofBody3": z.string(),
      "propertyTypes": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "credentials": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "whyHeading": z.string(),
      "whyItems": z.array(z.object({
        "id": z.string(),
        "text": z.string()
      })),
      "howItWorksSteps": z.array(z.object({
        "id": z.string(),
        "step": z.string(),
        "body": z.string()
      })),
      "localAreasHeading": z.string(),
      "localAreasIntro": z.string(),
      "localAreaItems": z.array(z.object({
        "id": z.string(),
        "name": z.string(),
        "body": z.string()
      })),
      "localAreasBody": z.string(),
      "nearbyHeading": z.string(),
      "nearbyLinks": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "href": z.string()
      })),
      "serviceLinksHeading": z.string(),
      "serviceLinks": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "href": z.string(),
        "subtitle": z.string().optional()
      })),
      "ctaHeading": z.string(),
      "ctaBody": z.string(),
      "faqHeading": z.string(),
      "faqs": z.array(z.object({
        "id": z.string(),
        "q": z.string(),
        "a": z.string()
      })),
      "geoSearchHeading": z.string(),
      "geoSearchBody": z.array(z.string()),
      "renewablesHeading": z.string(),
      "renewablesBody1": z.string(),
      "highwaysHeading": z.string().optional(),
      "highwaysBody1": z.string().optional(),
      "highwaysBody2": z.string().optional(),
      "highwaysBody3": z.string().optional(),
      "highwayLinkText": z.string().optional(),
      "highwayLinkUrl": z.string().optional()
    }),
    scaffolding_in_chelsea: z.object({
      "metaTitle": z.string(),
      "metaDesc": z.string(),
      "h1": z.string(),
      "eyebrow": z.string(),
      "breadcrumb": z.string(),
      "tagline": z.string(),
      "coreAreaHeading": z.string(),
      "coreAreaBody1": z.string(),
      "coreAreaBody2": z.string(),
      "coreAreaBody3": z.string(),
      "domesticHeading": z.string(),
      "domesticBody1": z.string(),
      "domesticBody2": z.string(),
      "domesticServices": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "roofingHeading": z.string(),
      "roofingBody1": z.string(),
      "roofingBody2": z.string(),
      "roofingBody3": z.string(),
      "loftExtensionHeading": z.string(),
      "loftExtensionBody1": z.string(),
      "loftExtensionBody2": z.string(),
      "loftExtensionBody3": z.string(),
      "commercialHeading": z.string(),
      "commercialBody1": z.string(),
      "commercialBody2": z.string(),
      "commercialBody3": z.string(),
      "tradeHeading": z.string(),
      "tradeBody1": z.string(),
      "tradeItems": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "tradeBody2": z.string(),
      "tempRoofHeading": z.string(),
      "tempRoofBody1": z.string(),
      "tempRoofBody2": z.string(),
      "tempRoofBody3": z.string(),
      "propertyTypes": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "credentials": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "whyHeading": z.string(),
      "whyItems": z.array(z.object({
        "id": z.string(),
        "text": z.string()
      })),
      "howItWorksHeading": z.string(),
      "howItWorksIntro": z.string(),
      "howItWorksSteps": z.array(z.object({
        "id": z.string(),
        "step": z.string(),
        "body": z.string()
      })),
      "localAreasHeading": z.string(),
      "localAreasIntro": z.string(),
      "localAreaItems": z.array(z.object({
        "id": z.string(),
        "name": z.string(),
        "body": z.string()
      })),
      "localAreasBody": z.string(),
      "nearbyHeading": z.string(),
      "nearbyLinks": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "href": z.string()
      })),
      "serviceLinksHeading": z.string(),
      "serviceLinks": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "href": z.string(),
        "subtitle": z.string().optional()
      })),
      "ctaHeading": z.string(),
      "ctaBody": z.string(),
      "faqHeading": z.string(),
      "faqs": z.array(z.object({
        "id": z.string(),
        "q": z.string(),
        "a": z.string()
      })),
      "geoSearchHeading": z.string(),
      "geoSearchBody": z.array(z.string()),
      "renewablesHeading": z.string(),
      "renewablesBody1": z.string(),
      "highwaysHeading": z.string(),
      "highwaysBody1": z.string(),
      "highwaysBody2": z.string(),
      "highwaysBody3": z.string(),
      "highwayLinkText": z.string(),
      "highwayLinkUrl": z.string()
    }),
    scaffolding_in_fulham: z.object({
      "metaTitle": z.string(),
      "metaDesc": z.string(),
      "h1": z.string(),
      "eyebrow": z.string(),
      "breadcrumb": z.string(),
      "tagline": z.string(),
      "coreAreaHeading": z.string(),
      "coreAreaBody1": z.string(),
      "coreAreaBody2": z.string(),
      "coreAreaBody3": z.string(),
      "domesticHeading": z.string(),
      "domesticBody1": z.string(),
      "domesticBody2": z.string(),
      "domesticServices": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "roofingHeading": z.string(),
      "roofingBody1": z.string(),
      "roofingBody2": z.string(),
      "roofingBody3": z.string(),
      "loftExtensionHeading": z.string(),
      "loftExtensionBody1": z.string(),
      "loftExtensionBody2": z.string(),
      "loftExtensionBody3": z.string(),
      "commercialHeading": z.string(),
      "commercialBody1": z.string(),
      "commercialBody2": z.string(),
      "commercialBody3": z.string(),
      "tradeHeading": z.string(),
      "tradeBody1": z.string(),
      "tradeItems": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "tradeBody2": z.string(),
      "tempRoofHeading": z.string(),
      "tempRoofBody1": z.string(),
      "tempRoofBody2": z.string(),
      "tempRoofBody3": z.string(),
      "chimneyHeading": z.string().optional(),
      "chimneyBody1": z.string().optional(),
      "chimneyBody2": z.string().optional(),
      "chimneyBody3": z.string().optional(),
      "hireHeading": z.string().optional(),
      "hireBody1": z.string().optional(),
      "hireBody2": z.string().optional(),
      "hireBody3": z.string().optional(),
      "emergencyHeading": z.string().optional(),
      "emergencyBody1": z.string().optional(),
      "emergencyBody2": z.string().optional(),
      "propertyTypesHeading": z.string().optional(),
      "propertyTypesBody1": z.string().optional(),
      "propertyTypes": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "credentialsHeading": z.string().optional(),
      "credentialsBody": z.string().optional(),
      "credentials": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "whyHeading": z.string(),
      "whyItems": z.array(z.object({
        "id": z.string(),
        "text": z.string()
      })),
      "howItWorksHeading": z.string(),
      "howItWorksIntro": z.string(),
      "howItWorksSteps": z.array(z.object({
        "id": z.string(),
        "step": z.string(),
        "body": z.string()
      })),
      "localAreasHeading": z.string(),
      "localAreasIntro": z.string(),
      "localAreaItems": z.array(z.object({
        "id": z.string(),
        "name": z.string(),
        "body": z.string()
      })),
      "localAreasBody": z.string(),
      "nearbyHeading": z.string(),
      "nearbyLinks": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "href": z.string()
      })),
      "serviceLinksHeading": z.string(),
      "serviceLinks": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "href": z.string(),
        "subtitle": z.string().optional()
      })),
      "ctaHeading": z.string(),
      "ctaBody": z.string(),
      "faqHeading": z.string(),
      "faqs": z.array(z.object({
        "id": z.string(),
        "q": z.string(),
        "a": z.string()
      })),
      "geoSearchHeading": z.string(),
      "geoSearchBody": z.array(z.string()),
      "renewablesHeading": z.string(),
      "renewablesBody1": z.string(),
      "highwaysHeading": z.string(),
      "highwaysBody1": z.string(),
      "highwaysBody2": z.string(),
      "highwaysBody3": z.string(),
      "highwayLinkText": z.string(),
      "highwayLinkUrl": z.string()
    }),
    scaffolding_in_camden: z.object({
      "metaTitle": z.string(),
      "metaDesc": z.string(),
      "h1": z.string(),
      "eyebrow": z.string(),
      "breadcrumb": z.string(),
      "tagline": z.string(),
      "coreAreaHeading": z.string(),
      "coreAreaBody1": z.string(),
      "coreAreaBody2": z.string(),
      "coreAreaBody3": z.string(),
      "domesticHeading": z.string(),
      "domesticBody1": z.string(),
      "domesticBody2": z.string(),
      "domesticServices": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "roofingHeading": z.string(),
      "roofingBody1": z.string(),
      "roofingBody2": z.string(),
      "roofingBody3": z.string(),
      "loftExtensionHeading": z.string(),
      "loftExtensionBody1": z.string(),
      "loftExtensionBody2": z.string(),
      "loftExtensionBody3": z.string(),
      "commercialHeading": z.string(),
      "commercialBody1": z.string(),
      "commercialBody2": z.string(),
      "commercialBody3": z.string(),
      "tradeHeading": z.string(),
      "tradeBody1": z.string(),
      "tradeItems": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "tradeBody2": z.string(),
      "tempRoofHeading": z.string(),
      "tempRoofBody1": z.string(),
      "tempRoofBody2": z.string(),
      "tempRoofBody3": z.string(),
      "propertyTypes": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "credentials": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "whyHeading": z.string(),
      "whyItems": z.array(z.object({
        "id": z.string(),
        "text": z.string()
      })),
      "howItWorksSteps": z.array(z.object({
        "id": z.string(),
        "step": z.string(),
        "body": z.string()
      })),
      "localAreasHeading": z.string(),
      "localAreasIntro": z.string(),
      "localAreaItems": z.array(z.object({
        "id": z.string(),
        "name": z.string(),
        "body": z.string()
      })),
      "localAreasBody": z.string(),
      "nearbyHeading": z.string(),
      "nearbyLinks": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "href": z.string()
      })),
      "serviceLinksHeading": z.string(),
      "serviceLinks": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "href": z.string(),
        "subtitle": z.string().optional()
      })),
      "ctaHeading": z.string(),
      "ctaBody": z.string(),
      "faqHeading": z.string(),
      "faqs": z.array(z.object({
        "id": z.string(),
        "q": z.string(),
        "a": z.string()
      })),
      "geoSearchHeading": z.string(),
      "geoSearchBody": z.array(z.string()),
      "renewablesHeading": z.string(),
      "renewablesBody1": z.string()
    }),
    scaffolding_in_islington: z.object({
      "metaTitle": z.string(),
      "metaDesc": z.string(),
      "h1": z.string(),
      "eyebrow": z.string(),
      "breadcrumb": z.string(),
      "tagline": z.string(),
      "coreAreaHeading": z.string(),
      "coreAreaBody1": z.string(),
      "coreAreaBody2": z.string(),
      "coreAreaBody3": z.string(),
      "domesticHeading": z.string(),
      "domesticBody1": z.string(),
      "domesticBody2": z.string(),
      "domesticServices": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "roofingHeading": z.string(),
      "roofingBody1": z.string(),
      "roofingBody2": z.string(),
      "roofingBody3": z.string(),
      "loftExtensionHeading": z.string(),
      "loftExtensionBody1": z.string(),
      "loftExtensionBody2": z.string(),
      "loftExtensionBody3": z.string(),
      "commercialHeading": z.string(),
      "commercialBody1": z.string(),
      "commercialBody2": z.string(),
      "commercialBody3": z.string(),
      "tradeHeading": z.string(),
      "tradeBody1": z.string(),
      "tradeItems": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "tradeBody2": z.string(),
      "tempRoofHeading": z.string(),
      "tempRoofBody1": z.string(),
      "tempRoofBody2": z.string(),
      "tempRoofBody3": z.string(),
      "propertyTypes": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "credentials": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "whyHeading": z.string(),
      "whyItems": z.array(z.object({
        "id": z.string(),
        "text": z.string()
      })),
      "howItWorksSteps": z.array(z.object({
        "id": z.string(),
        "step": z.string(),
        "body": z.string()
      })),
      "localAreasHeading": z.string(),
      "localAreasIntro": z.string(),
      "localAreaItems": z.array(z.object({
        "id": z.string(),
        "name": z.string(),
        "body": z.string()
      })),
      "localAreasBody": z.string(),
      "nearbyHeading": z.string(),
      "nearbyLinks": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "href": z.string()
      })),
      "serviceLinksHeading": z.string(),
      "serviceLinks": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "href": z.string(),
        "subtitle": z.string().optional()
      })),
      "ctaHeading": z.string(),
      "ctaBody": z.string(),
      "faqHeading": z.string(),
      "faqs": z.array(z.object({
        "id": z.string(),
        "q": z.string(),
        "a": z.string()
      })),
      "geoSearchHeading": z.string(),
      "geoSearchBody": z.array(z.string()),
      "renewablesHeading": z.string(),
      "renewablesBody1": z.string()
    }),
    church_scaffolding: z.object({
      "metaTitle": z.string(),
      "metaDesc": z.string(),
      "breadcrumb": z.string(),
      "h1": z.string(),
      "eyebrow": z.string(),
      "tagline": z.string(),
      "introHeading": z.string(),
      "introParagraphs": z.array(z.string()),
      "challengesHeading": z.string(),
      "challengesBody1": z.string(),
      "challengesBody2": z.string(),
      "challengesItems": z.array(z.object({
        "id": z.string(),
        "text": z.string()
      })),
      "workTypesHeading": z.string(),
      "workTypes": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "listedBuildingHeading": z.string(),
      "listedBuildingBody1": z.string(),
      "listedBuildingBody2": z.string(),
      "listedBuildingItems": z.array(z.object({
        "id": z.string(),
        "text": z.string()
      })),
      "pricingHeading": z.string(),
      "pricingBody": z.string(),
      "pricingFactors": z.array(z.object({
        "id": z.string(),
        "text": z.string()
      })),
      "pricingCta": z.string(),
      "areasHeading": z.string(),
      "areasBody": z.string(),
      "areaLinks": z.array(z.object({
        "id": z.string(),
        "href": z.string(),
        "label": z.string()
      })),
      "relatedServices": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "href": z.string()
      })),
      "faqs": z.array(z.object({
        "id": z.string(),
        "q": z.string(),
        "a": z.string()
      }))
    }),
    sector_clients: z.object({
      "metaTitle": z.string(),
      "metaDesc": z.string(),
      "breadcrumb": z.string(),
      "heroHeading": z.string(),
      "heroSubheading": z.string(),
      "introHeading": z.string(),
      "introBody": z.string(),
      "sectors": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "href": z.string(),
        "desc": z.string().default(""),
        "icon": z.string()
      })),
      "trustPoints": z.array(z.object({
        "id": z.string(),
        "text": z.string()
      })),
      "ctaHeading": z.string(),
      "ctaBody": z.string()
    }),
    scaffolding_in_knightsbridge: z.object({
      "metaTitle": z.string(),
      "metaDesc": z.string(),
      "h1": z.string(),
      "eyebrow": z.string(),
      "breadcrumb": z.string(),
      "tagline": z.string(),
      "coreAreaHeading": z.string(),
      "coreAreaBody1": z.string(),
      "coreAreaBody2": z.string(),
      "coreAreaBody3": z.string(),
      "domesticHeading": z.string(),
      "domesticBody1": z.string(),
      "domesticBody2": z.string(),
      "domesticServices": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "roofingHeading": z.string(),
      "roofingBody1": z.string(),
      "roofingBody2": z.string(),
      "roofingBody3": z.string(),
      "loftExtensionHeading": z.string(),
      "loftExtensionBody1": z.string(),
      "loftExtensionBody2": z.string(),
      "loftExtensionBody3": z.string(),
      "commercialHeading": z.string(),
      "commercialBody1": z.string(),
      "commercialBody2": z.string(),
      "commercialBody3": z.string(),
      "tradeHeading": z.string(),
      "tradeBody1": z.string(),
      "tradeItems": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "tradeBody2": z.string(),
      "tempRoofHeading": z.string(),
      "tempRoofBody1": z.string(),
      "tempRoofBody2": z.string(),
      "tempRoofBody3": z.string(),
      "chimneyHeading": z.string(),
      "chimneyBody1": z.string(),
      "chimneyBody2": z.string(),
      "chimneyBody3": z.string(),
      "hireHeading": z.string(),
      "hireBody1": z.string(),
      "hireBody2": z.string(),
      "hireBody3": z.string(),
      "emergencyHeading": z.string(),
      "emergencyBody1": z.string(),
      "emergencyBody2": z.string(),
      "propertyTypesHeading": z.string(),
      "propertyTypesBody1": z.string(),
      "propertyTypes": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "highwaysHeading": z.string(),
      "highwaysBody1": z.string(),
      "highwaysBody2": z.string(),
      "highwaysBody3": z.string(),
      "highwayLinkText": z.string(),
      "highwayLinkUrl": z.string(),
      "howItWorksHeading": z.string(),
      "howItWorksIntro": z.string(),
      "howItWorksSteps": z.array(z.object({
        "id": z.string(),
        "step": z.string(),
        "body": z.string()
      })),
      "whyHeading": z.string(),
      "whyItems": z.array(z.object({
        "id": z.string(),
        "text": z.string()
      })),
      "localAreasHeading": z.string(),
      "localAreasIntro": z.string(),
      "localAreaItems": z.array(z.object({
        "id": z.string(),
        "name": z.string(),
        "body": z.string()
      })),
      "localAreasBody": z.string(),
      "nearbyHeading": z.string(),
      "nearbyLinks": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "href": z.string()
      })),
      "serviceLinksHeading": z.string(),
      "serviceLinks": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "href": z.string(),
        "subtitle": z.string().optional()
      })),
      "ctaHeading": z.string(),
      "ctaBody": z.string(),
      "faqHeading": z.string(),
      "faqs": z.array(z.object({
        "id": z.string(),
        "q": z.string(),
        "a": z.string()
      })),
      "geoSearchHeading": z.string(),
      "geoSearchBody": z.array(z.string()),
      "renewablesHeading": z.string(),
      "renewablesBody1": z.string(),
      "credentials": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      }))
    }),
    scaffolding_in_marylebone: z.object({
      "metaTitle": z.string(),
      "metaDesc": z.string(),
      "h1": z.string(),
      "eyebrow": z.string(),
      "breadcrumb": z.string(),
      "tagline": z.string(),
      "coreAreaHeading": z.string(),
      "coreAreaBody1": z.string(),
      "coreAreaBody2": z.string(),
      "coreAreaBody3": z.string(),
      "domesticHeading": z.string(),
      "domesticBody1": z.string(),
      "domesticBody2": z.string(),
      "domesticServices": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "roofingHeading": z.string(),
      "roofingBody1": z.string(),
      "roofingBody2": z.string(),
      "roofingBody3": z.string(),
      "loftExtensionHeading": z.string(),
      "loftExtensionBody1": z.string(),
      "loftExtensionBody2": z.string(),
      "loftExtensionBody3": z.string(),
      "commercialHeading": z.string(),
      "commercialBody1": z.string(),
      "commercialBody2": z.string(),
      "commercialBody3": z.string(),
      "tradeHeading": z.string(),
      "tradeBody1": z.string(),
      "tradeItems": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "tradeBody2": z.string(),
      "tempRoofHeading": z.string(),
      "tempRoofBody1": z.string(),
      "tempRoofBody2": z.string(),
      "tempRoofBody3": z.string(),
      "chimneyHeading": z.string(),
      "chimneyBody1": z.string(),
      "chimneyBody2": z.string(),
      "chimneyBody3": z.string(),
      "hireHeading": z.string(),
      "hireBody1": z.string(),
      "hireBody2": z.string(),
      "hireBody3": z.string(),
      "emergencyHeading": z.string(),
      "emergencyBody1": z.string(),
      "emergencyBody2": z.string(),
      "propertyTypesHeading": z.string(),
      "propertyTypesBody1": z.string(),
      "propertyTypes": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "highwaysHeading": z.string(),
      "highwaysBody1": z.string(),
      "highwaysBody2": z.string(),
      "highwaysBody3": z.string(),
      "highwayLinkText": z.string(),
      "highwayLinkUrl": z.string(),
      "howItWorksHeading": z.string(),
      "howItWorksIntro": z.string(),
      "howItWorksSteps": z.array(z.object({
        "id": z.string(),
        "step": z.string(),
        "body": z.string()
      })),
      "whyHeading": z.string(),
      "whyItems": z.array(z.object({
        "id": z.string(),
        "text": z.string()
      })),
      "localAreasHeading": z.string(),
      "localAreasIntro": z.string(),
      "localAreaItems": z.array(z.object({
        "id": z.string(),
        "name": z.string(),
        "body": z.string()
      })),
      "localAreasBody": z.string(),
      "nearbyHeading": z.string(),
      "nearbyLinks": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "href": z.string()
      })),
      "serviceLinksHeading": z.string(),
      "serviceLinks": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "href": z.string(),
        "subtitle": z.string().optional()
      })),
      "ctaHeading": z.string(),
      "ctaBody": z.string(),
      "faqHeading": z.string(),
      "faqs": z.array(z.object({
        "id": z.string(),
        "q": z.string(),
        "a": z.string()
      })),
      "geoSearchHeading": z.string(),
      "geoSearchBody": z.array(z.string()),
      "renewablesHeading": z.string(),
      "renewablesBody1": z.string(),
      "credentials": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      }))
    }),
    scaffolding_in_paddington: z.object({
      "metaTitle": z.string(),
      "metaDesc": z.string(),
      "h1": z.string(),
      "eyebrow": z.string(),
      "breadcrumb": z.string(),
      "tagline": z.string(),
      "coreAreaHeading": z.string(),
      "coreAreaBody1": z.string(),
      "coreAreaBody2": z.string(),
      "coreAreaBody3": z.string(),
      "domesticHeading": z.string(),
      "domesticBody1": z.string(),
      "domesticBody2": z.string(),
      "domesticServices": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "roofingHeading": z.string(),
      "roofingBody1": z.string(),
      "roofingBody2": z.string(),
      "roofingBody3": z.string(),
      "loftExtensionHeading": z.string(),
      "loftExtensionBody1": z.string(),
      "loftExtensionBody2": z.string(),
      "loftExtensionBody3": z.string(),
      "commercialHeading": z.string(),
      "commercialBody1": z.string(),
      "commercialBody2": z.string(),
      "commercialBody3": z.string(),
      "tradeHeading": z.string(),
      "tradeBody1": z.string(),
      "tradeItems": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "tradeBody2": z.string(),
      "tempRoofHeading": z.string(),
      "tempRoofBody1": z.string(),
      "tempRoofBody2": z.string(),
      "tempRoofBody3": z.string(),
      "chimneyHeading": z.string(),
      "chimneyBody1": z.string(),
      "chimneyBody2": z.string(),
      "chimneyBody3": z.string(),
      "hireHeading": z.string(),
      "hireBody1": z.string(),
      "hireBody2": z.string(),
      "hireBody3": z.string(),
      "emergencyHeading": z.string(),
      "emergencyBody1": z.string(),
      "emergencyBody2": z.string(),
      "propertyTypesHeading": z.string(),
      "propertyTypesBody1": z.string(),
      "propertyTypes": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "highwaysHeading": z.string(),
      "highwaysBody1": z.string(),
      "highwaysBody2": z.string(),
      "highwaysBody3": z.string(),
      "highwayLinkText": z.string(),
      "highwayLinkUrl": z.string(),
      "howItWorksHeading": z.string(),
      "howItWorksIntro": z.string(),
      "howItWorksSteps": z.array(z.object({
        "id": z.string(),
        "step": z.string(),
        "body": z.string()
      })),
      "whyHeading": z.string(),
      "whyItems": z.array(z.object({
        "id": z.string(),
        "text": z.string()
      })),
      "localAreasHeading": z.string(),
      "localAreasIntro": z.string(),
      "localAreaItems": z.array(z.object({
        "id": z.string(),
        "name": z.string(),
        "body": z.string()
      })),
      "localAreasBody": z.string(),
      "nearbyHeading": z.string(),
      "nearbyLinks": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "href": z.string()
      })),
      "serviceLinksHeading": z.string(),
      "serviceLinks": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "href": z.string(),
        "subtitle": z.string().optional()
      })),
      "ctaHeading": z.string(),
      "ctaBody": z.string(),
      "faqHeading": z.string(),
      "faqs": z.array(z.object({
        "id": z.string(),
        "q": z.string(),
        "a": z.string()
      })),
      "geoSearchHeading": z.string(),
      "geoSearchBody": z.array(z.string()),
      "renewablesHeading": z.string(),
      "renewablesBody1": z.string(),
      "credentials": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      }))
    }),
    scaffolding_in_soho: z.object({
      "metaTitle": z.string(),
      "metaDesc": z.string(),
      "h1": z.string(),
      "eyebrow": z.string(),
      "breadcrumb": z.string(),
      "tagline": z.string(),
      "coreAreaHeading": z.string(),
      "coreAreaBody1": z.string(),
      "coreAreaBody2": z.string(),
      "coreAreaBody3": z.string(),
      "domesticHeading": z.string(),
      "domesticBody1": z.string(),
      "domesticBody2": z.string(),
      "domesticServices": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "roofingHeading": z.string(),
      "roofingBody1": z.string(),
      "roofingBody2": z.string(),
      "roofingBody3": z.string(),
      "loftExtensionHeading": z.string(),
      "loftExtensionBody1": z.string(),
      "loftExtensionBody2": z.string(),
      "loftExtensionBody3": z.string(),
      "commercialHeading": z.string(),
      "commercialBody1": z.string(),
      "commercialBody2": z.string(),
      "commercialBody3": z.string(),
      "tradeHeading": z.string(),
      "tradeBody1": z.string(),
      "tradeItems": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "tradeBody2": z.string(),
      "tempRoofHeading": z.string(),
      "tempRoofBody1": z.string(),
      "tempRoofBody2": z.string(),
      "tempRoofBody3": z.string(),
      "chimneyHeading": z.string(),
      "chimneyBody1": z.string(),
      "chimneyBody2": z.string(),
      "chimneyBody3": z.string(),
      "hireHeading": z.string(),
      "hireBody1": z.string(),
      "hireBody2": z.string(),
      "hireBody3": z.string(),
      "emergencyHeading": z.string(),
      "emergencyBody1": z.string(),
      "emergencyBody2": z.string(),
      "propertyTypesHeading": z.string(),
      "propertyTypesBody1": z.string(),
      "propertyTypes": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "highwaysHeading": z.string(),
      "highwaysBody1": z.string(),
      "highwaysBody2": z.string(),
      "highwaysBody3": z.string(),
      "highwayLinkText": z.string(),
      "highwayLinkUrl": z.string(),
      "howItWorksHeading": z.string(),
      "howItWorksIntro": z.string(),
      "howItWorksSteps": z.array(z.object({
        "id": z.string(),
        "step": z.string(),
        "body": z.string()
      })),
      "whyHeading": z.string(),
      "whyItems": z.array(z.object({
        "id": z.string(),
        "text": z.string()
      })),
      "localAreasHeading": z.string(),
      "localAreasIntro": z.string(),
      "localAreaItems": z.array(z.object({
        "id": z.string(),
        "name": z.string(),
        "body": z.string()
      })),
      "localAreasBody": z.string(),
      "nearbyHeading": z.string(),
      "nearbyLinks": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "href": z.string()
      })),
      "serviceLinksHeading": z.string(),
      "serviceLinks": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "href": z.string(),
        "subtitle": z.string().optional()
      })),
      "ctaHeading": z.string(),
      "ctaBody": z.string(),
      "faqHeading": z.string(),
      "faqs": z.array(z.object({
        "id": z.string(),
        "q": z.string(),
        "a": z.string()
      })),
      "geoSearchHeading": z.string(),
      "geoSearchBody": z.array(z.string()),
      "renewablesHeading": z.string(),
      "renewablesBody1": z.string(),
      "credentials": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      }))
    }),
    scaffolding_in_fitzrovia: z.object({
      "metaTitle": z.string(),
      "metaDesc": z.string(),
      "h1": z.string(),
      "eyebrow": z.string(),
      "breadcrumb": z.string(),
      "tagline": z.string(),
      "coreAreaHeading": z.string(),
      "coreAreaBody1": z.string(),
      "coreAreaBody2": z.string(),
      "coreAreaBody3": z.string(),
      "domesticHeading": z.string(),
      "domesticBody1": z.string(),
      "domesticBody2": z.string(),
      "domesticServices": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "roofingHeading": z.string(),
      "roofingBody1": z.string(),
      "roofingBody2": z.string(),
      "roofingBody3": z.string(),
      "loftExtensionHeading": z.string(),
      "loftExtensionBody1": z.string(),
      "loftExtensionBody2": z.string(),
      "loftExtensionBody3": z.string(),
      "commercialHeading": z.string(),
      "commercialBody1": z.string(),
      "commercialBody2": z.string(),
      "commercialBody3": z.string(),
      "tradeHeading": z.string(),
      "tradeBody1": z.string(),
      "tradeItems": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "tradeBody2": z.string(),
      "tempRoofHeading": z.string(),
      "tempRoofBody1": z.string(),
      "tempRoofBody2": z.string(),
      "tempRoofBody3": z.string(),
      "chimneyHeading": z.string(),
      "chimneyBody1": z.string(),
      "chimneyBody2": z.string(),
      "chimneyBody3": z.string(),
      "hireHeading": z.string(),
      "hireBody1": z.string(),
      "hireBody2": z.string(),
      "hireBody3": z.string(),
      "emergencyHeading": z.string(),
      "emergencyBody1": z.string(),
      "emergencyBody2": z.string(),
      "propertyTypesHeading": z.string(),
      "propertyTypesBody1": z.string(),
      "propertyTypes": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "highwaysHeading": z.string(),
      "highwaysBody1": z.string(),
      "highwaysBody2": z.string(),
      "highwaysBody3": z.string(),
      "highwayLinkText": z.string(),
      "highwayLinkUrl": z.string(),
      "highwayLinkText2": z.string(),
      "highwayLinkUrl2": z.string(),
      "howItWorksHeading": z.string(),
      "howItWorksIntro": z.string(),
      "howItWorksSteps": z.array(z.object({
        "id": z.string(),
        "step": z.string(),
        "body": z.string()
      })),
      "whyHeading": z.string(),
      "whyItems": z.array(z.object({
        "id": z.string(),
        "text": z.string()
      })),
      "localAreasHeading": z.string(),
      "localAreasIntro": z.string(),
      "localAreaItems": z.array(z.object({
        "id": z.string(),
        "name": z.string(),
        "body": z.string()
      })),
      "localAreasBody": z.string(),
      "nearbyHeading": z.string(),
      "nearbyLinks": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "href": z.string()
      })),
      "serviceLinksHeading": z.string(),
      "serviceLinks": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "href": z.string(),
        "subtitle": z.string().optional()
      })),
      "ctaHeading": z.string(),
      "ctaBody": z.string(),
      "faqHeading": z.string(),
      "faqs": z.array(z.object({
        "id": z.string(),
        "q": z.string(),
        "a": z.string()
      })),
      "geoSearchHeading": z.string(),
      "geoSearchBody": z.array(z.string()),
      "renewablesHeading": z.string(),
      "renewablesBody1": z.string(),
      "credentials": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      }))
    }),
    scaffolding_in_bloomsbury: z.object({
      "metaTitle": z.string(),
      "metaDesc": z.string(),
      "h1": z.string(),
      "eyebrow": z.string(),
      "breadcrumb": z.string(),
      "tagline": z.string(),
      "geoSearchHeading": z.string(),
      "geoSearchBody": z.array(z.string()),
      "renewablesHeading": z.string(),
      "renewablesBody1": z.string(),
      "coreAreaHeading": z.string(),
      "coreAreaBody1": z.string(),
      "coreAreaBody2": z.string(),
      "coreAreaBody3": z.string(),
      "domesticHeading": z.string(),
      "domesticBody1": z.string(),
      "domesticBody2": z.string(),
      "domesticServices": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "roofingHeading": z.string(),
      "roofingBody1": z.string(),
      "roofingBody2": z.string(),
      "roofingBody3": z.string(),
      "loftExtensionHeading": z.string(),
      "loftExtensionBody1": z.string(),
      "loftExtensionBody2": z.string(),
      "loftExtensionBody3": z.string(),
      "commercialHeading": z.string(),
      "commercialBody1": z.string(),
      "commercialBody2": z.string(),
      "commercialBody3": z.string(),
      "tradeHeading": z.string(),
      "tradeBody1": z.string(),
      "tradeItems": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "tradeBody2": z.string(),
      "tempRoofHeading": z.string(),
      "tempRoofBody1": z.string(),
      "tempRoofBody2": z.string(),
      "tempRoofBody3": z.string(),
      "chimneyHeading": z.string(),
      "chimneyBody1": z.string(),
      "chimneyBody2": z.string(),
      "chimneyBody3": z.string(),
      "hireHeading": z.string(),
      "hireBody1": z.string(),
      "hireBody2": z.string(),
      "hireBody3": z.string(),
      "emergencyHeading": z.string(),
      "emergencyBody1": z.string(),
      "emergencyBody2": z.string(),
      "propertyTypesHeading": z.string(),
      "propertyTypesBody1": z.string(),
      "propertyTypes": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "highwaysHeading": z.string(),
      "highwaysBody1": z.string(),
      "highwaysBody2": z.string(),
      "highwaysBody3": z.string(),
      "highwayLinkText": z.string(),
      "highwayLinkUrl": z.string(),
      "howItWorksHeading": z.string(),
      "howItWorksIntro": z.string(),
      "howItWorksSteps": z.array(z.object({
        "id": z.string(),
        "step": z.string(),
        "body": z.string()
      })),
      "whyHeading": z.string(),
      "whyItems": z.array(z.object({
        "id": z.string(),
        "text": z.string()
      })),
      "localAreasHeading": z.string(),
      "localAreasIntro": z.string(),
      "localAreaItems": z.array(z.object({
        "id": z.string(),
        "name": z.string(),
        "body": z.string()
      })),
      "localAreasBody": z.string(),
      "nearbyHeading": z.string(),
      "nearbyLinks": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "href": z.string()
      })),
      "serviceLinksHeading": z.string(),
      "serviceLinks": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "href": z.string(),
        "subtitle": z.string().optional()
      })),
      "ctaHeading": z.string(),
      "ctaBody": z.string(),
      "faqHeading": z.string(),
      "faqs": z.array(z.object({
        "id": z.string(),
        "q": z.string(),
        "a": z.string()
      })),
      "credentials": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      }))
    }),
    scaffolding_in_holborn: z.object({
      "metaTitle": z.string(),
      "metaDesc": z.string(),
      "h1": z.string(),
      "eyebrow": z.string(),
      "breadcrumb": z.string(),
      "tagline": z.string(),
      "geoSearchHeading": z.string(),
      "geoSearchBody": z.array(z.string()),
      "renewablesHeading": z.string(),
      "renewablesBody1": z.string(),
      "coreAreaHeading": z.string(),
      "coreAreaBody1": z.string(),
      "coreAreaBody2": z.string(),
      "coreAreaBody3": z.string(),
      "domesticHeading": z.string(),
      "domesticBody1": z.string(),
      "domesticBody2": z.string(),
      "domesticServices": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "roofingHeading": z.string(),
      "roofingBody1": z.string(),
      "roofingBody2": z.string(),
      "roofingBody3": z.string(),
      "loftExtensionHeading": z.string(),
      "loftExtensionBody1": z.string(),
      "loftExtensionBody2": z.string(),
      "loftExtensionBody3": z.string(),
      "commercialHeading": z.string(),
      "commercialBody1": z.string(),
      "commercialBody2": z.string(),
      "commercialBody3": z.string(),
      "tradeHeading": z.string(),
      "tradeBody1": z.string(),
      "tradeItems": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "tradeBody2": z.string(),
      "tempRoofHeading": z.string(),
      "tempRoofBody1": z.string(),
      "tempRoofBody2": z.string(),
      "tempRoofBody3": z.string(),
      "chimneyHeading": z.string(),
      "chimneyBody1": z.string(),
      "chimneyBody2": z.string(),
      "chimneyBody3": z.string(),
      "hireHeading": z.string(),
      "hireBody1": z.string(),
      "hireBody2": z.string(),
      "hireBody3": z.string(),
      "emergencyHeading": z.string(),
      "emergencyBody1": z.string(),
      "emergencyBody2": z.string(),
      "propertyTypesHeading": z.string(),
      "propertyTypesBody1": z.string(),
      "propertyTypes": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "highwaysHeading": z.string(),
      "highwaysBody1": z.string(),
      "highwaysBody2": z.string(),
      "highwaysBody3": z.string(),
      "highwayLinkText": z.string(),
      "highwayLinkUrl": z.string(),
      "highwayLinkText2": z.string(),
      "highwayLinkUrl2": z.string(),
      "howItWorksHeading": z.string(),
      "howItWorksIntro": z.string(),
      "howItWorksSteps": z.array(z.object({
        "id": z.string(),
        "step": z.string(),
        "body": z.string()
      })),
      "whyHeading": z.string(),
      "whyItems": z.array(z.object({
        "id": z.string(),
        "text": z.string()
      })),
      "localAreasHeading": z.string(),
      "localAreasIntro": z.string(),
      "localAreaItems": z.array(z.object({
        "id": z.string(),
        "name": z.string(),
        "body": z.string()
      })),
      "localAreasBody": z.string(),
      "nearbyHeading": z.string(),
      "nearbyLinks": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "href": z.string()
      })),
      "serviceLinksHeading": z.string(),
      "serviceLinks": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "href": z.string(),
        "subtitle": z.string().optional()
      })),
      "ctaHeading": z.string(),
      "ctaBody": z.string(),
      "faqHeading": z.string(),
      "faqs": z.array(z.object({
        "id": z.string(),
        "q": z.string(),
        "a": z.string()
      })),
      "credentials": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      }))
    }),
    scaffolding_in_covent_garden: z.object({
      "metaTitle": z.string(),
      "metaDesc": z.string(),
      "h1": z.string(),
      "eyebrow": z.string(),
      "breadcrumb": z.string(),
      "tagline": z.string(),
      "geoSearchHeading": z.string(),
      "geoSearchBody": z.array(z.string()),
      "renewablesHeading": z.string(),
      "renewablesBody1": z.string(),
      "coreAreaHeading": z.string(),
      "coreAreaBody1": z.string(),
      "coreAreaBody2": z.string(),
      "coreAreaBody3": z.string(),
      "domesticHeading": z.string(),
      "domesticBody1": z.string(),
      "domesticBody2": z.string(),
      "domesticServices": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "roofingHeading": z.string(),
      "roofingBody1": z.string(),
      "roofingBody2": z.string(),
      "roofingBody3": z.string(),
      "loftExtensionHeading": z.string(),
      "loftExtensionBody1": z.string(),
      "loftExtensionBody2": z.string(),
      "loftExtensionBody3": z.string(),
      "commercialHeading": z.string(),
      "commercialBody1": z.string(),
      "commercialBody2": z.string(),
      "commercialBody3": z.string(),
      "tradeHeading": z.string(),
      "tradeBody1": z.string(),
      "tradeItems": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "tradeBody2": z.string(),
      "tempRoofHeading": z.string(),
      "tempRoofBody1": z.string(),
      "tempRoofBody2": z.string(),
      "tempRoofBody3": z.string(),
      "chimneyHeading": z.string(),
      "chimneyBody1": z.string(),
      "chimneyBody2": z.string(),
      "chimneyBody3": z.string(),
      "hireHeading": z.string(),
      "hireBody1": z.string(),
      "hireBody2": z.string(),
      "hireBody3": z.string(),
      "emergencyHeading": z.string(),
      "emergencyBody1": z.string(),
      "emergencyBody2": z.string(),
      "propertyTypesHeading": z.string(),
      "propertyTypesBody1": z.string(),
      "propertyTypes": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "highwaysHeading": z.string(),
      "highwaysBody1": z.string(),
      "highwaysBody2": z.string(),
      "highwaysBody3": z.string(),
      "highwayLinkText": z.string(),
      "highwayLinkUrl": z.string(),
      "highwayLinkText2": z.string(),
      "highwayLinkUrl2": z.string(),
      "howItWorksHeading": z.string(),
      "howItWorksIntro": z.string(),
      "howItWorksSteps": z.array(z.object({
        "id": z.string(),
        "step": z.string(),
        "body": z.string()
      })),
      "whyHeading": z.string(),
      "whyItems": z.array(z.object({
        "id": z.string(),
        "text": z.string()
      })),
      "localAreasHeading": z.string(),
      "localAreasIntro": z.string(),
      "localAreaItems": z.array(z.object({
        "id": z.string(),
        "name": z.string(),
        "body": z.string()
      })),
      "localAreasBody": z.string(),
      "nearbyHeading": z.string(),
      "nearbyLinks": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "href": z.string()
      })),
      "serviceLinksHeading": z.string(),
      "serviceLinks": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "href": z.string(),
        "subtitle": z.string().optional()
      })),
      "ctaHeading": z.string(),
      "ctaBody": z.string(),
      "faqHeading": z.string(),
      "faqs": z.array(z.object({
        "id": z.string(),
        "q": z.string(),
        "a": z.string()
      })),
      "credentials": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      }))
    }),
    scaffolding_for_victorian_houses: z.object({
      "metaTitle": z.string(),
      "metaDesc": z.string(),
      "breadcrumb": z.string(),
      "eyebrow": z.string(),
      "h1": z.string(),
      "tagline": z.string(),
      "introHeading": z.string(),
      "introParagraphs": z.array(z.string()),
      "challengesHeading": z.string(),
      "challengesBody1": z.string(),
      "challengesBody2": z.string(),
      "challengesItems": z.array(z.object({
        "id": z.string(),
        "text": z.string()
      })),
      "workTypesHeading": z.string(),
      "workTypes": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "conservationHeading": z.string(),
      "conservationBody1": z.string(),
      "conservationBody2": z.string(),
      "pricingHeading": z.string(),
      "pricingBody": z.string(),
      "pricingFactors": z.array(z.object({
        "id": z.string(),
        "text": z.string()
      })),
      "pricingCta": z.string(),
      "areasHeading": z.string(),
      "areasBody": z.string(),
      "areaLinks": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "href": z.string()
      })),
      "relatedServices": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "href": z.string()
      })),
      "faqs": z.array(z.object({
        "id": z.string(),
        "q": z.string(),
        "a": z.string()
      }))
    }),
    scaffolding_for_terraced_houses: z.object({
      "metaTitle": z.string(),
      "metaDesc": z.string(),
      "breadcrumb": z.string(),
      "eyebrow": z.string(),
      "h1": z.string(),
      "tagline": z.string(),
      "introHeading": z.string(),
      "introParagraphs": z.array(z.string()),
      "challengesHeading": z.string(),
      "challengesBody1": z.string(),
      "challengesBody2": z.string(),
      "challengesItems": z.array(z.object({
        "id": z.string(),
        "text": z.string()
      })),
      "workTypesHeading": z.string(),
      "workTypes": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "partyWallHeading": z.string(),
      "partyWallBody1": z.string(),
      "partyWallBody2": z.string(),
      "pricingHeading": z.string(),
      "pricingBody": z.string(),
      "pricingFactors": z.array(z.object({
        "id": z.string(),
        "text": z.string()
      })),
      "pricingCta": z.string(),
      "areasHeading": z.string(),
      "areasBody": z.string(),
      "areaLinks": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "href": z.string()
      })),
      "relatedServices": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "href": z.string()
      })),
      "faqs": z.array(z.object({
        "id": z.string(),
        "q": z.string(),
        "a": z.string()
      }))
    }),
    scaffolding_for_listed_buildings: z.object({
      "metaTitle": z.string(),
      "metaDesc": z.string(),
      "breadcrumb": z.string(),
      "eyebrow": z.string(),
      "h1": z.string(),
      "tagline": z.string(),
      "introHeading": z.string(),
      "introParagraphs": z.array(z.string()),
      "requirementsHeading": z.string(),
      "requirementsBody1": z.string(),
      "requirementsBody2": z.string(),
      "requirementsItems": z.array(z.object({
        "id": z.string(),
        "text": z.string()
      })),
      "workTypesHeading": z.string(),
      "workTypes": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "gradesHeading": z.string(),
      "gradesBody1": z.string(),
      "gradesBody2": z.string(),
      "pricingHeading": z.string(),
      "pricingBody": z.string(),
      "pricingFactors": z.array(z.object({
        "id": z.string(),
        "text": z.string()
      })),
      "pricingCta": z.string(),
      "areasHeading": z.string(),
      "areasBody": z.string(),
      "areaLinks": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "href": z.string()
      })),
      "relatedServices": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "href": z.string()
      })),
      "faqs": z.array(z.object({
        "id": z.string(),
        "q": z.string(),
        "a": z.string()
      }))
    }),
    scaffolding_for_semi_detached_houses: z.object({
      "metaTitle": z.string(),
      "metaDesc": z.string(),
      "breadcrumb": z.string(),
      "eyebrow": z.string(),
      "h1": z.string(),
      "tagline": z.string(),
      "introHeading": z.string(),
      "introParagraphs": z.array(z.string()),
      "challengesHeading": z.string(),
      "challengesBody1": z.string(),
      "challengesBody2": z.string(),
      "challengesItems": z.array(z.object({
        "id": z.string(),
        "text": z.string()
      })),
      "workTypesHeading": z.string(),
      "workTypes": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "pricingHeading": z.string(),
      "pricingBody": z.string(),
      "pricingFactors": z.array(z.object({
        "id": z.string(),
        "text": z.string()
      })),
      "pricingCta": z.string(),
      "areasHeading": z.string(),
      "areasBody": z.string(),
      "areaLinks": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "href": z.string()
      })),
      "relatedServices": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "href": z.string()
      })),
      "faqs": z.array(z.object({
        "id": z.string(),
        "q": z.string(),
        "a": z.string()
      }))
    }),
    scaffolding_for_flats: z.object({
      "metaTitle": z.string(),
      "metaDesc": z.string(),
      "breadcrumb": z.string(),
      "eyebrow": z.string(),
      "h1": z.string(),
      "tagline": z.string(),
      "introHeading": z.string(),
      "introParagraphs": z.array(z.string()),
      "partiesHeading": z.string(),
      "partiesBody1": z.string(),
      "partiesBody2": z.string(),
      "partiesItems": z.array(z.object({
        "id": z.string(),
        "text": z.string()
      })),
      "workTypesHeading": z.string(),
      "workTypes": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "pricingHeading": z.string(),
      "pricingBody": z.string(),
      "pricingFactors": z.array(z.object({
        "id": z.string(),
        "text": z.string()
      })),
      "pricingCta": z.string(),
      "areasHeading": z.string(),
      "areasBody": z.string(),
      "areaLinks": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "href": z.string()
      })),
      "relatedServices": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "href": z.string()
      })),
      "faqs": z.array(z.object({
        "id": z.string(),
        "q": z.string(),
        "a": z.string()
      }))
    }),
    scaffolding_for_hotels: z.object({
      "metaTitle": z.string(),
      "metaDesc": z.string(),
      "breadcrumb": z.string(),
      "eyebrow": z.string(),
      "h1": z.string(),
      "tagline": z.string(),
      "introHeading": z.string(),
      "introParagraphs": z.array(z.string()),
      "constraintsHeading": z.string(),
      "constraintsBody1": z.string(),
      "constraintsBody2": z.string(),
      "constraintsItems": z.array(z.object({
        "id": z.string(),
        "text": z.string()
      })),
      "workTypesHeading": z.string(),
      "workTypes": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "pricingHeading": z.string(),
      "pricingBody": z.string(),
      "pricingFactors": z.array(z.object({
        "id": z.string(),
        "text": z.string()
      })),
      "pricingCta": z.string(),
      "areasHeading": z.string(),
      "areasBody": z.string(),
      "areaLinks": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "href": z.string()
      })),
      "relatedServices": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "href": z.string()
      })),
      "faqs": z.array(z.object({
        "id": z.string(),
        "q": z.string(),
        "a": z.string()
      }))
    }),
    scaffolding_for_hospitals: z.object({
      "metaTitle": z.string(),
      "metaDesc": z.string(),
      "breadcrumb": z.string(),
      "eyebrow": z.string(),
      "h1": z.string(),
      "tagline": z.string(),
      "introHeading": z.string(),
      "introParagraphs": z.array(z.string()),
      "constraintsHeading": z.string(),
      "constraintsBody1": z.string(),
      "constraintsBody2": z.string(),
      "constraintsItems": z.array(z.object({
        "id": z.string(),
        "text": z.string()
      })),
      "workTypesHeading": z.string(),
      "workTypes": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "pricingHeading": z.string(),
      "pricingBody": z.string(),
      "pricingFactors": z.array(z.object({
        "id": z.string(),
        "text": z.string()
      })),
      "pricingCta": z.string(),
      "areasHeading": z.string(),
      "areasBody": z.string(),
      "areaLinks": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "href": z.string()
      })),
      "relatedServices": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "href": z.string()
      })),
      "faqs": z.array(z.object({
        "id": z.string(),
        "q": z.string(),
        "a": z.string()
      }))
    }),
    scaffolding_for_retail: z.object({
      "metaTitle": z.string(),
      "metaDesc": z.string(),
      "breadcrumb": z.string(),
      "eyebrow": z.string(),
      "h1": z.string(),
      "tagline": z.string(),
      "introHeading": z.string(),
      "introParagraphs": z.array(z.string()),
      "constraintsHeading": z.string(),
      "constraintsBody1": z.string(),
      "constraintsBody2": z.string(),
      "constraintsItems": z.array(z.object({
        "id": z.string(),
        "text": z.string()
      })),
      "workTypesHeading": z.string(),
      "workTypes": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "pricingHeading": z.string(),
      "pricingBody": z.string(),
      "pricingFactors": z.array(z.object({
        "id": z.string(),
        "text": z.string()
      })),
      "pricingCta": z.string(),
      "areasHeading": z.string(),
      "areasBody": z.string(),
      "areaLinks": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "href": z.string()
      })),
      "relatedServices": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "href": z.string()
      })),
      "faqs": z.array(z.object({
        "id": z.string(),
        "q": z.string(),
        "a": z.string()
      }))
    }),
    scaffolding_for_offices: z.object({
      "metaTitle": z.string(),
      "metaDesc": z.string(),
      "breadcrumb": z.string(),
      "eyebrow": z.string(),
      "h1": z.string(),
      "tagline": z.string(),
      "introHeading": z.string(),
      "introParagraphs": z.array(z.string()),
      "constraintsHeading": z.string(),
      "constraintsBody1": z.string(),
      "constraintsBody2": z.string(),
      "constraintsItems": z.array(z.object({
        "id": z.string(),
        "text": z.string()
      })),
      "workTypesHeading": z.string(),
      "workTypes": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "pricingHeading": z.string(),
      "pricingBody": z.string(),
      "pricingFactors": z.array(z.object({
        "id": z.string(),
        "text": z.string()
      })),
      "pricingCta": z.string(),
      "areasHeading": z.string(),
      "areasBody": z.string(),
      "areaLinks": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "href": z.string()
      })),
      "relatedServices": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "href": z.string()
      })),
      "faqs": z.array(z.object({
        "id": z.string(),
        "q": z.string(),
        "a": z.string()
      }))
    }),
    scaffolding_for_warehouses: z.object({
      "metaTitle": z.string(),
      "metaDesc": z.string(),
      "breadcrumb": z.string(),
      "eyebrow": z.string(),
      "h1": z.string(),
      "tagline": z.string(),
      "introHeading": z.string(),
      "introParagraphs": z.array(z.string()),
      "constraintsHeading": z.string(),
      "constraintsBody1": z.string(),
      "constraintsBody2": z.string(),
      "constraintsItems": z.array(z.object({
        "id": z.string(),
        "text": z.string()
      })),
      "workTypesHeading": z.string(),
      "workTypes": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "pricingHeading": z.string(),
      "pricingBody": z.string(),
      "pricingFactors": z.array(z.object({
        "id": z.string(),
        "text": z.string()
      })),
      "pricingCta": z.string(),
      "areasHeading": z.string(),
      "areasBody": z.string(),
      "areaLinks": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "href": z.string()
      })),
      "relatedServices": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "href": z.string()
      })),
      "faqs": z.array(z.object({
        "id": z.string(),
        "q": z.string(),
        "a": z.string()
      }))
    }),
    scaffolding_for_period_properties: z.object({
      "metaTitle": z.string(),
      "metaDesc": z.string(),
      "breadcrumb": z.string(),
      "eyebrow": z.string(),
      "h1": z.string(),
      "tagline": z.string(),
      "introHeading": z.string(),
      "introParagraphs": z.array(z.string()),
      "featuresHeading": z.string(),
      "featuresBody1": z.string(),
      "featuresBody2": z.string(),
      "featuresItems": z.array(z.object({
        "id": z.string(),
        "text": z.string()
      })),
      "eraHeading": z.string(),
      "eras": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "pricingHeading": z.string(),
      "pricingBody": z.string(),
      "pricingFactors": z.array(z.object({
        "id": z.string(),
        "text": z.string()
      })),
      "pricingCta": z.string(),
      "areasHeading": z.string(),
      "areasBody": z.string(),
      "areaLinks": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "href": z.string()
      })),
      "relatedServices": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "href": z.string()
      })),
      "faqs": z.array(z.object({
        "id": z.string(),
        "q": z.string(),
        "a": z.string()
      }))
    }),
    scaffolding_for_new_builds: z.object({
      "metaTitle": z.string(),
      "metaDesc": z.string(),
      "breadcrumb": z.string(),
      "eyebrow": z.string(),
      "h1": z.string(),
      "tagline": z.string(),
      "introHeading": z.string(),
      "introParagraphs": z.array(z.string()),
      "phasesHeading": z.string(),
      "phasesBody": z.string(),
      "phases": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "typesHeading": z.string(),
      "workTypes": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "pricingHeading": z.string(),
      "pricingBody": z.string(),
      "pricingFactors": z.array(z.object({
        "id": z.string(),
        "text": z.string()
      })),
      "pricingCta": z.string(),
      "areasHeading": z.string(),
      "areasBody": z.string(),
      "areaLinks": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "href": z.string()
      })),
      "relatedServices": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "href": z.string()
      })),
      "faqs": z.array(z.object({
        "id": z.string(),
        "q": z.string(),
        "a": z.string()
      }))
    }),
    emergency_scaffolding_kent: z.object({
      "metaTitle": z.string(),
      "metaDesc": z.string(),
      "breadcrumb": z.string(),
      "eyebrow": z.string(),
      "h1": z.string(),
      "tagline": z.string(),
      "introHeading": z.string(),
      "introParagraphs": z.array(z.string()),
      "responseHeading": z.string(),
      "responseItems": z.array(z.object({
        "id": z.string(),
        "text": z.string()
      })),
      "situationsHeading": z.string(),
      "workTypes": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "areasHeading": z.string(),
      "areasBody": z.string(),
      "areaLinks": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "href": z.string()
      })),
      "relatedServices": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "href": z.string()
      })),
      "faqs": z.array(z.object({
        "id": z.string(),
        "q": z.string(),
        "a": z.string()
      }))
    }),
    chimney_scaffolding_kent: z.object({
      "metaTitle": z.string(),
      "metaDesc": z.string(),
      "breadcrumb": z.string(),
      "eyebrow": z.string(),
      "h1": z.string(),
      "tagline": z.string(),
      "introHeading": z.string(),
      "introParagraphs": z.array(z.string()),
      "typesHeading": z.string(),
      "workTypes": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "workHeading": z.string(),
      "workItems": z.array(z.object({
        "id": z.string(),
        "text": z.string()
      })),
      "areasHeading": z.string(),
      "areasBody": z.string(),
      "areaLinks": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "href": z.string()
      })),
      "relatedServices": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "href": z.string()
      })),
      "faqs": z.array(z.object({
        "id": z.string(),
        "q": z.string(),
        "a": z.string()
      }))
    }),
    domestic_scaffolding_kent: z.object({
      "metaTitle": z.string(),
      "metaDesc": z.string(),
      "breadcrumb": z.string(),
      "eyebrow": z.string(),
      "h1": z.string(),
      "tagline": z.string(),
      "introHeading": z.string(),
      "introParagraphs": z.array(z.string()),
      "workTypesHeading": z.string(),
      "workTypes": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "areasHeading": z.string(),
      "areasBody": z.string(),
      "areaLinks": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "href": z.string()
      })),
      "relatedServices": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "href": z.string()
      })),
      "faqs": z.array(z.object({
        "id": z.string(),
        "q": z.string(),
        "a": z.string()
      }))
    }),
    commercial_scaffolding_kent: z.object({
      "metaTitle": z.string(),
      "metaDesc": z.string(),
      "breadcrumb": z.string(),
      "eyebrow": z.string(),
      "h1": z.string(),
      "tagline": z.string(),
      "introHeading": z.string(),
      "introParagraphs": z.array(z.string()),
      "workTypesHeading": z.string(),
      "workTypes": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "areasHeading": z.string(),
      "areasBody": z.string(),
      "areaLinks": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "href": z.string()
      })),
      "relatedServices": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "href": z.string()
      })),
      "faqs": z.array(z.object({
        "id": z.string(),
        "q": z.string(),
        "a": z.string()
      }))
    }),
    scaffolding_hire_kent: z.object({
      "metaTitle": z.string(),
      "metaDesc": z.string(),
      "breadcrumb": z.string(),
      "eyebrow": z.string(),
      "h1": z.string(),
      "tagline": z.string(),
      "introHeading": z.string(),
      "introParagraphs": z.array(z.string()),
      "whatIncludedHeading": z.string(),
      "includedItems": z.array(z.object({
        "id": z.string(),
        "text": z.string()
      })),
      "workTypesHeading": z.string(),
      "workTypes": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "areasHeading": z.string(),
      "areasBody": z.string(),
      "areaLinks": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "href": z.string()
      })),
      "relatedServices": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "href": z.string()
      })),
      "faqs": z.array(z.object({
        "id": z.string(),
        "q": z.string(),
        "a": z.string()
      }))
    }),
    temporary_roof_systems_kent: z.object({
      "metaTitle": z.string(),
      "metaDesc": z.string(),
      "breadcrumb": z.string(),
      "eyebrow": z.string(),
      "h1": z.string(),
      "tagline": z.string(),
      "introHeading": z.string(),
      "introParagraphs": z.array(z.string()),
      "usesHeading": z.string(),
      "workTypes": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "systemsHeading": z.string(),
      "systemsItems": z.array(z.object({
        "id": z.string(),
        "text": z.string()
      })),
      "areasHeading": z.string(),
      "areasBody": z.string(),
      "areaLinks": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "href": z.string()
      })),
      "relatedServices": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "href": z.string()
      })),
      "faqs": z.array(z.object({
        "id": z.string(),
        "q": z.string(),
        "a": z.string()
      }))
    }),
    scaffolding_in_croydon: z.object({
      "metaTitle": z.string(),
      "metaDesc": z.string(),
      "h1": z.string(),
      "eyebrow": z.string(),
      "breadcrumb": z.string(),
      "tagline": z.string(),
      "coreAreaHeading": z.string(),
      "coreAreaBody1": z.string(),
      "coreAreaBody2": z.string(),
      "coreAreaBody3": z.string(),
      "domesticHeading": z.string(),
      "domesticBody1": z.string(),
      "domesticBody2": z.string(),
      "domesticServices": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "roofingHeading": z.string(),
      "roofingBody1": z.string(),
      "roofingBody2": z.string(),
      "roofingBody3": z.string(),
      "loftExtensionHeading": z.string(),
      "loftExtensionBody1": z.string(),
      "loftExtensionBody2": z.string(),
      "loftExtensionBody3": z.string(),
      "commercialHeading": z.string(),
      "commercialBody1": z.string(),
      "commercialBody2": z.string(),
      "commercialBody3": z.string(),
      "tradeHeading": z.string(),
      "tradeBody1": z.string(),
      "tradeItems": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "tradeBody2": z.string(),
      "tempRoofHeading": z.string(),
      "tempRoofBody1": z.string(),
      "tempRoofBody2": z.string(),
      "tempRoofBody3": z.string(),
      "chimneyHeading": z.string(),
      "chimneyBody1": z.string(),
      "chimneyBody2": z.string(),
      "chimneyBody3": z.string(),
      "hireHeading": z.string(),
      "hireBody1": z.string(),
      "hireBody2": z.string(),
      "hireBody3": z.string(),
      "emergencyHeading": z.string(),
      "emergencyBody1": z.string(),
      "emergencyBody2": z.string(),
      "propertyTypesHeading": z.string(),
      "propertyTypesBody1": z.string(),
      "propertyTypes": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "highwaysHeading": z.string(),
      "highwaysBody1": z.string(),
      "highwaysBody2": z.string(),
      "highwaysBody3": z.string(),
      "highwayLinkText": z.string(),
      "highwayLinkUrl": z.string(),
      "howItWorksHeading": z.string(),
      "howItWorksIntro": z.string(),
      "howItWorksSteps": z.array(z.object({
        "id": z.string(),
        "step": z.string(),
        "body": z.string()
      })),
      "whyHeading": z.string(),
      "whyItems": z.array(z.object({
        "id": z.string(),
        "text": z.string()
      })),
      "localAreasHeading": z.string(),
      "localAreasIntro": z.string(),
      "localAreaItems": z.array(z.object({
        "id": z.string(),
        "name": z.string(),
        "body": z.string()
      })),
      "localAreasBody": z.string(),
      "nearbyHeading": z.string(),
      "nearbyLinks": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "href": z.string()
      })),
      "serviceLinksHeading": z.string(),
      "serviceLinks": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "href": z.string(),
        "subtitle": z.string().optional()
      })),
      "ctaHeading": z.string(),
      "ctaBody": z.string(),
      "faqHeading": z.string(),
      "faqs": z.array(z.object({
        "id": z.string(),
        "q": z.string(),
        "a": z.string()
      })),
      "geoSearchHeading": z.string(),
      "geoSearchBody": z.array(z.string()),
      "renewablesHeading": z.string(),
      "renewablesBody1": z.string()
    }),
    scaffolding_in_south_croydon: z.object({
      "metaTitle": z.string(),
      "metaDesc": z.string(),
      "h1": z.string(),
      "eyebrow": z.string(),
      "breadcrumb": z.string(),
      "tagline": z.string(),
      "coreAreaHeading": z.string(),
      "coreAreaBody1": z.string(),
      "coreAreaBody2": z.string(),
      "coreAreaBody3": z.string(),
      "domesticHeading": z.string(),
      "domesticBody1": z.string(),
      "domesticBody2": z.string(),
      "domesticServices": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "roofingHeading": z.string(),
      "roofingBody1": z.string(),
      "roofingBody2": z.string(),
      "roofingBody3": z.string(),
      "loftExtensionHeading": z.string(),
      "loftExtensionBody1": z.string(),
      "loftExtensionBody2": z.string(),
      "loftExtensionBody3": z.string(),
      "commercialHeading": z.string(),
      "commercialBody1": z.string(),
      "commercialBody2": z.string(),
      "commercialBody3": z.string(),
      "tradeHeading": z.string(),
      "tradeBody1": z.string(),
      "tradeItems": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "tradeBody2": z.string(),
      "tempRoofHeading": z.string(),
      "tempRoofBody1": z.string(),
      "tempRoofBody2": z.string(),
      "tempRoofBody3": z.string(),
      "chimneyHeading": z.string(),
      "chimneyBody1": z.string(),
      "chimneyBody2": z.string(),
      "chimneyBody3": z.string(),
      "hireHeading": z.string(),
      "hireBody1": z.string(),
      "hireBody2": z.string(),
      "hireBody3": z.string(),
      "emergencyHeading": z.string(),
      "emergencyBody1": z.string(),
      "emergencyBody2": z.string(),
      "propertyTypesHeading": z.string(),
      "propertyTypesBody1": z.string(),
      "propertyTypes": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "highwaysHeading": z.string(),
      "highwaysBody1": z.string(),
      "highwaysBody2": z.string(),
      "highwaysBody3": z.string(),
      "highwayLinkText": z.string(),
      "highwayLinkUrl": z.string(),
      "howItWorksHeading": z.string(),
      "howItWorksIntro": z.string(),
      "howItWorksSteps": z.array(z.object({
        "id": z.string(),
        "step": z.string(),
        "body": z.string()
      })),
      "whyHeading": z.string(),
      "whyItems": z.array(z.object({
        "id": z.string(),
        "text": z.string()
      })),
      "localAreasHeading": z.string(),
      "localAreasIntro": z.string(),
      "localAreaItems": z.array(z.object({
        "id": z.string(),
        "name": z.string(),
        "body": z.string()
      })),
      "localAreasBody": z.string(),
      "nearbyHeading": z.string(),
      "nearbyLinks": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "href": z.string()
      })),
      "serviceLinksHeading": z.string(),
      "serviceLinks": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "href": z.string(),
        "subtitle": z.string().optional()
      })),
      "ctaHeading": z.string(),
      "ctaBody": z.string(),
      "faqHeading": z.string(),
      "faqs": z.array(z.object({
        "id": z.string(),
        "q": z.string(),
        "a": z.string()
      })),
      "geoSearchHeading": z.string(),
      "geoSearchBody": z.array(z.string()),
      "renewablesHeading": z.string(),
      "renewablesBody1": z.string()
    }),
    scaffolding_in_coulsdon: z.object({
      "metaTitle": z.string(),
      "metaDesc": z.string(),
      "h1": z.string(),
      "eyebrow": z.string(),
      "breadcrumb": z.string(),
      "tagline": z.string(),
      "coreAreaHeading": z.string(),
      "coreAreaBody1": z.string(),
      "coreAreaBody2": z.string(),
      "coreAreaBody3": z.string(),
      "domesticHeading": z.string(),
      "domesticBody1": z.string(),
      "domesticBody2": z.string(),
      "domesticServices": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "roofingHeading": z.string(),
      "roofingBody1": z.string(),
      "roofingBody2": z.string(),
      "roofingBody3": z.string(),
      "loftExtensionHeading": z.string(),
      "loftExtensionBody1": z.string(),
      "loftExtensionBody2": z.string(),
      "loftExtensionBody3": z.string(),
      "commercialHeading": z.string(),
      "commercialBody1": z.string(),
      "commercialBody2": z.string(),
      "commercialBody3": z.string(),
      "tradeHeading": z.string(),
      "tradeBody1": z.string(),
      "tradeItems": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "tradeBody2": z.string(),
      "tempRoofHeading": z.string(),
      "tempRoofBody1": z.string(),
      "tempRoofBody2": z.string(),
      "tempRoofBody3": z.string(),
      "chimneyHeading": z.string(),
      "chimneyBody1": z.string(),
      "chimneyBody2": z.string(),
      "chimneyBody3": z.string(),
      "hireHeading": z.string(),
      "hireBody1": z.string(),
      "hireBody2": z.string(),
      "hireBody3": z.string(),
      "emergencyHeading": z.string(),
      "emergencyBody1": z.string(),
      "emergencyBody2": z.string(),
      "propertyTypesHeading": z.string(),
      "propertyTypesBody1": z.string(),
      "propertyTypes": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "highwaysHeading": z.string(),
      "highwaysBody1": z.string(),
      "highwaysBody2": z.string(),
      "highwaysBody3": z.string(),
      "highwayLinkText": z.string(),
      "highwayLinkUrl": z.string(),
      "howItWorksHeading": z.string(),
      "howItWorksIntro": z.string(),
      "howItWorksSteps": z.array(z.object({
        "id": z.string(),
        "step": z.string(),
        "body": z.string()
      })),
      "whyHeading": z.string(),
      "whyItems": z.array(z.object({
        "id": z.string(),
        "text": z.string()
      })),
      "localAreasHeading": z.string(),
      "localAreasIntro": z.string(),
      "localAreaItems": z.array(z.object({
        "id": z.string(),
        "name": z.string(),
        "body": z.string()
      })),
      "localAreasBody": z.string(),
      "nearbyHeading": z.string(),
      "nearbyLinks": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "href": z.string()
      })),
      "serviceLinksHeading": z.string(),
      "serviceLinks": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "href": z.string(),
        "subtitle": z.string().optional()
      })),
      "ctaHeading": z.string(),
      "ctaBody": z.string(),
      "faqHeading": z.string(),
      "faqs": z.array(z.object({
        "id": z.string(),
        "q": z.string(),
        "a": z.string()
      })),
      "geoSearchHeading": z.string(),
      "geoSearchBody": z.array(z.string()),
      "renewablesHeading": z.string(),
      "renewablesBody1": z.string()
    }),
    scaffolding_essex: z.object({
      "metaTitle": z.string(),
      "metaDesc": z.string(),
      "h1": z.string(),
      "eyebrow": z.string(),
      "breadcrumb": z.string(),
      "tagline": z.string(),
      "coreAreaHeading": z.string(),
      "coreAreaBody1": z.string(),
      "coreAreaBody2": z.string(),
      "coreAreaBody3": z.string(),
      "domesticHeading": z.string(),
      "domesticBody1": z.string(),
      "domesticBody2": z.string(),
      "domesticServices": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "roofingHeading": z.string(),
      "roofingBody1": z.string(),
      "roofingBody2": z.string(),
      "roofingBody3": z.string(),
      "loftExtensionHeading": z.string(),
      "loftExtensionBody1": z.string(),
      "loftExtensionBody2": z.string(),
      "loftExtensionBody3": z.string(),
      "commercialHeading": z.string(),
      "commercialBody1": z.string(),
      "commercialBody2": z.string(),
      "commercialBody3": z.string(),
      "tradeHeading": z.string(),
      "tradeBody1": z.string(),
      "tradeItems": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "tradeBody2": z.string(),
      "tempRoofHeading": z.string(),
      "tempRoofBody1": z.string(),
      "tempRoofBody2": z.string(),
      "tempRoofBody3": z.string(),
      "chimneyHeading": z.string(),
      "chimneyBody1": z.string(),
      "chimneyBody2": z.string(),
      "chimneyBody3": z.string(),
      "hireHeading": z.string(),
      "hireBody1": z.string(),
      "hireBody2": z.string(),
      "hireBody3": z.string(),
      "emergencyHeading": z.string(),
      "emergencyBody1": z.string(),
      "emergencyBody2": z.string(),
      "propertyTypesHeading": z.string(),
      "propertyTypesBody1": z.string(),
      "propertyTypes": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "highwaysHeading": z.string(),
      "highwaysBody1": z.string(),
      "highwaysBody2": z.string(),
      "highwaysBody3": z.string(),
      "highwayLinkText": z.string(),
      "highwayLinkUrl": z.string(),
      "howItWorksHeading": z.string(),
      "howItWorksIntro": z.string(),
      "howItWorksSteps": z.array(z.object({
        "id": z.string(),
        "step": z.string(),
        "body": z.string()
      })),
      "whyHeading": z.string(),
      "whyItems": z.array(z.object({
        "id": z.string(),
        "text": z.string()
      })),
      "localAreasHeading": z.string(),
      "localAreasIntro": z.string(),
      "localAreaItems": z.array(z.object({
        "id": z.string(),
        "name": z.string(),
        "body": z.string()
      })),
      "localAreasBody": z.string(),
      "nearbyHeading": z.string(),
      "nearbyLinks": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "href": z.string()
      })),
      "serviceLinksHeading": z.string(),
      "serviceLinks": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "href": z.string(),
        "subtitle": z.string().optional()
      })),
      "ctaHeading": z.string(),
      "ctaBody": z.string(),
      "faqHeading": z.string(),
      "faqs": z.array(z.object({
        "id": z.string(),
        "q": z.string(),
        "a": z.string()
      })),
      "geoSearchHeading": z.string(),
      "geoSearchBody": z.array(z.string()),
      "renewablesHeading": z.string(),
      "renewablesBody1": z.string()
    }),
    scaffolding_in_redhill: z.object({
      "metaTitle": z.string(),
      "metaDesc": z.string(),
      "h1": z.string(),
      "eyebrow": z.string(),
      "breadcrumb": z.string(),
      "tagline": z.string(),
      "coreAreaHeading": z.string(),
      "coreAreaBody1": z.string(),
      "coreAreaBody2": z.string(),
      "coreAreaBody3": z.string(),
      "domesticHeading": z.string(),
      "domesticBody1": z.string(),
      "domesticBody2": z.string(),
      "domesticServices": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "roofingHeading": z.string(),
      "roofingBody1": z.string(),
      "roofingBody2": z.string(),
      "roofingBody3": z.string(),
      "loftExtensionHeading": z.string(),
      "loftExtensionBody1": z.string(),
      "loftExtensionBody2": z.string(),
      "loftExtensionBody3": z.string(),
      "commercialHeading": z.string(),
      "commercialBody1": z.string(),
      "commercialBody2": z.string(),
      "commercialBody3": z.string(),
      "tradeHeading": z.string(),
      "tradeBody1": z.string(),
      "tradeItems": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "tradeBody2": z.string(),
      "tempRoofHeading": z.string(),
      "tempRoofBody1": z.string(),
      "tempRoofBody2": z.string(),
      "tempRoofBody3": z.string(),
      "chimneyHeading": z.string(),
      "chimneyBody1": z.string(),
      "chimneyBody2": z.string(),
      "chimneyBody3": z.string(),
      "hireHeading": z.string(),
      "hireBody1": z.string(),
      "hireBody2": z.string(),
      "hireBody3": z.string(),
      "emergencyHeading": z.string(),
      "emergencyBody1": z.string(),
      "emergencyBody2": z.string(),
      "propertyTypesHeading": z.string(),
      "propertyTypesBody1": z.string(),
      "propertyTypes": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "highwaysHeading": z.string(),
      "highwaysBody1": z.string(),
      "highwaysBody2": z.string(),
      "highwaysBody3": z.string(),
      "highwayLinkText": z.string(),
      "highwayLinkUrl": z.string(),
      "howItWorksHeading": z.string(),
      "howItWorksIntro": z.string(),
      "howItWorksSteps": z.array(z.object({
        "id": z.string(),
        "step": z.string(),
        "body": z.string()
      })),
      "whyHeading": z.string(),
      "whyItems": z.array(z.object({
        "id": z.string(),
        "text": z.string()
      })),
      "localAreasHeading": z.string(),
      "localAreasIntro": z.string(),
      "localAreaItems": z.array(z.object({
        "id": z.string(),
        "name": z.string(),
        "body": z.string()
      })),
      "localAreasBody": z.string(),
      "nearbyHeading": z.string(),
      "nearbyLinks": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "href": z.string()
      })),
      "serviceLinksHeading": z.string(),
      "serviceLinks": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "href": z.string(),
        "subtitle": z.string().optional()
      })),
      "ctaHeading": z.string(),
      "ctaBody": z.string(),
      "faqHeading": z.string(),
      "faqs": z.array(z.object({
        "id": z.string(),
        "q": z.string(),
        "a": z.string()
      })),
      "geoSearchHeading": z.string(),
      "geoSearchBody": z.array(z.string()),
      "renewablesHeading": z.string(),
      "renewablesBody1": z.string()
    }),
    scaffolding_in_canterbury: z.object({
      "metaTitle": z.string(),
      "metaDesc": z.string(),
      "h1": z.string(),
      "eyebrow": z.string(),
      "breadcrumb": z.string(),
      "tagline": z.string(),
      "coreAreaHeading": z.string(),
      "coreAreaBody1": z.string(),
      "coreAreaBody2": z.string(),
      "coreAreaBody3": z.string(),
      "domesticHeading": z.string(),
      "domesticBody1": z.string(),
      "domesticBody2": z.string(),
      "domesticServices": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "roofingHeading": z.string(),
      "roofingBody1": z.string(),
      "roofingBody2": z.string(),
      "roofingBody3": z.string(),
      "loftExtensionHeading": z.string(),
      "loftExtensionBody1": z.string(),
      "loftExtensionBody2": z.string(),
      "loftExtensionBody3": z.string(),
      "commercialHeading": z.string(),
      "commercialBody1": z.string(),
      "commercialBody2": z.string(),
      "commercialBody3": z.string(),
      "tradeHeading": z.string(),
      "tradeBody1": z.string(),
      "tradeItems": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "tradeBody2": z.string(),
      "tempRoofHeading": z.string(),
      "tempRoofBody1": z.string(),
      "tempRoofBody2": z.string(),
      "tempRoofBody3": z.string(),
      "chimneyHeading": z.string(),
      "chimneyBody1": z.string(),
      "chimneyBody2": z.string(),
      "chimneyBody3": z.string(),
      "hireHeading": z.string(),
      "hireBody1": z.string(),
      "hireBody2": z.string(),
      "hireBody3": z.string(),
      "emergencyHeading": z.string(),
      "emergencyBody1": z.string(),
      "emergencyBody2": z.string(),
      "propertyTypesHeading": z.string(),
      "propertyTypesBody1": z.string(),
      "propertyTypes": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "highwaysHeading": z.string(),
      "highwaysBody1": z.string(),
      "highwaysBody2": z.string(),
      "highwaysBody3": z.string(),
      "highwayLinkText": z.string(),
      "highwayLinkUrl": z.string(),
      "howItWorksHeading": z.string(),
      "howItWorksIntro": z.string(),
      "howItWorksSteps": z.array(z.object({
        "id": z.string(),
        "step": z.string(),
        "body": z.string()
      })),
      "whyHeading": z.string(),
      "whyItems": z.array(z.object({
        "id": z.string(),
        "text": z.string()
      })),
      "localAreasHeading": z.string(),
      "localAreasIntro": z.string(),
      "localAreaItems": z.array(z.object({
        "id": z.string(),
        "name": z.string(),
        "body": z.string()
      })),
      "localAreasBody": z.string(),
      "nearbyHeading": z.string(),
      "nearbyLinks": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "href": z.string()
      })),
      "serviceLinksHeading": z.string(),
      "serviceLinks": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "href": z.string(),
        "subtitle": z.string().optional()
      })),
      "ctaHeading": z.string(),
      "ctaBody": z.string(),
      "faqHeading": z.string(),
      "faqs": z.array(z.object({
        "id": z.string(),
        "q": z.string(),
        "a": z.string()
      })),
      "geoSearchHeading": z.string(),
      "geoSearchBody": z.array(z.string()),
      "renewablesHeading": z.string(),
      "renewablesBody1": z.string()
    }),
    scaffolding_in_dover: z.object({
      "metaTitle": z.string(),
      "metaDesc": z.string(),
      "h1": z.string(),
      "eyebrow": z.string(),
      "breadcrumb": z.string(),
      "tagline": z.string(),
      "coreAreaHeading": z.string(),
      "coreAreaBody1": z.string(),
      "coreAreaBody2": z.string(),
      "coreAreaBody3": z.string(),
      "domesticHeading": z.string(),
      "domesticBody1": z.string(),
      "domesticBody2": z.string(),
      "domesticServices": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "roofingHeading": z.string(),
      "roofingBody1": z.string(),
      "roofingBody2": z.string(),
      "roofingBody3": z.string(),
      "loftExtensionHeading": z.string(),
      "loftExtensionBody1": z.string(),
      "loftExtensionBody2": z.string(),
      "loftExtensionBody3": z.string(),
      "commercialHeading": z.string(),
      "commercialBody1": z.string(),
      "commercialBody2": z.string(),
      "commercialBody3": z.string(),
      "tradeHeading": z.string(),
      "tradeBody1": z.string(),
      "tradeItems": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "tradeBody2": z.string(),
      "tempRoofHeading": z.string(),
      "tempRoofBody1": z.string(),
      "tempRoofBody2": z.string(),
      "tempRoofBody3": z.string(),
      "chimneyHeading": z.string(),
      "chimneyBody1": z.string(),
      "chimneyBody2": z.string(),
      "chimneyBody3": z.string(),
      "hireHeading": z.string(),
      "hireBody1": z.string(),
      "hireBody2": z.string(),
      "hireBody3": z.string(),
      "emergencyHeading": z.string(),
      "emergencyBody1": z.string(),
      "emergencyBody2": z.string(),
      "propertyTypesHeading": z.string(),
      "propertyTypesBody1": z.string(),
      "propertyTypes": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "highwaysHeading": z.string(),
      "highwaysBody1": z.string(),
      "highwaysBody2": z.string(),
      "highwaysBody3": z.string(),
      "highwayLinkText": z.string(),
      "highwayLinkUrl": z.string(),
      "howItWorksHeading": z.string(),
      "howItWorksIntro": z.string(),
      "howItWorksSteps": z.array(z.object({
        "id": z.string(),
        "step": z.string(),
        "body": z.string()
      })),
      "whyHeading": z.string(),
      "whyItems": z.array(z.object({
        "id": z.string(),
        "text": z.string()
      })),
      "localAreasHeading": z.string(),
      "localAreasIntro": z.string(),
      "localAreaItems": z.array(z.object({
        "id": z.string(),
        "name": z.string(),
        "body": z.string()
      })),
      "localAreasBody": z.string(),
      "nearbyHeading": z.string(),
      "nearbyLinks": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "href": z.string()
      })),
      "serviceLinksHeading": z.string(),
      "serviceLinks": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "href": z.string(),
        "subtitle": z.string().optional()
      })),
      "ctaHeading": z.string(),
      "ctaBody": z.string(),
      "faqHeading": z.string(),
      "faqs": z.array(z.object({
        "id": z.string(),
        "q": z.string(),
        "a": z.string()
      })),
      "geoSearchHeading": z.string(),
      "geoSearchBody": z.array(z.string()),
      "renewablesHeading": z.string(),
      "renewablesBody1": z.string()
    }),
    scaffolding_in_folkestone: z.object({
      "metaTitle": z.string(),
      "metaDesc": z.string(),
      "h1": z.string(),
      "eyebrow": z.string(),
      "breadcrumb": z.string(),
      "tagline": z.string(),
      "coreAreaHeading": z.string(),
      "coreAreaBody1": z.string(),
      "coreAreaBody2": z.string(),
      "coreAreaBody3": z.string(),
      "domesticHeading": z.string(),
      "domesticBody1": z.string(),
      "domesticBody2": z.string(),
      "domesticServices": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "roofingHeading": z.string(),
      "roofingBody1": z.string(),
      "roofingBody2": z.string(),
      "roofingBody3": z.string(),
      "loftExtensionHeading": z.string(),
      "loftExtensionBody1": z.string(),
      "loftExtensionBody2": z.string(),
      "loftExtensionBody3": z.string(),
      "commercialHeading": z.string(),
      "commercialBody1": z.string(),
      "commercialBody2": z.string(),
      "commercialBody3": z.string(),
      "tradeHeading": z.string(),
      "tradeBody1": z.string(),
      "tradeItems": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "tradeBody2": z.string(),
      "tempRoofHeading": z.string(),
      "tempRoofBody1": z.string(),
      "tempRoofBody2": z.string(),
      "tempRoofBody3": z.string(),
      "chimneyHeading": z.string(),
      "chimneyBody1": z.string(),
      "chimneyBody2": z.string(),
      "chimneyBody3": z.string(),
      "hireHeading": z.string(),
      "hireBody1": z.string(),
      "hireBody2": z.string(),
      "hireBody3": z.string(),
      "emergencyHeading": z.string(),
      "emergencyBody1": z.string(),
      "emergencyBody2": z.string(),
      "propertyTypesHeading": z.string(),
      "propertyTypesBody1": z.string(),
      "propertyTypes": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "highwaysHeading": z.string(),
      "highwaysBody1": z.string(),
      "highwaysBody2": z.string(),
      "highwaysBody3": z.string(),
      "highwayLinkText": z.string(),
      "highwayLinkUrl": z.string(),
      "howItWorksHeading": z.string(),
      "howItWorksIntro": z.string(),
      "howItWorksSteps": z.array(z.object({
        "id": z.string(),
        "step": z.string(),
        "body": z.string()
      })),
      "whyHeading": z.string(),
      "whyItems": z.array(z.object({
        "id": z.string(),
        "text": z.string()
      })),
      "localAreasHeading": z.string(),
      "localAreasIntro": z.string(),
      "localAreaItems": z.array(z.object({
        "id": z.string(),
        "name": z.string(),
        "body": z.string()
      })),
      "localAreasBody": z.string(),
      "nearbyHeading": z.string(),
      "nearbyLinks": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "href": z.string()
      })),
      "serviceLinksHeading": z.string(),
      "serviceLinks": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "href": z.string(),
        "subtitle": z.string().optional()
      })),
      "ctaHeading": z.string(),
      "ctaBody": z.string(),
      "faqHeading": z.string(),
      "faqs": z.array(z.object({
        "id": z.string(),
        "q": z.string(),
        "a": z.string()
      })),
      "geoSearchHeading": z.string(),
      "geoSearchBody": z.array(z.string()),
      "renewablesHeading": z.string(),
      "renewablesBody1": z.string()
    }),
    scaffolding_in_margate: z.object({
      "metaTitle": z.string(),
      "metaDesc": z.string(),
      "h1": z.string(),
      "eyebrow": z.string(),
      "breadcrumb": z.string(),
      "tagline": z.string(),
      "coreAreaHeading": z.string(),
      "coreAreaBody1": z.string(),
      "coreAreaBody2": z.string(),
      "coreAreaBody3": z.string(),
      "domesticHeading": z.string(),
      "domesticBody1": z.string(),
      "domesticBody2": z.string(),
      "domesticServices": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "roofingHeading": z.string(),
      "roofingBody1": z.string(),
      "roofingBody2": z.string(),
      "roofingBody3": z.string(),
      "loftExtensionHeading": z.string(),
      "loftExtensionBody1": z.string(),
      "loftExtensionBody2": z.string(),
      "loftExtensionBody3": z.string(),
      "commercialHeading": z.string(),
      "commercialBody1": z.string(),
      "commercialBody2": z.string(),
      "commercialBody3": z.string(),
      "tradeHeading": z.string(),
      "tradeBody1": z.string(),
      "tradeItems": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "tradeBody2": z.string(),
      "tempRoofHeading": z.string(),
      "tempRoofBody1": z.string(),
      "tempRoofBody2": z.string(),
      "tempRoofBody3": z.string(),
      "chimneyHeading": z.string(),
      "chimneyBody1": z.string(),
      "chimneyBody2": z.string(),
      "chimneyBody3": z.string(),
      "hireHeading": z.string(),
      "hireBody1": z.string(),
      "hireBody2": z.string(),
      "hireBody3": z.string(),
      "emergencyHeading": z.string(),
      "emergencyBody1": z.string(),
      "emergencyBody2": z.string(),
      "propertyTypesHeading": z.string(),
      "propertyTypesBody1": z.string(),
      "propertyTypes": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "highwaysHeading": z.string(),
      "highwaysBody1": z.string(),
      "highwaysBody2": z.string(),
      "highwaysBody3": z.string(),
      "highwayLinkText": z.string(),
      "highwayLinkUrl": z.string(),
      "howItWorksHeading": z.string(),
      "howItWorksIntro": z.string(),
      "howItWorksSteps": z.array(z.object({
        "id": z.string(),
        "step": z.string(),
        "body": z.string()
      })),
      "whyHeading": z.string(),
      "whyItems": z.array(z.object({
        "id": z.string(),
        "text": z.string()
      })),
      "localAreasHeading": z.string(),
      "localAreasIntro": z.string(),
      "localAreaItems": z.array(z.object({
        "id": z.string(),
        "name": z.string(),
        "body": z.string()
      })),
      "localAreasBody": z.string(),
      "nearbyHeading": z.string(),
      "nearbyLinks": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "href": z.string()
      })),
      "serviceLinksHeading": z.string(),
      "serviceLinks": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "href": z.string(),
        "subtitle": z.string().optional()
      })),
      "ctaHeading": z.string(),
      "ctaBody": z.string(),
      "faqHeading": z.string(),
      "faqs": z.array(z.object({
        "id": z.string(),
        "q": z.string(),
        "a": z.string()
      })),
      "geoSearchHeading": z.string(),
      "geoSearchBody": z.array(z.string()),
      "renewablesHeading": z.string(),
      "renewablesBody1": z.string()
    }),
    scaffolding_in_ramsgate: z.object({
      "metaTitle": z.string(),
      "metaDesc": z.string(),
      "h1": z.string(),
      "eyebrow": z.string(),
      "breadcrumb": z.string(),
      "tagline": z.string(),
      "coreAreaHeading": z.string(),
      "coreAreaBody1": z.string(),
      "coreAreaBody2": z.string(),
      "coreAreaBody3": z.string(),
      "domesticHeading": z.string(),
      "domesticBody1": z.string(),
      "domesticBody2": z.string(),
      "domesticServices": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "roofingHeading": z.string(),
      "roofingBody1": z.string(),
      "roofingBody2": z.string(),
      "roofingBody3": z.string(),
      "loftExtensionHeading": z.string(),
      "loftExtensionBody1": z.string(),
      "loftExtensionBody2": z.string(),
      "loftExtensionBody3": z.string(),
      "commercialHeading": z.string(),
      "commercialBody1": z.string(),
      "commercialBody2": z.string(),
      "commercialBody3": z.string(),
      "tradeHeading": z.string(),
      "tradeBody1": z.string(),
      "tradeItems": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "tradeBody2": z.string(),
      "tempRoofHeading": z.string(),
      "tempRoofBody1": z.string(),
      "tempRoofBody2": z.string(),
      "tempRoofBody3": z.string(),
      "chimneyHeading": z.string(),
      "chimneyBody1": z.string(),
      "chimneyBody2": z.string(),
      "chimneyBody3": z.string(),
      "hireHeading": z.string(),
      "hireBody1": z.string(),
      "hireBody2": z.string(),
      "hireBody3": z.string(),
      "emergencyHeading": z.string(),
      "emergencyBody1": z.string(),
      "emergencyBody2": z.string(),
      "propertyTypesHeading": z.string(),
      "propertyTypesBody1": z.string(),
      "propertyTypes": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "highwaysHeading": z.string(),
      "highwaysBody1": z.string(),
      "highwaysBody2": z.string(),
      "highwaysBody3": z.string(),
      "highwayLinkText": z.string(),
      "highwayLinkUrl": z.string(),
      "howItWorksHeading": z.string(),
      "howItWorksIntro": z.string(),
      "howItWorksSteps": z.array(z.object({
        "id": z.string(),
        "step": z.string(),
        "body": z.string()
      })),
      "whyHeading": z.string(),
      "whyItems": z.array(z.object({
        "id": z.string(),
        "text": z.string()
      })),
      "localAreasHeading": z.string(),
      "localAreasIntro": z.string(),
      "localAreaItems": z.array(z.object({
        "id": z.string(),
        "name": z.string(),
        "body": z.string()
      })),
      "localAreasBody": z.string(),
      "nearbyHeading": z.string(),
      "nearbyLinks": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "href": z.string()
      })),
      "serviceLinksHeading": z.string(),
      "serviceLinks": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "href": z.string(),
        "subtitle": z.string().optional()
      })),
      "ctaHeading": z.string(),
      "ctaBody": z.string(),
      "faqHeading": z.string(),
      "faqs": z.array(z.object({
        "id": z.string(),
        "q": z.string(),
        "a": z.string()
      })),
      "geoSearchHeading": z.string(),
      "geoSearchBody": z.array(z.string()),
      "renewablesHeading": z.string(),
      "renewablesBody1": z.string()
    }),
    scaffolding_in_whitstable: z.object({
      "metaTitle": z.string(),
      "metaDesc": z.string(),
      "h1": z.string(),
      "eyebrow": z.string(),
      "breadcrumb": z.string(),
      "tagline": z.string(),
      "coreAreaHeading": z.string(),
      "coreAreaBody1": z.string(),
      "coreAreaBody2": z.string(),
      "coreAreaBody3": z.string(),
      "domesticHeading": z.string(),
      "domesticBody1": z.string(),
      "domesticBody2": z.string(),
      "domesticServices": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "roofingHeading": z.string(),
      "roofingBody1": z.string(),
      "roofingBody2": z.string(),
      "roofingBody3": z.string(),
      "loftExtensionHeading": z.string(),
      "loftExtensionBody1": z.string(),
      "loftExtensionBody2": z.string(),
      "loftExtensionBody3": z.string(),
      "commercialHeading": z.string(),
      "commercialBody1": z.string(),
      "commercialBody2": z.string(),
      "commercialBody3": z.string(),
      "tradeHeading": z.string(),
      "tradeBody1": z.string(),
      "tradeItems": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "tradeBody2": z.string(),
      "tempRoofHeading": z.string(),
      "tempRoofBody1": z.string(),
      "tempRoofBody2": z.string(),
      "tempRoofBody3": z.string(),
      "chimneyHeading": z.string(),
      "chimneyBody1": z.string(),
      "chimneyBody2": z.string(),
      "chimneyBody3": z.string(),
      "hireHeading": z.string(),
      "hireBody1": z.string(),
      "hireBody2": z.string(),
      "hireBody3": z.string(),
      "emergencyHeading": z.string(),
      "emergencyBody1": z.string(),
      "emergencyBody2": z.string(),
      "propertyTypesHeading": z.string(),
      "propertyTypesBody1": z.string(),
      "propertyTypes": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "highwaysHeading": z.string(),
      "highwaysBody1": z.string(),
      "highwaysBody2": z.string(),
      "highwaysBody3": z.string(),
      "highwayLinkText": z.string(),
      "highwayLinkUrl": z.string(),
      "howItWorksHeading": z.string(),
      "howItWorksIntro": z.string(),
      "howItWorksSteps": z.array(z.object({
        "id": z.string(),
        "step": z.string(),
        "body": z.string()
      })),
      "whyHeading": z.string(),
      "whyItems": z.array(z.object({
        "id": z.string(),
        "text": z.string()
      })),
      "localAreasHeading": z.string(),
      "localAreasIntro": z.string(),
      "localAreaItems": z.array(z.object({
        "id": z.string(),
        "name": z.string(),
        "body": z.string()
      })),
      "localAreasBody": z.string(),
      "nearbyHeading": z.string(),
      "nearbyLinks": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "href": z.string()
      })),
      "serviceLinksHeading": z.string(),
      "serviceLinks": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "href": z.string(),
        "subtitle": z.string().optional()
      })),
      "ctaHeading": z.string(),
      "ctaBody": z.string(),
      "faqHeading": z.string(),
      "faqs": z.array(z.object({
        "id": z.string(),
        "q": z.string(),
        "a": z.string()
      })),
      "geoSearchHeading": z.string(),
      "geoSearchBody": z.array(z.string()),
      "renewablesHeading": z.string(),
      "renewablesBody1": z.string()
    }),
    scaffolding_in_herne_bay: z.object({
      "metaTitle": z.string(),
      "metaDesc": z.string(),
      "h1": z.string(),
      "eyebrow": z.string(),
      "breadcrumb": z.string(),
      "tagline": z.string(),
      "coreAreaHeading": z.string(),
      "coreAreaBody1": z.string(),
      "coreAreaBody2": z.string(),
      "coreAreaBody3": z.string(),
      "domesticHeading": z.string(),
      "domesticBody1": z.string(),
      "domesticBody2": z.string(),
      "domesticServices": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "roofingHeading": z.string(),
      "roofingBody1": z.string(),
      "roofingBody2": z.string(),
      "roofingBody3": z.string(),
      "loftExtensionHeading": z.string(),
      "loftExtensionBody1": z.string(),
      "loftExtensionBody2": z.string(),
      "loftExtensionBody3": z.string(),
      "commercialHeading": z.string(),
      "commercialBody1": z.string(),
      "commercialBody2": z.string(),
      "commercialBody3": z.string(),
      "tradeHeading": z.string(),
      "tradeBody1": z.string(),
      "tradeItems": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "tradeBody2": z.string(),
      "tempRoofHeading": z.string(),
      "tempRoofBody1": z.string(),
      "tempRoofBody2": z.string(),
      "tempRoofBody3": z.string(),
      "chimneyHeading": z.string(),
      "chimneyBody1": z.string(),
      "chimneyBody2": z.string(),
      "chimneyBody3": z.string(),
      "hireHeading": z.string(),
      "hireBody1": z.string(),
      "hireBody2": z.string(),
      "hireBody3": z.string(),
      "emergencyHeading": z.string(),
      "emergencyBody1": z.string(),
      "emergencyBody2": z.string(),
      "propertyTypesHeading": z.string(),
      "propertyTypesBody1": z.string(),
      "propertyTypes": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "highwaysHeading": z.string(),
      "highwaysBody1": z.string(),
      "highwaysBody2": z.string(),
      "highwaysBody3": z.string(),
      "highwayLinkText": z.string(),
      "highwayLinkUrl": z.string(),
      "howItWorksHeading": z.string(),
      "howItWorksIntro": z.string(),
      "howItWorksSteps": z.array(z.object({
        "id": z.string(),
        "step": z.string(),
        "body": z.string()
      })),
      "whyHeading": z.string(),
      "whyItems": z.array(z.object({
        "id": z.string(),
        "text": z.string()
      })),
      "localAreasHeading": z.string(),
      "localAreasIntro": z.string(),
      "localAreaItems": z.array(z.object({
        "id": z.string(),
        "name": z.string(),
        "body": z.string()
      })),
      "localAreasBody": z.string(),
      "nearbyHeading": z.string(),
      "nearbyLinks": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "href": z.string()
      })),
      "serviceLinksHeading": z.string(),
      "serviceLinks": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "href": z.string(),
        "subtitle": z.string().optional()
      })),
      "ctaHeading": z.string(),
      "ctaBody": z.string(),
      "faqHeading": z.string(),
      "faqs": z.array(z.object({
        "id": z.string(),
        "q": z.string(),
        "a": z.string()
      })),
      "geoSearchHeading": z.string(),
      "geoSearchBody": z.array(z.string()),
      "renewablesHeading": z.string(),
      "renewablesBody1": z.string()
    }),
    scaffolding_for_detached_houses: z.object({
      "metaTitle": z.string(),
      "metaDesc": z.string(),
      "breadcrumb": z.string(),
      "eyebrow": z.string(),
      "h1": z.string(),
      "tagline": z.string(),
      "introHeading": z.string(),
      "introParagraphs": z.array(z.string()),
      "challengesHeading": z.string(),
      "challengesBody1": z.string(),
      "challengesBody2": z.string(),
      "challengesItems": z.array(z.object({
        "id": z.string(),
        "text": z.string()
      })),
      "workTypesHeading": z.string(),
      "workTypes": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "pricingHeading": z.string(),
      "pricingBody": z.string(),
      "pricingFactors": z.array(z.object({
        "id": z.string(),
        "text": z.string()
      })),
      "pricingCta": z.string(),
      "areasHeading": z.string(),
      "areasBody": z.string(),
      "areaLinks": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "href": z.string()
      })),
      "relatedServices": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "href": z.string()
      })),
      "faqs": z.array(z.object({
        "id": z.string(),
        "q": z.string(),
        "a": z.string()
      }))
    }),
    scaffolding_for_end_of_terrace_houses: z.object({
      "metaTitle": z.string(),
      "metaDesc": z.string(),
      "breadcrumb": z.string(),
      "eyebrow": z.string(),
      "h1": z.string(),
      "tagline": z.string(),
      "introHeading": z.string(),
      "introParagraphs": z.array(z.string()),
      "challengesHeading": z.string(),
      "challengesBody1": z.string(),
      "challengesBody2": z.string(),
      "challengesItems": z.array(z.object({
        "id": z.string(),
        "text": z.string()
      })),
      "workTypesHeading": z.string(),
      "workTypes": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "partyWallHeading": z.string(),
      "partyWallBody1": z.string(),
      "partyWallBody2": z.string(),
      "pricingHeading": z.string(),
      "pricingBody": z.string(),
      "pricingFactors": z.array(z.object({
        "id": z.string(),
        "text": z.string()
      })),
      "pricingCta": z.string(),
      "areasHeading": z.string(),
      "areasBody": z.string(),
      "areaLinks": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "href": z.string()
      })),
      "relatedServices": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "href": z.string()
      })),
      "faqs": z.array(z.object({
        "id": z.string(),
        "q": z.string(),
        "a": z.string()
      }))
    }),
    scaffolding_for_maisonettes: z.object({
      "metaTitle": z.string(),
      "metaDesc": z.string(),
      "breadcrumb": z.string(),
      "eyebrow": z.string(),
      "h1": z.string(),
      "tagline": z.string(),
      "introHeading": z.string(),
      "introParagraphs": z.array(z.string()),
      "challengesHeading": z.string(),
      "challengesBody1": z.string(),
      "challengesBody2": z.string(),
      "challengesItems": z.array(z.object({
        "id": z.string(),
        "text": z.string()
      })),
      "workTypesHeading": z.string(),
      "workTypes": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "leaseholderHeading": z.string(),
      "leaseholderBody1": z.string(),
      "leaseholderBody2": z.string(),
      "pricingHeading": z.string(),
      "pricingBody": z.string(),
      "pricingFactors": z.array(z.object({
        "id": z.string(),
        "text": z.string()
      })),
      "pricingCta": z.string(),
      "areasHeading": z.string(),
      "areasBody": z.string(),
      "areaLinks": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "href": z.string()
      })),
      "relatedServices": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "href": z.string()
      })),
      "faqs": z.array(z.object({
        "id": z.string(),
        "q": z.string(),
        "a": z.string()
      }))
    }),
    scaffolding_for_garage_conversions: z.object({
      "faqs": z.array(z.object({
        "id": z.string(),
        "q": z.string(),
        "a": z.string()
      }))
    }),
    scaffolding_in_chelmsford: z.object({
      "metaTitle": z.string(),
      "metaDesc": z.string(),
      "h1": z.string(),
      "eyebrow": z.string(),
      "breadcrumb": z.string(),
      "tagline": z.string(),
      "coreAreaHeading": z.string(),
      "coreAreaBody1": z.string(),
      "coreAreaBody2": z.string(),
      "coreAreaBody3": z.string(),
      "domesticHeading": z.string(),
      "domesticBody1": z.string(),
      "domesticBody2": z.string(),
      "domesticServices": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "roofingHeading": z.string(),
      "roofingBody1": z.string(),
      "roofingBody2": z.string(),
      "roofingBody3": z.string(),
      "loftExtensionHeading": z.string(),
      "loftExtensionBody1": z.string(),
      "loftExtensionBody2": z.string(),
      "loftExtensionBody3": z.string(),
      "commercialHeading": z.string(),
      "commercialBody1": z.string(),
      "commercialBody2": z.string(),
      "commercialBody3": z.string(),
      "tradeHeading": z.string(),
      "tradeBody1": z.string(),
      "tradeItems": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "tradeBody2": z.string(),
      "tempRoofHeading": z.string(),
      "tempRoofBody1": z.string(),
      "tempRoofBody2": z.string(),
      "tempRoofBody3": z.string(),
      "chimneyHeading": z.string(),
      "chimneyBody1": z.string(),
      "chimneyBody2": z.string(),
      "chimneyBody3": z.string(),
      "hireHeading": z.string(),
      "hireBody1": z.string(),
      "hireBody2": z.string(),
      "hireBody3": z.string(),
      "emergencyHeading": z.string(),
      "emergencyBody1": z.string(),
      "emergencyBody2": z.string(),
      "propertyTypesHeading": z.string(),
      "propertyTypesBody1": z.string(),
      "propertyTypes": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "highwaysHeading": z.string(),
      "highwaysBody1": z.string(),
      "highwaysBody2": z.string(),
      "highwaysBody3": z.string(),
      "highwayLinkText": z.string(),
      "highwayLinkUrl": z.string(),
      "howItWorksHeading": z.string(),
      "howItWorksIntro": z.string(),
      "howItWorksSteps": z.array(z.object({
        "id": z.string(),
        "step": z.string(),
        "body": z.string()
      })),
      "whyHeading": z.string(),
      "whyItems": z.array(z.object({
        "id": z.string(),
        "text": z.string()
      })),
      "localAreasHeading": z.string(),
      "localAreasIntro": z.string(),
      "localAreaItems": z.array(z.object({
        "id": z.string(),
        "name": z.string(),
        "body": z.string()
      })),
      "localAreasBody": z.string(),
      "nearbyHeading": z.string(),
      "nearbyLinks": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "href": z.string()
      })),
      "serviceLinksHeading": z.string(),
      "serviceLinks": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "href": z.string(),
        "subtitle": z.string().optional()
      })),
      "ctaHeading": z.string(),
      "ctaBody": z.string(),
      "faqHeading": z.string(),
      "faqs": z.array(z.object({
        "id": z.string(),
        "q": z.string(),
        "a": z.string()
      })),
      "geoSearchHeading": z.string(),
      "geoSearchBody": z.array(z.string()),
      "renewablesHeading": z.string(),
      "renewablesBody1": z.string()
    }),
    scaffolding_in_crawley: z.object({
      "metaTitle": z.string(),
      "metaDesc": z.string(),
      "h1": z.string(),
      "eyebrow": z.string(),
      "breadcrumb": z.string(),
      "tagline": z.string(),
      "coreAreaHeading": z.string(),
      "coreAreaBody1": z.string(),
      "coreAreaBody2": z.string(),
      "coreAreaBody3": z.string(),
      "domesticHeading": z.string(),
      "domesticBody1": z.string(),
      "domesticBody2": z.string(),
      "domesticServices": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "roofingHeading": z.string(),
      "roofingBody1": z.string(),
      "roofingBody2": z.string(),
      "roofingBody3": z.string(),
      "loftExtensionHeading": z.string(),
      "loftExtensionBody1": z.string(),
      "loftExtensionBody2": z.string(),
      "loftExtensionBody3": z.string(),
      "commercialHeading": z.string(),
      "commercialBody1": z.string(),
      "commercialBody2": z.string(),
      "commercialBody3": z.string(),
      "tradeHeading": z.string(),
      "tradeBody1": z.string(),
      "tradeItems": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "tradeBody2": z.string(),
      "tempRoofHeading": z.string(),
      "tempRoofBody1": z.string(),
      "tempRoofBody2": z.string(),
      "tempRoofBody3": z.string(),
      "chimneyHeading": z.string(),
      "chimneyBody1": z.string(),
      "chimneyBody2": z.string(),
      "chimneyBody3": z.string(),
      "hireHeading": z.string(),
      "hireBody1": z.string(),
      "hireBody2": z.string(),
      "hireBody3": z.string(),
      "emergencyHeading": z.string(),
      "emergencyBody1": z.string(),
      "emergencyBody2": z.string(),
      "propertyTypesHeading": z.string(),
      "propertyTypesBody1": z.string(),
      "propertyTypes": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "highwaysHeading": z.string(),
      "highwaysBody1": z.string(),
      "highwaysBody2": z.string(),
      "highwaysBody3": z.string(),
      "highwayLinkText": z.string(),
      "highwayLinkUrl": z.string(),
      "howItWorksHeading": z.string(),
      "howItWorksIntro": z.string(),
      "howItWorksSteps": z.array(z.object({
        "id": z.string(),
        "step": z.string(),
        "body": z.string()
      })),
      "whyHeading": z.string(),
      "whyItems": z.array(z.object({
        "id": z.string(),
        "text": z.string()
      })),
      "localAreasHeading": z.string(),
      "localAreasIntro": z.string(),
      "localAreaItems": z.array(z.object({
        "id": z.string(),
        "name": z.string(),
        "body": z.string()
      })),
      "localAreasBody": z.string(),
      "nearbyHeading": z.string(),
      "nearbyLinks": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "href": z.string()
      })),
      "serviceLinksHeading": z.string(),
      "serviceLinks": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "href": z.string(),
        "subtitle": z.string().optional()
      })),
      "ctaHeading": z.string(),
      "ctaBody": z.string(),
      "faqHeading": z.string(),
      "faqs": z.array(z.object({
        "id": z.string(),
        "q": z.string(),
        "a": z.string()
      })),
      "geoSearchHeading": z.string(),
      "geoSearchBody": z.array(z.string()),
      "renewablesHeading": z.string(),
      "renewablesBody1": z.string()
    }),
    scaffolding_in_horsham: z.object({
      "metaTitle": z.string(),
      "metaDesc": z.string(),
      "h1": z.string(),
      "eyebrow": z.string(),
      "breadcrumb": z.string(),
      "tagline": z.string(),
      "coreAreaHeading": z.string(),
      "coreAreaBody1": z.string(),
      "coreAreaBody2": z.string(),
      "coreAreaBody3": z.string(),
      "domesticHeading": z.string(),
      "domesticBody1": z.string(),
      "domesticBody2": z.string(),
      "domesticServices": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "roofingHeading": z.string(),
      "roofingBody1": z.string(),
      "roofingBody2": z.string(),
      "roofingBody3": z.string(),
      "loftExtensionHeading": z.string(),
      "loftExtensionBody1": z.string(),
      "loftExtensionBody2": z.string(),
      "loftExtensionBody3": z.string(),
      "commercialHeading": z.string(),
      "commercialBody1": z.string(),
      "commercialBody2": z.string(),
      "commercialBody3": z.string(),
      "tradeHeading": z.string(),
      "tradeBody1": z.string(),
      "tradeItems": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "tradeBody2": z.string(),
      "tempRoofHeading": z.string(),
      "tempRoofBody1": z.string(),
      "tempRoofBody2": z.string(),
      "tempRoofBody3": z.string(),
      "chimneyHeading": z.string(),
      "chimneyBody1": z.string(),
      "chimneyBody2": z.string(),
      "chimneyBody3": z.string(),
      "hireHeading": z.string(),
      "hireBody1": z.string(),
      "hireBody2": z.string(),
      "hireBody3": z.string(),
      "emergencyHeading": z.string(),
      "emergencyBody1": z.string(),
      "emergencyBody2": z.string(),
      "propertyTypesHeading": z.string(),
      "propertyTypesBody1": z.string(),
      "propertyTypes": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "highwaysHeading": z.string(),
      "highwaysBody1": z.string(),
      "highwaysBody2": z.string(),
      "highwaysBody3": z.string(),
      "highwayLinkText": z.string(),
      "highwayLinkUrl": z.string(),
      "howItWorksHeading": z.string(),
      "howItWorksIntro": z.string(),
      "howItWorksSteps": z.array(z.object({
        "id": z.string(),
        "step": z.string(),
        "body": z.string()
      })),
      "whyHeading": z.string(),
      "whyItems": z.array(z.object({
        "id": z.string(),
        "text": z.string()
      })),
      "localAreasHeading": z.string(),
      "localAreasIntro": z.string(),
      "localAreaItems": z.array(z.object({
        "id": z.string(),
        "name": z.string(),
        "body": z.string()
      })),
      "localAreasBody": z.string(),
      "nearbyHeading": z.string(),
      "nearbyLinks": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "href": z.string()
      })),
      "serviceLinksHeading": z.string(),
      "serviceLinks": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "href": z.string(),
        "subtitle": z.string().optional()
      })),
      "ctaHeading": z.string(),
      "ctaBody": z.string(),
      "faqHeading": z.string(),
      "faqs": z.array(z.object({
        "id": z.string(),
        "q": z.string(),
        "a": z.string()
      })),
      "geoSearchHeading": z.string(),
      "geoSearchBody": z.array(z.string()),
      "renewablesHeading": z.string(),
      "renewablesBody1": z.string()
    }),
    scaffolding_in_epsom: z.object({
      "metaTitle": z.string(),
      "metaDesc": z.string(),
      "h1": z.string(),
      "eyebrow": z.string(),
      "breadcrumb": z.string(),
      "tagline": z.string(),
      "coreAreaHeading": z.string(),
      "coreAreaBody1": z.string(),
      "coreAreaBody2": z.string(),
      "coreAreaBody3": z.string(),
      "domesticHeading": z.string(),
      "domesticBody1": z.string(),
      "domesticBody2": z.string(),
      "domesticServices": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "roofingHeading": z.string(),
      "roofingBody1": z.string(),
      "roofingBody2": z.string(),
      "roofingBody3": z.string(),
      "loftExtensionHeading": z.string(),
      "loftExtensionBody1": z.string(),
      "loftExtensionBody2": z.string(),
      "loftExtensionBody3": z.string(),
      "commercialHeading": z.string(),
      "commercialBody1": z.string(),
      "commercialBody2": z.string(),
      "commercialBody3": z.string(),
      "tradeHeading": z.string(),
      "tradeBody1": z.string(),
      "tradeItems": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "tradeBody2": z.string(),
      "tempRoofHeading": z.string(),
      "tempRoofBody1": z.string(),
      "tempRoofBody2": z.string(),
      "tempRoofBody3": z.string(),
      "chimneyHeading": z.string(),
      "chimneyBody1": z.string(),
      "chimneyBody2": z.string(),
      "chimneyBody3": z.string(),
      "hireHeading": z.string(),
      "hireBody1": z.string(),
      "hireBody2": z.string(),
      "hireBody3": z.string(),
      "emergencyHeading": z.string(),
      "emergencyBody1": z.string(),
      "emergencyBody2": z.string(),
      "propertyTypesHeading": z.string(),
      "propertyTypesBody1": z.string(),
      "propertyTypes": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "highwaysHeading": z.string(),
      "highwaysBody1": z.string(),
      "highwaysBody2": z.string(),
      "highwaysBody3": z.string(),
      "highwayLinkText": z.string(),
      "highwayLinkUrl": z.string(),
      "howItWorksHeading": z.string(),
      "howItWorksIntro": z.string(),
      "howItWorksSteps": z.array(z.object({
        "id": z.string(),
        "step": z.string(),
        "body": z.string()
      })),
      "whyHeading": z.string(),
      "whyItems": z.array(z.object({
        "id": z.string(),
        "text": z.string()
      })),
      "localAreasHeading": z.string(),
      "localAreasIntro": z.string(),
      "localAreaItems": z.array(z.object({
        "id": z.string(),
        "name": z.string(),
        "body": z.string()
      })),
      "localAreasBody": z.string(),
      "nearbyHeading": z.string(),
      "nearbyLinks": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "href": z.string()
      })),
      "serviceLinksHeading": z.string(),
      "serviceLinks": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "href": z.string(),
        "subtitle": z.string().optional()
      })),
      "ctaHeading": z.string(),
      "ctaBody": z.string(),
      "faqHeading": z.string(),
      "faqs": z.array(z.object({
        "id": z.string(),
        "q": z.string(),
        "a": z.string()
      })),
      "geoSearchHeading": z.string(),
      "geoSearchBody": z.array(z.string()),
      "renewablesHeading": z.string(),
      "renewablesBody1": z.string()
    }),
    scaffolding_in_caterham: z.object({
      "metaTitle": z.string(),
      "metaDesc": z.string(),
      "h1": z.string(),
      "eyebrow": z.string(),
      "breadcrumb": z.string(),
      "tagline": z.string(),
      "coreAreaHeading": z.string(),
      "coreAreaBody1": z.string(),
      "coreAreaBody2": z.string(),
      "coreAreaBody3": z.string(),
      "domesticHeading": z.string(),
      "domesticBody1": z.string(),
      "domesticBody2": z.string(),
      "domesticServices": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "roofingHeading": z.string(),
      "roofingBody1": z.string(),
      "roofingBody2": z.string(),
      "roofingBody3": z.string(),
      "loftExtensionHeading": z.string(),
      "loftExtensionBody1": z.string(),
      "loftExtensionBody2": z.string(),
      "loftExtensionBody3": z.string(),
      "commercialHeading": z.string(),
      "commercialBody1": z.string(),
      "commercialBody2": z.string(),
      "commercialBody3": z.string(),
      "tradeHeading": z.string(),
      "tradeBody1": z.string(),
      "tradeItems": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "tradeBody2": z.string(),
      "tempRoofHeading": z.string(),
      "tempRoofBody1": z.string(),
      "tempRoofBody2": z.string(),
      "tempRoofBody3": z.string(),
      "chimneyHeading": z.string(),
      "chimneyBody1": z.string(),
      "chimneyBody2": z.string(),
      "chimneyBody3": z.string(),
      "hireHeading": z.string(),
      "hireBody1": z.string(),
      "hireBody2": z.string(),
      "hireBody3": z.string(),
      "emergencyHeading": z.string(),
      "emergencyBody1": z.string(),
      "emergencyBody2": z.string(),
      "propertyTypesHeading": z.string(),
      "propertyTypesBody1": z.string(),
      "propertyTypes": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "highwaysHeading": z.string(),
      "highwaysBody1": z.string(),
      "highwaysBody2": z.string(),
      "highwaysBody3": z.string(),
      "highwayLinkText": z.string(),
      "highwayLinkUrl": z.string(),
      "howItWorksHeading": z.string(),
      "howItWorksIntro": z.string(),
      "howItWorksSteps": z.array(z.object({
        "id": z.string(),
        "step": z.string(),
        "body": z.string()
      })),
      "whyHeading": z.string(),
      "whyItems": z.array(z.object({
        "id": z.string(),
        "text": z.string()
      })),
      "localAreasHeading": z.string(),
      "localAreasIntro": z.string(),
      "localAreaItems": z.array(z.object({
        "id": z.string(),
        "name": z.string(),
        "body": z.string()
      })),
      "localAreasBody": z.string(),
      "nearbyHeading": z.string(),
      "nearbyLinks": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "href": z.string()
      })),
      "serviceLinksHeading": z.string(),
      "serviceLinks": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "href": z.string(),
        "subtitle": z.string().optional()
      })),
      "ctaHeading": z.string(),
      "ctaBody": z.string(),
      "faqHeading": z.string(),
      "faqs": z.array(z.object({
        "id": z.string(),
        "q": z.string(),
        "a": z.string()
      })),
      "geoSearchHeading": z.string(),
      "geoSearchBody": z.array(z.string()),
      "renewablesHeading": z.string(),
      "renewablesBody1": z.string()
    }),
    scaffolding_for_universities: z.object({
      "metaTitle": z.string(),
      "metaDesc": z.string(),
      "breadcrumb": z.string(),
      "eyebrow": z.string(),
      "h1": z.string(),
      "tagline": z.string(),
      "introHeading": z.string(),
      "introParagraphs": z.array(z.string()),
      "constraintsHeading": z.string(),
      "constraintsBody1": z.string(),
      "constraintsBody2": z.string(),
      "constraintsItems": z.array(z.object({
        "id": z.string(),
        "text": z.string()
      })),
      "workTypesHeading": z.string(),
      "workTypes": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "pricingHeading": z.string(),
      "pricingBody": z.string(),
      "pricingFactors": z.array(z.object({
        "id": z.string(),
        "text": z.string()
      })),
      "pricingCta": z.string(),
      "areasHeading": z.string(),
      "areasBody": z.string(),
      "areaLinks": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "href": z.string()
      })),
      "relatedServices": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "href": z.string()
      })),
      "faqs": z.array(z.object({
        "id": z.string(),
        "q": z.string(),
        "a": z.string()
      }))
    }),
    scaffolding_for_student_accommodation: z.object({
      "metaTitle": z.string(),
      "metaDesc": z.string(),
      "breadcrumb": z.string(),
      "eyebrow": z.string(),
      "h1": z.string(),
      "tagline": z.string(),
      "introHeading": z.string(),
      "introParagraphs": z.array(z.string()),
      "constraintsHeading": z.string(),
      "constraintsBody1": z.string(),
      "constraintsBody2": z.string(),
      "constraintsItems": z.array(z.object({
        "id": z.string(),
        "text": z.string()
      })),
      "workTypesHeading": z.string(),
      "workTypes": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "pricingHeading": z.string(),
      "pricingBody": z.string(),
      "pricingFactors": z.array(z.object({
        "id": z.string(),
        "text": z.string()
      })),
      "pricingCta": z.string(),
      "areasHeading": z.string(),
      "areasBody": z.string(),
      "areaLinks": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "href": z.string()
      })),
      "relatedServices": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "href": z.string()
      })),
      "faqs": z.array(z.object({
        "id": z.string(),
        "q": z.string(),
        "a": z.string()
      }))
    }),
    emergency_scaffolding_south_east_london: z.object({
      "metaTitle": z.string(),
      "metaDesc": z.string(),
      "breadcrumb": z.string(),
      "eyebrow": z.string(),
      "h1": z.string(),
      "tagline": z.string(),
      "introHeading": z.string(),
      "introParagraphs": z.array(z.string()),
      "responseHeading": z.string(),
      "responseItems": z.array(z.object({
        "id": z.string(),
        "text": z.string()
      })),
      "situationsHeading": z.string(),
      "workTypes": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "areasHeading": z.string(),
      "areasBody": z.string(),
      "areaLinks": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "href": z.string()
      })),
      "relatedServices": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "href": z.string()
      })),
      "faqs": z.array(z.object({
        "id": z.string(),
        "q": z.string(),
        "a": z.string()
      }))
    }),
    domestic_scaffolding_south_east_london: z.object({
      "metaTitle": z.string(),
      "metaDesc": z.string(),
      "breadcrumb": z.string(),
      "eyebrow": z.string(),
      "h1": z.string(),
      "tagline": z.string(),
      "introHeading": z.string(),
      "introParagraphs": z.array(z.string()),
      "workTypesHeading": z.string(),
      "workTypes": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "areasHeading": z.string(),
      "areasBody": z.string(),
      "areaLinks": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "href": z.string()
      })),
      "relatedServices": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "href": z.string()
      })),
      "faqs": z.array(z.object({
        "id": z.string(),
        "q": z.string(),
        "a": z.string()
      }))
    }),
    commercial_scaffolding_south_east_london: z.object({
      "metaTitle": z.string(),
      "metaDesc": z.string(),
      "breadcrumb": z.string(),
      "eyebrow": z.string(),
      "h1": z.string(),
      "tagline": z.string(),
      "introHeading": z.string(),
      "introParagraphs": z.array(z.string()),
      "workTypesHeading": z.string(),
      "workTypes": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "areasHeading": z.string(),
      "areasBody": z.string(),
      "areaLinks": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "href": z.string()
      })),
      "relatedServices": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "href": z.string()
      })),
      "faqs": z.array(z.object({
        "id": z.string(),
        "q": z.string(),
        "a": z.string()
      }))
    }),
    scaffolding_in_east_grinstead: z.object({
      "metaTitle": z.string(),
      "metaDesc": z.string(),
      "h1": z.string(),
      "eyebrow": z.string(),
      "breadcrumb": z.string(),
      "tagline": z.string(),
      "coreAreaHeading": z.string(),
      "coreAreaBody1": z.string(),
      "coreAreaBody2": z.string(),
      "coreAreaBody3": z.string(),
      "domesticHeading": z.string(),
      "domesticBody1": z.string(),
      "domesticBody2": z.string(),
      "domesticServices": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "roofingHeading": z.string(),
      "roofingBody1": z.string(),
      "roofingBody2": z.string(),
      "roofingBody3": z.string(),
      "loftExtensionHeading": z.string(),
      "loftExtensionBody1": z.string(),
      "loftExtensionBody2": z.string(),
      "loftExtensionBody3": z.string(),
      "commercialHeading": z.string(),
      "commercialBody1": z.string(),
      "commercialBody2": z.string(),
      "commercialBody3": z.string(),
      "tradeHeading": z.string(),
      "tradeBody1": z.string(),
      "tradeItems": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "tradeBody2": z.string(),
      "tempRoofHeading": z.string(),
      "tempRoofBody1": z.string(),
      "tempRoofBody2": z.string(),
      "tempRoofBody3": z.string(),
      "chimneyHeading": z.string(),
      "chimneyBody1": z.string(),
      "chimneyBody2": z.string(),
      "chimneyBody3": z.string(),
      "hireHeading": z.string(),
      "hireBody1": z.string(),
      "hireBody2": z.string(),
      "hireBody3": z.string(),
      "emergencyHeading": z.string(),
      "emergencyBody1": z.string(),
      "emergencyBody2": z.string(),
      "propertyTypesHeading": z.string(),
      "propertyTypesBody1": z.string(),
      "propertyTypes": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "highwaysHeading": z.string(),
      "highwaysBody1": z.string(),
      "highwaysBody2": z.string(),
      "highwaysBody3": z.string(),
      "highwayLinkText": z.string(),
      "highwayLinkUrl": z.string(),
      "howItWorksHeading": z.string(),
      "howItWorksIntro": z.string(),
      "howItWorksSteps": z.array(z.object({
        "id": z.string(),
        "step": z.string(),
        "body": z.string()
      })),
      "whyHeading": z.string(),
      "whyItems": z.array(z.object({
        "id": z.string(),
        "text": z.string()
      })),
      "localAreasHeading": z.string(),
      "localAreasIntro": z.string(),
      "localAreaItems": z.array(z.object({
        "id": z.string(),
        "name": z.string(),
        "body": z.string()
      })),
      "localAreasBody": z.string(),
      "nearbyHeading": z.string(),
      "nearbyLinks": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "href": z.string()
      })),
      "serviceLinksHeading": z.string(),
      "serviceLinks": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "href": z.string(),
        "subtitle": z.string().optional()
      })),
      "ctaHeading": z.string(),
      "ctaBody": z.string(),
      "faqHeading": z.string(),
      "faqs": z.array(z.object({
        "id": z.string(),
        "q": z.string(),
        "a": z.string()
      })),
      "geoSearchHeading": z.string(),
      "geoSearchBody": z.array(z.string()),
      "renewablesHeading": z.string(),
      "renewablesBody1": z.string()
    }),
    scaffolding_in_haywards_heath: z.object({
      "metaTitle": z.string(),
      "metaDesc": z.string(),
      "h1": z.string(),
      "eyebrow": z.string(),
      "breadcrumb": z.string(),
      "tagline": z.string(),
      "coreAreaHeading": z.string(),
      "coreAreaBody1": z.string(),
      "coreAreaBody2": z.string(),
      "coreAreaBody3": z.string(),
      "domesticHeading": z.string(),
      "domesticBody1": z.string(),
      "domesticBody2": z.string(),
      "domesticServices": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "roofingHeading": z.string(),
      "roofingBody1": z.string(),
      "roofingBody2": z.string(),
      "roofingBody3": z.string(),
      "loftExtensionHeading": z.string(),
      "loftExtensionBody1": z.string(),
      "loftExtensionBody2": z.string(),
      "loftExtensionBody3": z.string(),
      "commercialHeading": z.string(),
      "commercialBody1": z.string(),
      "commercialBody2": z.string(),
      "commercialBody3": z.string(),
      "tradeHeading": z.string(),
      "tradeBody1": z.string(),
      "tradeItems": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "tradeBody2": z.string(),
      "tempRoofHeading": z.string(),
      "tempRoofBody1": z.string(),
      "tempRoofBody2": z.string(),
      "tempRoofBody3": z.string(),
      "chimneyHeading": z.string(),
      "chimneyBody1": z.string(),
      "chimneyBody2": z.string(),
      "chimneyBody3": z.string(),
      "hireHeading": z.string(),
      "hireBody1": z.string(),
      "hireBody2": z.string(),
      "hireBody3": z.string(),
      "emergencyHeading": z.string(),
      "emergencyBody1": z.string(),
      "emergencyBody2": z.string(),
      "propertyTypesHeading": z.string(),
      "propertyTypesBody1": z.string(),
      "propertyTypes": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "highwaysHeading": z.string(),
      "highwaysBody1": z.string(),
      "highwaysBody2": z.string(),
      "highwaysBody3": z.string(),
      "highwayLinkText": z.string(),
      "highwayLinkUrl": z.string(),
      "howItWorksHeading": z.string(),
      "howItWorksIntro": z.string(),
      "howItWorksSteps": z.array(z.object({
        "id": z.string(),
        "step": z.string(),
        "body": z.string()
      })),
      "whyHeading": z.string(),
      "whyItems": z.array(z.object({
        "id": z.string(),
        "text": z.string()
      })),
      "localAreasHeading": z.string(),
      "localAreasIntro": z.string(),
      "localAreaItems": z.array(z.object({
        "id": z.string(),
        "name": z.string(),
        "body": z.string()
      })),
      "localAreasBody": z.string(),
      "nearbyHeading": z.string(),
      "nearbyLinks": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "href": z.string()
      })),
      "serviceLinksHeading": z.string(),
      "serviceLinks": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "href": z.string(),
        "subtitle": z.string().optional()
      })),
      "ctaHeading": z.string(),
      "ctaBody": z.string(),
      "faqHeading": z.string(),
      "faqs": z.array(z.object({
        "id": z.string(),
        "q": z.string(),
        "a": z.string()
      })),
      "geoSearchHeading": z.string(),
      "geoSearchBody": z.array(z.string()),
      "renewablesHeading": z.string(),
      "renewablesBody1": z.string()
    }),
    scaffolding_in_leatherhead: z.object({
      "metaTitle": z.string(),
      "metaDesc": z.string(),
      "h1": z.string(),
      "eyebrow": z.string(),
      "breadcrumb": z.string(),
      "tagline": z.string(),
      "coreAreaHeading": z.string(),
      "coreAreaBody1": z.string(),
      "coreAreaBody2": z.string(),
      "coreAreaBody3": z.string(),
      "domesticHeading": z.string(),
      "domesticBody1": z.string(),
      "domesticBody2": z.string(),
      "domesticServices": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "roofingHeading": z.string(),
      "roofingBody1": z.string(),
      "roofingBody2": z.string(),
      "roofingBody3": z.string(),
      "loftExtensionHeading": z.string(),
      "loftExtensionBody1": z.string(),
      "loftExtensionBody2": z.string(),
      "loftExtensionBody3": z.string(),
      "commercialHeading": z.string(),
      "commercialBody1": z.string(),
      "commercialBody2": z.string(),
      "commercialBody3": z.string(),
      "tradeHeading": z.string(),
      "tradeBody1": z.string(),
      "tradeItems": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "tradeBody2": z.string(),
      "tempRoofHeading": z.string(),
      "tempRoofBody1": z.string(),
      "tempRoofBody2": z.string(),
      "tempRoofBody3": z.string(),
      "chimneyHeading": z.string(),
      "chimneyBody1": z.string(),
      "chimneyBody2": z.string(),
      "chimneyBody3": z.string(),
      "hireHeading": z.string(),
      "hireBody1": z.string(),
      "hireBody2": z.string(),
      "hireBody3": z.string(),
      "emergencyHeading": z.string(),
      "emergencyBody1": z.string(),
      "emergencyBody2": z.string(),
      "propertyTypesHeading": z.string(),
      "propertyTypesBody1": z.string(),
      "propertyTypes": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "highwaysHeading": z.string(),
      "highwaysBody1": z.string(),
      "highwaysBody2": z.string(),
      "highwaysBody3": z.string(),
      "highwayLinkText": z.string(),
      "highwayLinkUrl": z.string(),
      "howItWorksHeading": z.string(),
      "howItWorksIntro": z.string(),
      "howItWorksSteps": z.array(z.object({
        "id": z.string(),
        "step": z.string(),
        "body": z.string()
      })),
      "whyHeading": z.string(),
      "whyItems": z.array(z.object({
        "id": z.string(),
        "text": z.string()
      })),
      "localAreasHeading": z.string(),
      "localAreasIntro": z.string(),
      "localAreaItems": z.array(z.object({
        "id": z.string(),
        "name": z.string(),
        "body": z.string()
      })),
      "localAreasBody": z.string(),
      "nearbyHeading": z.string(),
      "nearbyLinks": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "href": z.string()
      })),
      "serviceLinksHeading": z.string(),
      "serviceLinks": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "href": z.string(),
        "subtitle": z.string().optional()
      })),
      "ctaHeading": z.string(),
      "ctaBody": z.string(),
      "faqHeading": z.string(),
      "faqs": z.array(z.object({
        "id": z.string(),
        "q": z.string(),
        "a": z.string()
      })),
      "geoSearchHeading": z.string(),
      "geoSearchBody": z.array(z.string()),
      "renewablesHeading": z.string(),
      "renewablesBody1": z.string()
    }),
    scaffolding_for_power_stations: z.object({
      "metaTitle": z.string(),
      "metaDesc": z.string(),
      "breadcrumb": z.string(),
      "eyebrow": z.string(),
      "h1": z.string(),
      "tagline": z.string(),
      "introHeading": z.string(),
      "introParagraphs": z.array(z.string()),
      "constraintsHeading": z.string(),
      "constraintsBody1": z.string(),
      "constraintsBody2": z.string(),
      "constraintsItems": z.array(z.object({
        "id": z.string(),
        "text": z.string()
      })),
      "workTypesHeading": z.string(),
      "workTypes": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "pricingHeading": z.string(),
      "pricingBody": z.string(),
      "pricingFactors": z.array(z.object({
        "id": z.string(),
        "text": z.string()
      })),
      "pricingCta": z.string(),
      "areasHeading": z.string(),
      "areasBody": z.string(),
      "areaLinks": z.array(z.object({
        "id": z.string(),
        "href": z.string(),
        "label": z.string()
      })),
      "relatedServices": z.array(z.object({
        "id": z.string(),
        "href": z.string(),
        "label": z.string()
      })),
      "faqs": z.array(z.object({
        "id": z.string(),
        "q": z.string(),
        "a": z.string()
      }))
    }),
    emergency_scaffolding_croydon: z.object({
      "metaTitle": z.string(),
      "metaDesc": z.string(),
      "breadcrumb": z.string(),
      "eyebrow": z.string(),
      "h1": z.string(),
      "tagline": z.string(),
      "introHeading": z.string(),
      "introParagraphs": z.array(z.string()),
      "responseHeading": z.string(),
      "responseItems": z.array(z.object({
        "id": z.string(),
        "text": z.string()
      })),
      "situationsHeading": z.string(),
      "workTypes": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "areasHeading": z.string(),
      "areasBody": z.string(),
      "areaLinks": z.array(z.object({
        "id": z.string(),
        "href": z.string(),
        "label": z.string()
      })),
      "relatedServices": z.array(z.object({
        "id": z.string(),
        "href": z.string(),
        "label": z.string()
      })),
      "faqs": z.array(z.object({
        "id": z.string(),
        "q": z.string(),
        "a": z.string()
      }))
    }),
    chimney_scaffolding_croydon: z.object({
      "metaTitle": z.string(),
      "metaDesc": z.string(),
      "breadcrumb": z.string(),
      "eyebrow": z.string(),
      "h1": z.string(),
      "tagline": z.string(),
      "introHeading": z.string(),
      "introParagraphs": z.array(z.string()),
      "responseHeading": z.string(),
      "responseItems": z.array(z.object({
        "id": z.string(),
        "text": z.string()
      })),
      "situationsHeading": z.string(),
      "workTypes": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "areasHeading": z.string(),
      "areasBody": z.string(),
      "areaLinks": z.array(z.object({
        "id": z.string(),
        "href": z.string(),
        "label": z.string()
      })),
      "relatedServices": z.array(z.object({
        "id": z.string(),
        "href": z.string(),
        "label": z.string()
      })),
      "faqs": z.array(z.object({
        "id": z.string(),
        "q": z.string(),
        "a": z.string()
      }))
    }),
    domestic_scaffolding_croydon: z.object({
      "metaTitle": z.string(),
      "metaDesc": z.string(),
      "breadcrumb": z.string(),
      "eyebrow": z.string(),
      "h1": z.string(),
      "tagline": z.string(),
      "introHeading": z.string(),
      "introParagraphs": z.array(z.string()),
      "responseHeading": z.string(),
      "responseItems": z.array(z.object({
        "id": z.string(),
        "text": z.string()
      })),
      "situationsHeading": z.string(),
      "workTypes": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "areasHeading": z.string(),
      "areasBody": z.string(),
      "areaLinks": z.array(z.object({
        "id": z.string(),
        "href": z.string(),
        "label": z.string()
      })),
      "relatedServices": z.array(z.object({
        "id": z.string(),
        "href": z.string(),
        "label": z.string()
      })),
      "faqs": z.array(z.object({
        "id": z.string(),
        "q": z.string(),
        "a": z.string()
      }))
    }),
    commercial_scaffolding_croydon: z.object({
      "metaTitle": z.string(),
      "metaDesc": z.string(),
      "breadcrumb": z.string(),
      "eyebrow": z.string(),
      "h1": z.string(),
      "tagline": z.string(),
      "introHeading": z.string(),
      "introParagraphs": z.array(z.string()),
      "responseHeading": z.string(),
      "responseItems": z.array(z.object({
        "id": z.string(),
        "text": z.string()
      })),
      "situationsHeading": z.string(),
      "workTypes": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "areasHeading": z.string(),
      "areasBody": z.string(),
      "areaLinks": z.array(z.object({
        "id": z.string(),
        "href": z.string(),
        "label": z.string()
      })),
      "relatedServices": z.array(z.object({
        "id": z.string(),
        "href": z.string(),
        "label": z.string()
      })),
      "faqs": z.array(z.object({
        "id": z.string(),
        "q": z.string(),
        "a": z.string()
      }))
    }),
    scaffolding_hire_croydon: z.object({
      "metaTitle": z.string(),
      "metaDesc": z.string(),
      "breadcrumb": z.string(),
      "eyebrow": z.string(),
      "h1": z.string(),
      "tagline": z.string(),
      "introHeading": z.string(),
      "introParagraphs": z.array(z.string()),
      "responseHeading": z.string(),
      "responseItems": z.array(z.object({
        "id": z.string(),
        "text": z.string()
      })),
      "situationsHeading": z.string(),
      "workTypes": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "areasHeading": z.string(),
      "areasBody": z.string(),
      "areaLinks": z.array(z.object({
        "id": z.string(),
        "href": z.string(),
        "label": z.string()
      })),
      "relatedServices": z.array(z.object({
        "id": z.string(),
        "href": z.string(),
        "label": z.string()
      })),
      "faqs": z.array(z.object({
        "id": z.string(),
        "q": z.string(),
        "a": z.string()
      }))
    }),
    temporary_roof_croydon: z.object({
      "metaTitle": z.string(),
      "metaDesc": z.string(),
      "breadcrumb": z.string(),
      "eyebrow": z.string(),
      "h1": z.string(),
      "tagline": z.string(),
      "introHeading": z.string(),
      "introParagraphs": z.array(z.string()),
      "responseHeading": z.string(),
      "responseItems": z.array(z.object({
        "id": z.string(),
        "text": z.string()
      })),
      "situationsHeading": z.string(),
      "workTypes": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "areasHeading": z.string(),
      "areasBody": z.string(),
      "areaLinks": z.array(z.object({
        "id": z.string(),
        "href": z.string(),
        "label": z.string()
      })),
      "relatedServices": z.array(z.object({
        "id": z.string(),
        "href": z.string(),
        "label": z.string()
      })),
      "faqs": z.array(z.object({
        "id": z.string(),
        "q": z.string(),
        "a": z.string()
      }))
    }),
    emergency_scaffolding_surrey: z.object({
      "metaTitle": z.string(),
      "metaDesc": z.string(),
      "breadcrumb": z.string(),
      "eyebrow": z.string(),
      "h1": z.string(),
      "tagline": z.string(),
      "introHeading": z.string(),
      "introParagraphs": z.array(z.string()),
      "responseHeading": z.string(),
      "responseItems": z.array(z.object({
        "id": z.string(),
        "text": z.string()
      })),
      "situationsHeading": z.string(),
      "workTypes": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "areasHeading": z.string(),
      "areasBody": z.string(),
      "areaLinks": z.array(z.object({
        "id": z.string(),
        "href": z.string(),
        "label": z.string()
      })),
      "relatedServices": z.array(z.object({
        "id": z.string(),
        "href": z.string(),
        "label": z.string()
      })),
      "faqs": z.array(z.object({
        "id": z.string(),
        "q": z.string(),
        "a": z.string()
      }))
    }),
    chimney_scaffolding_surrey: z.object({
      "metaTitle": z.string(),
      "metaDesc": z.string(),
      "breadcrumb": z.string(),
      "eyebrow": z.string(),
      "h1": z.string(),
      "tagline": z.string(),
      "introHeading": z.string(),
      "introParagraphs": z.array(z.string()),
      "responseHeading": z.string(),
      "responseItems": z.array(z.object({
        "id": z.string(),
        "text": z.string()
      })),
      "situationsHeading": z.string(),
      "workTypes": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "areasHeading": z.string(),
      "areasBody": z.string(),
      "areaLinks": z.array(z.object({
        "id": z.string(),
        "href": z.string(),
        "label": z.string()
      })),
      "relatedServices": z.array(z.object({
        "id": z.string(),
        "href": z.string(),
        "label": z.string()
      })),
      "faqs": z.array(z.object({
        "id": z.string(),
        "q": z.string(),
        "a": z.string()
      }))
    }),
    domestic_scaffolding_surrey: z.object({
      "metaTitle": z.string(),
      "metaDesc": z.string(),
      "breadcrumb": z.string(),
      "eyebrow": z.string(),
      "h1": z.string(),
      "tagline": z.string(),
      "introHeading": z.string(),
      "introParagraphs": z.array(z.string()),
      "responseHeading": z.string(),
      "responseItems": z.array(z.object({
        "id": z.string(),
        "text": z.string()
      })),
      "situationsHeading": z.string(),
      "workTypes": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "areasHeading": z.string(),
      "areasBody": z.string(),
      "areaLinks": z.array(z.object({
        "id": z.string(),
        "href": z.string(),
        "label": z.string()
      })),
      "relatedServices": z.array(z.object({
        "id": z.string(),
        "href": z.string(),
        "label": z.string()
      })),
      "faqs": z.array(z.object({
        "id": z.string(),
        "q": z.string(),
        "a": z.string()
      }))
    }),
    commercial_scaffolding_surrey: z.object({
      "metaTitle": z.string(),
      "metaDesc": z.string(),
      "breadcrumb": z.string(),
      "eyebrow": z.string(),
      "h1": z.string(),
      "tagline": z.string(),
      "introHeading": z.string(),
      "introParagraphs": z.array(z.string()),
      "responseHeading": z.string(),
      "responseItems": z.array(z.object({
        "id": z.string(),
        "text": z.string()
      })),
      "situationsHeading": z.string(),
      "workTypes": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "areasHeading": z.string(),
      "areasBody": z.string(),
      "areaLinks": z.array(z.object({
        "id": z.string(),
        "href": z.string(),
        "label": z.string()
      })),
      "relatedServices": z.array(z.object({
        "id": z.string(),
        "href": z.string(),
        "label": z.string()
      })),
      "faqs": z.array(z.object({
        "id": z.string(),
        "q": z.string(),
        "a": z.string()
      }))
    }),
    scaffolding_hire_surrey: z.object({
      "metaTitle": z.string(),
      "metaDesc": z.string(),
      "breadcrumb": z.string(),
      "eyebrow": z.string(),
      "h1": z.string(),
      "tagline": z.string(),
      "introHeading": z.string(),
      "introParagraphs": z.array(z.string()),
      "responseHeading": z.string(),
      "responseItems": z.array(z.object({
        "id": z.string(),
        "text": z.string()
      })),
      "situationsHeading": z.string(),
      "workTypes": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "areasHeading": z.string(),
      "areasBody": z.string(),
      "areaLinks": z.array(z.object({
        "id": z.string(),
        "href": z.string(),
        "label": z.string()
      })),
      "relatedServices": z.array(z.object({
        "id": z.string(),
        "href": z.string(),
        "label": z.string()
      })),
      "faqs": z.array(z.object({
        "id": z.string(),
        "q": z.string(),
        "a": z.string()
      }))
    }),
    temporary_roof_surrey: z.object({
      "metaTitle": z.string(),
      "metaDesc": z.string(),
      "breadcrumb": z.string(),
      "eyebrow": z.string(),
      "h1": z.string(),
      "tagline": z.string(),
      "introHeading": z.string(),
      "introParagraphs": z.array(z.string()),
      "responseHeading": z.string(),
      "responseItems": z.array(z.object({
        "id": z.string(),
        "text": z.string()
      })),
      "situationsHeading": z.string(),
      "workTypes": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "areasHeading": z.string(),
      "areasBody": z.string(),
      "areaLinks": z.array(z.object({
        "id": z.string(),
        "href": z.string(),
        "label": z.string()
      })),
      "relatedServices": z.array(z.object({
        "id": z.string(),
        "href": z.string(),
        "label": z.string()
      })),
      "faqs": z.array(z.object({
        "id": z.string(),
        "q": z.string(),
        "a": z.string()
      }))
    }),
    emergency_scaffolding_essex: z.object({
      "metaTitle": z.string(),
      "metaDesc": z.string(),
      "breadcrumb": z.string(),
      "eyebrow": z.string(),
      "h1": z.string(),
      "tagline": z.string(),
      "introHeading": z.string(),
      "introParagraphs": z.array(z.string()),
      "responseHeading": z.string(),
      "responseItems": z.array(z.object({
        "id": z.string(),
        "text": z.string()
      })),
      "situationsHeading": z.string(),
      "workTypes": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "areasHeading": z.string(),
      "areasBody": z.string(),
      "areaLinks": z.array(z.object({
        "id": z.string(),
        "href": z.string(),
        "label": z.string()
      })),
      "relatedServices": z.array(z.object({
        "id": z.string(),
        "href": z.string(),
        "label": z.string()
      })),
      "faqs": z.array(z.object({
        "id": z.string(),
        "q": z.string(),
        "a": z.string()
      }))
    }),
    chimney_scaffolding_essex: z.object({
      "metaTitle": z.string(),
      "metaDesc": z.string(),
      "breadcrumb": z.string(),
      "eyebrow": z.string(),
      "h1": z.string(),
      "tagline": z.string(),
      "introHeading": z.string(),
      "introParagraphs": z.array(z.string()),
      "responseHeading": z.string(),
      "responseItems": z.array(z.object({
        "id": z.string(),
        "text": z.string()
      })),
      "situationsHeading": z.string(),
      "workTypes": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "areasHeading": z.string(),
      "areasBody": z.string(),
      "areaLinks": z.array(z.object({
        "id": z.string(),
        "href": z.string(),
        "label": z.string()
      })),
      "relatedServices": z.array(z.object({
        "id": z.string(),
        "href": z.string(),
        "label": z.string()
      })),
      "faqs": z.array(z.object({
        "id": z.string(),
        "q": z.string(),
        "a": z.string()
      }))
    }),
    domestic_scaffolding_essex: z.object({
      "metaTitle": z.string(),
      "metaDesc": z.string(),
      "breadcrumb": z.string(),
      "eyebrow": z.string(),
      "h1": z.string(),
      "tagline": z.string(),
      "introHeading": z.string(),
      "introParagraphs": z.array(z.string()),
      "responseHeading": z.string(),
      "responseItems": z.array(z.object({
        "id": z.string(),
        "text": z.string()
      })),
      "situationsHeading": z.string(),
      "workTypes": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "areasHeading": z.string(),
      "areasBody": z.string(),
      "areaLinks": z.array(z.object({
        "id": z.string(),
        "href": z.string(),
        "label": z.string()
      })),
      "relatedServices": z.array(z.object({
        "id": z.string(),
        "href": z.string(),
        "label": z.string()
      })),
      "faqs": z.array(z.object({
        "id": z.string(),
        "q": z.string(),
        "a": z.string()
      }))
    }),
    commercial_scaffolding_essex: z.object({
      "metaTitle": z.string(),
      "metaDesc": z.string(),
      "breadcrumb": z.string(),
      "eyebrow": z.string(),
      "h1": z.string(),
      "tagline": z.string(),
      "introHeading": z.string(),
      "introParagraphs": z.array(z.string()),
      "responseHeading": z.string(),
      "responseItems": z.array(z.object({
        "id": z.string(),
        "text": z.string()
      })),
      "situationsHeading": z.string(),
      "workTypes": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "areasHeading": z.string(),
      "areasBody": z.string(),
      "areaLinks": z.array(z.object({
        "id": z.string(),
        "href": z.string(),
        "label": z.string()
      })),
      "relatedServices": z.array(z.object({
        "id": z.string(),
        "href": z.string(),
        "label": z.string()
      })),
      "faqs": z.array(z.object({
        "id": z.string(),
        "q": z.string(),
        "a": z.string()
      }))
    }),
    scaffolding_hire_essex: z.object({
      "metaTitle": z.string(),
      "metaDesc": z.string(),
      "breadcrumb": z.string(),
      "eyebrow": z.string(),
      "h1": z.string(),
      "tagline": z.string(),
      "introHeading": z.string(),
      "introParagraphs": z.array(z.string()),
      "responseHeading": z.string(),
      "responseItems": z.array(z.object({
        "id": z.string(),
        "text": z.string()
      })),
      "situationsHeading": z.string(),
      "workTypes": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "areasHeading": z.string(),
      "areasBody": z.string(),
      "areaLinks": z.array(z.object({
        "id": z.string(),
        "href": z.string(),
        "label": z.string()
      })),
      "relatedServices": z.array(z.object({
        "id": z.string(),
        "href": z.string(),
        "label": z.string()
      })),
      "faqs": z.array(z.object({
        "id": z.string(),
        "q": z.string(),
        "a": z.string()
      }))
    }),
    temporary_roof_essex: z.object({
      "metaTitle": z.string(),
      "metaDesc": z.string(),
      "breadcrumb": z.string(),
      "eyebrow": z.string(),
      "h1": z.string(),
      "tagline": z.string(),
      "introHeading": z.string(),
      "introParagraphs": z.array(z.string()),
      "responseHeading": z.string(),
      "responseItems": z.array(z.object({
        "id": z.string(),
        "text": z.string()
      })),
      "situationsHeading": z.string(),
      "workTypes": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "areasHeading": z.string(),
      "areasBody": z.string(),
      "areaLinks": z.array(z.object({
        "id": z.string(),
        "href": z.string(),
        "label": z.string()
      })),
      "relatedServices": z.array(z.object({
        "id": z.string(),
        "href": z.string(),
        "label": z.string()
      })),
      "faqs": z.array(z.object({
        "id": z.string(),
        "q": z.string(),
        "a": z.string()
      }))
    }),
    scaffolding_in_bognor_regis: z.object({
      "metaTitle": z.string(),
      "metaDesc": z.string(),
      "h1": z.string(),
      "eyebrow": z.string(),
      "breadcrumb": z.string(),
      "tagline": z.string(),
      "coreAreaHeading": z.string(),
      "coreAreaBody1": z.string(),
      "coreAreaBody2": z.string(),
      "coreAreaBody3": z.string(),
      "domesticHeading": z.string(),
      "domesticBody1": z.string(),
      "domesticBody2": z.string(),
      "domesticServices": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "roofingHeading": z.string(),
      "roofingBody1": z.string(),
      "roofingBody2": z.string(),
      "roofingBody3": z.string(),
      "loftExtensionHeading": z.string(),
      "loftExtensionBody1": z.string(),
      "loftExtensionBody2": z.string(),
      "loftExtensionBody3": z.string(),
      "commercialHeading": z.string(),
      "commercialBody1": z.string(),
      "commercialBody2": z.string(),
      "commercialBody3": z.string(),
      "tradeHeading": z.string(),
      "tradeBody1": z.string(),
      "tradeItems": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "tradeBody2": z.string(),
      "tempRoofHeading": z.string(),
      "tempRoofBody1": z.string(),
      "tempRoofBody2": z.string(),
      "tempRoofBody3": z.string(),
      "chimneyHeading": z.string(),
      "chimneyBody1": z.string(),
      "chimneyBody2": z.string(),
      "chimneyBody3": z.string(),
      "hireHeading": z.string(),
      "hireBody1": z.string(),
      "hireBody2": z.string(),
      "hireBody3": z.string(),
      "emergencyHeading": z.string(),
      "emergencyBody1": z.string(),
      "emergencyBody2": z.string(),
      "propertyTypesHeading": z.string(),
      "propertyTypesBody1": z.string(),
      "propertyTypes": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "highwaysHeading": z.string(),
      "highwaysBody1": z.string(),
      "highwaysBody2": z.string(),
      "highwaysBody3": z.string(),
      "highwayLinkText": z.string(),
      "highwayLinkUrl": z.string(),
      "howItWorksHeading": z.string(),
      "howItWorksIntro": z.string(),
      "howItWorksSteps": z.array(z.object({
        "id": z.string(),
        "step": z.string(),
        "body": z.string()
      })),
      "whyHeading": z.string(),
      "whyItems": z.array(z.object({
        "id": z.string(),
        "text": z.string()
      })),
      "localAreasHeading": z.string(),
      "localAreasIntro": z.string(),
      "localAreaItems": z.array(z.object({
        "id": z.string(),
        "name": z.string(),
        "body": z.string()
      })),
      "localAreasBody": z.string(),
      "nearbyHeading": z.string(),
      "nearbyLinks": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "href": z.string()
      })),
      "serviceLinksHeading": z.string(),
      "serviceLinks": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "href": z.string(),
        "subtitle": z.string().optional()
      })),
      "ctaHeading": z.string(),
      "ctaBody": z.string(),
      "faqHeading": z.string(),
      "faqs": z.array(z.object({
        "id": z.string(),
        "q": z.string(),
        "a": z.string()
      })),
      "geoSearchHeading": z.string(),
      "geoSearchBody": z.array(z.string()),
      "renewablesHeading": z.string(),
      "renewablesBody1": z.string()
    }),
    scaffolding_in_woking: z.object({
      "metaTitle": z.string(),
      "metaDesc": z.string(),
      "h1": z.string(),
      "eyebrow": z.string(),
      "breadcrumb": z.string(),
      "tagline": z.string(),
      "coreAreaHeading": z.string(),
      "coreAreaBody1": z.string(),
      "coreAreaBody2": z.string(),
      "coreAreaBody3": z.string(),
      "domesticHeading": z.string(),
      "domesticBody1": z.string(),
      "domesticBody2": z.string(),
      "domesticServices": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "roofingHeading": z.string(),
      "roofingBody1": z.string(),
      "roofingBody2": z.string(),
      "roofingBody3": z.string(),
      "loftExtensionHeading": z.string(),
      "loftExtensionBody1": z.string(),
      "loftExtensionBody2": z.string(),
      "loftExtensionBody3": z.string(),
      "commercialHeading": z.string(),
      "commercialBody1": z.string(),
      "commercialBody2": z.string(),
      "commercialBody3": z.string(),
      "tradeHeading": z.string(),
      "tradeBody1": z.string(),
      "tradeItems": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "tradeBody2": z.string(),
      "tempRoofHeading": z.string(),
      "tempRoofBody1": z.string(),
      "tempRoofBody2": z.string(),
      "tempRoofBody3": z.string(),
      "chimneyHeading": z.string(),
      "chimneyBody1": z.string(),
      "chimneyBody2": z.string(),
      "chimneyBody3": z.string(),
      "hireHeading": z.string(),
      "hireBody1": z.string(),
      "hireBody2": z.string(),
      "hireBody3": z.string(),
      "emergencyHeading": z.string(),
      "emergencyBody1": z.string(),
      "emergencyBody2": z.string(),
      "propertyTypesHeading": z.string(),
      "propertyTypesBody1": z.string(),
      "propertyTypes": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "highwaysHeading": z.string(),
      "highwaysBody1": z.string(),
      "highwaysBody2": z.string(),
      "highwaysBody3": z.string(),
      "highwayLinkText": z.string(),
      "highwayLinkUrl": z.string(),
      "howItWorksHeading": z.string(),
      "howItWorksIntro": z.string(),
      "howItWorksSteps": z.array(z.object({
        "id": z.string(),
        "step": z.string(),
        "body": z.string()
      })),
      "whyHeading": z.string(),
      "whyItems": z.array(z.object({
        "id": z.string(),
        "text": z.string()
      })),
      "localAreasHeading": z.string(),
      "localAreasIntro": z.string(),
      "localAreaItems": z.array(z.object({
        "id": z.string(),
        "name": z.string(),
        "body": z.string()
      })),
      "localAreasBody": z.string(),
      "nearbyHeading": z.string(),
      "nearbyLinks": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "href": z.string()
      })),
      "serviceLinksHeading": z.string(),
      "serviceLinks": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "href": z.string(),
        "subtitle": z.string().optional()
      })),
      "ctaHeading": z.string(),
      "ctaBody": z.string(),
      "faqHeading": z.string(),
      "faqs": z.array(z.object({
        "id": z.string(),
        "q": z.string(),
        "a": z.string()
      })),
      "geoSearchHeading": z.string(),
      "geoSearchBody": z.array(z.string()),
      "renewablesHeading": z.string(),
      "renewablesBody1": z.string()
    }),
    scaffolding_in_carshalton: z.object({
      "metaTitle": z.string(),
      "metaDesc": z.string(),
      "h1": z.string(),
      "eyebrow": z.string(),
      "breadcrumb": z.string(),
      "tagline": z.string(),
      "coreAreaBody1": z.string(),
      "coreAreaBody2": z.string(),
      "coreAreaBody3": z.string(),
      "domesticBody1": z.string(),
      "domesticBody2": z.string(),
      "domesticServices": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "commercialBody1": z.string(),
      "commercialBody2": z.string(),
      "tradeItems": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "highwaysBody1": z.string(),
      "highwaysBody2": z.string(),
      "howItWorksSteps": z.array(z.object({
        "id": z.string(),
        "step": z.string(),
        "body": z.string()
      })),
      "whyItems": z.array(z.object({
        "id": z.string(),
        "text": z.string()
      })),
      "localAreaItems": z.array(z.object({
        "id": z.string(),
        "name": z.string(),
        "body": z.string()
      })),
      "nearbyLinks": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "href": z.string()
      })),
      "serviceLinks": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "href": z.string(),
        "subtitle": z.string().optional()
      })),
      "ctaBody": z.string(),
      "faqs": z.array(z.object({
        "id": z.string(),
        "q": z.string(),
        "a": z.string()
      })),
      "geoSearchBody": z.array(z.string())
    }),
    scaffolding_in_thurrock: z.object({
      "metaTitle": z.string(),
      "metaDesc": z.string(),
      "h1": z.string(),
      "eyebrow": z.string(),
      "breadcrumb": z.string(),
      "tagline": z.string(),
      "coreAreaBody1": z.string(),
      "coreAreaBody2": z.string(),
      "coreAreaBody3": z.string(),
      "domesticBody1": z.string(),
      "domesticBody2": z.string(),
      "domesticServices": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "commercialBody1": z.string(),
      "commercialBody2": z.string(),
      "commercialBody3": z.string(),
      "tradeItems": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "highwaysBody1": z.string(),
      "highwaysBody2": z.string(),
      "howItWorksSteps": z.array(z.object({
        "id": z.string(),
        "step": z.string(),
        "body": z.string()
      })),
      "whyItems": z.array(z.object({
        "id": z.string(),
        "text": z.string()
      })),
      "localAreaItems": z.array(z.object({
        "id": z.string(),
        "name": z.string(),
        "body": z.string()
      })),
      "nearbyLinks": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "href": z.string()
      })),
      "serviceLinks": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "href": z.string(),
        "subtitle": z.string().optional()
      })),
      "ctaBody": z.string(),
      "faqs": z.array(z.object({
        "id": z.string(),
        "q": z.string(),
        "a": z.string()
      })),
      "geoSearchBody": z.array(z.string()),
      "propertyTypesHeading": z.string(),
      "propertyTypesBody1": z.string(),
      "propertyTypes": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "geoSearchHeading": z.string(),
      "renewablesHeading": z.string(),
      "renewablesBody1": z.string(),
      "coreAreaHeading": z.string(),
      "domesticHeading": z.string(),
      "roofingHeading": z.string(),
      "roofingBody1": z.string(),
      "roofingBody2": z.string(),
      "roofingBody3": z.string(),
      "loftExtensionHeading": z.string(),
      "loftExtensionBody1": z.string(),
      "loftExtensionBody2": z.string(),
      "loftExtensionBody3": z.string(),
      "commercialHeading": z.string(),
      "tradeHeading": z.string(),
      "tradeBody1": z.string(),
      "tradeBody2": z.string(),
      "tempRoofHeading": z.string(),
      "tempRoofBody1": z.string(),
      "tempRoofBody2": z.string(),
      "tempRoofBody3": z.string(),
      "chimneyHeading": z.string(),
      "chimneyBody1": z.string(),
      "chimneyBody2": z.string(),
      "chimneyBody3": z.string(),
      "hireHeading": z.string(),
      "hireBody1": z.string(),
      "hireBody2": z.string(),
      "hireBody3": z.string(),
      "emergencyHeading": z.string(),
      "emergencyBody1": z.string(),
      "emergencyBody2": z.string(),
      "highwaysHeading": z.string(),
      "highwaysBody3": z.string(),
      "highwayLinkUrl": z.string(),
      "highwayLinkText": z.string(),
      "howItWorksHeading": z.string(),
      "howItWorksIntro": z.string(),
      "whyHeading": z.string(),
      "localAreasHeading": z.string(),
      "localAreasIntro": z.string(),
      "localAreasBody": z.string(),
      "faqHeading": z.string(),
      "nearbyHeading": z.string(),
      "serviceLinksHeading": z.string(),
      "ctaHeading": z.string()
    }),
    areas_we_cover: z.object({
      "regions": z.array(z.object({
        "name": z.string(),
        "description": z.string(),
        "href": z.string(),
        "postcodes": z.string(),
        "id": z.string()
      }))
    }),
    core_services: z.object({
      "metaTitle": z.string(),
      "metaDesc": z.string(),
      "h1": z.string(),
      "intro": z.string(),
      "eyebrow": z.string(),
      "breadcrumb": z.string(),
      "ctaHeading": z.string(),
      "services": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string(),
        "href": z.string(),
        "label": z.string()
      }))
    }),
    scaffolding_for_barn_conversions: z.object({
      "faqs": z.array(z.object({
        "id": z.string(),
        "q": z.string(),
        "a": z.string()
      }))
    }),
    scaffolding_for_basement_conversions: z.object({
      "faqs": z.array(z.object({
        "id": z.string(),
        "q": z.string(),
        "a": z.string()
      }))
    }),
    scaffolding_for_bay_window_repairs: z.object({
      "faqs": z.array(z.object({
        "id": z.string(),
        "q": z.string(),
        "a": z.string()
      }))
    }),
    scaffolding_for_converted_churches: z.object({
      "faqs": z.array(z.object({
        "id": z.string(),
        "q": z.string(),
        "a": z.string()
      }))
    }),
    scaffolding_for_dormer_conversions: z.object({
      "faqs": z.array(z.object({
        "id": z.string(),
        "q": z.string(),
        "a": z.string()
      }))
    }),
    scaffolding_for_garden_rooms: z.object({
      "faqs": z.array(z.object({
        "id": z.string(),
        "q": z.string(),
        "a": z.string()
      }))
    }),
    scaffolding_for_outbuildings: z.object({
      "faqs": z.array(z.object({
        "id": z.string(),
        "q": z.string(),
        "a": z.string()
      }))
    }),
    scaffolding_for_porch_construction: z.object({
      "faqs": z.array(z.object({
        "id": z.string(),
        "q": z.string(),
        "a": z.string()
      }))
    }),
    scaffolding_for_townhouses: z.object({
      "faqs": z.array(z.object({
        "id": z.string(),
        "q": z.string(),
        "a": z.string()
      }))
    }),
    careers: z.object({
      "metaTitle": z.string(),
      "metaDesc": z.string(),
      "h1": z.string(),
      "eyebrow": z.string(),
      "intro1": z.string(),
      "intro2": z.string(),
      "intro3": z.string(),
      "intro4": z.string(),
      "formHeading": z.string(),
      "formRequiredNote": z.string(),
      "cvNote": z.string(),
      "submitLabel": z.string(),
      "submittingLabel": z.string(),
      "successHeading": z.string(),
      "successBody": z.string(),
      "privacyHeading": z.string(),
      "privacyBody": z.string()
    }),
    film_tv_production_scaffolding: z.object({
      "metaTitle": z.string(),
      "metaDesc": z.string(),
      "eyebrow": z.string(),
      "h1": z.string(),
      "tagline": z.string(),
      "introCredentials": z.array(z.string()),
      "intro": z.string(),
      "productionHeading": z.string(),
      "productionBody": z.string(),
      "productionItems": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "productionNote": z.string(),
      "scheduleHeading": z.string(),
      "scheduleBody": z.string(),
      "scheduleItems": z.array(z.string()),
      "safetyHeading": z.string(),
      "safetyBody": z.string(),
      "safetyItems": z.array(z.string()),
      "pricingHeading": z.string(),
      "pricingBody": z.string(),
      "pricingFactors": z.array(z.string()),
      "whoWeWorkWithHeading": z.string(),
      "whoWeWorkWithBody": z.string(),
      "whoWeWorkWith": z.array(z.string()),
      "areasHeading": z.string(),
      "areasBody": z.string(),
      "areaLinks": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "href": z.string()
      })),
      "faqs": z.array(z.object({
        "id": z.string(),
        "q": z.string(),
        "a": z.string()
      })),
      "relatedServices": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "href": z.string(),
        "desc": z.string()
      }))
    }),
    seo_monitor: z.object({
      "pageTitle": z.string(),
      "pageSubtitle": z.string()
    }),
    contact: z.object({
      "hero": z.object({
        "heading": z.string(),
        "intro": z.string()
      }),
      "getInTouch": z.object({
        "heading": z.string(),
        "phoneLabel": z.string(),
        "phoneNumber": z.string(),
        "phoneNote": z.string(),
        "emailLabel": z.string(),
        "emailAddress": z.string(),
        "hoursLabel": z.string(),
        "hoursDays": z.string(),
        "hoursTimes": z.string(),
        "addressLabel": z.string(),
        "addressLine1": z.string(),
        "addressLine2": z.string(),
        "mapsLinkText": z.string(),
        "whatsappLabel": z.string(),
        "coverageHeading": z.string(),
        "coverageBody": z.string(),
        "coverageLinkText": z.string()
      }),
      "enquiryForm": z.object({
        "heading": z.string()
      })
    }),
    guides_index: z.object({
      "hero": z.object({
        "eyebrow": z.string(),
        "heading": z.string(),
        "intro": z.string()
      }),
      "about": z.object({
        "heading": z.string(),
        "body1": z.string(),
        "body2": z.string(),
        "body3": z.string()
      }),
      "services": z.object({
        "heading": z.string(),
        "body": z.string()
      }),
      "serviceLinks": z.array(z.object({
        "id": z.string(),
        "label": z.string()
      })),
      "guides": z.array(z.object({
        "id": z.string(),
        "href": z.string(),
        "eyebrow": z.string(),
        "title": z.string(),
        "description": z.string(),
        "topics": z.array(z.string())
      }))
    }),
    guide_hire_cost: z.object({
      "meta": z.object({
        "title": z.string(),
        "description": z.string()
      }),
      "hero": z.object({
        "eyebrow": z.string(),
        "heading": z.string(),
        "intro": z.string(),
        "disclaimer": z.string()
      }),
      "intro": z.object({
        "heading": z.string(),
        "body1": z.string(),
        "body2": z.string(),
        "body3": z.string()
      }),
      "ourRates": z.object({
        "heading": z.string(),
        "body1": z.string(),
        "body2": z.string(),
        "factors": z.array(z.object({
          "id": z.string(),
          "title": z.string(),
          "body": z.string()
        })),
        "assessmentNote": z.string()
      }),
      "domesticFactors": z.object({
        "heading": z.string(),
        "intro": z.string(),
        "factors": z.array(z.object({
          "id": z.string(),
          "title": z.string(),
          "body": z.string()
        }))
      }),
      "commercialFactors": z.object({
        "heading": z.string(),
        "intro": z.string(),
        "factors": z.array(z.object({
          "id": z.string(),
          "title": z.string(),
          "body": z.string()
        }))
      }),
      "hirePeriods": z.object({
        "heading": z.string(),
        "body1": z.string(),
        "body2": z.string(),
        "body3": z.string()
      }),
      "tempRoof": z.object({
        "heading": z.string(),
        "body1": z.string(),
        "body2": z.string(),
        "body3": z.string()
      }),
      "pavementLicence": z.object({
        "heading": z.string(),
        "body1": z.string(),
        "body2": z.string(),
        "body3": z.string()
      }),
      "comparingQuotes": z.object({
        "heading": z.string(),
        "intro": z.string(),
        "questions": z.array(z.object({
          "id": z.string(),
          "text": z.string()
        }))
      }),
      "cta": z.object({
        "heading": z.string(),
        "body": z.string()
      }),
      "relatedGuides": z.array(z.object({
        "id": z.string(),
        "href": z.string(),
        "label": z.string()
      }))
    }),
    guide_tg20_compliance: z.object({
      "meta": z.object({
        "title": z.string(),
        "description": z.string()
      }),
      "hero": z.object({
        "eyebrow": z.string(),
        "heading": z.string(),
        "intro": z.string(),
        "disclaimer": z.string()
      }),
      "sections": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "items": z.array(z.object({
          "id": z.string(),
          "heading": z.string(),
          "body": z.string()
        }))
      })),
      "cta": z.object({
        "heading": z.string(),
        "body": z.string()
      })
    }),
    guide_neighbour_conservatory: z.object({
      "meta": z.object({
        "title": z.string(),
        "description": z.string()
      }),
      "hero": z.object({
        "eyebrow": z.string(),
        "heading": z.string(),
        "intro": z.string(),
        "disclaimer": z.string()
      }),
      "sections": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "items": z.array(z.object({
          "id": z.string(),
          "heading": z.string(),
          "body": z.string()
        }))
      })),
      "cta": z.object({
        "heading": z.string(),
        "body": z.string()
      })
    }),
    guide_temp_roof: z.object({
      "meta": z.object({
        "title": z.string(),
        "description": z.string()
      }),
      "hero": z.object({
        "eyebrow": z.string(),
        "heading": z.string(),
        "intro": z.string()
      }),
      "whatIs": z.object({
        "heading": z.string(),
        "body1": z.string(),
        "body2": z.string(),
        "body3": z.string()
      }),
      "whenRequired": z.object({
        "heading": z.string(),
        "intro": z.string(),
        "scenarios": z.array(z.object({
          "id": z.string(),
          "title": z.string(),
          "body": z.string()
        }))
      }),
      "systemTypes": z.object({
        "heading": z.string(),
        "intro": z.string(),
        "types": z.array(z.object({
          "id": z.string(),
          "title": z.string(),
          "body": z.string()
        }))
      }),
      "design": z.object({
        "heading": z.string(),
        "body1": z.string(),
        "body2": z.string(),
        "body3": z.string()
      }),
      "spans": z.object({
        "heading": z.string(),
        "body1": z.string(),
        "body2": z.string(),
        "body3": z.string()
      }),
      "weatherProtection": z.object({
        "heading": z.string(),
        "body1": z.string(),
        "body2": z.string(),
        "body3": z.string()
      }),
      "costs": z.object({
        "heading": z.string(),
        "body1": z.string(),
        "body2": z.string(),
        "body3": z.string()
      }),
      "cta": z.object({
        "heading": z.string(),
        "body": z.string()
      }),
      "relatedGuides": z.array(z.object({
        "id": z.string(),
        "href": z.string(),
        "label": z.string()
      }))
    }),
    guide_tg20: z.object({
      "meta": z.object({
        "title": z.string(),
        "description": z.string()
      }),
      "hero": z.object({
        "eyebrow": z.string(),
        "heading": z.string(),
        "intro": z.string()
      }),
      "tg20": z.object({
        "heading": z.string(),
        "body1": z.string(),
        "body2": z.string(),
        "body3": z.string()
      }),
      "complianceSheets": z.object({
        "heading": z.string(),
        "body1": z.string(),
        "body2": z.string(),
        "body3": z.string()
      }),
      "bespokeDesign": z.object({
        "heading": z.string(),
        "body1": z.string(),
        "body2": z.string(),
        "body3": z.string()
      }),
      "cdm": z.object({
        "heading": z.string(),
        "body1": z.string(),
        "body2": z.string(),
        "body3": z.string()
      }),
      "rams": z.object({
        "heading": z.string(),
        "body1": z.string(),
        "body2": z.string(),
        "body3": z.string()
      }),
      "inspection": z.object({
        "heading": z.string(),
        "body1": z.string(),
        "body2": z.string(),
        "body3": z.string()
      }),
      "handover": z.object({
        "heading": z.string(),
        "body1": z.string(),
        "body2": z.string(),
        "body3": z.string()
      }),
      "cisrs": z.object({
        "heading": z.string(),
        "body1": z.string(),
        "body2": z.string(),
        "body3": z.string()
      }),
      "cta": z.object({
        "heading": z.string(),
        "body": z.string()
      }),
      "relatedGuides": z.array(z.object({
        "id": z.string(),
        "href": z.string(),
        "label": z.string()
      }))
    }),
    guide_pavement_licence: z.object({
      "meta": z.object({
        "title": z.string(),
        "description": z.string()
      }),
      "hero": z.object({
        "eyebrow": z.string(),
        "heading": z.string(),
        "intro": z.string(),
        "disclaimer": z.string()
      }),
      "whatIs": z.object({
        "heading": z.string(),
        "body1": z.string(),
        "body2": z.string(),
        "body3": z.string()
      }),
      "legalBasis": z.object({
        "heading": z.string(),
        "body1": z.string(),
        "quote": z.string(),
        "quoteSource": z.string(),
        "body2": z.string(),
        "body3": z.string()
      }),
      "whenRequired": z.object({
        "heading": z.string(),
        "intro": z.string(),
        "scenarios": z.array(z.object({
          "id": z.string(),
          "text": z.string()
        })),
        "privateNote": z.string(),
        "boundaryNote": z.string()
      }),
      "applicationProcess": z.object({
        "heading": z.string(),
        "intro": z.string(),
        "steps": z.array(z.object({
          "id": z.string(),
          "step": z.string(),
          "title": z.string(),
          "body": z.string()
        }))
      }),
      "fees": z.object({
        "heading": z.string(),
        "intro": z.string(),
        "feeTypes": z.array(z.object({
          "id": z.string(),
          "text": z.string()
        })),
        "variationNote": z.string(),
        "noPublishNote": z.string(),
        "additionalCosts": z.string()
      }),
      "leadTimes": z.object({
        "heading": z.string(),
        "intro": z.string(),
        "tiers": z.array(z.object({
          "id": z.string(),
          "label": z.string(),
          "time": z.string(),
          "note": z.string()
        })),
        "caveat": z.string()
      }),
      "conditions": z.object({
        "heading": z.string(),
        "intro": z.string(),
        "items": z.array(z.object({
          "id": z.string(),
          "title": z.string(),
          "body": z.string()
        }))
      }),
      "pedestrianAccess": z.object({
        "heading": z.string(),
        "body1": z.string(),
        "body2": z.string(),
        "intro": z.string(),
        "responsibilities": z.array(z.object({
          "id": z.string(),
          "text": z.string()
        }))
      }),
      "trafficManagement": z.object({
        "heading": z.string(),
        "body1": z.string(),
        "measures": z.array(z.object({
          "id": z.string(),
          "text": z.string()
        })),
        "body2": z.string(),
        "body3": z.string()
      }),
      "responsibilities": z.object({
        "heading": z.string(),
        "contractor": z.object({
          "title": z.string(),
          "items": z.array(z.object({
            "id": z.string(),
            "text": z.string()
          }))
        }),
        "owner": z.object({
          "title": z.string(),
          "items": z.array(z.object({
            "id": z.string(),
            "text": z.string()
          }))
        }),
        "legalNote": z.string()
      }),
      "kentSeLondon": z.object({
        "heading": z.string(),
        "intro": z.string(),
        "areas": z.array(z.object({
          "id": z.string(),
          "area": z.string(),
          "authorities": z.string()
        })),
        "body": z.string()
      }),
      "faq": z.object({
        "heading": z.string(),
        "items": z.array(z.object({
          "id": z.string(),
          "q": z.string(),
          "a": z.string()
        }))
      }),
      "externalRefs": z.array(z.object({
        "id": z.string(),
        "href": z.string(),
        "label": z.string(),
        "note": z.string()
      })),
      "cta": z.object({
        "heading": z.string(),
        "body": z.string()
      }),
      "relatedGuides": z.array(z.object({
        "id": z.string(),
        "href": z.string(),
        "label": z.string()
      }))
    }),
    scaffolding_prices_kent: z.object({
      "meta": z.object({
        "title": z.string(),
        "description": z.string()
      }),
      "hero": z.object({
        "eyebrow": z.string(),
        "headline": z.string(),
        "subheadline": z.string()
      }),
      "intro": z.object({
        "heading": z.string(),
        "body1": z.string(),
        "body2": z.string()
      }),
      "priceTable": z.object({
        "heading": z.string(),
        "disclaimer": z.string(),
        "rows": z.array(z.object({
          "id": z.string(),
          "type": z.string(),
          "typical": z.string(),
          "notes": z.string()
        }))
      }),
      "factors": z.object({
        "heading": z.string(),
        "items": z.array(z.object({
          "id": z.string(),
          "title": z.string(),
          "body": z.string()
        }))
      }),
      "hire": z.object({
        "heading": z.string(),
        "body": z.string()
      }),
      "faq": z.object({
        "heading": z.string(),
        "items": z.array(z.object({
          "id": z.string(),
          "q": z.string(),
          "a": z.string()
        }))
      }),
      "cta": z.object({
        "heading": z.string(),
        "body": z.string()
      })
    }),
    trade_scaffolding_accounts: z.object({
      "meta": z.object({
        "title": z.string(),
        "description": z.string()
      }),
      "hero": z.object({
        "eyebrow": z.string(),
        "headline": z.string(),
        "subheadline": z.string()
      }),
      "intro": z.object({
        "heading": z.string(),
        "body": z.string()
      }),
      "benefits": z.object({
        "heading": z.string(),
        "items": z.array(z.object({
          "id": z.string(),
          "title": z.string(),
          "body": z.string()
        }))
      }),
      "trades": z.object({
        "heading": z.string(),
        "items": z.array(z.object({
          "id": z.string(),
          "title": z.string(),
          "body": z.string()
        }))
      }),
      "compliance": z.object({
        "heading": z.string(),
        "body": z.string()
      }),
      "faq": z.object({
        "heading": z.string(),
        "items": z.array(z.object({
          "id": z.string(),
          "q": z.string(),
          "a": z.string()
        }))
      }),
      "cta": z.object({
        "heading": z.string(),
        "body": z.string()
      })
    }),
    council_pavement_licences: z.object({
      "meta": z.object({
        "title": z.string(),
        "description": z.string()
      }),
      "hero": z.object({
        "eyebrow": z.string(),
        "headline": z.string(),
        "subheadline": z.string()
      }),
      "intro": z.object({
        "heading": z.string(),
        "body1": z.string(),
        "body2": z.string()
      }),
      "councils": z.object({
        "heading": z.string(),
        "disclaimer": z.string(),
        "items": z.array(z.object({
          "id": z.string(),
          "council": z.string(),
          "area": z.string(),
          "licenceName": z.string(),
          "typicalFee": z.string(),
          "typicalTimescale": z.string(),
          "notes": z.string(),
          "contactUrl": z.string()
        }))
      }),
      "process": z.object({
        "heading": z.string(),
        "steps": z.array(z.object({
          "id": z.string(),
          "step": z.string(),
          "title": z.string(),
          "body": z.string()
        }))
      }),
      "faq": z.object({
        "heading": z.string(),
        "items": z.array(z.object({
          "id": z.string(),
          "q": z.string(),
          "a": z.string()
        }))
      }),
      "cta": z.object({
        "heading": z.string(),
        "body": z.string()
      })
    }),
    specialist_access_scaffolding: z.object({
      "meta": z.object({
        "title": z.string(),
        "description": z.string()
      }),
      "hero": z.object({
        "eyebrow": z.string(),
        "headline": z.string(),
        "subheadline": z.string()
      }),
      "intro": z.object({
        "heading": z.string(),
        "body": z.string()
      }),
      "services": z.object({
        "heading": z.string(),
        "items": z.array(z.object({
          "id": z.string(),
          "title": z.string(),
          "body": z.string(),
          "uses": z.array(z.string())
        }))
      }),
      "credentials": z.object({
        "heading": z.string(),
        "body": z.string()
      }),
      "faq": z.object({
        "heading": z.string(),
        "items": z.array(z.object({
          "id": z.string(),
          "q": z.string(),
          "a": z.string()
        }))
      }),
      "cta": z.object({
        "heading": z.string(),
        "body": z.string()
      })
    }),
    chimney_scaffolding_beckenham: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    chimney_scaffolding_bexley: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    chimney_scaffolding_blackheath: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    chimney_scaffolding_bromley: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    chimney_scaffolding_chislehurst: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    chimney_scaffolding_crayford: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    chimney_scaffolding_dartford: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    chimney_scaffolding_eltham: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    chimney_scaffolding_erith: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    chimney_scaffolding_gravesend: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    chimney_scaffolding_grays: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    chimney_scaffolding_greenwich: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    chimney_scaffolding_lewisham: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    chimney_scaffolding_maidstone: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    chimney_scaffolding_medway: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    chimney_scaffolding_orpington: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    chimney_scaffolding_sevenoaks: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    chimney_scaffolding_sidcup: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    chimney_scaffolding_swanley: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    chimney_scaffolding_thurrock: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    chimney_scaffolding_tonbridge: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    chimney_scaffolding_tunbridge_wells: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    chimney_scaffolding_welling: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    chimney_scaffolding_westminster: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    commercial_scaffolding_beckenham: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    commercial_scaffolding_bexley: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    commercial_scaffolding_blackheath: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    commercial_scaffolding_bromley: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    commercial_scaffolding_chislehurst: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    commercial_scaffolding_crayford: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    commercial_scaffolding_dartford: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    commercial_scaffolding_eltham: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    commercial_scaffolding_erith: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    commercial_scaffolding_gravesend: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    commercial_scaffolding_grays: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    commercial_scaffolding_greenwich: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    commercial_scaffolding_lewisham: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    commercial_scaffolding_maidstone: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    commercial_scaffolding_medway: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    commercial_scaffolding_orpington: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    commercial_scaffolding_sevenoaks: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    commercial_scaffolding_sidcup: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    commercial_scaffolding_swanley: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    commercial_scaffolding_thurrock: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    commercial_scaffolding_tonbridge: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    commercial_scaffolding_tunbridge_wells: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    commercial_scaffolding_welling: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    commercial_scaffolding_westminster: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    domestic_scaffolding_beckenham: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    domestic_scaffolding_bexley: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    domestic_scaffolding_blackheath: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    domestic_scaffolding_bromley: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    domestic_scaffolding_chislehurst: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    domestic_scaffolding_crayford: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    domestic_scaffolding_dartford: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    domestic_scaffolding_eltham: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    domestic_scaffolding_erith: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    domestic_scaffolding_gravesend: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    domestic_scaffolding_grays: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    domestic_scaffolding_greenwich: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    domestic_scaffolding_lewisham: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    domestic_scaffolding_maidstone: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    domestic_scaffolding_medway: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    domestic_scaffolding_orpington: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    domestic_scaffolding_sevenoaks: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    domestic_scaffolding_sidcup: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    domestic_scaffolding_swanley: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    domestic_scaffolding_thurrock: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    domestic_scaffolding_tonbridge: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    domestic_scaffolding_tunbridge_wells: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    domestic_scaffolding_welling: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    domestic_scaffolding_westminster: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    emergency_scaffolding_beckenham: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    emergency_scaffolding_bexley: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    emergency_scaffolding_blackheath: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    emergency_scaffolding_bromley: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    emergency_scaffolding_chislehurst: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    emergency_scaffolding_crayford: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    emergency_scaffolding_dartford: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    emergency_scaffolding_eltham: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    emergency_scaffolding_erith: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    emergency_scaffolding_gravesend: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    emergency_scaffolding_grays: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    emergency_scaffolding_greenwich: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    emergency_scaffolding_lewisham: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    emergency_scaffolding_maidstone: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    emergency_scaffolding_medway: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    emergency_scaffolding_orpington: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    emergency_scaffolding_sevenoaks: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    emergency_scaffolding_sidcup: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    emergency_scaffolding_swanley: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    emergency_scaffolding_thurrock: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    emergency_scaffolding_tonbridge: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    emergency_scaffolding_tunbridge_wells: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    emergency_scaffolding_welling: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    emergency_scaffolding_westminster: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    industrial_scaffolding_beckenham: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    industrial_scaffolding_bexley: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    industrial_scaffolding_blackheath: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    industrial_scaffolding_bromley: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    industrial_scaffolding_chislehurst: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    industrial_scaffolding_crayford: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    industrial_scaffolding_croydon: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    industrial_scaffolding_dartford: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    industrial_scaffolding_eltham: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    industrial_scaffolding_erith: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    industrial_scaffolding_gravesend: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    industrial_scaffolding_grays: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    industrial_scaffolding_greenwich: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    industrial_scaffolding_lewisham: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    industrial_scaffolding_maidstone: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    industrial_scaffolding_medway: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    industrial_scaffolding_orpington: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    industrial_scaffolding_sevenoaks: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    industrial_scaffolding_sidcup: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    industrial_scaffolding_swanley: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    industrial_scaffolding_thurrock: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    industrial_scaffolding_tonbridge: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    industrial_scaffolding_tunbridge_wells: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    industrial_scaffolding_welling: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    industrial_scaffolding_westminster: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    loft_conversion_scaffolding_beckenham: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    loft_conversion_scaffolding_bexley: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    loft_conversion_scaffolding_blackheath: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    loft_conversion_scaffolding_bromley: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    loft_conversion_scaffolding_chislehurst: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    loft_conversion_scaffolding_crayford: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    loft_conversion_scaffolding_croydon: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    loft_conversion_scaffolding_dartford: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    loft_conversion_scaffolding_eltham: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    loft_conversion_scaffolding_erith: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    loft_conversion_scaffolding_gravesend: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    loft_conversion_scaffolding_grays: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    loft_conversion_scaffolding_greenwich: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    loft_conversion_scaffolding_lewisham: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    loft_conversion_scaffolding_maidstone: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    loft_conversion_scaffolding_medway: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    loft_conversion_scaffolding_orpington: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    loft_conversion_scaffolding_sevenoaks: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    loft_conversion_scaffolding_sidcup: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    loft_conversion_scaffolding_swanley: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    loft_conversion_scaffolding_thurrock: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    loft_conversion_scaffolding_tonbridge: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    loft_conversion_scaffolding_tunbridge_wells: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    loft_conversion_scaffolding_welling: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    loft_conversion_scaffolding_westminster: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    new_build_scaffolding_beckenham: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    new_build_scaffolding_bexley: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    new_build_scaffolding_blackheath: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    new_build_scaffolding_bromley: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    new_build_scaffolding_chislehurst: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    new_build_scaffolding_crayford: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    new_build_scaffolding_croydon: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    new_build_scaffolding_dartford: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    new_build_scaffolding_eltham: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    new_build_scaffolding_erith: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    new_build_scaffolding_gravesend: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    new_build_scaffolding_grays: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    new_build_scaffolding_greenwich: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    new_build_scaffolding_lewisham: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    new_build_scaffolding_maidstone: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    new_build_scaffolding_medway: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    new_build_scaffolding_orpington: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    new_build_scaffolding_sevenoaks: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    new_build_scaffolding_sidcup: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    new_build_scaffolding_swanley: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    new_build_scaffolding_thurrock: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    new_build_scaffolding_tonbridge: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    new_build_scaffolding_tunbridge_wells: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    new_build_scaffolding_welling: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    new_build_scaffolding_westminster: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    rendering_scaffolding_beckenham: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    rendering_scaffolding_bexley: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    rendering_scaffolding_blackheath: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    rendering_scaffolding_bromley: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    rendering_scaffolding_chislehurst: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    rendering_scaffolding_crayford: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    rendering_scaffolding_croydon: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    rendering_scaffolding_dartford: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    rendering_scaffolding_eltham: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    rendering_scaffolding_erith: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    rendering_scaffolding_gravesend: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    rendering_scaffolding_grays: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    rendering_scaffolding_greenwich: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    rendering_scaffolding_lewisham: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    rendering_scaffolding_maidstone: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    rendering_scaffolding_medway: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    rendering_scaffolding_orpington: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    rendering_scaffolding_sevenoaks: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    rendering_scaffolding_sidcup: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    rendering_scaffolding_swanley: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    rendering_scaffolding_thurrock: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    rendering_scaffolding_tonbridge: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    rendering_scaffolding_tunbridge_wells: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    rendering_scaffolding_welling: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    rendering_scaffolding_westminster: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    scaffolding_for_roofers_beckenham: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    scaffolding_for_roofers_bexley: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    scaffolding_for_roofers_blackheath: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    scaffolding_for_roofers_bromley: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    scaffolding_for_roofers_chislehurst: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    scaffolding_for_roofers_crayford: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    scaffolding_for_roofers_croydon: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    scaffolding_for_roofers_dartford: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    scaffolding_for_roofers_eltham: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    scaffolding_for_roofers_erith: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    scaffolding_for_roofers_gravesend: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    scaffolding_for_roofers_grays: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    scaffolding_for_roofers_greenwich: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    scaffolding_for_roofers_lewisham: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    scaffolding_for_roofers_maidstone: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    scaffolding_for_roofers_medway: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    scaffolding_for_roofers_orpington: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    scaffolding_for_roofers_sevenoaks: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    scaffolding_for_roofers_sidcup: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    scaffolding_for_roofers_swanley: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    scaffolding_for_roofers_thurrock: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    scaffolding_for_roofers_tonbridge: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    scaffolding_for_roofers_tunbridge_wells: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    scaffolding_for_roofers_welling: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    scaffolding_for_roofers_westminster: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    scaffolding_hire_beckenham: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    scaffolding_hire_bexley: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    scaffolding_hire_blackheath: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    scaffolding_hire_bromley: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    scaffolding_hire_chislehurst: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    scaffolding_hire_crayford: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    scaffolding_hire_dartford: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    scaffolding_hire_eltham: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    scaffolding_hire_erith: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    scaffolding_hire_gravesend: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    scaffolding_hire_grays: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    scaffolding_hire_greenwich: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    scaffolding_hire_lewisham: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    scaffolding_hire_maidstone: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    scaffolding_hire_medway: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    scaffolding_hire_orpington: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    scaffolding_hire_sevenoaks: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    scaffolding_hire_sidcup: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    scaffolding_hire_swanley: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    scaffolding_hire_thurrock: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    scaffolding_hire_tonbridge: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    scaffolding_hire_tunbridge_wells: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    scaffolding_hire_welling: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    scaffolding_hire_westminster: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    solar_panel_scaffolding_beckenham: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    solar_panel_scaffolding_bexley: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    solar_panel_scaffolding_blackheath: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    solar_panel_scaffolding_bromley: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    solar_panel_scaffolding_chislehurst: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    solar_panel_scaffolding_crayford: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    solar_panel_scaffolding_croydon: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    solar_panel_scaffolding_dartford: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    solar_panel_scaffolding_eltham: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    solar_panel_scaffolding_erith: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    solar_panel_scaffolding_gravesend: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    solar_panel_scaffolding_grays: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    solar_panel_scaffolding_greenwich: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    solar_panel_scaffolding_lewisham: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    solar_panel_scaffolding_maidstone: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    solar_panel_scaffolding_medway: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    solar_panel_scaffolding_orpington: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    solar_panel_scaffolding_sevenoaks: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    solar_panel_scaffolding_sidcup: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    solar_panel_scaffolding_swanley: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    solar_panel_scaffolding_thurrock: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    solar_panel_scaffolding_tonbridge: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    solar_panel_scaffolding_tunbridge_wells: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    solar_panel_scaffolding_welling: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    solar_panel_scaffolding_westminster: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    temporary_roof_scaffolding_beckenham: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    temporary_roof_scaffolding_bexley: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    temporary_roof_scaffolding_blackheath: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    temporary_roof_scaffolding_bromley: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    temporary_roof_scaffolding_chislehurst: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    temporary_roof_scaffolding_crayford: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    temporary_roof_scaffolding_croydon: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    temporary_roof_scaffolding_dartford: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    temporary_roof_scaffolding_eltham: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    temporary_roof_scaffolding_erith: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    temporary_roof_scaffolding_gravesend: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    temporary_roof_scaffolding_grays: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    temporary_roof_scaffolding_greenwich: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    temporary_roof_scaffolding_lewisham: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    temporary_roof_scaffolding_maidstone: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    temporary_roof_scaffolding_medway: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    temporary_roof_scaffolding_orpington: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    temporary_roof_scaffolding_sevenoaks: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    temporary_roof_scaffolding_sidcup: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    temporary_roof_scaffolding_swanley: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    temporary_roof_scaffolding_thurrock: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    temporary_roof_scaffolding_tonbridge: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    temporary_roof_scaffolding_tunbridge_wells: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    temporary_roof_scaffolding_welling: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    temporary_roof_scaffolding_westminster: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    project_centre: z.object({
      "TRACKS": z.array(z.object({
        "label": z.string(),
        "description": z.string(),
        "id": z.string()
      }))
    }),
    commercial_tender_centre: z.object({
      "CREDENTIALS": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "detail": z.string(),
        "verifyUrl": z.string()
      })),
      "PQQ_ITEMS": z.array(z.string()),
      "VENDOR_INFO": z.array(z.object({
        "label": z.string(),
        "value": z.string(),
        "id": z.string()
      }))
    }),
    scaffold_configurator: z.object({
      "meta": z.object({
        "title": z.string(),
        "description": z.string()
      }),
      "hero": z.object({
        "eyebrow": z.string(),
        "heading": z.string(),
        "intro": z.string(),
        "disclaimer": z.string()
      }),
      "svgCaption": z.string(),
      "ctaHeading": z.string(),
      "ctaBody": z.string(),
      "ctaLabel": z.string()
    }),
    compliance: z.object({
      "meta": z.object({
        "title": z.string(),
        "description": z.string()
      }),
      "hero": z.object({
        "eyebrow": z.string(),
        "headline": z.string(),
        "subheadline": z.string()
      }),
      "accreditations": z.object({
        "heading": z.string(),
        "intro": z.string(),
        "items": z.array(z.object({
          "id": z.string(),
          "name": z.string(),
          "body": z.string(),
          "registrationRef": z.string(),
          "hasCertificate": z.boolean(),
          "certificateType": z.string()
        }))
      }),
      "insurance": z.object({
        "heading": z.string(),
        "intro": z.string(),
        "items": z.array(z.object({
          "id": z.string(),
          "name": z.string(),
          "detail": z.string(),
          "note": z.string()
        })),
        "requestNote": z.string()
      }),
      "health_safety": z.object({
        "heading": z.string(),
        "intro": z.string(),
        "items": z.array(z.object({
          "id": z.string(),
          "name": z.string(),
          "body": z.string()
        }))
      }),
      "cdm": z.object({
        "heading": z.string(),
        "body1": z.string(),
        "body2": z.string(),
        "linkText": z.string(),
        "linkUrl": z.string()
      }),
      "tg20": z.object({
        "heading": z.string(),
        "body1": z.string(),
        "body2": z.string(),
        "linkText": z.string(),
        "linkUrl": z.string()
      }),
      "documentation": z.object({
        "heading": z.string(),
        "body": z.string(),
        "items": z.array(z.string())
      }),
      "resources": z.object({
        "heading": z.string(),
        "items": z.array(z.object({
          "id": z.string(),
          "title": z.string(),
          "description": z.string(),
          "url": z.string()
        }))
      })
    }),
    guide_costs_permits: z.object({
      "meta": z.object({
        "title": z.string(),
        "description": z.string()
      }),
      "hero": z.object({
        "eyebrow": z.string(),
        "heading": z.string(),
        "intro": z.string()
      }),
      "prices": z.object({
        "heading": z.string(),
        "intro": z.string(),
        "items": z.array(z.object({
          "id": z.string(),
          "job": z.string(),
          "range": z.string(),
          "detail": z.string()
        })),
        "included": z.string()
      }),
      "permits": z.object({
        "heading": z.string(),
        "privateProperty": z.object({
          "label": z.string(),
          "body": z.string()
        }),
        "publicHighway": z.object({
          "label": z.string(),
          "body": z.string()
        })
      }),
      "councils": z.object({
        "heading": z.string(),
        "items": z.array(z.object({
          "id": z.string(),
          "name": z.string(),
          "body": z.string()
        })),
        "cta": z.string()
      }),
      "contact": z.object({
        "heading": z.string(),
        "whatsapp": z.string(),
        "email": z.string(),
        "emergency": z.string()
      })
    }),
    guide_permits_dartford: z.record(z.any()),
    guide_permits_bexley: z.record(z.any()),
    guide_permits_bromley: z.record(z.any()),
    guide_permits_tfl: z.record(z.any()),
    scaffolding_for_velux_windows: z.record(z.any()),
    scaffolding_for_ridge_tiles: z.record(z.any()),
    scaffolding_for_chimney_repointing: z.record(z.any()),
    scaffolding_for_chimney_removal: z.record(z.any()),
    scaffolding_for_gable_end_walls: z.record(z.any()),
    scaffolding_for_party_wall_works: z.record(z.any()),
    scaffolding_for_edwardian_houses: z.record(z.any()),
    scaffolding_for_1930s_houses: z.record(z.any()),
    scaffolding_for_mews_houses: z.record(z.any()),
    scaffolding_for_apartment_blocks: z.record(z.any()),
    scaffolding_for_roofing_contractors: z.record(z.any()),
    scaffolding_for_cladding_contractors: z.record(z.any()),
    scaffolding_for_architects: z.record(z.any()),
    scaffolding_for_building_surveyors: z.record(z.any()),
    birdcage_scaffolding: z.record(z.any()),
    cantilever_scaffolding: z.record(z.any()),
    guide_scaffolding_quotation: z.record(z.any()),
    guide_scaffolding_site_survey: z.record(z.any()),
    suspended_scaffolding: z.record(z.any()),
    tube_and_fitting_scaffolding: z.record(z.any()),
    system_scaffolding: z.record(z.any()),
    mobile_scaffold_towers: z.record(z.any()),
    crash_deck_scaffolding: z.record(z.any()),
    loading_bay_scaffolding: z.record(z.any()),
    scaffolding_for_pointing_repointing: z.record(z.any()),
    scaffolding_for_render_repairs: z.record(z.any()),
    scaffolding_for_flat_roof_repairs: z.record(z.any()),
    scaffolding_for_fascia_soffit_replacement: z.record(z.any()),
    scaffolding_for_window_replacement: z.object({
      "meta": z.object({
        "title": z.string(),
        "description": z.string()
      }),
      "hero": z.object({
        "heading": z.string(),
        "intro": z.string()
      }),
      "whySection": z.object({
        "heading": z.string(),
        "body": z.string()
      }),
      "accessTypes": z.array(z.object({
        "id": z.string(),
        "title": z.string(),
        "desc": z.string()
      })),
      "faqs": z.array(z.object({
        "id": z.string(),
        "q": z.string(),
        "a": z.string()
      }))
    }),
    scaffolding_for_georgian_houses: z.record(z.any()),
    scaffolding_for_post_war_houses: z.record(z.any()),
    scaffolding_for_heritage_restoration: z.record(z.any()),
    roof_repair_scaffolding_beckenham: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    repointing_scaffolding_beckenham: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    roof_repair_scaffolding_bexley: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    repointing_scaffolding_bexley: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    roof_repair_scaffolding_blackheath: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    repointing_scaffolding_blackheath: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    roof_repair_scaffolding_bromley: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    repointing_scaffolding_bromley: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    roof_repair_scaffolding_dartford: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    repointing_scaffolding_dartford: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    roof_repair_scaffolding_eltham: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    repointing_scaffolding_eltham: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    roof_repair_scaffolding_erith: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    repointing_scaffolding_erith: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    roof_repair_scaffolding_gravesend: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    repointing_scaffolding_gravesend: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    roof_repair_scaffolding_greenwich: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    repointing_scaffolding_greenwich: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    roof_repair_scaffolding_lewisham: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    repointing_scaffolding_lewisham: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    roof_repair_scaffolding_maidstone: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    repointing_scaffolding_maidstone: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    roof_repair_scaffolding_medway: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    repointing_scaffolding_medway: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    roof_repair_scaffolding_orpington: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    repointing_scaffolding_orpington: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    roof_repair_scaffolding_sevenoaks: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    repointing_scaffolding_sevenoaks: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    roof_repair_scaffolding_sidcup: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    repointing_scaffolding_sidcup: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    roof_repair_scaffolding_swanley: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    repointing_scaffolding_swanley: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    roof_repair_scaffolding_tonbridge: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    repointing_scaffolding_tonbridge: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    roof_repair_scaffolding_tunbridge_wells: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    repointing_scaffolding_tunbridge_wells: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    roof_repair_scaffolding_welling: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    roof_repair_scaffolding_chislehurst: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    roof_repair_scaffolding_crayford: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    roof_repair_scaffolding_grays: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    roof_repair_scaffolding_thurrock: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    roof_repair_scaffolding_westminster: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    repointing_scaffolding_welling: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    guide_scaffolding_inspection_checklist: z.object({
      meta: z.object({
        title: z.string(),
        description: z.string()
      }),
      hero: z.object({
        eyebrow: z.string(),
        heading: z.string(),
        intro: z.string()
      }),
      sections: z.array(z.object({
        id: z.string(),
        heading: z.string(),
        body: z.string()
      })),
      faqs: z.array(z.object({
        id: z.string(),
        q: z.string(),
        a: z.string()
      }))
    }),
    guide_scaffolding_handover_certificate: z.object({
      meta: z.object({
        title: z.string(),
        description: z.string()
      }),
      hero: z.object({
        eyebrow: z.string(),
        heading: z.string(),
        intro: z.string()
      }),
      sections: z.array(z.object({
        id: z.string(),
        heading: z.string(),
        body: z.string()
      })),
      faqs: z.array(z.object({
        id: z.string(),
        q: z.string(),
        a: z.string()
      }))
    }),
    guide_scaffolding_listed_buildings: z.object({
      meta: z.object({
        title: z.string(),
        description: z.string()
      }),
      hero: z.object({
        eyebrow: z.string(),
        heading: z.string(),
        intro: z.string()
      }),
      sections: z.array(z.object({
        id: z.string(),
        heading: z.string(),
        body: z.string()
      })),
      faqs: z.array(z.object({
        id: z.string(),
        q: z.string(),
        a: z.string()
      }))
    }),
    guide_scaffolding_wind_loading: z.object({
      meta: z.object({
        title: z.string(),
        description: z.string()
      }),
      hero: z.object({
        eyebrow: z.string(),
        heading: z.string(),
        intro: z.string()
      }),
      sections: z.array(z.object({
        id: z.string(),
        heading: z.string(),
        body: z.string()
      })),
      faqs: z.array(z.object({
        id: z.string(),
        q: z.string(),
        a: z.string()
      }))
    }),
    guide_scaffolding_flat_roofs: z.object({
      meta: z.object({
        title: z.string(),
        description: z.string()
      }),
      hero: z.object({
        eyebrow: z.string(),
        heading: z.string(),
        intro: z.string()
      }),
      sections: z.array(z.object({
        id: z.string(),
        heading: z.string(),
        body: z.string()
      })),
      faqs: z.array(z.object({
        id: z.string(),
        q: z.string(),
        a: z.string()
      }))
    }),
    guide_scaffolding_contract_terms: z.object({
      meta: z.object({
        title: z.string(),
        description: z.string()
      }),
      hero: z.object({
        eyebrow: z.string(),
        heading: z.string(),
        intro: z.string()
      }),
      sections: z.array(z.object({
        id: z.string(),
        heading: z.string(),
        body: z.string()
      })),
      faqs: z.array(z.object({
        id: z.string(),
        q: z.string(),
        a: z.string()
      }))
    }),
    guide_scaffolding_erection_sequence: z.object({
      meta: z.object({
        title: z.string(),
        description: z.string()
      }),
      hero: z.object({
        eyebrow: z.string(),
        heading: z.string(),
        intro: z.string()
      }),
      sections: z.array(z.object({
        id: z.string(),
        heading: z.string(),
        body: z.string()
      })),
      faqs: z.array(z.object({
        id: z.string(),
        q: z.string(),
        a: z.string()
      }))
    }),
    guide_scaffolding_new_builds: z.object({
      meta: z.object({
        title: z.string(),
        description: z.string()
      }),
      hero: z.object({
        eyebrow: z.string(),
        heading: z.string(),
        intro: z.string()
      }),
      sections: z.array(z.object({
        id: z.string(),
        heading: z.string(),
        body: z.string()
      })),
      faqs: z.array(z.object({
        id: z.string(),
        q: z.string(),
        a: z.string()
      }))
    }),
    guide_scaffolding_extensions: z.object({
      meta: z.object({
        title: z.string(),
        description: z.string()
      }),
      hero: z.object({
        eyebrow: z.string(),
        heading: z.string(),
        intro: z.string()
      }),
      sections: z.array(z.object({
        id: z.string(),
        heading: z.string(),
        body: z.string()
      })),
      faqs: z.array(z.object({
        id: z.string(),
        q: z.string(),
        a: z.string()
      }))
    }),
    guide_scaffolding_loft_conversions: z.object({
      meta: z.object({
        title: z.string(),
        description: z.string()
      }),
      hero: z.object({
        eyebrow: z.string(),
        heading: z.string(),
        intro: z.string()
      }),
      sections: z.array(z.object({
        id: z.string(),
        heading: z.string(),
        body: z.string()
      })),
      faqs: z.array(z.object({
        id: z.string(),
        q: z.string(),
        a: z.string()
      }))
    }),
    guide_scaffolding_chimney_repairs: z.object({
      meta: z.object({
        title: z.string(),
        description: z.string()
      }),
      hero: z.object({
        eyebrow: z.string(),
        heading: z.string(),
        intro: z.string()
      }),
      sections: z.array(z.object({
        id: z.string(),
        heading: z.string(),
        body: z.string()
      })),
      faqs: z.array(z.object({
        id: z.string(),
        q: z.string(),
        a: z.string()
      }))
    }),
    guide_scaffolding_render_repairs: z.object({
      meta: z.object({
        title: z.string(),
        description: z.string()
      }),
      hero: z.object({
        eyebrow: z.string(),
        heading: z.string(),
        intro: z.string()
      }),
      sections: z.array(z.object({
        id: z.string(),
        heading: z.string(),
        body: z.string()
      })),
      faqs: z.array(z.object({
        id: z.string(),
        q: z.string(),
        a: z.string()
      }))
    }),
    guide_scaffolding_safety: z.object({
      "meta": z.object({
        "title": z.string(),
        "description": z.string()
      }),
      "hero": z.object({
        "eyebrow": z.string(),
        "heading": z.string(),
        "intro": z.string()
      }),
      "sections": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "faqs": z.array(z.object({
        "id": z.string(),
        "q": z.string(),
        "a": z.string()
      }))
    }),
    guide_scaffolding_hire_duration: z.record(z.any()),
    guide_scaffolding_access_security: z.record(z.any()),
    guide_scaffolding_neighbour_access: z.record(z.any()),
    guide_scaffolding_costs_kent: z.record(z.any()),
    guide_permits_tonbridge_malling: z.object({
      "meta": z.object({
        "title": z.string(),
        "description": z.string()
      }),
      "hero": z.object({
        "eyebrow": z.string(),
        "heading": z.string(),
        "intro": z.string()
      }),
      "authoritySection": z.object({
        "heading": z.string(),
        "body": z.string()
      }),
      "timescales": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "value": z.string()
      })),
      "faqs": z.array(z.object({
        "id": z.string(),
        "q": z.string(),
        "a": z.string()
      }))
    }),
    guide_permits_tunbridge_wells: z.object({
      "meta": z.object({
        "title": z.string(),
        "description": z.string()
      }),
      "hero": z.object({
        "eyebrow": z.string(),
        "heading": z.string(),
        "intro": z.string()
      }),
      "authoritySection": z.object({
        "heading": z.string(),
        "body": z.string()
      }),
      "timescales": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "value": z.string()
      })),
      "faqs": z.array(z.object({
        "id": z.string(),
        "q": z.string(),
        "a": z.string()
      }))
    }),
    scaffolding_for_extensions: z.record(z.any()),
    scaffolding_for_loft_conversions: z.record(z.any()),
    scaffolding_for_refurbishment: z.record(z.any()),
    scaffolding_for_painting_decorating: z.record(z.any()),
    scaffolding_for_guttering_replacement: z.record(z.any()),
    scaffolding_for_cladding: z.record(z.any()),
    scaffolding_for_balconies: z.record(z.any()),
    scaffolding_for_conservatories: z.record(z.any()),
    scaffolding_for_telecoms: z.record(z.any()),
    scaffolding_for_water_towers: z.record(z.any()),
    scaffolding_for_bridges: z.record(z.any()),
    scaffolding_for_stadia_arenas: z.record(z.any()),
    guide_permits_gravesham: z.record(z.any()),
    guide_permits_sevenoaks: z.record(z.any()),
    guide_permits_medway: z.record(z.any()),
    guide_permits_ashford: z.record(z.any()),
    guide_permits_canterbury: z.record(z.any()),
    guide_permits_dover: z.record(z.any()),
    guide_permits_thanet: z.record(z.any()),
    guide_permits_bexley: z.record(z.any()),
    guide_permits_bromley: z.record(z.any()),
    guide_permits_lewisham: z.record(z.any()),
    system_scaffolding: z.object({
      "meta": z.object({
        "title": z.string(),
        "description": z.string()
      }),
      "hero": z.object({
        "heading": z.string(),
        "intro": z.string()
      }),
      "whatIsIt": z.object({
        "heading": z.string(),
        "body": z.string()
      }),
      "applications": z.array(z.object({
        "id": z.string(),
        "title": z.string(),
        "desc": z.string()
      })),
      "faqs": z.array(z.object({
        "id": z.string(),
        "q": z.string(),
        "a": z.string()
      }))
    }),
    crash_deck_scaffolding: z.object({
      "meta": z.object({
        "title": z.string(),
        "description": z.string()
      }),
      "hero": z.object({
        "heading": z.string(),
        "intro": z.string()
      }),
      "whatIsIt": z.object({
        "heading": z.string(),
        "body": z.string()
      }),
      "applications": z.array(z.object({
        "id": z.string(),
        "title": z.string(),
        "desc": z.string()
      })),
      "faqs": z.array(z.object({
        "id": z.string(),
        "q": z.string(),
        "a": z.string()
      }))
    }),
    loading_bay_scaffolding: z.object({
      "meta": z.object({
        "title": z.string(),
        "description": z.string()
      }),
      "hero": z.object({
        "heading": z.string(),
        "intro": z.string()
      }),
      "whatIsIt": z.object({
        "heading": z.string(),
        "body": z.string()
      }),
      "applications": z.array(z.object({
        "id": z.string(),
        "title": z.string(),
        "desc": z.string()
      })),
      "faqs": z.array(z.object({
        "id": z.string(),
        "q": z.string(),
        "a": z.string()
      }))
    }),
    tube_and_fitting_scaffolding: z.object({
      "meta": z.object({
        "title": z.string(),
        "description": z.string()
      }),
      "hero": z.object({
        "heading": z.string(),
        "intro": z.string()
      }),
      "whatIsIt": z.object({
        "heading": z.string(),
        "body": z.string()
      }),
      "applications": z.array(z.object({
        "id": z.string(),
        "title": z.string(),
        "desc": z.string()
      })),
      "faqs": z.array(z.object({
        "id": z.string(),
        "q": z.string(),
        "a": z.string()
      }))
    }),
    mobile_scaffold_towers: z.object({
      "meta": z.object({
        "title": z.string(),
        "description": z.string()
      }),
      "hero": z.object({
        "heading": z.string(),
        "intro": z.string()
      }),
      "whatIsIt": z.object({
        "heading": z.string(),
        "body": z.string()
      }),
      "applications": z.array(z.object({
        "id": z.string(),
        "title": z.string(),
        "desc": z.string()
      })),
      "faqs": z.array(z.object({
        "id": z.string(),
        "q": z.string(),
        "a": z.string()
      }))
    }),
    suspended_scaffolding: z.object({
      "meta": z.object({
        "title": z.string(),
        "description": z.string()
      }),
      "hero": z.object({
        "heading": z.string(),
        "intro": z.string()
      }),
      "whatIsIt": z.object({
        "heading": z.string(),
        "body": z.string()
      }),
      "applications": z.array(z.object({
        "id": z.string(),
        "title": z.string(),
        "desc": z.string()
      })),
      "faqs": z.array(z.object({
        "id": z.string(),
        "q": z.string(),
        "a": z.string()
      }))
    }),
    scaffolding_for_flat_roof_repairs: z.object({
      "meta": z.object({
        "title": z.string(),
        "description": z.string()
      }),
      "hero": z.object({
        "heading": z.string(),
        "intro": z.string()
      }),
      "whySection": z.object({
        "heading": z.string(),
        "body": z.string()
      }),
      "accessTypes": z.array(z.object({
        "id": z.string(),
        "title": z.string(),
        "desc": z.string()
      })),
      "faqs": z.array(z.object({
        "id": z.string(),
        "q": z.string(),
        "a": z.string()
      }))
    }),
    scaffolding_for_pointing_repointing: z.object({
      "meta": z.object({
        "title": z.string(),
        "description": z.string()
      }),
      "hero": z.object({
        "heading": z.string(),
        "intro": z.string()
      }),
      "whySection": z.object({
        "heading": z.string(),
        "body": z.string()
      }),
      "accessTypes": z.array(z.object({
        "id": z.string(),
        "title": z.string(),
        "desc": z.string()
      })),
      "faqs": z.array(z.object({
        "id": z.string(),
        "q": z.string(),
        "a": z.string()
      }))
    }),
    scaffolding_for_window_replacement: z.object({
      "meta": z.object({
        "title": z.string(),
        "description": z.string()
      }),
      "hero": z.object({
        "heading": z.string(),
        "intro": z.string()
      }),
      "whySection": z.object({
        "heading": z.string(),
        "body": z.string()
      }),
      "accessTypes": z.array(z.object({
        "id": z.string(),
        "title": z.string(),
        "desc": z.string()
      })),
      "faqs": z.array(z.object({
        "id": z.string(),
        "q": z.string(),
        "a": z.string()
      }))
    }),
    scaffolding_for_fascia_soffit_replacement: z.object({
      "meta": z.object({
        "title": z.string(),
        "description": z.string()
      }),
      "hero": z.object({
        "heading": z.string(),
        "intro": z.string()
      }),
      "whySection": z.object({
        "heading": z.string(),
        "body": z.string()
      }),
      "accessTypes": z.array(z.object({
        "id": z.string(),
        "title": z.string(),
        "desc": z.string()
      })),
      "faqs": z.array(z.object({
        "id": z.string(),
        "q": z.string(),
        "a": z.string()
      }))
    }),
    scaffolding_for_render_repairs: z.object({
      "meta": z.object({
        "title": z.string(),
        "description": z.string()
      }),
      "hero": z.object({
        "heading": z.string(),
        "intro": z.string()
      }),
      "whySection": z.object({
        "heading": z.string(),
        "body": z.string()
      }),
      "accessTypes": z.array(z.object({
        "id": z.string(),
        "title": z.string(),
        "desc": z.string()
      })),
      "faqs": z.array(z.object({
        "id": z.string(),
        "q": z.string(),
        "a": z.string()
      }))
    }),
    scaffolding_for_heritage_restoration: z.object({
      "meta": z.object({
        "title": z.string(),
        "description": z.string()
      }),
      "hero": z.object({
        "heading": z.string(),
        "intro": z.string()
      }),
      "whatIsIt": z.object({
        "heading": z.string(),
        "body": z.string()
      }),
      "applications": z.array(z.object({
        "id": z.string(),
        "title": z.string(),
        "desc": z.string()
      })),
      "faqs": z.array(z.object({
        "id": z.string(),
        "q": z.string(),
        "a": z.string()
      }))
    }),
    scaffolding_for_georgian_houses: z.object({
      "meta": z.object({
        "title": z.string(),
        "description": z.string()
      }),
      "hero": z.object({
        "heading": z.string(),
        "intro": z.string()
      }),
      "propertySection": z.object({
        "heading": z.string(),
        "body": z.string()
      }),
      "accessTypes": z.array(z.object({
        "id": z.string(),
        "title": z.string(),
        "desc": z.string()
      })),
      "faqs": z.array(z.object({
        "id": z.string(),
        "q": z.string(),
        "a": z.string()
      }))
    }),
    scaffolding_for_post_war_houses: z.object({
      "meta": z.object({
        "title": z.string(),
        "description": z.string()
      }),
      "hero": z.object({
        "heading": z.string(),
        "intro": z.string()
      }),
      "propertySection": z.object({
        "heading": z.string(),
        "body": z.string()
      }),
      "accessTypes": z.array(z.object({
        "id": z.string(),
        "title": z.string(),
        "desc": z.string()
      })),
      "faqs": z.array(z.object({
        "id": z.string(),
        "q": z.string(),
        "a": z.string()
      }))
    }),
    guide_scaffolding_access_security: z.object({
      "meta": z.object({
        "title": z.string(),
        "description": z.string()
      }),
      "hero": z.object({
        "heading": z.string(),
        "intro": z.string()
      }),
      "sections": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "checklist": z.array(z.object({
        "id": z.string(),
        "item": z.string()
      })),
      "faqs": z.array(z.object({
        "id": z.string(),
        "q": z.string(),
        "a": z.string()
      }))
    }),
    guide_scaffolding_safety: z.object({
      "meta": z.object({
        "title": z.string(),
        "description": z.string()
      }),
      "hero": z.object({
        "heading": z.string(),
        "intro": z.string()
      }),
      "sections": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "checklist": z.array(z.object({
        "id": z.string(),
        "item": z.string()
      })),
      "faqs": z.array(z.object({
        "id": z.string(),
        "q": z.string(),
        "a": z.string()
      }))
    }),
    guide_scaffolding_hire_duration: z.object({
      "meta": z.object({
        "title": z.string(),
        "description": z.string()
      }),
      "hero": z.object({
        "heading": z.string(),
        "intro": z.string()
      }),
      "sections": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "jobDurations": z.array(z.object({
        "id": z.string(),
        "job": z.string(),
        "typical": z.string()
      })),
      "faqs": z.array(z.object({
        "id": z.string(),
        "q": z.string(),
        "a": z.string()
      }))
    }),
    guide_scaffolding_costs_kent: z.object({
      "meta": z.object({
        "title": z.string(),
        "description": z.string()
      }),
      "hero": z.object({
        "heading": z.string(),
        "intro": z.string()
      }),
      "sections": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "pricingItems": z.array(z.object({
        "id": z.string(),
        "job": z.string(),
        "range": z.string()
      })),
      "faqs": z.array(z.object({
        "id": z.string(),
        "q": z.string(),
        "a": z.string()
      }))
    }),
    guide_scaffolding_neighbour_access: z.object({
      "meta": z.object({
        "title": z.string(),
        "description": z.string()
      }),
      "hero": z.object({
        "heading": z.string(),
        "intro": z.string()
      }),
      "sections": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "checklist": z.array(z.object({
        "id": z.string(),
        "item": z.string()
      })),
      "faqs": z.array(z.object({
        "id": z.string(),
        "q": z.string(),
        "a": z.string()
      }))
    }),
    guide_permits_tonbridge_malling: z.object({
      "meta": z.object({
        "title": z.string(),
        "description": z.string()
      }),
      "hero": z.object({
        "eyebrow": z.string(),
        "heading": z.string(),
        "intro": z.string()
      }),
      "authoritySection": z.object({
        "heading": z.string(),
        "body": z.string()
      }),
      "timescales": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "value": z.string()
      })),
      "faqs": z.array(z.object({
        "id": z.string(),
        "q": z.string(),
        "a": z.string()
      }))
    }),
    guide_permits_maidstone: z.object({
      "meta": z.object({
        "title": z.string(),
        "description": z.string()
      }),
      "hero": z.object({
        "eyebrow": z.string(),
        "heading": z.string(),
        "intro": z.string()
      }),
      "authoritySection": z.object({
        "heading": z.string(),
        "body": z.string()
      }),
      "timescales": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "value": z.string()
      })),
      "faqs": z.array(z.object({
        "id": z.string(),
        "q": z.string(),
        "a": z.string()
      }))
    }),
    guide_permits_tunbridge_wells: z.object({
      "meta": z.object({
        "title": z.string(),
        "description": z.string()
      }),
      "hero": z.object({
        "eyebrow": z.string(),
        "heading": z.string(),
        "intro": z.string()
      }),
      "authoritySection": z.object({
        "heading": z.string(),
        "body": z.string()
      }),
      "timescales": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "value": z.string()
      })),
      "faqs": z.array(z.object({
        "id": z.string(),
        "q": z.string(),
        "a": z.string()
      }))
    }),
    guide_permits_swale: z.object({
      "meta": z.object({
        "title": z.string(),
        "description": z.string()
      }),
      "hero": z.object({
        "eyebrow": z.string(),
        "heading": z.string(),
        "intro": z.string()
      }),
      "authoritySection": z.object({
        "heading": z.string(),
        "body": z.string()
      }),
      "timescales": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "value": z.string()
      })),
      "faqs": z.array(z.object({
        "id": z.string(),
        "q": z.string(),
        "a": z.string()
      }))
    }),
    guide_permits_folkestone_hythe: z.object({
      "meta": z.object({
        "title": z.string(),
        "description": z.string()
      }),
      "hero": z.object({
        "eyebrow": z.string(),
        "heading": z.string(),
        "intro": z.string()
      }),
      "authoritySection": z.object({
        "heading": z.string(),
        "body": z.string()
      }),
      "timescales": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "value": z.string()
      })),
      "faqs": z.array(z.object({
        "id": z.string(),
        "q": z.string(),
        "a": z.string()
      }))
    }),
    scaffolding_for_fascia_soffit: z.object({
      "meta": z.object({
        "title": z.string(),
        "description": z.string()
      }),
      "hero": z.object({
        "heading": z.string(),
        "intro": z.string()
      }),
      "whySection": z.object({
        "heading": z.string(),
        "body": z.string()
      }),
      "accessTypes": z.array(z.object({
        "id": z.string(),
        "title": z.string(),
        "desc": z.string()
      })),
      "faqs": z.array(z.object({
        "id": z.string(),
        "q": z.string(),
        "a": z.string()
      }))
    }),
    guide_cost_kent: z.object({
      "meta": z.object({
        "title": z.string(),
        "description": z.string()
      }),
      "hero": z.object({
        "eyebrow": z.string(),
        "heading": z.string(),
        "intro": z.string()
      }),
      "sections": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "faqs": z.array(z.object({
        "id": z.string(),
        "q": z.string(),
        "a": z.string()
      }))
    }),
    guide_cost_sel: z.object({
      "meta": z.object({
        "title": z.string(),
        "description": z.string()
      }),
      "hero": z.object({
        "eyebrow": z.string(),
        "heading": z.string(),
        "intro": z.string()
      }),
      "sections": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "faqs": z.array(z.object({
        "id": z.string(),
        "q": z.string(),
        "a": z.string()
      }))
    }),
    guide_how_long_scaffolding: z.object({
      "meta": z.object({
        "title": z.string(),
        "description": z.string()
      }),
      "hero": z.object({
        "eyebrow": z.string(),
        "heading": z.string(),
        "intro": z.string()
      }),
      "sections": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "faqs": z.array(z.object({
        "id": z.string(),
        "q": z.string(),
        "a": z.string()
      }))
    }),
    guide_what_is_a_scaffolding_licence: z.object({
      "meta": z.object({
        "title": z.string(),
        "description": z.string()
      }),
      "hero": z.object({
        "eyebrow": z.string(),
        "heading": z.string(),
        "intro": z.string()
      }),
      "sections": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      })),
      "faqs": z.array(z.object({
        "id": z.string(),
        "q": z.string(),
        "a": z.string()
      }))
    }),
    guide_permits_greenwich: z.object({
      "meta": z.object({
        "title": z.string(),
        "description": z.string()
      }),
      "hero": z.object({
        "eyebrow": z.string(),
        "heading": z.string(),
        "intro": z.string()
      }),
      "authoritySection": z.object({
        "heading": z.string(),
        "body": z.string()
      }),
      "timescales": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "value": z.string()
      })),
      "faqs": z.array(z.object({
        "id": z.string(),
        "q": z.string(),
        "a": z.string()
      }))
    }),
    scaffolding_for_flat_roofs: z.object({
      "meta": z.object({
        "title": z.string(),
        "description": z.string()
      }),
      "hero": z.object({
        "heading": z.string(),
        "intro": z.string()
      }),
      "whySection": z.object({
        "heading": z.string(),
        "body": z.string()
      }),
      "accessTypes": z.array(z.object({
        "id": z.string(),
        "title": z.string(),
        "desc": z.string()
      })),
      "faqs": z.array(z.object({
        "id": z.string(),
        "q": z.string(),
        "a": z.string()
      }))
    }),
    scaffolding_for_dormer_windows: z.object({
      "meta": z.object({
        "title": z.string(),
        "description": z.string()
      }),
      "hero": z.object({
        "heading": z.string(),
        "intro": z.string()
      }),
      "whySection": z.object({
        "heading": z.string(),
        "body": z.string()
      }),
      "accessTypes": z.array(z.object({
        "id": z.string(),
        "title": z.string(),
        "desc": z.string()
      })),
      "faqs": z.array(z.object({
        "id": z.string(),
        "q": z.string(),
        "a": z.string()
      }))
    }),
    scaffolding_for_render_removal: z.object({
      "meta": z.object({
        "title": z.string(),
        "description": z.string()
      }),
      "hero": z.object({
        "heading": z.string(),
        "intro": z.string()
      }),
      "whySection": z.object({
        "heading": z.string(),
        "body": z.string()
      }),
      "accessTypes": z.array(z.object({
        "id": z.string(),
        "title": z.string(),
        "desc": z.string()
      })),
      "faqs": z.array(z.object({
        "id": z.string(),
        "q": z.string(),
        "a": z.string()
      }))
    }),
    scaffolding_for_insulation: z.object({
      "meta": z.object({
        "title": z.string(),
        "description": z.string()
      }),
      "hero": z.object({
        "heading": z.string(),
        "intro": z.string()
      }),
      "whySection": z.object({
        "heading": z.string(),
        "body": z.string()
      }),
      "accessTypes": z.array(z.object({
        "id": z.string(),
        "title": z.string(),
        "desc": z.string()
      })),
      "faqs": z.array(z.object({
        "id": z.string(),
        "q": z.string(),
        "a": z.string()
      }))
    }),
    scaffolding_for_stonework: z.object({
      "meta": z.object({
        "title": z.string(),
        "description": z.string()
      }),
      "hero": z.object({
        "heading": z.string(),
        "intro": z.string()
      }),
      "whySection": z.object({
        "heading": z.string(),
        "body": z.string()
      }),
      "accessTypes": z.array(z.object({
        "id": z.string(),
        "title": z.string(),
        "desc": z.string()
      })),
      "faqs": z.array(z.object({
        "id": z.string(),
        "q": z.string(),
        "a": z.string()
      }))
    }),
    scaffolding_for_brickwork_repairs: z.object({
      "meta": z.object({
        "title": z.string(),
        "description": z.string()
      }),
      "hero": z.object({
        "heading": z.string(),
        "intro": z.string()
      }),
      "whySection": z.object({
        "heading": z.string(),
        "body": z.string()
      }),
      "accessTypes": z.array(z.object({
        "id": z.string(),
        "title": z.string(),
        "desc": z.string()
      })),
      "faqs": z.array(z.object({
        "id": z.string(),
        "q": z.string(),
        "a": z.string()
      }))
    }),
    scaffolding_for_fire_damage_repairs: z.object({
      "meta": z.object({
        "title": z.string(),
        "description": z.string()
      }),
      "hero": z.object({
        "heading": z.string(),
        "intro": z.string()
      }),
      "whySection": z.object({
        "heading": z.string(),
        "body": z.string()
      }),
      "accessTypes": z.array(z.object({
        "id": z.string(),
        "title": z.string(),
        "desc": z.string()
      })),
      "faqs": z.array(z.object({
        "id": z.string(),
        "q": z.string(),
        "a": z.string()
      }))
    }),
    scaffolding_for_heritage_buildings: z.object({
      "meta": z.object({
        "title": z.string(),
        "description": z.string()
      }),
      "hero": z.object({
        "heading": z.string(),
        "intro": z.string()
      }),
      "whySection": z.object({
        "heading": z.string(),
        "body": z.string()
      }),
      "accessTypes": z.array(z.object({
        "id": z.string(),
        "title": z.string(),
        "desc": z.string()
      })),
      "faqs": z.array(z.object({
        "id": z.string(),
        "q": z.string(),
        "a": z.string()
      }))
    }),
    scaffolding_permits_greenwich_council: z.object({
      "whenNeededItems": z.array(z.string()),
      "applicationSteps": z.array(z.object({
        "step": z.string(),
        "title": z.string(),
        "desc": z.string(),
        "id": z.string()
      }))
    }),
    scaffolding_permits_medway_council: z.object({
      "whenNeededItems": z.array(z.string()),
      "applicationSteps": z.array(z.object({
        "step": z.string(),
        "title": z.string(),
        "desc": z.string(),
        "id": z.string()
      }))
    }),
    scaffolding_permits_sevenoaks_council: z.object({
      "whenNeededItems": z.array(z.string()),
      "applicationSteps": z.array(z.object({
        "step": z.string(),
        "title": z.string(),
        "desc": z.string(),
        "id": z.string()
      }))
    }),
    scaffolding_permits_swale_council: z.object({
      "whenNeededItems": z.array(z.string()),
      "applicationSteps": z.array(z.object({
        "step": z.string(),
        "title": z.string(),
        "desc": z.string(),
        "id": z.string()
      }))
    }),
    scaffolding_permits_tfl_red_routes: z.object({
      "whenNeededItems": z.array(z.string()),
      "applicationSteps": z.array(z.object({
        "step": z.string(),
        "title": z.string(),
        "desc": z.string(),
        "id": z.string()
      }))
    }),
    scaffolding_permits_tunbridge_wells_council: z.object({
      "whenNeededItems": z.array(z.string()),
      "applicationSteps": z.array(z.object({
        "step": z.string(),
        "title": z.string(),
        "desc": z.string(),
        "id": z.string()
      }))
    }),
    scaffolding_permits_gravesham_council: z.object({
      "whenNeededItems": z.array(z.string()),
      "applicationSteps": z.array(z.object({
        "step": z.string(),
        "title": z.string(),
        "desc": z.string(),
        "id": z.string()
      }))
    }),
    scaffolding_permits_maidstone_council: z.object({
      "whenNeededItems": z.array(z.string()),
      "applicationSteps": z.array(z.object({
        "step": z.string(),
        "title": z.string(),
        "desc": z.string(),
        "id": z.string()
      }))
    }),
    scaffolding_permits_thanet_council: z.object({
      "whenNeededItems": z.array(z.string()),
      "applicationSteps": z.array(z.object({
        "step": z.string(),
        "title": z.string(),
        "desc": z.string(),
        "id": z.string()
      }))
    }),
    scaffolding_permits_tonbridge_malling_council: z.object({
      "whenNeededItems": z.array(z.string()),
      "applicationSteps": z.array(z.object({
        "step": z.string(),
        "title": z.string(),
        "desc": z.string(),
        "id": z.string()
      }))
    }),
    scaffolding_permits_ashford_council: z.object({
      "whenNeededItems": z.array(z.string()),
      "applicationSteps": z.array(z.object({
        "step": z.string(),
        "title": z.string(),
        "desc": z.string(),
        "id": z.string()
      }))
    }),
    scaffolding_permits_bexley_council: z.object({
      "whenNeededItems": z.array(z.string()),
      "applicationSteps": z.array(z.object({
        "step": z.string(),
        "title": z.string(),
        "desc": z.string(),
        "id": z.string()
      }))
    }),
    scaffolding_permits_bromley_council: z.object({
      "whenNeededItems": z.array(z.string()),
      "applicationSteps": z.array(z.object({
        "step": z.string(),
        "title": z.string(),
        "desc": z.string(),
        "id": z.string()
      }))
    }),
    scaffolding_permits_canterbury_council: z.object({
      "whenNeededItems": z.array(z.string()),
      "applicationSteps": z.array(z.object({
        "step": z.string(),
        "title": z.string(),
        "desc": z.string(),
        "id": z.string()
      }))
    }),
    scaffolding_permits_dartford_council: z.object({
      "whenNeededItems": z.array(z.string()),
      "applicationSteps": z.array(z.object({
        "step": z.string(),
        "title": z.string(),
        "desc": z.string(),
        "id": z.string()
      }))
    }),
    scaffolding_permits_dover_council: z.object({
      "whenNeededItems": z.array(z.string()),
      "applicationSteps": z.array(z.object({
        "step": z.string(),
        "title": z.string(),
        "desc": z.string(),
        "id": z.string()
      }))
    }),
    scaffolding_permits_folkestone_hythe_council: z.object({
      "whenNeededItems": z.array(z.string()),
      "applicationSteps": z.array(z.object({
        "step": z.string(),
        "title": z.string(),
        "desc": z.string(),
        "id": z.string()
      }))
    }),
    scaffolding_permits_lewisham_council: z.object({
      "whenNeededItems": z.array(z.string()),
      "applicationSteps": z.array(z.object({
        "step": z.string(),
        "title": z.string(),
        "desc": z.string(),
        "id": z.string()
      }))
    }),
    heat_pump_scaffolding_beckenham: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    heat_pump_scaffolding_bexley: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    heat_pump_scaffolding_blackheath: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    heat_pump_scaffolding_bromley: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    heat_pump_scaffolding_chislehurst: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    heat_pump_scaffolding_crayford: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    heat_pump_scaffolding_dartford: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    heat_pump_scaffolding_eltham: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    heat_pump_scaffolding_erith: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    heat_pump_scaffolding_gravesend: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    heat_pump_scaffolding_maidstone: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    heat_pump_scaffolding_orpington: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    heat_pump_scaffolding_sevenoaks: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    heat_pump_scaffolding_sidcup: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    heat_pump_scaffolding_welling: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    ewi_scaffolding_beckenham: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    ewi_scaffolding_bexley: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    ewi_scaffolding_blackheath: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    ewi_scaffolding_bromley: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    ewi_scaffolding_chislehurst: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    ewi_scaffolding_crayford: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    ewi_scaffolding_dartford: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    ewi_scaffolding_eltham: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    ewi_scaffolding_erith: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    ewi_scaffolding_gravesend: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    ewi_scaffolding_maidstone: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    ewi_scaffolding_orpington: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    ewi_scaffolding_sevenoaks: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    ewi_scaffolding_sidcup: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    ewi_scaffolding_welling: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      breadcrumb: z.string(),
      h1: z.string(),
      intro: z.string(),
      body1: z.string(),
      body2: z.string(),
      whyItems: z.array(z.string()),
      areaContext: z.string(),
      faqs: z.array(z.object({
        q: z.string(),
        a: z.string()
      })),
      serviceHubUrl: z.string(),
      serviceHubLabel: z.string(),
      locationHubUrl: z.string(),
      locationHubLabel: z.string(),
      datePublished: z.string()
    }),
    case_studies: z.object({
      "metaTitle": z.string(),
      "metaDesc": z.string(),
      "h1": z.string(),
      "eyebrow": z.string(),
      "intro": z.string(),
      "caseStudies": z.array(z.object({
        "id": z.string(),
        "slug": z.string(),
        "category": z.string(),
        "title": z.string(),
        "location": z.string(),
        "client": z.string(),
        "scope": z.string(),
        "duration": z.string(),
        "summary": z.string(),
        "challenge": z.string(),
        "solution": z.string(),
        "outcome": z.string()
      }))
    }),
    industrial_hub: z.object({
      "metaTitle": z.string(),
      "metaDesc": z.string(),
      "h1": z.string(),
      "eyebrow": z.string(),
      "intro": z.string(),
      "credentials": z.string()
    }),
    commercial_sectors: z.object({
      "metaTitle": z.string(),
      "metaDesc": z.string(),
      "h1": z.string(),
      "eyebrow": z.string(),
      "intro": z.string(),
      "credentials": z.string()
    })
  },
  data: {
    service_pages: z.array(z.object({
      "id": z.string(),
      "slug": z.string(),
      "breadcrumb": z.string(),
      "eyebrow": z.string(),
      "h1": z.string(),
      "tagline": z.string(),
      "intro": z.string(),
      "metaTitle": z.string(),
      "metaDesc": z.string(),
      "ctaHeading": z.string(),
      "faqs": z.array(z.object({
        "id": z.string(),
        "q": z.string(),
        "a": z.string()
      })).optional(),
      "relatedServices": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "href": z.string(),
        "desc": z.string().optional().default("")
      })).optional(),
      "roofTypesHeading": z.string().optional(),
      "tempRoofHeading": z.string().optional(),
      "platformsHeading": z.string().optional(),
      "safetyHeading": z.string().optional(),
      "tradePartnerHeading": z.string().optional(),
      "conversionTypesHeading": z.string().optional(),
      "phasesHeading": z.string().optional(),
      "practicalHeading": z.string().optional(),
      "renderSystemsHeading": z.string().optional(),
      "projectTypesHeading": z.string().optional(),
      "processHeading": z.string().optional()
    })),
    location_pages: z.array(z.object({
      "id": z.string(),
      "slug": z.string(),
      "breadcrumb": z.string(),
      "eyebrow": z.string(),
      "h1": z.string(),
      "tagline": z.string(),
      "intro": z.string(),
      "metaTitle": z.string(),
      "metaDesc": z.string(),
      "ctaHeading": z.string(),
      "body1": z.string().optional(),
      "localAreasIntro": z.string().optional(),
      "localAreas": z.array(z.string()).optional(),
      "services": z.array(z.string()).optional(),
      "whyItems": z.array(z.string()).optional(),
      "faqs": z.array(z.object({
        "q": z.string().optional(),
        "a": z.string().optional()
      })).optional()
    }))
  }
};
export type Schemas = typeof schemas;
export const scaffolding_for_loft_conversions_schema = z.object({
  "pricingHeading": z.string(),
  "pricingFactors": z.array(z.string()),
  "conversionTypesHeading": z.string(),
  "conversionTypes": z.array(z.object({
    "id": z.string(),
    "heading": z.string(),
    "body": z.string()
  })),
  "phasesHeading": z.string(),
  "phasesBody": z.string(),
  "phases": z.array(z.object({
    "id": z.string(),
    "heading": z.string(),
    "body": z.string()
  })),
  "safetyHeading": z.string(),
  "safetyBody": z.string(),
  "safetyItems": z.array(z.string()),
  "practicalHeading": z.string(),
  "practicalItems": z.array(z.object({
    "id": z.string(),
    "heading": z.string(),
    "body": z.string()
  })),
  "whyItems": z.array(z.string()),
  "faqs": z.array(z.object({
    "id": z.string(),
    "q": z.string(),
    "a": z.string()
  })),
  "areaLinks": z.array(z.object({
    "id": z.string(),
    "label": z.string(),
    "href": z.string()
  })).default([])
});
export const scaffolding_for_roofers_schema = z.object({
  "pricingHeading": z.string(),
  "pricingFactors": z.array(z.string()),
  "roofTypesHeading": z.string(),
  "roofTypes": z.array(z.object({
    "id": z.string(),
    "heading": z.string(),
    "body": z.string()
  })),
  "tempRoofHeading": z.string(),
  "tempRoofBody": z.string(),
  "tempRoofItems": z.array(z.string()),
  "platformsHeading": z.string(),
  "platformsBody": z.string(),
  "platformItems": z.array(z.string()),
  "safetyHeading": z.string(),
  "safetyBody": z.string(),
  "safetyItems": z.array(z.string()),
  "tradePartnerHeading": z.string(),
  "tradePartnerBody": z.string(),
  "tradePartnerItems": z.array(z.string()),
  "whyItems": z.array(z.string()),
  "faqs": z.array(z.object({
    "id": z.string(),
    "q": z.string(),
    "a": z.string()
  })),
  "areaLinks": z.array(z.object({
    "id": z.string(),
    "label": z.string(),
    "href": z.string()
  })),
  "relatedServices": z.array(z.object({
    "id": z.string(),
    "label": z.string(),
    "href": z.string(),
    "desc": z.string()
  }))
});
export const scaffold_for_bricklayers_schema = z.object({
  "pricingHeading": z.string(),
  "pricingFactors": z.array(z.string()),
  "processHeading": z.string(),
  "processSteps": z.array(z.object({
    "id": z.string(),
    "step": z.string(),
    "heading": z.string(),
    "body": z.string()
  })),
  "platformsHeading": z.string(),
  "platformsBody": z.string(),
  "platformItems": z.array(z.string()),
  "safetyHeading": z.string(),
  "safetyBody": z.string(),
  "safetyItems": z.array(z.string()),
  "projectTypesHeading": z.string(),
  "projectTypes": z.array(z.object({
    "id": z.string(),
    "heading": z.string(),
    "body": z.string()
  })),
  "whyItems": z.array(z.string()),
  "faqs": z.array(z.object({
    "id": z.string(),
    "q": z.string(),
    "a": z.string()
  }))
});
export const scaffolding_for_rendering_schema = z.object({
  "pricingHeading": z.string(),
  "pricingFactors": z.array(z.string()),
  "renderSystemsHeading": z.string(),
  "renderSystemsBody": z.string(),
  "renderSystems": z.array(z.object({
    "id": z.string(),
    "heading": z.string(),
    "body": z.string()
  })),
  "platformsHeading": z.string(),
  "platformsBody": z.string(),
  "platformItems": z.array(z.string()),
  "projectTypesHeading": z.string(),
  "projectTypes": z.array(z.object({
    "id": z.string(),
    "heading": z.string(),
    "body": z.string()
  })),
  "safetyHeading": z.string(),
  "safetyItems": z.array(z.string()),
  "whyParagraph": z.string(),
  "whyItems": z.array(z.string()),
  "faqs": z.array(z.object({
    "id": z.string(),
    "q": z.string(),
    "a": z.string()
  })),
  "areaLinks": z.array(z.object({
    "id": z.string(),
    "label": z.string(),
    "href": z.string()
  })),
  "relatedServices": z.array(z.object({
    "id": z.string(),
    "label": z.string(),
    "href": z.string(),
    "desc": z.string()
  }))
});

// Tier 1 area page schema — full content depth (Beckenham, Gravesend, Rochester)
export const scaffolding_in_gravesend_schema = tier1AreaPageSchema;
export const scaffolding_in_rochester_schema = tier1AreaPageSchema;
export const scaffolding_in_chatham_schema = tier1AreaPageSchema;
export const scaffolding_in_gillingham_schema = tier1AreaPageSchema;
export const scaffolding_in_rainham_schema = tier1AreaPageSchema;
export const scaffolding_in_brockley_schema = tier1AreaPageSchema;
export const scaffolding_in_beckenham_schema = tier1AreaPageSchema;
export const scaffolding_in_swanscombe_schema = tier1AreaPageSchema;
export const scaffolding_in_sittingbourne_schema = tier1AreaPageSchema;
export const scaffolding_in_maidstone_schema = fullAreaPageSchema.extend({
  "tradeHeading": z.string(),
  "tradeBody1": z.string(),
  "tradeItems": z.array(z.object({
    "id": z.string(),
    "heading": z.string(),
    "body": z.string()
  })),
  "tradeBody2": z.string(),
  "propertyTypesHeading": z.string(),
  "propertyTypesBody1": z.string(),
  "propertyTypes": z.array(z.object({
    "id": z.string(),
    "heading": z.string(),
    "body": z.string()
  })),
  "highwaysHeading": z.string(),
  "highwaysBody1": z.string(),
  "highwaysBody2": z.string(),
  "highwaysBody3": z.string(),
  "howItWorksHeading": z.string(),
  "howItWorksIntro": z.string(),
  "howItWorksSteps": z.array(z.object({
    "id": z.string(),
    "step": z.string(),
    "body": z.string()
  })),
  "credentialsHeading": z.string().optional(),
  "credentialsBody": z.string().optional(),
  "credentials": z.array(z.object({
    "id": z.string(),
    "text": z.string()
  })).optional(),
  "geoSearchHeading": z.string(),
  "geoSearchBody": z.array(z.string()),
  "renewablesHeading": z.string(),
  "renewablesBody1": z.string()
});
export const scaffolding_in_medway_schema = tier1AreaPageSchema;
export const industrial_scaffolding_schema = z.object({
  "metaTitle": z.string(),
  "metaDesc": z.string(),
  "h1": z.string(),
  "eyebrow": z.string(),
  "breadcrumb": z.string(),
  "tagline": z.string(),
  "intro": z.string(),
  "sectorTypesHeading": z.string(),
  "sectorTypes": z.array(z.object({
    "id": z.string(),
    "heading": z.string(),
    "body": z.string()
  })),
  "complianceHeading": z.string(),
  "complianceBody": z.string(),
  "complianceItems": z.array(z.string()),
  "planningHeading": z.string(),
  "planningBody": z.string(),
  "whyItems": z.array(z.string()),
  "faqs": z.array(z.object({
    "id": z.string(),
    "q": z.string(),
    "a": z.string()
  })),
  "areaLinksHeading": z.string(),
  "areaLinks": z.array(z.object({
    "id": z.string(),
    "label": z.string(),
    "href": z.string()
  })),
  "serviceLinksHeading": z.string(),
  "serviceLinks": z.array(z.object({
    "id": z.string(),
    "label": z.string(),
    "href": z.string()
  })),
  "ctaHeading": z.string(),
  "ctaBody": z.string(),
  "pricingHeading": z.string(),
  "pricingFactors": z.array(z.string())
});
export const temporary_roof_systems_schema = z.object({
  "metaTitle": z.string(),
  "metaDesc": z.string(),
  "h1": z.string(),
  "eyebrow": z.string(),
  "breadcrumb": z.string(),
  "tagline": z.string(),
  "intro": z.string(),
  "whenNeededHeading": z.string(),
  "whenNeededItems": z.array(z.object({
    "id": z.string(),
    "heading": z.string(),
    "body": z.string()
  })),
  "systemTypesHeading": z.string(),
  "systemTypesBody": z.string(),
  "systemTypes": z.array(z.object({
    "id": z.string(),
    "heading": z.string(),
    "body": z.string()
  })),
  "whyItems": z.array(z.string()),
  "faqs": z.array(z.object({
    "id": z.string(),
    "q": z.string(),
    "a": z.string()
  })),
  "areaLinksHeading": z.string(),
  "areaLinks": z.array(z.object({
    "id": z.string(),
    "label": z.string(),
    "href": z.string()
  })),
  "serviceLinksHeading": z.string(),
  "serviceLinks": z.array(z.object({
    "id": z.string(),
    "label": z.string(),
    "href": z.string()
  })),
  "ctaHeading": z.string(),
  "ctaBody": z.string(),
  "pricingHeading": z.string(),
  "pricingFactors": z.array(z.string())
});