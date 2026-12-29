export function LegalPage({ title, intro, sections }: { title: string; intro: string; sections: { heading: string; body: string }[] }) {
  return (
    <article className="shell py-14 sm:py-20">
      <h1 className="h-page max-w-[14ch]">{title}</h1>
      <p className="leaf-sm mt-8 max-w-[68ch] bg-burgundy-50 p-5 font-medium text-burgundy-dark">Draft placeholder for the preview website. The final version needs to be written and approved by a qualified legal adviser before launch.</p>
      <p className="lead mt-8 max-w-[62ch] text-slate">{intro}</p>
      <div className="mt-10 max-w-[68ch]">
        {sections.map((s) => <section key={s.heading} className="border-t border-ink/12 py-7"><h2 className="h-card">{s.heading}</h2><p className="mt-2.5 text-[1.0625rem] leading-relaxed text-slate">{s.body}</p></section>)}
      </div>
    </article>
  );
}
