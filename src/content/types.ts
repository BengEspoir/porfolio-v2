/** Serializable content contracts for local MVP data and the later owner CMS. */
export type ImageAsset = Readonly<{
  src: string;
  alt: string;
  width: number;
  height: number;
}>;

export type ResponsiveArtwork = Readonly<{
  default: ImageAsset;
  desktop?: ImageAsset;
  tablet?: ImageAsset;
  mobile?: ImageAsset;
  compact?: ImageAsset;
}>;

export type CaseStudyBlock =
  | { id: string; kind: "text"; heading?: string; paragraphs: readonly string[] }
  | { id: string; kind: "gallery"; heading?: string; images: readonly ImageAsset[] }
  | { id: string; kind: "metrics"; items: readonly { label: string; value: string }[] }
  | { id: string; kind: "showcase"; heading?: string; views: readonly { label: string; artwork: ResponsiveArtwork }[] };

export type Project = Readonly<{
  slug: string;
  title: string;
  summary: string;
  categories: readonly string[];
  role: string;
  featured: boolean;
  order: number;
  artwork: ResponsiveArtwork;
  caseStudy: readonly CaseStudyBlock[];
}>;

export type Insight = Readonly<{
  slug: string;
  title: string;
  summary: string;
  publishedAt: string;
  artwork: ResponsiveArtwork;
  body: readonly CaseStudyBlock[];
}>;

export type Testimonial = Readonly<{
  id: string;
  name: string;
  role: string;
  quote: string;
  portrait?: ImageAsset;
}>;

/** Implementations expose only approved public records; drafts never enter the public bundle. */
export interface PublicContentSource {
  getProjects(): Promise<readonly Project[]>;
  getProject(slug: string): Promise<Project | null>;
  getInsights(): Promise<readonly Insight[]>;
  getInsight(slug: string): Promise<Insight | null>;
  getTestimonials(): Promise<readonly Testimonial[]>;
}
