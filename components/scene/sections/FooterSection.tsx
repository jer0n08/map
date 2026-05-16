export default function FooterSection() {
  return (
    <section className="relative bg-[#151515] px-6 py-16 text-[#f4f1ec] md:px-10 md:py-20">
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <p className="text-sm uppercase tracking-[0.16em] text-white/70">Available for freelance projects</p>
        <a
          href="mailto:hello@jeromenguyen.dev"
          className="inline-flex w-fit rounded-full border border-white/25 px-6 py-2.5 text-sm uppercase tracking-[0.16em] transition hover:bg-white hover:text-[#151515]"
        >
          Start a project
        </a>
      </div>
    </section>
  );
}
