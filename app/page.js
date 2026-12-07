import { Suspense } from "react";
import dynamicImport from "next/dynamic";
import { preconnect } from "react-dom";

const ConfettiAnimation = dynamicImport(() => import("./confetti"));

export const dynamic = "force-dynamic";
export const revalidate = 0;

async function getTotalContents() {
  try {
    const response = await fetch(
      "https://www.tabnews.com.br/api/v1/contents?strategy=new&per_page=1",
      {
        cache: "no-store",
        signal: AbortSignal.timeout(5000),
        headers: {
          Accept: "application/json",
          "User-Agent": "clone-tabnews-ia",
        },
      },
    );

    if (!response.ok) {
      throw new Error(`Erro na API do TabNews: ${response.status}`);
    }

    const totalRows = response.headers.get("x-pagination-total-rows");
    if (!totalRows) {
      throw new Error("Cabeçalho x-pagination-total-rows não encontrado");
    }

    return Number(totalRows);
  } catch (error) {
    console.error("Falha ao consultar conteúdos do TabNews:", error);
    return null;
  }
}

async function TabNewsStats() {
  const totalContents = await getTotalContents();

  return (
    <section className="stats-section" aria-label="Estatísticas do TabNews">
      <p className="stats-text">
        Total de conteúdos publicados no TabNews:{" "}
        <strong className="stats-value" data-total={totalContents ?? ""}>
          {totalContents !== null
            ? totalContents.toLocaleString("pt-BR")
            : "Indisponível"}
        </strong>
      </p>
      <span className="stats-subtext">Lido da API pública a cada acesso</span>
    </section>
  );
}

function TabNewsStatsSkeleton() {
  return (
    <section className="stats-section" aria-label="Estatísticas do TabNews">
      <p className="stats-text">
        Total de conteúdos publicados no TabNews:{" "}
        <strong className="stats-value" aria-busy="true">
          ...
        </strong>
      </p>
      <span className="stats-subtext">Lido da API pública a cada acesso</span>
    </section>
  );
}

export default function Home() {
  if (process.env.NODE_ENV === "production") {
    throw new Error("Intentional home page failure for CI check");
  }

  preconnect("https://www.tabnews.com.br");

  return (
    <main className="container">
      <ConfettiAnimation />
      <div className="card">
        <span className="badge">🚧 Em construção</span>
        <h1 className="title">Em construção</h1>
        <p className="description">
          Estamos neste exato momento reconstruindo o TabNews, um lugar na
          internet para quem trabalha com tecnologia e precisa consumir
          conteúdos com valor concreto
        </p>

        <Suspense fallback={<TabNewsStatsSkeleton />}>
          <TabNewsStats />
        </Suspense>

        <div className="action-container">
          <a
            href="https://www.tabnews.com.br"
            target="_blank"
            rel="noopener noreferrer"
            className="official-link"
          >
            Acessar o site oficial do TabNews &rarr;
          </a>
        </div>
      </div>
    </main>
  );
}
