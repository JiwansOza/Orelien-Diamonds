import { Breadcrumbs } from "./breadcrumbs";
import { SiteFrame } from "./site-frame";

export function GuidePage({ title, intro, children }: { title: string; intro: string; children: React.ReactNode }) {
  return (
    <SiteFrame>
      <article className="page-wrap article-layout guide-page">
        <Breadcrumbs current={title} />
        <h1>{title}</h1>
        <p className="guide-intro">{intro}</p>
        {children}
      </article>
    </SiteFrame>
  );
}
