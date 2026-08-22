import { useEffect, useState } from "react";

export default function PercentageCalculator() {
  const [percentage, setPercentage] = useState("");
  const [number, setNumber] = useState("");
  const [result, setResult] = useState(null);

  useEffect(() => {
    document.title =
      "Percentage Calculator - Free Online Percentage Calculator | DuoCalc";

    const description =
      "Calculate percentages quickly with DuoCalc. Find any percentage of a number with this free and easy online percentage calculator.";

    const metaDescription = document.querySelector(
      'meta[name="description"]'
    );

    if (metaDescription) {
      metaDescription.setAttribute("content", description);
    }

    const canonical = document.querySelector(
      'link[rel="canonical"]'
    );

    if (canonical) {
      canonical.setAttribute(
        "href",
        "https://duocalc.com/percentage-calculator"
      );
    }

    const faqSchema = {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: [
        {
          "@type": "Question",
          name: "How do I find 20% of a number?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Multiply the number by 0.20. For example, 20% of 150 is 30.",
          },
        },
        {
          "@type": "Question",
          name: "How do I calculate 10% quickly?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Divide the number by 10. For example, 10% of 250 is 25.",
          },
        },
        {
          "@type": "Question",
          name: "What is the formula for calculating a percentage?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Percentage result = (Percentage divided by 100) multiplied by Number.",
          },
        },
        {
          "@type": "Question",
          name: "Can I use this calculator for decimals?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Yes. You can enter decimal percentages and decimal numbers, such as 12.5% of 80.",
          },
        },
      ],
    };

    const existingSchema = document.getElementById(
      "percentage-faq-schema"
    );

    if (existingSchema) {
      existingSchema.remove();
    }

    const script = document.createElement("script");
    script.type = "application/ld+json";
    script.id = "percentage-faq-schema";
    script.textContent = JSON.stringify(faqSchema);

    document.head.appendChild(script);

    return () => {
      document.title =
        "Free Online Calculator | Standard & Scientific Calculator | DuoCalc";

      if (metaDescription) {
        metaDescription.setAttribute(
          "content",
          "Use DuoCalc's free online calculator for standard and scientific calculations. Fast, mobile-friendly, keyboard-friendly and easy to use."
        );
      }

      if (canonical) {
        canonical.setAttribute(
          "href",
          "https://duocalc.com/"
        );
      }

      const schema = document.getElementById(
        "percentage-faq-schema"
      );

      if (schema) {
        schema.remove();
      }
    };
  }, []);

  function calculatePercentage() {
    const p = parseFloat(percentage);
    const n = parseFloat(number);

    if (Number.isNaN(p) || Number.isNaN(n)) {
      setResult(null);
      return;
    }

    setResult((p / 100) * n);
  }

  return (
    <main className="min-h-screen px-4 py-12 md:py-16 text-neutral-900 dark:text-neutral-100">
      <div className="mx-auto max-w-5xl">

        {/* HEADER */}
        <div className="max-w-4xl">
          <p className="text-sm font-semibold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
            Percentage Tool
          </p>

          <h1 className="mt-3 text-4xl md:text-5xl font-extrabold tracking-tight">
            Percentage Calculator
          </h1>

          <p className="mt-4 text-lg leading-relaxed text-neutral-600 dark:text-slate-300">
            Use this free percentage calculator to find a percentage of any
            number quickly and easily.
          </p>
        </div>

        {/* CALCULATOR CARD */}
        <section className="mt-10 rounded-3xl border border-sky-100 dark:border-slate-700 bg-sky-50/80 dark:bg-slate-900/80 p-6 md:p-8 shadow-sm">
          <div className="grid md:grid-cols-2 gap-5">
            <div>
              <label className="block text-sm font-semibold text-neutral-700 dark:text-slate-200">
                Percentage
              </label>

              <input
                type="number"
                value={percentage}
                onChange={(e) => setPercentage(e.target.value)}
                placeholder="Example: 20"
                className="mt-2 w-full rounded-2xl border border-slate-200 dark:border-slate-700 bg-white/70 dark:bg-slate-800 px-4 py-4 text-neutral-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 outline-none focus:ring-2 focus:ring-indigo-400"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-neutral-700 dark:text-slate-200">
                Number
              </label>

              <input
                type="number"
                value={number}
                onChange={(e) => setNumber(e.target.value)}
                placeholder="Example: 150"
                className="mt-2 w-full rounded-2xl border border-slate-200 dark:border-slate-700 bg-white/70 dark:bg-slate-800 px-4 py-4 text-neutral-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 outline-none focus:ring-2 focus:ring-indigo-400"
              />
            </div>
          </div>

          <button
            onClick={calculatePercentage}
            className="mt-6 rounded-2xl bg-indigo-600 px-6 py-3 font-semibold text-white hover:bg-indigo-700 transition"
          >
            Calculate
          </button>

          {result !== null && (
            <div className="mt-6 rounded-2xl border border-indigo-100 dark:border-indigo-900/50 bg-indigo-50 dark:bg-indigo-950/30 p-5">
              <p className="text-sm text-neutral-600 dark:text-slate-300">
                Result
              </p>

              <p className="mt-1 text-3xl font-bold text-indigo-600 dark:text-indigo-300">
                {result}
              </p>
            </div>
          )}
        </section>

        {/* HOW IT WORKS */}
        <section className="mt-14">
          <h2 className="text-3xl font-bold">
            How to calculate a percentage
          </h2>

          <p className="mt-4 leading-relaxed text-neutral-600 dark:text-slate-300">
            To calculate a percentage of a number, divide the percentage by
            100 and multiply it by the number.
          </p>

          <div className="mt-6 rounded-3xl border border-sky-100 dark:border-slate-700 bg-sky-50/70 dark:bg-slate-900/70 p-6">
            <p className="text-sm font-semibold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
              Formula
            </p>

            <p className="mt-3 text-xl font-semibold">
              Percentage result = (Percentage ÷ 100) × Number
            </p>
          </div>
        </section>

        {/* EXAMPLE */}
        <section className="mt-12">
          <h2 className="text-2xl font-bold">
            Example
          </h2>

          <div className="mt-5 rounded-3xl border border-sky-100 dark:border-slate-700 bg-sky-50/70 dark:bg-slate-900/70 p-6">
            <p className="text-neutral-600 dark:text-slate-300">
              To find 20% of 150:
            </p>

            <p className="mt-3 text-xl font-semibold">
              (20 ÷ 100) × 150 = 30
            </p>
          </div>
        </section>

        {/* FAQ */}
        <section className="mt-14">
          <h2 className="text-3xl font-bold">
            Common percentage questions
          </h2>

          <div className="mt-7 grid gap-5">
            <div className="rounded-3xl border border-sky-100 dark:border-slate-700 bg-sky-50/60 dark:bg-slate-900/60 p-6">
              <h3 className="text-lg font-bold">
                How do I find 20% of a number?
              </h3>

              <p className="mt-2 text-neutral-600 dark:text-slate-300">
                Multiply the number by 0.20. For example, 20% of 150 is 30.
              </p>
            </div>

            <div className="rounded-3xl border border-sky-100 dark:border-slate-700 bg-sky-50/60 dark:bg-slate-900/60 p-6">
              <h3 className="text-lg font-bold">
                How do I calculate 10% quickly?
              </h3>

              <p className="mt-2 text-neutral-600 dark:text-slate-300">
                Divide the number by 10. For example, 10% of 250 is 25.
              </p>
            </div>

            <div className="rounded-3xl border border-sky-100 dark:border-slate-700 bg-sky-50/60 dark:bg-slate-900/60 p-6">
              <h3 className="text-lg font-bold">
                What is the formula for calculating a percentage?
              </h3>

              <p className="mt-2 text-neutral-600 dark:text-slate-300">
                Percentage result = (Percentage ÷ 100) × Number.
              </p>
            </div>

            <div className="rounded-3xl border border-sky-100 dark:border-slate-700 bg-sky-50/60 dark:bg-slate-900/60 p-6">
              <h3 className="text-lg font-bold">
                Can I use this calculator for decimals?
              </h3>

              <p className="mt-2 text-neutral-600 dark:text-slate-300">
                Yes. You can enter decimal percentages and decimal numbers,
                such as 12.5% of 80.
              </p>
            </div>
          </div>
        </section>

      </div>
    </main>
  );
}