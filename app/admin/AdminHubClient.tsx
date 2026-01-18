"use client";

import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";

type Tile = {
  id: string;
  title: string;
  icon: string;
  url: string;
  desc: string;
};

const defaultTiles: Tile[] = [
  {
    id: "roles",
    title: "Roles",
    icon: "mdi-account-group",
    url: "/admin/roles",
    desc: "Manage user roles and ordering.",
  },
  {
    id: "dates",
    title: "Dates",
    icon: "mdi-calendar-month",
    url: "/admin/dates",
    desc: "Customize dynamic dates.",
  },
  {
    id: "statuses",
    title: "Statuses",
    icon: "mdi-check-decagram",
    url: "/admin/status",
    desc: "Define transaction milestones.",
  },
  {
    id: "types",
    title: "Types",
    icon: "mdi-shape",
    url: "/admin/type",
    desc: "Configure transaction types.",
  },
  {
    id: "templates",
    title: "Task Templates",
    icon: "mdi-playlist-check",
    url: "/admin/templates",
    desc: "Task templates and ordering.",
  },
  {
    id: "email-config",
    title: "Email Config",
    icon: "mdi-email-settings",
    url: "/admin/emailconfig",
    desc: "SMTP settings and tests.",
  },
  {
    id: "email-templates",
    title: "Email Templates",
    icon: "mdi-email-edit",
    url: "/admin/emailtemplate",
    desc: "Reusable email content.",
  },
  {
    id: "signatures",
    title: "Signatures",
    icon: "mdi-pen",
    url: "/admin/signatures",
    desc: "Manage email signatures.",
  },
];

const orderKey = "admin_hub_order";

function reorderTiles(tiles: Tile[], fromId: string, toId: string) {
  const fromIndex = tiles.findIndex((tile) => tile.id === fromId);
  const toIndex = tiles.findIndex((tile) => tile.id === toId);
  if (fromIndex === -1 || toIndex === -1) return tiles;
  const next = [...tiles];
  const [moved] = next.splice(fromIndex, 1);
  next.splice(toIndex, 0, moved);
  return next;
}

export default function AdminHubClient() {
  const router = useRouter();
  const [tiles, setTiles] = useState<Tile[]>(defaultTiles);
  const [dragId, setDragId] = useState<string | null>(null);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(orderKey);
      if (!saved) return;
      const ids = JSON.parse(saved) as string[];
      if (!Array.isArray(ids)) return;
      const map = new Map(defaultTiles.map((tile) => [tile.id, tile]));
      const ordered: Tile[] = [];
      ids.forEach((id) => {
        const tile = map.get(id);
        if (tile) ordered.push(tile);
      });
      defaultTiles.forEach((tile) => {
        if (!ordered.find((item) => item.id === tile.id)) {
          ordered.push(tile);
        }
      });
      setTiles(ordered);
    } catch {
      setTiles(defaultTiles);
    }
  }, []);

  useEffect(() => {
    const ids = tiles.map((tile) => tile.id);
    window.localStorage.setItem(orderKey, JSON.stringify(ids));
  }, [tiles]);

  const dragLabel = useMemo(
    () => tiles.find((tile) => tile.id === dragId)?.title || "",
    [dragId, tiles]
  );

  return (
    <>
      <div className="d-flex justify-content-between align-items-center mb-3 flex-wrap">
        <h4 className="card-title mb-0">Admin Hub</h4>
        <span className="text-muted small">Drag tiles to reorder. Click a tile to open.</span>
      </div>

      <div className="admin-tiles" id="admin-tiles">
        {tiles.map((tile) => (
          <div
            key={tile.id}
            className={`admin-tile ${dragId === tile.id ? "dragging" : ""}`}
            draggable
            onDragStart={() => setDragId(tile.id)}
            onDragEnd={() => setDragId(null)}
            onDragOver={(event) => {
              event.preventDefault();
              if (!dragId || dragId === tile.id) return;
              setTiles((prev) => reorderTiles(prev, dragId, tile.id));
            }}
            onClick={() => router.push(tile.url)}
            title={dragId && dragId !== tile.id ? `Drop ${dragLabel} here` : tile.title}
          >
            <div className="tile-icon">
              <i className={`mdi ${tile.icon}`}></i>
            </div>
            <div className="tile-title">{tile.title}</div>
            <div className="tile-desc">{tile.desc}</div>
          </div>
        ))}
      </div>
    </>
  );
}
