"use client";

import { useState, useMemo } from "react";
import { ChevronRight, FolderOpen, Folder } from "lucide-react";

export interface CategoryRaw {
    category_id: number;
    name: string;
    slug: string;
    parent_category_id: number | null;
}

interface CategoryNode extends CategoryRaw {
    children: CategoryNode[];
}

interface CategoryTreeProps {
    categories: CategoryRaw[];
    selectedId: string;
    onSelect: (id: string) => void;
}

/** Construir árbol de N niveles a partir de la lista plana */
function buildTree(cats: CategoryRaw[]): CategoryNode[] {
    const map = new Map<number, CategoryNode>();
    const roots: CategoryNode[] = [];

    // Crear nodos
    for (const c of cats) {
        map.set(c.category_id, { ...c, children: [] });
    }
    // Enlazar hijos a padres
    for (const node of map.values()) {
        if (node.parent_category_id && map.has(node.parent_category_id)) {
            map.get(node.parent_category_id)!.children.push(node);
        } else {
            roots.push(node);
        }
    }
    return roots;
}

/* Nodo individual recursivo */
function TreeNode({
    node,
    level,
    selectedId,
    onSelect,
}: {
    node: CategoryNode;
    level: number;
    selectedId: string;
    onSelect: (id: string) => void;
}) {
    const [open, setOpen] = useState(false);
    const hasChildren = node.children.length > 0;
    const isSelected = selectedId === node.category_id.toString();

    // Abrir automáticamente si un hijo o uno de sus descendientes está seleccionado
    const isDescendantSelected = useMemo(() => {
        function check(n: CategoryNode): boolean {
            if (n.category_id.toString() === selectedId) return true;
            return n.children.some(check);
        }
        return node.children.some(check);
    }, [selectedId, node.children]);

    const expanded = open || isDescendantSelected;

    return (
        <div>
            <button
                type="button"
                onClick={() => {
                    onSelect(node.category_id.toString());
                    if (hasChildren) setOpen(!expanded);
                }}
                className={`
                    w-full flex items-center gap-1.5 text-left text-[13px] py-1.5 rounded-lg transition-all
                    ${isSelected
                        ? "bg-primary/10 text-primary font-semibold"
                        : "text-slate-600 hover:bg-slate-50 hover:text-slate-800"
                    }
                `}
                style={{ paddingLeft: `${level * 16 + 8}px`, paddingRight: 8 }}
            >
                {/* Chevron indicador */}
                {hasChildren ? (
                    <ChevronRight
                        className={`h-3.5 w-3.5 flex-shrink-0 transition-transform duration-200 ${expanded ? "rotate-90" : ""} ${isSelected ? "text-primary" : "text-slate-400"}`}
                    />
                ) : (
                    <span className="w-3.5 flex-shrink-0" />
                )}

                {/* Icono carpeta */}
                {hasChildren ? (
                    expanded
                        ? <FolderOpen className="h-3.5 w-3.5 flex-shrink-0 text-amber-500" />
                        : <Folder className="h-3.5 w-3.5 flex-shrink-0 text-slate-400" />
                ) : (
                    <span className="w-1 h-1 rounded-full bg-slate-300 flex-shrink-0 ml-1" />
                )}

                <span className="truncate">{node.name}</span>
            </button>

            {/* Hijos con animación */}
            {hasChildren && expanded && (
                <div className="animate-in slide-in-from-top-1 fade-in duration-200">
                    {node.children.map((child) => (
                        <TreeNode
                            key={child.category_id}
                            node={child}
                            level={level + 1}
                            selectedId={selectedId}
                            onSelect={onSelect}
                        />
                    ))}
                </div>
            )}
        </div>
    );
}

/** Componente principal: Árbol de categorías de N niveles */
export function CategoryTree({ categories, selectedId, onSelect }: CategoryTreeProps) {
    const tree = useMemo(() => buildTree(categories), [categories]);

    return (
        <div className="space-y-0.5">
            {/* Opción "Todas" */}
            <button
                type="button"
                onClick={() => onSelect("all")}
                className={`
                    w-full flex items-center gap-2 text-left text-[13px] py-1.5 px-2 rounded-lg transition-all
                    ${selectedId === "all"
                        ? "bg-primary/10 text-primary font-semibold"
                        : "text-slate-600 hover:bg-slate-50"
                    }
                `}
            >
                <FolderOpen className={`h-3.5 w-3.5 ${selectedId === "all" ? "text-primary" : "text-slate-400"}`} />
                Todas las Categorías
            </button>

            {tree.map((node) => (
                <TreeNode
                    key={node.category_id}
                    node={node}
                    level={0}
                    selectedId={selectedId}
                    onSelect={onSelect}
                />
            ))}
        </div>
    );
}
