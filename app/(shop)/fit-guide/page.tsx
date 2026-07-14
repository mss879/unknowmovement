import type { Metadata } from "next";
import Link from "next/link";
import { PageIntro } from "@/components/ui/PageIntro";

export const metadata: Metadata = {
  title: "Fit Guide",
  description:
    "Measurements, race fit versus club fit, and how Unknown Movement kit is cut. Sizes XS to XXL.",
};

// Body measurements, not garment measurements — the number you measure on
// yourself, not the flat width of the panel.
const sizes = [
  { size: "XS", chest: "86-90", waist: "71-75", height: "160-168" },
  { size: "S", chest: "90-95", waist: "75-80", height: "166-174" },
  { size: "M", chest: "95-100", waist: "80-85", height: "172-180" },
  { size: "L", chest: "100-106", waist: "85-91", height: "178-186" },
  { size: "XL", chest: "106-112", waist: "91-97", height: "184-192" },
  { size: "XXL", chest: "112-119", waist: "97-104", height: "190-198" },
];

const measuring = [
  "Chest — around the fullest part, arms down, tape level and not pulled tight.",
  "Waist — around the natural waist, roughly at the navel. Breathe out, do not hold it in.",
  "Height — barefoot, heels and back against a wall.",
];

export default function FitGuidePage() {
  return (
    <div className="pb-24 pt-14 sm:pt-20">
      <PageIntro
        eyebrow="Fit"
        title="Fit guide"
        description="Measure once, order once. Every number below is a body measurement, not a garment measurement."
      />

      <div className="mx-auto mt-12 max-w-[1600px] px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl overflow-x-auto">
          <table className="w-full min-w-[520px] border-collapse text-left">
            <thead>
              <tr className="border-y border-line">
                <th scope="col" className="label py-4 pr-6 text-fog">
                  Size
                </th>
                <th scope="col" className="label py-4 pr-6 text-fog">
                  Chest (cm)
                </th>
                <th scope="col" className="label py-4 pr-6 text-fog">
                  Waist (cm)
                </th>
                <th scope="col" className="label py-4 text-fog">
                  Height (cm)
                </th>
              </tr>
            </thead>
            <tbody>
              {sizes.map((row) => (
                <tr key={row.size} className="border-b border-line">
                  <th scope="row" className="label py-4 pr-6 text-ink">
                    {row.size}
                  </th>
                  <td className="py-4 pr-6 font-mono text-sm text-fog">
                    {row.chest}
                  </td>
                  <td className="py-4 pr-6 font-mono text-sm text-fog">
                    {row.waist}
                  </td>
                  <td className="py-4 font-mono text-sm text-fog">
                    {row.height}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <p className="mt-6 max-w-2xl text-sm leading-relaxed text-ash">
          Height is a guide, not a rule. Chest and waist decide your size.
        </p>

        <div className="mt-16 max-w-2xl border-t border-line">
          <section className="border-b border-line py-10">
            <h2 className="display text-xl sm:text-2xl">Race fit and club fit</h2>
            <p className="mt-4 text-[0.95rem] leading-relaxed text-fog">
              Race fit is cut close. Short in the body, tight through the chest
              and arms, no fabric left to flap at speed. It looks wrong standing
              still. That is the point. Take your measured size.
            </p>
            <p className="mt-3 text-[0.95rem] leading-relaxed text-fog">
              Club fit gives you room through the chest and waist without
              becoming a sack. Same fabrics, same construction, more air.
            </p>
            <p className="mt-3 text-[0.95rem] leading-relaxed text-fog">
              Between two sizes, or riding long and steady rather than short and
              hard? Take club fit in your measured size rather than sizing up in
              race fit. Sizing up a race cut gives you a longer garment, not a
              looser one.
            </p>
          </section>

          <section className="border-b border-line py-10">
            <h2 className="display text-xl sm:text-2xl">Women&rsquo;s fit</h2>
            <p className="mt-4 text-[0.95rem] leading-relaxed text-fog">
              Women&rsquo;s kit is drafted on its own block. Different shoulder,
              different waist, different back length — not a men&rsquo;s pattern
              scaled down.
            </p>
            <p className="mt-3 text-[0.95rem] leading-relaxed text-fog">
              Do not convert from the table above. Women&rsquo;s sizing is stated
              on each product page and is measured against that block.
            </p>
          </section>

          <section className="border-b border-line py-10">
            <h2 className="display text-xl sm:text-2xl">How to measure</h2>
            <p className="mt-4 text-[0.95rem] leading-relaxed text-fog">
              Measure over skin or a base layer, never over kit. Get someone else
              to hold the tape if you can.
            </p>
            <ul className="mt-5 space-y-2.5">
              {measuring.map((line) => (
                <li
                  key={line}
                  className="flex gap-3 text-[0.95rem] leading-relaxed text-fog"
                >
                  <span
                    aria-hidden="true"
                    className="mt-[0.65em] h-px w-3 shrink-0 bg-line"
                  />
                  <span>{line}</span>
                </li>
              ))}
            </ul>
          </section>
        </div>

        <p className="mt-10 max-w-2xl text-[0.95rem] leading-relaxed text-fog">
          Still unsure, tell us your measurements and what you ride. We will give
          you a straight answer.{" "}
          <Link href="/contact" className="text-ink underline underline-offset-4">
            Contact us
          </Link>
          .
        </p>
      </div>
    </div>
  );
}
