"use client";
import { useEffect, useMemo, useState } from "react";
import { Player, POSITIONS, flag } from "../model";
import { Card } from "../card";
import { CardModal } from "../card-modal";

type CardsData = { open: boolean; players: Player[] };
type SortKey = "overall" | "name" | "votes";

export default function CartinhasPage() {
  const [data, setData] = useState<CardsData | null>(null);
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");
  const [position, setPosition] = useState("ALL");
  const [sort, setSort] = useState<SortKey>("overall");
  const [selectedId, setSelectedId] = useState<string | null>(null);

  async function load() {
    try {
      const r = await fetch("/api/cards", { cache: "no-store" });
      const d = (await r.json()) as CardsData & { error?: string };
      if (!r.ok) throw new Error(d.error || "Não foi possível carregar as cartinhas.");
      setData(d);
      setError("");
    } catch (e) {
      setError((e as Error).message);
    }
  }

  useEffect(() => {
    void load();
  }, []);

  const list = data?.players ?? [];
  const ready = list.filter(p => p.overall !== null).length;

  const availablePositions = useMemo(() => {
    const present = new Set(list.map(p => p.position));
    return POSITIONS.filter(pos => present.has(pos));
  }, [list]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return [...list]
      .filter(p => (!q || p.name.toLowerCase().includes(q)) && (position === "ALL" || p.position === position))
      .sort((a, b) => {
        if (sort === "name") return a.name.localeCompare(b.name, "pt-BR");
        if (sort === "votes") return b.count - a.count || (b.overall ?? -1) - (a.overall ?? -1) || a.name.localeCompare(b.name, "pt-BR");
        return (b.overall ?? -1) - (a.overall ?? -1) || a.name.localeCompare(b.name, "pt-BR");
      });
  }, [list, query, position, sort]);

  const selectedIndex = selectedId ? filtered.findIndex(p => p.id === selectedId) : -1;
  const selectedPlayer = selectedIndex >= 0 ? filtered[selectedIndex] : null;

  if (!data) {
    return (
      <main className="loading">
        <div className="logo-mark">AC</div>
        <h1>Arena Cards</h1>
        <p>{error || "Carregando cartinhas do elenco..."}</p>
        {error && (
          <button type="button" className="button primary" onClick={() => void load()}>
            Tentar novamente
          </button>
        )}
      </main>
    );
  }

  return (
    <div className="public-shell">
      <header className="public-header">
        <div className="public-header-inner">
          <a className="brand public-brand" href="/cartinhas">
            <span className="logo-mark">AC</span>
            <div>
              <b>ARENA<span>CARDS</span></b>
              <small>Galeria do clube</small>
            </div>
          </a>
          <div className="public-header-actions">
            <span className={"pill " + (data.open ? "open" : "closed")}>
              <i /> {data.open ? "Avaliações abertas" : "Avaliações encerradas"}
            </span>
            <a className="button secondary small" href="/admin">
              Admin
            </a>
          </div>
        </div>
      </header>

      <main className="public-main">
        <section className="public-hero">
          <div>
            <div className="eyebrow">ELENCO COMPLETO</div>
            <h1>Cartinhas do clube</h1>
            <p>
              Clique em qualquer cartinha para ampliar, conferir os 6 atributos e baixar em PNG.
            </p>
          </div>
          <div className="public-stats">
            <div>
              <span>Jogadores</span>
              <strong>{list.length}</strong>
            </div>
            <div>
              <span>Geradas</span>
              <strong>{ready}</strong>
            </div>
          </div>
        </section>

        {list.length > 0 && (
          <div className="gallery-controls panel">
            <input
              type="search"
              placeholder="Buscar jogador..."
              aria-label="Buscar jogador"
              value={query}
              onChange={e => setQuery(e.target.value)}
            />
            <div className="gallery-selects">
              <select
                aria-label="Filtrar por posição"
                value={position}
                onChange={e => setPosition(e.target.value)}
              >
                <option value="ALL">Todas as posições</option>
                {availablePositions.map(pos => (
                  <option key={pos} value={pos}>{pos}</option>
                ))}
              </select>
              <select
                aria-label="Ordenar cartinhas"
                value={sort}
                onChange={e => setSort(e.target.value as SortKey)}
              >
                <option value="overall">Maior overall</option>
                <option value="name">Nome (A–Z)</option>
                <option value="votes">Mais avaliações</option>
              </select>
            </div>
          </div>
        )}

        {filtered.length > 0 ? (
          <div className="cards-grid public-cards-grid">
            {filtered.map(p => (
              <button
                type="button"
                key={p.id}
                className="card-tile card-tile-button"
                onClick={() => setSelectedId(p.id)}
                aria-label={"Abrir detalhes da cartinha de " + p.name}
              >
                <Card player={p} photoSource="cards" />
                <div className="card-tile-caption">
                  <b>{p.name}</b>
                  <small>
                    {p.position} · {flag(p.country)} · {p.overall === null ? "Aguardando" : "OVR " + p.overall}
                  </small>
                  <span className="card-tile-hint">Ver detalhes</span>
                </div>
              </button>
            ))}
          </div>
        ) : list.length > 0 ? (
          <div className="empty">
            <h2>Nenhuma cartinha encontrada</h2>
            <p>Tente limpar a busca ou escolher outra posição.</p>
            <button
              type="button"
              className="button secondary"
              onClick={() => {
                setQuery("");
                setPosition("ALL");
              }}
            >
              Limpar filtros
            </button>
          </div>
        ) : (
          <div className="empty">
            <div className="empty-icon">♜</div>
            <h2>Nenhuma cartinha cadastrada ainda</h2>
            <p>Assim que o administrador cadastrar os jogadores e as avaliações começarem, as cartinhas aparecerão aqui.</p>
            <a className="button secondary" href="/admin">
              Acessar administração
            </a>
          </div>
        )}
      </main>

      <CardModal
        player={selectedPlayer}
        photoSource="cards"
        onClose={() => setSelectedId(null)}
        positionLabel={selectedIndex >= 0 ? `CARTINHA ${selectedIndex + 1} DE ${filtered.length}` : undefined}
        onPrev={selectedIndex > 0 ? () => setSelectedId(filtered[selectedIndex - 1].id) : undefined}
        onNext={selectedIndex >= 0 && selectedIndex < filtered.length - 1 ? () => setSelectedId(filtered[selectedIndex + 1].id) : undefined}
      />
    </div>
  );
}
