export default function CapabilitiesSection() {
  const items = [
    {
      title: "UX & Product Design",
      text: "Turning ambiguous problems into clear, structured interfaces. I work across the full product lifecycle, from early discovery to polished interactions.",
      chips: ["End-to-end product design", "Complex workflows", "Cross-platform", "Interaction design", "Prototyping", "User flows"],
    },
    {
      title: "Design Systems & Ops",
      text: "Building the infrastructure that makes good design repeatable. Component libraries, token architecture, governance models, and team workflows.",
      chips: ["Component architecture", "Design tokens", "Governance", "Contribution models", "Team workflows", "Documentation"],
    },
    {
      title: "AI-Enhanced Workflows",
      text: "Integrating AI where it actually helps: pattern recognition, automated QA, and intelligent tooling. Humans stay in the loop, decisions stay grounded.",
      chips: ["AI-assisted tooling", "Pattern recognition", "Automated QA", "Human-AI interaction", "Intelligent suggestions", "LLM integration"],
    },
  ];

  return (
    <section className="relative overflow-hidden bg-black py-16 text-white [font-family:var(--font-inter),sans-serif] md:py-20">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_15%_10%,rgba(255,255,255,0.06)_0%,transparent_35%),radial-gradient(circle_at_85%_85%,rgba(255,255,255,0.04)_0%,transparent_32%)]" />
      <div className="relative px-6 pb-8 md:px-10 md:pb-10">
        <h2 className="text-5xl font-medium leading-[1.02] tracking-[-0.035em] md:text-7xl">Ce que je fais</h2>
      </div>
      <div className="relative w-full border-y border-white/10">
        {items.map((item, index) => (
          <article key={item.title} className={`px-6 py-14 md:px-10 md:py-16 ${index < items.length - 1 ? "border-b border-white/10" : ""}`}>
            <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-end">
              <div className="lg:col-span-6">
                <h3 className="text-4xl font-light leading-[1.01] tracking-[-0.035em] sm:text-5xl md:text-6xl lg:text-7xl [font-family:var(--font-inter),sans-serif]">
                  {item.title}
                </h3>
                <p className="mt-7 max-w-xl text-base leading-relaxed text-white/78 md:text-lg [font-family:var(--font-inter),sans-serif]">
                  {item.text}
                </p>
              </div>

              <div className="lg:col-span-6 lg:justify-self-end">
                <ul className="caps-chips flex flex-wrap gap-3 lg:justify-end">
                  {item.chips.map((chip) => (
                    <li key={chip} className="rounded-full border border-white/20 bg-white/5 px-4 py-2 text-sm tracking-[0.02em] text-white/85 md:text-base">
                      {chip}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
