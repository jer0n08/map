export default function ProcessSection() {
  return (
    <section className="relative bg-[#0f1115] px-6 py-20 text-[#f7f7f7] md:px-10 md:py-28">
      <div className="mx-auto w-full max-w-7xl">
        <p className="text-sm uppercase tracking-[0.18em] text-white/55 [font-family:var(--font-inter),sans-serif]">Process</p>
        <div className="mt-8 grid gap-4 md:grid-cols-3">
          <article className="rounded-2xl border border-white/12 bg-white/5 p-6 md:p-7">
            <p className="text-xs uppercase tracking-[0.14em] text-white/55">01 Discovery</p>
            <h3 className="mt-3 text-2xl tracking-[-0.02em]">Audit & cadrage</h3>
            <p className="mt-3 text-white/78">Cartographie des parcours, priorisation des irritants et objectifs mesurables.</p>
          </article>
          <article className="rounded-2xl border border-white/12 bg-white/5 p-6 md:p-7">
            <p className="text-xs uppercase tracking-[0.14em] text-white/55">02 Design</p>
            <h3 className="mt-3 text-2xl tracking-[-0.02em]">Systèmes & prototypes</h3>
            <p className="mt-3 text-white/78">Composants, règles UI et prototypes testables pour valider les choix rapidement.</p>
          </article>
          <article className="rounded-2xl border border-white/12 bg-white/5 p-6 md:p-7">
            <p className="text-xs uppercase tracking-[0.14em] text-white/55">03 Delivery</p>
            <h3 className="mt-3 text-2xl tracking-[-0.02em]">Ship & itération</h3>
            <p className="mt-3 text-white/78">Handoff clair avec dev, suivi des KPIs et amélioration continue post-lancement.</p>
          </article>
        </div>
      </div>
    </section>
  );
}
