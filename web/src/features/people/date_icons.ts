import {
  CakeIcon,
  ChampagneIcon,
  FlowerLotusIcon,
  HandshakeIcon,
  HeartIcon,
  ScribbleLoopIcon,
  type Icon,
} from "@phosphor-icons/react";
import type { OccasionType } from "./dates";

/**
 * The mark each kind of day carries wherever it is shown. A date of a kind of
 * its own is a knot in a string: something tied there so as not to forget.
 */
export const OCCASION_ICONS: Record<OccasionType, Icon> = {
  birthday: CakeIcon,
  anniversary: ChampagneIcon,
  romantic: HeartIcon,
  met: HandshakeIcon,
  death: FlowerLotusIcon,
  other: ScribbleLoopIcon,
};
