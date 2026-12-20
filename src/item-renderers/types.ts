import type { ComponentType } from "react";
import type { Item, ItemKind } from "@/types";

export type ItemOf<K extends ItemKind> = Extract<Item, { kind: K }>;
export type ItemRenderer<K extends ItemKind> = ComponentType<{ item: ItemOf<K> }>;
