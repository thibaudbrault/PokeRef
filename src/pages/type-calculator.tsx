import { Calculator, Heading } from '@/modules/types/calculator';

function TypeCalculatorPage() {
  return (
    <>
      <Heading />
      <main className="mainBig">
        <h2 className="leftH2">Type calculator</h2>
        <Calculator />
      </main>
    </>
  );
}

export default TypeCalculatorPage;
