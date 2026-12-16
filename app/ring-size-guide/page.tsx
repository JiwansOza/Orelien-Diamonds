import type { Metadata } from "next";
import Link from "next/link";
import { GuidePage } from "@/components/guide-page";

export const metadata: Metadata = {
  title: "Ring Size Guide | Orelien Diamonds",
  description: "Measure the inside diameter or circumference of a ring and compare it with EU sizing.",
};

export default function RingSizeGuide() {
  return (
    <GuidePage title="Ring size guide" intro="Use a ring that already fits the intended finger, or ask a jeweller to measure it.">
      <section><h2>Measure a ring</h2><p>Lay the ring flat. Measure across the widest part of the opening in millimetres, from inside edge to inside edge. EU ring size is based on the inside circumference.</p>
        <table className="guide-table numeric">
          <caption>Approximate inside dimensions by EU size</caption>
          <thead><tr><th scope="col">EU size</th><th scope="col">Inside diameter (mm)</th></tr></thead>
          <tbody>{[48, 50, 52, 54, 56, 58, 60].map(size => <tr key={size}><th scope="row">{size}</th><td>{(size / Math.PI).toFixed(1)}</td></tr>)}</tbody>
        </table>
      </section>
      <section><h2>Check the fit</h2><p>Band width and finger shape can affect fit. If you are between sizes, ask a jeweller to measure your finger for the style you are considering.</p><Link className="text-link" href="/contact">Ask about sizing</Link></section>
    </GuidePage>
  );
}
