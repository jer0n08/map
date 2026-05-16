export default function ContactSection() {
  return (
    <section id="contact" className="relative bg-[#f4f1ec] px-6 py-20 text-[#161616] md:px-10 md:py-32">
      <div className="mx-auto grid w-full max-w-7xl gap-10 md:grid-cols-12 md:items-end">
        <div className="md:col-span-7">
          <p className="text-sm uppercase tracking-[0.18em] text-[#6f6a61] [font-family:var(--font-inter),sans-serif]">Contact</p>
          <h3 className="mt-4 text-[clamp(2.2rem,5vw,4.8rem)] font-medium leading-[1.02] tracking-[-0.03em] [font-family:var(--font-inter),sans-serif]">
            Tu as un projet ?
            <br />
            On peut le construire.
          </h3>
        </div>
        <div className="md:col-span-5 md:justify-self-end">
          <a
            href="mailto:hello@jeromenguyen.dev"
            className="inline-flex rounded-full bg-[#161616] px-7 py-3 text-sm uppercase tracking-[0.16em] text-[#f4f1ec] transition hover:bg-[#2a2a2a]"
          >
            hello@jeromenguyen.dev
          </a>
        </div>
      </div>
    </section>
  );
}
