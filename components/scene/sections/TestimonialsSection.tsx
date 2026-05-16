export default function TestimonialsSection() {
  return (
    <section className="relative bg-[#f8f5ef] px-6 py-20 text-[#151515] md:px-10 md:py-28">
      <div className="mx-auto w-full max-w-7xl">
        <p className="text-sm uppercase tracking-[0.18em] text-[#6f6a61] [font-family:var(--font-inter),sans-serif]">Testimonials</p>
        <div className="mt-8 grid gap-4 md:grid-cols-2">
          <figure className="rounded-2xl bg-white p-7 shadow-[0_12px_40px_rgba(0,0,0,0.06)] md:p-9">
            <blockquote className="text-[clamp(1.1rem,2.1vw,1.55rem)] leading-relaxed tracking-[-0.015em] text-[#23211d]">
              “On est passés d&apos;un produit confus à une expérience claire en quelques sprints.”
            </blockquote>
            <figcaption className="mt-5 text-sm uppercase tracking-[0.16em] text-[#787268]">Product Lead, Fintech</figcaption>
          </figure>
          <figure className="rounded-2xl bg-white p-7 shadow-[0_12px_40px_rgba(0,0,0,0.06)] md:p-9">
            <blockquote className="text-[clamp(1.1rem,2.1vw,1.55rem)] leading-relaxed tracking-[-0.015em] text-[#23211d]">
              “La structure du design system nous a fait gagner des mois sur la roadmap.”
            </blockquote>
            <figcaption className="mt-5 text-sm uppercase tracking-[0.16em] text-[#787268]">Head of Design, SaaS</figcaption>
          </figure>
        </div>
      </div>
    </section>
  );
}
