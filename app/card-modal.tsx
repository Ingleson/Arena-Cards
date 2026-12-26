"use client";
import { useEffect, useRef, useState } from "react";
import { ATTRS, NATIONS, Player, flag } from "./model";
import { Card, downloadCard } from "./card";
import { PhotoSource } from "./photo-url";

type Props = {
  player: Player | null;
  photoSource?: PhotoSource;
  onClose: () => void;
  onPrev?: () => void;
  onNext?: () => void;
  positionLabel?: string;
};

export function CardModal({ player, photoSource = "arena", onClose, onPrev, onNext, positionLabel }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  const [downloading, setDownloading] = useState(false);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (player) {
      if (!dialog.open) dialog.showModal();
    } else if (dialog.open) {
      dialog.close();
    }
  }, [player]);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog || "closedBy" in HTMLDialogElement.prototype) return;
    const outside = (e: PointerEvent) => {
      const r = dialog.getBoundingClientRect();
      return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    };
    let pressedOutside = false;
    const onDown = (e: PointerEvent) => {
      pressedOutside = outside(e);
    };
    const onUp = (e: PointerEvent) => {
      if (pressedOutside && outside(e)) dialog.close();
    };
    dialog.addEventListener("pointerdown", onDown);
    dialog.addEventListener("pointerup", onUp);
    return () => {
      dialog.removeEventListener("pointerdown", onDown);
      dialog.removeEventListener("pointerup", onUp);
    };
  }, []);

  useEffect(() => {
    if (!player || (!onPrev && !onNext)) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft" && onPrev) {
        e.preventDefault();
        onPrev();
      } else if (e.key === "ArrowRight" && onNext) {
        e.preventDefault();
        onNext();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [player, onPrev, onNext]);

  const nation = player ? NATIONS.find(([code]) => code === player.country)?.[1] ?? player.country : "";

  async function handleDownload() {
    if (!player || downloading) return;
    setDownloading(true);
    try {
      await downloadCard(player, photoSource);
    } finally {
      setDownloading(false);
    }
  }

  return (
    <dialog
      ref={ref}
      className="card-dialog"
      aria-labelledby="card-dialog-title"
      onClose={() => {
        if (ref.current) ref.current.returnValue = "";
        onClose();
      }}
      {...({ closedby: "any" } as Record<string, string>)}
    >
      {player && (
        <div className="card-dialog-inner">
          <div className="card-dialog-head">
            <span className="eyebrow card-dialog-eyebrow">
              {positionLabel ?? "DETALHES DA CARTINHA"}
            </span>
            <form method="dialog">
              <button
                type="submit"
                className="close card-dialog-close"
                aria-label="Fechar cartinha"
                autoFocus
              >
                ×
              </button>
            </form>
          </div>

          <div className="card-dialog-body">
            <div className="card-dialog-art">
              <Card player={player} photoSource={photoSource} />
            </div>

            <div className="card-dialog-info">
              <div className="card-dialog-title-row">
                <div>
                  <h1 id="card-dialog-title">{player.name}</h1>
                  <p className="card-dialog-meta">
                    <span className="attribute">{player.position}</span>
                    <span>{flag(player.country)} {nation}</span>
                  </p>
                </div>
                <div className="card-dialog-ovr" aria-label={"Overall " + (player.overall ?? "indisponível")}>
                  <small>OVR</small>
                  <strong>{player.overall ?? "–"}</strong>
                </div>
              </div>

              <div className="card-dialog-votes">
                {player.count > 0
                  ? `${player.count} avaliaç${player.count === 1 ? "ão recebida" : "ões recebidas"}`
                  : "Aguardando avaliações para calcular os atributos."}
              </div>

              <div className="card-dialog-stats">
                {ATTRS.map((attr, i) => {
                  const value = player.stats ? player.stats[i] : null;
                  return (
                    <div className="stat-row" key={attr.abbr}>
                      <div className="stat-label">
                        <span className="stat-abbr">{attr.abbr}</span>
                        <span>{attr.name}</span>
                        <strong>{value ?? "–"}</strong>
                      </div>
                      <div className="stat-track" aria-hidden="true">
                        <div
                          className="stat-fill"
                          style={{ width: `${value !== null ? Math.max(0, Math.min(100, value)) : 0}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="card-dialog-actions">
                <button
                  type="button"
                  className="button primary full"
                  disabled={downloading}
                  onClick={() => void handleDownload()}
                >
                  {downloading ? "Gerando PNG..." : "Baixar cartinha em PNG ↓"}
                </button>
                {(onPrev || onNext) && (
                  <div className="card-dialog-nav">
                    <button type="button" className="button secondary" disabled={!onPrev} onClick={onPrev}>
                      ← Anterior
                    </button>
                    <button type="button" className="button secondary" disabled={!onNext} onClick={onNext}>
                      Próxima →
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </dialog>
  );
}
