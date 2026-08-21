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
        </section>
      </div>
    </main>
  );
}