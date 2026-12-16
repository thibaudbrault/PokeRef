import Head from 'next/head';

const description = `Find the weaknesses and resistances of any type combination, and the coverage of a set of attacking types`;

export function Heading() {
  return (
    <Head>
      <title>Type calculator | Pokeref</title>
      <meta name="description" content={description} />
      <meta property="og:title" content="Type calculator | Pokeref" />
      <meta property="og:description" content={description} />
      <meta property="og:url" content="https://pokeref.app/type-calculator" />
      <meta property="og:type" content="website" />
    </Head>
  );
}
