import type { Nodes } from "mdast";
import { cardOf } from "@/features/widgets/remark_widgets";
import type { Widget } from "@/features/widgets/rules";

type Named<Name extends Widget["name"]> = Extract<Widget, { name: Name }>;

function isNamed<Name extends Widget["name"]>(
  card: Widget | null,
  name: Name,
): card is Named<Name> {
  return card?.name === name;
}

/** Every card of one kind the parsed words would draw, in the order written. */
export function cardsIn<Name extends Widget["name"]>(
  node: Nodes,
  source: string,
  name: Name,
): Named<Name>[] {
  if (node.type === "containerDirective") {
    const card = cardOf(node, source, "entry");

    return isNamed(card, name) ? [card] : [];
  }

  return "children" in node ? node.children.flatMap((child) => cardsIn(child, source, name)) : [];
}
