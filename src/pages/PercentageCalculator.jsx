import { useEffect, useState } from "react";

export default function PercentageCalculator() {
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
          const existingSchema = document.getElementById(
      "percentage-faq-schema"
    );

    if (existingSchema) {
      existingSchema.remove();
    }
    };
  }, []);

  const [percentage, setPercentage] = useState("");
  const [number, setNumber] = useState("");
  const [result, setResult] = useState(null);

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
    <main className="min-h-screen px-6 py-12">
      <div className="mx-auto max-w-3xl">
        <h1 className="text-4xl font-bold">Percentage Calculator</h1>

        <p className="mt-4 text-lg">
          Use this free percentage calculator to find a percentage of any
          number quickly and easily.
        </p>

        <div className="mt-8 rounded-2xl border bg-white p-6 shadow-sm">
          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <label className="mb-2 block font-medium">
                Percentage
              </label>

              <input
                type="number"
                value={percentage}
                onChange={(e) => setPercentage(e.target.value)}
                placeholder="Example: 20"
                className="w-full rounded-lg border px-4 py-3"
              />
            </div>

            <div>
              <label className="mb-2 block font-medium">
                Number
              </label>

              <input
                type="number"
                value={number}
                onChange={(e) => setNumber(e.target.value)}
                placeholder="Example: 150"
                className="w-full rounded-lg border px-4 py-3"
              />
            </div>
          </div>
                <button
                    onClick={calculatePercentage}
                    className="mt-5 rounded-lg bg-indigo-600 px-6 py-3 font-semibold text-white"
                >
                    Calculate
                </button>

                {result !== null && (
                    <div className="mt-6 rounded-lg bg-gray-100 p-4 text-xl font-semibold">
                    Result: {result}
                    </div>
                )}
                </div>

                <section className="mt-12">
                <h2 className="text-2xl font-bold">
                    How to calculate a percentage
                </h2>

                <p className="mt-3">
                    To calculate a percentage of a number, divide the percentage by
                    100 and multiply it by the number.
                </p>

                <div className="mt-4 rounded-lg bg-gray-100 p-4">
                    <strong>Formula:</strong>
                    <br />
                    Percentage result = (Percentage ÷ 100) × Number
                </div>

                <h2 className="mt-8 text-2xl font-bold">Example</h2>

                <p className="mt-3">
                    To find 20% of 150:
                </p>

                <p className="mt-2 font-semibold">
                    (20 ÷ 100) × 150 = 30
                </p>
                            <h2 className="mt-10 text-2xl font-bold">
        Common percentage questions
        </h2>

        <div className="mt-5 space-y-6">
        <div>
            <h3 className="text-lg font-semibold">
            How do I find 20% of a number?
            </h3>
            <p className="mt-2">
            Multiply the number by 0.20. For example, 20% of 150 is 30.
            </p>
        </div>

        <div>
            <h3 className="text-lg font-semibold">
            How do I calculate 10% quickly?
            </h3>
            <p className="mt-2">
            Divide the number by 10. For example, 10% of 250 is 25.
            </p>
        </div>

        <div>
            <h3 className="text-lg font-semibold">
            What is the formula for calculating a percentage?
            </h3>
            <p className="mt-2">
            To find a percentage of a number, use:
            Percentage result = (Percentage ÷ 100) × Number.
            </p>
        </div>

        <div>
            <h3 className="text-lg font-semibold">
            Can I use this calculator for decimals?
            </h3>
            <p className="mt-2">
            Yes. You can enter decimal percentages and decimal numbers, such as
            12.5% of 80.
            </p>
          </div>
        </div>
        </section>
      </div>
    </main>
    
  );
}